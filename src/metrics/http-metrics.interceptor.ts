import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Request, Response } from 'express';
import { MetricsService } from './metrics.service';

@Injectable()
export class HttpMetricsInterceptor implements NestInterceptor {
  constructor(private readonly metricsService: MetricsService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const startTime = Date.now();
    const http = context.switchToHttp();
    const request = http.getRequest<Request>();
    const response = http.getResponse<Response>();

    const method = request.method;

    return next.handle().pipe(
      tap({
        next: () => {
          const duration = Date.now() - startTime;
          const route = this.extractRoute(request);
          const statusCode = response.statusCode;
          this.metricsService.recordHttpRequest(
            method,
            route,
            statusCode,
            duration,
          );
        },
        error: (err) => {
          const duration = Date.now() - startTime;
          const route = this.extractRoute(request);
          const statusCode = err?.status || 500;
          this.metricsService.recordHttpRequest(
            method,
            route,
            statusCode,
            duration,
          );
        },
      }),
    );
  }

  /**
   * Extract normalized route path (e.g., /api/v1/users/:id instead of /api/v1/users/abc-123)
   * This prevents high-cardinality labels in Prometheus.
   */
  private extractRoute(request: Request): string {
    // NestJS populates req.route.path after routing
    const routePath = (request as any).route?.path;
    if (routePath) {
      return `${request.baseUrl || ''}${routePath}`;
    }
    // Fallback: use raw URL (less ideal, may have high cardinality)
    return request.path || request.url || 'unknown';
  }
}
