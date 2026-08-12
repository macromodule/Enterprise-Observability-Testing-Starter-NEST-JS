# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-08-12

### Added
- **OpenTelemetry SDK**: Distributed tracing with OTLP exporter, auto-instrumentation for HTTP, PostgreSQL, and Express, with ParentBased trace sampling.
- **OTel Collector Routing**: Configured OpenTelemetry Collector proxy routing to Jaeger locally and ready for Datadog, New Relic, and Honeycomb.
- **Prometheus Metrics**: High-performance HTTP request duration histograms, request/error counters, database query timers, and active user gauges via `@willsoto/nestjs-prometheus` and `prom-client`.
- **Pino Structured Logging**: Automatic trace context injection (`trace_id`, `span_id`) on every log line for direct correlation in monitoring tools.
- **Grafana Provisioning**: Auto-provisioned Prometheus data source and pre-configured NestJS Overview dashboard with 7 live monitoring panels.
- **Testcontainers E2E Testing**: Isolated E2E test suite running against real PostgreSQL Docker containers.
- **Drizzle ORM & PostgreSQL**: High-performance SQL builder with Drizzle Kit migrations and Faker.js database seeder.
- **Users Domain Module**: Reference CRUD implementation with fine-grained OTel manual spans and Prometheus metric timers.
- **CI/CD Pipelines**: Automated GitHub Actions workflows for linting, type-checking, unit testing, Testcontainers E2E tests, and remote database migrations.
