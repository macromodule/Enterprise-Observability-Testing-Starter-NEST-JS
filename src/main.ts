// ⚠️  CRITICAL: This must be the very first import.
// The OpenTelemetry SDK must initialize before NestJS (or any other module) loads
// to ensure auto-instrumentation patches HTTP, pg, and other libraries correctly.
import './tracing';

import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { Logger } from 'nestjs-pino';
import helmet from 'helmet';
import compression from 'compression';
import express from 'express';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { HttpMetricsInterceptor } from './metrics/http-metrics.interceptor';
import { MetricsService } from './metrics/metrics.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });

  // ── Pino as default logger ─────────────────────────────────────────────────
  app.useLogger(app.get(Logger));

  // ── Global API prefix ──────────────────────────────────────────────────────
  const apiPrefix = process.env.API_PREFIX || 'api/v1';
  app.setGlobalPrefix(apiPrefix, {
    exclude: ['metrics'],
  });

  // ── Security middleware ────────────────────────────────────────────────────
  app.use(helmet());
  app.use(compression());
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // ── CORS ───────────────────────────────────────────────────────────────────
  const allowedOrigins = process.env.ALLOWED_ORIGINS || '*';
  app.enableCors({
    origin:
      allowedOrigins === '*'
        ? true
        : allowedOrigins.split(',').map((o) => o.trim()),
    credentials: true,
  });

  // ── Global validation, transform, filters ─────────────────────────────────
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalInterceptors(
    new TransformInterceptor(),
    new HttpMetricsInterceptor(app.get(MetricsService)),
  );

  // ── Swagger / OpenAPI ──────────────────────────────────────────────────────
  const swaggerEnabled =
    process.env.SWAGGER_ENABLED === 'true' ||
    (process.env.NODE_ENV !== 'production' &&
      process.env.SWAGGER_ENABLED !== 'false');

  if (swaggerEnabled) {
    if (process.env.NODE_ENV === 'production') {
      console.warn(
        '⚠️  [SECURITY] Swagger is enabled in production! Disable SWAGGER_ENABLED in production.',
      );
    }
    const swaggerPath = process.env.SWAGGER_PATH || 'docs';
    const config = new DocumentBuilder()
      .setTitle(process.env.SWAGGER_TITLE || 'Enterprise Observability API')
      .setDescription(
        '🔭 Production-grade NestJS boilerplate with OpenTelemetry distributed tracing, Prometheus metrics, Pino structured logging, and Testcontainers E2E testing.',
      )
      .setVersion(process.env.SWAGGER_VERSION || '1.0')
      .addBearerAuth()
      .addTag('Users', 'User management CRUD operations')
      .addTag('Health', 'Infrastructure health checks')
      .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup(swaggerPath, app, document, {
      swaggerOptions: { persistAuthorization: true },
    });
    console.log(
      `📚 Swagger documentation available at: http://localhost:${process.env.PORT || 3000}/${swaggerPath}`,
    );
  }

  // ── Start ──────────────────────────────────────────────────────────────────
  const port = parseInt(process.env.PORT || '3000', 10);
  await app.listen(port);

  const logger = app.get(Logger);
  logger.log(
    `🚀 Application is running on: http://localhost:${port}/${apiPrefix}`,
  );
  logger.log(
    `🔭 OTel Collector endpoint: ${process.env.OTEL_EXPORTER_OTLP_ENDPOINT || 'http://localhost:4317'}`,
  );
  logger.log(
    `📊 Prometheus metrics available at: http://localhost:${port}/metrics`,
  );
  logger.log(
    `💚 Healthcheck available at: http://localhost:${port}/${apiPrefix}/health`,
  );
}

bootstrap();
