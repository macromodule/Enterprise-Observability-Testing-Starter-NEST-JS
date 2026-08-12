import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { LoggerModule } from 'nestjs-pino';
import { trace } from '@opentelemetry/api';
import configuration from './config/configuration';
import { validateEnv } from './config/env.validation';
import { DatabaseModule } from './database/database.module';
import { TracingModule } from './tracing/tracing.module';
import { MetricsModule } from './metrics/metrics.module';
import { UsersModule } from './modules/users/users.module';
import { HealthModule } from './modules/health/health.module';

@Module({
  imports: [
    // ── Config ──────────────────────────────────────────────────────────────
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      validate: validateEnv,
    }),

    // ── Pino Structured Logging w/ OTel Trace Correlation ───────────────────
    LoggerModule.forRoot({
      pinoHttp: {
        level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
        transport:
          process.env.NODE_ENV !== 'production'
            ? {
                target: 'pino-pretty',
                options: { colorize: true, singleLine: false },
              }
            : undefined,
        // Inject trace_id + span_id from the active OTel span into every log line
        mixin() {
          const span = trace.getActiveSpan();
          if (!span) return {};
          const ctx = span.spanContext();
          return {
            trace_id: ctx.traceId,
            span_id: ctx.spanId,
          };
        },
        serializers: {
          req: (req) => ({
            method: req.method,
            url: req.url,
            correlationId: req.id,
          }),
          res: (res) => ({ statusCode: res.statusCode }),
        },
        autoLogging: {
          ignore: (req) =>
            req.url === '/metrics' ||
            Boolean(req.url?.startsWith('/api/v1/health')),
        },
      },
    }),

    // ── Rate Limiting ────────────────────────────────────────────────────────
    ThrottlerModule.forRoot([
      {
        ttl: parseInt(process.env.THROTTLE_TTL || '60000', 10),
        limit: parseInt(process.env.THROTTLE_LIMIT || '100', 10),
      },
    ]),

    // ── Core Infrastructure ──────────────────────────────────────────────────
    DatabaseModule,
    TracingModule,
    MetricsModule,

    // ── Feature Modules ──────────────────────────────────────────────────────
    UsersModule,
    HealthModule,
  ],
})
export class AppModule {}
