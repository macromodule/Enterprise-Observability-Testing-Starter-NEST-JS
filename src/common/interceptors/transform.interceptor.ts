import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { trace } from '@opentelemetry/api';

export interface ApiResponse<T> {
  statusCode: number;
  data: T;
  traceId?: string;
  timestamp: string;
}

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<
  T,
  ApiResponse<T>
> {
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<ApiResponse<T>> {
    const statusCode = context.switchToHttp().getResponse().statusCode;
    const traceId = trace.getActiveSpan()?.spanContext().traceId;

    return next.handle().pipe(
      map((data) => ({
        statusCode,
        data,
        ...(traceId ? { traceId } : {}),
        timestamp: new Date().toISOString(),
      })),
    );
  }
}
