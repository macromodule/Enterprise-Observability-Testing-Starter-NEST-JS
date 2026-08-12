import { Injectable, Logger } from '@nestjs/common';
import {
  context,
  trace,
  Span,
  SpanStatusCode,
  Attributes,
} from '@opentelemetry/api';

@Injectable()
export class TracingService {
  private readonly logger = new Logger(TracingService.name);
  private readonly tracer = trace.getTracer('enterprise-observability');

  /**
   * Creates and immediately starts a span.
   * The caller is responsible for ending the span.
   */
  startSpan(name: string, attributes?: Attributes): Span {
    return this.tracer.startSpan(name, { attributes });
  }

  /**
   * Wraps an async function in a span, automatically handling success/error status.
   * The span is ended automatically when the function resolves or rejects.
   */
  async withSpan<T>(
    name: string,
    fn: (span: Span) => Promise<T>,
    attributes?: Attributes,
  ): Promise<T> {
    return this.tracer.startActiveSpan(
      name,
      { attributes },
      async (span: Span) => {
        try {
          const result = await fn(span);
          span.setStatus({ code: SpanStatusCode.OK });
          return result;
        } catch (error: any) {
          span.setStatus({
            code: SpanStatusCode.ERROR,
            message: error?.message,
          });
          span.recordException(error);
          throw error;
        } finally {
          span.end();
        }
      },
    );
  }

  /**
   * Returns the trace ID of the currently active span.
   * Useful for injecting trace_id into HTTP responses or log fields.
   */
  getCurrentTraceId(): string | undefined {
    const span = trace.getActiveSpan();
    if (!span) return undefined;
    const ctx = span.spanContext();
    return ctx.traceId === '00000000000000000000000000000000'
      ? undefined
      : ctx.traceId;
  }

  /**
   * Returns the span ID of the currently active span.
   */
  getCurrentSpanId(): string | undefined {
    return trace.getActiveSpan()?.spanContext().spanId;
  }

  /**
   * Returns the active OTel context for propagating trace across async boundaries.
   */
  getActiveContext() {
    return context.active();
  }
}
