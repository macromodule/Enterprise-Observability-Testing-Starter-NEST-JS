# 🔭 Enterprise Observability & Testing Starter

### Production-Ready NestJS Backend with OpenTelemetry, Prometheus, Pino, Jaeger, Grafana & Testcontainers

<div align="center">

[![CI Workflow](https://github.com/your-username/enterprise-observability/actions/workflows/ci.yml/badge.svg)](https://github.com/your-username/enterprise-observability/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/Node.js-v20+-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7+-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![NestJS](https://img.shields.io/badge/NestJS-11.x-E0234E?logo=nestjs&logoColor=white)](https://nestjs.com/)
[![OpenTelemetry](https://img.shields.io/badge/OpenTelemetry-Tracing-4D56EC?logo=opentelemetry&logoColor=white)](https://opentelemetry.io/)
[![Prometheus](https://img.shields.io/badge/Prometheus-Metrics-E6522C?logo=prometheus&logoColor=white)](https://prometheus.io/)
[![Grafana](https://img.shields.io/badge/Grafana-Dashboards-F46800?logo=grafana&logoColor=white)](https://grafana.com/)
[![Jaeger](https://img.shields.io/badge/Jaeger-Trace_UI-60D0E4?logo=jaeger&logoColor=black)](https://www.jaegertracing.io/)
[![Testcontainers](https://img.shields.io/badge/Testcontainers-Real_E2E-2A9D8F)](https://testcontainers.com/)
[![Drizzle ORM](https://img.shields.io/badge/Drizzle_ORM-0.45+-C5F74F?logo=drizzle&logoColor=black)](https://orm.drizzle.team/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org/)

<p align="center">
  A battle-tested, developer-first NestJS boilerplate designed around the philosophy that <b>observability is core infrastructure, not an afterthought</b>. Featuring vendor-neutral <b>OpenTelemetry</b> distributed tracing, automated <b>Prometheus</b> metrics, pre-provisioned <b>Grafana</b> dashboards, high-throughput <b>Pino</b> logging with trace correlation, and isolated <b>Testcontainers</b> E2E testing.
</p>

<p align="center">
  <b>Maintained with ❤️ by <a href="https://macromodule.com">Macromodule</a></b>
</p>

[Quickstart](#-30-second-quickstart) • [Architecture](#-observability-stack--architecture) • [Directory Hierarchy](#-directory-hierarchy) • [OpenTelemetry Guide](#-opentelemetry-distributed-tracing) • [Metrics & Grafana](#-prometheus-metrics--grafana-dashboards) • [Testcontainers E2E](#-testcontainers-e2e-testing) • [Add a Module Guide](#-step-by-step-how-to-add-a-new-domain-module)

---

</div>

## 📑 Table of Contents

- [🌟 Key Features & Highlights](#-key-features--highlights)
- [📊 Observability Paradigm: Vendor-Neutral OTel vs. Legacy APMs](#-observability-paradigm-vendor-neutral-otel-vs-legacy-apms)
- [⚡ 30-Second Quickstart](#-30-second-quickstart)
- [📦 1-Click Cloud Devcontainer & Codespaces](#-1-click-cloud-devcontainer--codespaces)
- [🐳 Docker Deployment & Multi-Stage Production Build](#-docker-deployment--multi-stage-production-build)
- [🧠 Core Services Explained: How the Stack Fits Together](#-core-services-explained-how-the-stack-fits-together)
- [🔭 Observability Stack & Architecture](#-observability-stack--architecture)
  - [Architecture & Data Flow](#architecture--data-flow)
  - [Unified Observability URLs & Credentials](#unified-observability-urls--credentials)
  - [Vendor-Neutral OTel Collector Pattern](#vendor-neutral-otel-collector-pattern)
- [📂 Directory Hierarchy](#-directory-hierarchy)
- [📡 OpenTelemetry Distributed Tracing](#-opentelemetry-distributed-tracing)
  - [Early SDK Bootstrap](#early-sdk-bootstrap)
  - [Manual Span Creation with `TracingService`](#manual-span-creation-with-tracingservice)
  - [Adaptive Trace Sampling](#adaptive-trace-sampling)
  - [Connecting to Cloud Backends (Datadog, New Relic, Honeycomb)](#connecting-to-cloud-backends)
- [📊 Prometheus Metrics & Grafana Dashboards](#-prometheus-metrics--grafana-dashboards)
  - [Standard Metric Providers](#standard-metric-providers)
  - [Automatic HTTP Metrics Interceptor](#automatic-http-metrics-interceptor)
  - [Pre-Built Grafana Dashboard Overview](#pre-built-grafana-dashboard-overview)
- [🪵 Structured Pino Logging with Trace Correlation](#-structured-pino-logging-with-trace-correlation)
- [📄 Generic Pagination, Sorting & Filtering](#-generic-pagination-sorting--filtering)
- [🧪 Testcontainers E2E Testing](#-testcontainers-e2e-testing)
  - [Why Testcontainers over Mocks?](#why-testcontainers-over-mocks)
  - [Test Suite Breakdown](#test-suite-breakdown)
  - [How Testcontainers Runs in CI](#how-testcontainers-runs-in-ci)
- [🛠️ Working with Drizzle ORM](#️-working-with-drizzle-orm)
  - [1. Defining Tables & Relations](#1-defining-tables--relations)
  - [2. Generating Migrations](#2-generating-migrations)
  - [3. Applying Migrations](#3-applying-migrations)
  - [4. Visualizing with Drizzle Studio](#4-visualizing-with-drizzle-studio)
  - [5. Seeding Realistic Mock Data](#5-seeding-realistic-mock-data)
- [🧩 Step-by-Step: How to Add a New Domain Module](#-step-by-step-how-to-add-a-new-domain-module)
- [📖 Interactive Swagger Documentation](#-interactive-swagger-documentation)
- [🛡️ Production Hardening & Security](#️-production-hardening--security)
- [🚀 CI/CD & Migration Deployment Pipeline](#-cicd--migration-deployment-pipeline)
- [⚙️ Environment Variables Reference](#️-environment-variables-reference)
- [📜 Available NPM Scripts](#-available-npm-scripts)
- [🤝 Contributing & License](#-contributing--license)

---

## 🌟 Key Features & Highlights

- **🔭 Vendor-Neutral OpenTelemetry**: Native OTLP exporter routing through an OpenTelemetry Collector. Zero code changes to switch between Jaeger, Datadog, New Relic, or Honeycomb.
- **📊 Pre-Wired Prometheus Metrics**: Complete HTTP request histograms, error rates, DB query execution timers, and active user gauges exposed automatically on `/metrics`.
- **📈 1-Click Grafana Dashboards**: Grafana boots with pre-provisioned Prometheus data sources and a comprehensive 7-panel NestJS Overview dashboard at `http://localhost:3001`.
- **🪵 Trace-Correlated Pino Logging**: Structured JSON logging with active `trace_id` and `span_id` automatically injected on every log line for instant jump-to-trace in Grafana Loki or Datadog.
- **🧪 Real E2E Testing with Testcontainers**: Runs integration test suites against real, ephemeral PostgreSQL Docker containers — catching database-level constraints and migration regressions that mock tests miss.
- **⚡ Zero-Overhead Drizzle ORM**: Native SQL query execution with pure TypeScript inference, zero binary engines, and zero cold starts.
- **🌱 Faker.js Database Seeder**: Generates realistic mock users with guaranteed unique email addresses in seconds.
- **📄 Standardized Pagination Engine**: Generic `PaginationQueryDto`, full-text ILIKE search, and structured response metadata (`totalItems`, `totalPages`, `hasNextPage`).
- **🛡️ Production Hardened**: Pre-configured with Helmet security headers, Gzip compression, CORS allow-lists, Throttler rate-limiting, and strict Zod runtime `.env` schema validation.
- **📦 1-Click Devcontainer**: Zero-configuration cloud development inside VS Code Remote Containers and GitHub Codespaces with all 6 observability ports forwarded.
- **🔄 Full GitHub Actions CI/CD**: Automated linting, build validation, unit test execution, Testcontainers E2E test execution, and remote database migrations.

---

## 📊 Observability Paradigm: Vendor-Neutral OTel vs. Legacy APMs

| Dimension             | Legacy APMs (Datadog Agent, New Relic SDK)        | Modern OpenTelemetry Architecture (This Starter)                |
| :-------------------- | :------------------------------------------------ | :-------------------------------------------------------------- |
| **Vendor Lock-in**    | High (proprietary SDKs hardcoded across codebase) | **Zero** (standard OTLP protocol decoupled from backend)        |
| **Backend Migration** | Massive refactoring across hundreds of files      | **Edit 4 lines in `otel-collector-config.yml`**                 |
| **Trace Sampling**    | Server-side billing surprises                     | **Adaptive ParentBased ratio sampling (20% prod, 100% dev)**    |
| **Local Development** | Mocked or disabled in local development           | **Instant local visualization via Jaeger & Prometheus**         |
| **Metrics Standard**  | Proprietary metric formats                        | **OpenMetrics / Prometheus industry standard**                  |
| **Log Correlation**   | Manual header injection                           | **Automatic `trace_id` & `span_id` injected on every Pino log** |

---

## ⚡ 30-Second Quickstart

### Prerequisites

- **Node.js**: v20.x or higher
- **Docker & Docker Compose**: Installed and running

### Step 1: Clone the Repository

```bash
git clone https://github.com/your-username/enterprise-observability.git
cd enterprise-observability
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Configure Environment

```bash
cp .env.example .env
```

_(The repository also includes a ready `.env` pre-configured with local Docker defaults)._

### Step 4: Boot Full Observability Stack

```bash
npm run docker:up
```

_Spins up PostgreSQL 16, OTel Collector, Jaeger UI, Prometheus, and Grafana simultaneously._

### Step 5: Run Migrations & Seed Sample Data

```bash
npm run db:generate
npm run db:migrate
npm run db:seed
```

### Step 6: Start Development Server

```bash
npm run start:dev
```

### 🎯 Instant Verification Links:

- 🌐 **API Base Endpoint**: [http://localhost:3000/api/v1](http://localhost:3000/api/v1)
- 📚 **Swagger Documentation**: [http://localhost:3000/docs](http://localhost:3000/docs)
- 💚 **Infrastructure Health Status**: [http://localhost:3000/api/v1/health](http://localhost:3000/api/v1/health)
- 📊 **Prometheus Raw Metrics**: [http://localhost:3000/metrics](http://localhost:3000/metrics)
- 🔭 **Jaeger Trace Explorer**: [http://localhost:16686](http://localhost:16686)
- 📈 **Grafana Dashboards**: [http://localhost:3001](http://localhost:3001) (`admin` / `admin`)
- 🗄️ **Drizzle Studio GUI**: Run `npm run db:studio` -> [https://local.drizzle.studio](https://local.drizzle.studio)

---

## 📦 1-Click Cloud Devcontainer & Codespaces

Develop entirely inside a cloud container without installing Node.js, PostgreSQL, Prometheus, Jaeger, or Grafana on your machine:

1. Click **Open in GitHub Codespaces** on GitHub, or
2. Open this folder in **VS Code** with the **Remote - Containers** extension and select **Reopen in Container**.
3. All 6 services, database tables, migrations, seed data, and VS Code linters will boot automatically!

---

## 🐳 Docker Deployment & Multi-Stage Production Build

### 1. Build the Production Docker Image

```bash
docker build -t enterprise-observability:latest .
```

### 2. Run Application Container

```bash
docker run -p 3000:3000 \
  --env-file .env \
  -e DATABASE_URL="postgresql://postgres:postgres@host.docker.internal:5432/observability_db" \
  -e OTEL_EXPORTER_OTLP_ENDPOINT="http://host.docker.internal:4317" \
  enterprise-observability:latest
```

---

## 🧠 Core Services Explained: How the Stack Fits Together

Understanding the four pillars of this boilerplate and their distinct responsibilities:

### 1. 📊 Prometheus — _The Metrics Engine & Time-Series Database_

- **What it does**: Gathers and indexes numerical operational metrics over time (counters, rates, latencies, gauges).
- **How it functions in this app**:
  1. The NestJS app tracks request counts (`http_requests_total`) and execution durations (`http_request_duration_seconds`).
  2. The application exposes these metrics in standard OpenMetrics text format on `http://localhost:3000/metrics`.
  3. Every 15 seconds, **Prometheus scrapes (pulls)** this endpoint and records the metrics in its ultra-fast time-series database.
- **Why it matters**: Tells you **high-level trends** such as _"Are we receiving 500 requests per second?"_, _"What is our error percentage?"_, and _"Is CPU or latency climbing?"_.
- **Local Web UI**: [http://localhost:9090](http://localhost:9090)

### 2. 🔭 Jaeger — _The Distributed Trace Explorer_

- **What it does**: Visualizes request lifecycles through deep, distributed waterfall timelines across microservices and async threads.
- **How it functions in this app**:
  1. When a client performs an action (e.g. `POST /api/v1/users`), OpenTelemetry creates a **Trace** assigned a globally unique `trace_id`.
  2. Nested operations (route handler execution, database queries, external HTTP calls) are recorded as child **Spans**.
  3. Spans are streamed over gRPC to the OpenTelemetry Collector, which forwards them directly to **Jaeger**.
  4. In Jaeger, developers inspect an interactive **waterfall chart** showing the exact millisecond cost of every query and function call.
- **Why it matters**: Prometheus tells you _that_ requests are slow; Jaeger shows you _why_ they are slow (e.g. _"The PostgreSQL INSERT query took 780ms out of an 800ms total request"_).
- **Local Web UI**: [http://localhost:16686](http://localhost:16686)

### 3. 📈 Grafana — _The Unified Real-Time Visualization Platform_

- **What it does**: The industry standard for creating dashboards, alerts, and multi-source analytics.
- **How it functions in this app**:
  1. Grafana connects to **Prometheus** as its pre-provisioned data source on startup.
  2. It renders the pre-configured **NestJS Overview Dashboard** with live metrics for P50/P95/P99 latency percentiles, error rates, throughput by route, and DB query execution times.
- **Why it matters**: Turns raw time-series numbers into intuitive visual dashboards for developers, team leads, and DevOps engineers.
- **Local Web UI**: [http://localhost:3001](http://localhost:3001) (`admin` / `admin`)

### 4. ⚡ Drizzle ORM — _The Zero-Overhead TypeScript SQL Engine_

- **What it does**: A lightweight Object-Relational Mapper (ORM) and SQL builder designed for maximum performance and pure TypeScript inference.
- **How it functions in this app**:
  1. Tables are defined in standard TypeScript (`src/database/schema/users.schema.ts`).
  2. **Drizzle Kit** generates clean SQL migration files (`npm run db:generate`) and applies them to PostgreSQL (`npm run db:migrate`).
  3. All database queries execute as native SQL with zero engine overhead (`<50ms` execution).
  4. **Drizzle Studio** provides a visual web manager (`npm run db:studio`) to search, edit, and inspect table records.
- **Why it matters**: Eliminates Prisma's heavy Rust binary engine cold-start latency while maintaining 100% type safety.
- **Visual Studio**: [https://local.drizzle.studio](https://local.drizzle.studio)

```
                       ┌──────────────────────────────────────────────┐
                       │             Client HTTP Request              │
                       └──────────────────────┬───────────────────────┘
                                              │
                                              ▼
               ┌──────────────────────────────────────────────────────────────┐
               │                NestJS Application Server                     │
               │                                                              │
               │  • Drizzle ORM: Executes native SQL queries on PostgreSQL 16 │
               │  • OpenTelemetry: Generates distributed spans with trace_id  │
               │  • Prometheus Interceptor: Exposes metrics on /metrics       │
               │  • Pino Logger: Injects active trace_id into JSON log lines  │
               └──────────────┬───────────────────────────────┬───────────────┘
                              │                               │
                      (Spans via OTLP)                 (Metrics Scrape)
                              │                               │
                              ▼                               ▼
               ┌──────────────────────────────┐ ┌─────────────────────────────┐
               │   OpenTelemetry Collector    │ │     Prometheus (9090)       │
               │   (Vendor-neutral proxy)     │ │  Time-series metric storage │
               └──────────────┬───────────────┘ └─────────────┬───────────────┘
                              │                               │
                              ▼                               ▼
               ┌──────────────────────────────┐ ┌─────────────────────────────┐
               │         Jaeger UI            │ │     Grafana Dashboard       │
               │     (localhost:16686)        │ │      (localhost:3001)       │
               │ Distributed trace waterfalls │ │ Real-time visual monitoring │
               └──────────────────────────────┘ └─────────────────────────────┘
```

---

## 🔭 Observability Stack & Architecture

### Architecture & Data Flow

```
[ Client Request ] ────> [ Helmet / Compression / CORS ]
                                      │
                                      ▼
                      [ Global HttpMetricsInterceptor ] ──► [ Prometheus /metrics ]
                                      │                              │
                                      ▼                              ▼
                          [ NestJS Controller ]                [ Grafana:3001 ]
                                      │
                                      ▼
                      [ UsersService / TracingService ]
                         │                        │
                    (OTel Span)              (DB Timer)
                         │                        │
                         ▼                        ▼
               [ OTel Node SDK ]          [ Prometheus Metrics ]
                         │
                         ▼ (OTLP gRPC :4317)
               [ OTel Collector ]
                         │
            ┌────────────┴────────────┐
            ▼                         ▼
      [ Jaeger UI ]          [ Cloud Backends ]
     (localhost:16686)     (Datadog / New Relic)
```

### Unified Observability URLs & Credentials

| Service                    | Local URL                                                                  | Default Credentials | Purpose                                    |
| :------------------------- | :------------------------------------------------------------------------- | :------------------ | :----------------------------------------- |
| **NestJS API**             | [http://localhost:3000/api/v1](http://localhost:3000/api/v1)               | —                   | Application REST endpoints                 |
| **Swagger UI**             | [http://localhost:3000/docs](http://localhost:3000/docs)                   | —                   | Interactive OpenAPI 3.0 documentation      |
| **Health Check**           | [http://localhost:3000/api/v1/health](http://localhost:3000/api/v1/health) | —                   | PostgreSQL infrastructure health check     |
| **Prometheus Raw Metrics** | [http://localhost:3000/metrics](http://localhost:3000/metrics)             | —                   | Scraped by Prometheus every 15s            |
| **Jaeger Trace Explorer**  | [http://localhost:16686](http://localhost:16686)                           | —                   | Distributed trace waterfall visualization  |
| **Prometheus Web UI**      | [http://localhost:9090](http://localhost:9090)                             | —                   | PromQL query editor and targets status     |
| **Grafana Dashboards**     | [http://localhost:3001](http://localhost:3001)                             | `admin` / `admin`   | Pre-built NestJS live monitoring dashboard |

---

### Vendor-Neutral OTel Collector Pattern

Rather than tying application code to vendor-specific SDKs (e.g. `dd-trace`), the NestJS application emits standard **OTLP** (OpenTelemetry Protocol) traces to the local OpenTelemetry Collector running on port `4317`.

The Collector handles batching, resource attribution, and routing. Switching from local Jaeger to Datadog requires **zero code changes in the NestJS application** — only updating `otel-collector-config.yml`:

```yaml
# otel-collector-config.yml
exporters:
  # Local Jaeger (default, always active)
  otlp/jaeger:
    endpoint: jaeger:14250
    tls: { insecure: true }

  # Cloud: Datadog
  datadog:
    api:
      key: ${DD_API_KEY}
      site: datadoghq.com

  # Cloud: New Relic
  otlp/newrelic:
    endpoint: otlp.nr-data.net:4317
    headers:
      api-key: ${NEW_RELIC_LICENSE_KEY}
```

---

## 📂 Directory Hierarchy

```
enterprise-observability/
├── .devcontainer/                         # 1-Click VS Code & GitHub Codespaces cloud dev environment
│   ├── devcontainer.json                  # Devcontainer extensions, settings & port forwardings
│   └── docker-compose.devcontainer.yml    # 6-service cloud container network
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug_report.md                  # Structured bug report template
│   │   └── feature_request.md             # Feature request proposal template
│   ├── workflows/
│   │   ├── ci.yml                         # Automated lint, build, unit test & Testcontainers CI
│   │   └── db-migrate.yml                 # Automated remote DB migration deployment workflow
│   ├── dependabot.yml                     # Automated weekly npm & monthly Actions security updates
│   └── pull_request_template.md           # PR verification checklist template
├── grafana/
│   └── provisioning/
│       ├── dashboards/
│       │   ├── dashboard-provider.yml     # Auto-provisioning provider for dashboards
│       │   └── nestjs-overview.json       # Pre-configured 7-panel NestJS live monitoring dashboard
│       └── datasources/
│           └── prometheus.yml             # Auto-provisioning Prometheus as default data source
├── src/
│   ├── common/                            # Shared reusable cross-cutting utilities
│   │   ├── dto/
│   │   │   ├── pagination.dto.ts          # Generic PaginationQueryDto (page, limit, search, sort)
│   │   │   └── paginated-response.dto.ts  # Generic PaginatedResponseDto & PaginationMetaDto
│   │   ├── filters/
│   │   │   ├── http-exception.filter.ts   # Standardized error filter injecting trace_id on errors
│   │   │   └── http-exception.filter.spec.ts
│   │   └── interceptors/
│   │       └── transform.interceptor.ts   # Standard JSON response wrapper with traceId injection
│   ├── config/                            # Type-safe configuration & Zod validation
│   │   ├── configuration.ts               # Typed configuration loader
│   │   └── env.validation.ts              # Strict Zod schema for runtime .env validation
│   ├── database/                          # Drizzle ORM infrastructure
│   │   ├── schema/
│   │   │   ├── index.ts                   # Schema barrel export & relational definitions
│   │   │   └── users.schema.ts            # Users table schema with indexes
│   │   ├── migrations/                    # Auto-generated SQL migration files
│   │   ├── database.module.ts             # Global NestJS provider for Drizzle client
│   │   ├── database.service.ts            # Connection pool & health ping provider
│   │   ├── migrate.ts                     # Programmatic migration runner for CI/CD
│   │   └── seed.ts                        # Realistic mock data seeder using Faker.js
│   ├── metrics/                           # Prometheus metrics layer
│   │   ├── http-metrics.interceptor.ts    # Global HTTP latency, count & error auto-recorder
│   │   ├── metrics.module.ts              # Global Prometheus module registration
│   │   ├── metrics.providers.ts           # 5 metric providers (requests, duration, errors, DB, users)
│   │   ├── metrics.service.ts             # Programmatic helper for metrics & timers
│   │   └── metrics.service.spec.ts
│   ├── modules/                           # Domain business modules
│   │   ├── health/                        # System health check (PostgreSQL)
│   │   │   ├── health.controller.ts
│   │   │   ├── health.controller.spec.ts
│   │   │   └── health.module.ts
│   │   └── users/                         # Reference CRUD domain module
│   │       ├── dto/
│   │       │   ├── create-user.dto.ts     # User creation payload validation
│   │       │   └── update-user.dto.ts     # User update payload validation
│   │       ├── users.controller.ts        # REST endpoints with Swagger & pagination
│   │       ├── users.service.ts           # Business logic, Drizzle queries, OTel spans & DB timers
│   │       ├── users.service.spec.ts
│   │       └── users.module.ts
│   ├── tracing/                           # OpenTelemetry tracing helpers
│   │   ├── tracing.module.ts              # Global Tracing provider module
│   │   ├── tracing.service.ts             # Manual span helpers & active trace_id context retrieval
│   │   └── tracing.service.spec.ts
│   ├── app.module.ts                      # Root NestJS application module (Pino OTel mixin)
│   ├── main.ts                            # Bootstrap: early OTel import, Helmet, CORS, Swagger
│   └── tracing.ts                         # Early OTel SDK initialization (loaded before NestFactory)
├── test/
│   ├── setup/
│   │   └── containers.ts                  # Testcontainers lifecycle manager (ephemeral PostgreSQL)
│   ├── jest-e2e.json                      # E2E Jest configuration (120s timeout for containers)
│   └── users.e2e-spec.ts                  # 15 real E2E integration test cases without mocks
├── .dockerignore                          # Docker build context optimization exclusions
├── .env.example                           # Documented environment variables template
├── .env                                   # Local development environment configuration
├── .eslintrc.js / eslint.config.mjs       # ESLint rules configuration
├── .gitignore                             # Git ignore rules for node_modules, dist, .env
├── .prettierrc                            # Prettier code formatting rules
├── Dockerfile                             # Multi-stage production build Dockerfile (non-root)
├── docker-compose.yml                     # 5-service local observability platform (Postgres, OTel, Jaeger, Prometheus, Grafana)
├── drizzle.config.ts                      # Drizzle Kit CLI configuration
├── nest-cli.json                          # NestJS CLI compiler configuration
├── otel-collector-config.yml              # OpenTelemetry Collector routing configuration
├── package.json                           # Scripts and project dependencies
├── prometheus.yml                         # Prometheus scrape target configuration
├── tsconfig.json                          # TypeScript compiler configuration with path aliases
├── CHANGELOG.md                           # Version history following Keep a Changelog
├── CONTRIBUTING.md                        # Open-source contribution guidelines
└── LICENSE                                # MIT License
```

---

## 📡 OpenTelemetry Distributed Tracing

### Early SDK Bootstrap

OpenTelemetry auto-instrumentation works by monkey-patching core Node.js modules (`http`, `https`, `net`, `pg`). For this to work, `tracing.ts` **must execute before any other module is imported**:

```typescript
// src/main.ts
import './tracing'; // ⚠️ Must be the very first import

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
// ...
```

### Manual Span Creation with `TracingService`

Inject `TracingService` into any service to create fine-grained custom spans and attach domain attributes:

```typescript
@Injectable()
export class UsersService {
  constructor(
    private readonly tracingService: TracingService,
    private readonly metricsService: MetricsService,
  ) {}

  async create(dto: CreateUserDto) {
    return this.tracingService.withSpan('users.create', async (span) => {
      span.setAttribute('user.email', dto.email);

      const [user] = await this.db.insert(users).values(dto).returning();

      span.setAttribute('user.id', user.id);
      return user;
    });
  }
}
```

### Adaptive Trace Sampling

To prevent telemetry overhead from impacting high-throughput production workloads, the starter uses adaptive sampling:

- **Development (`NODE_ENV=development`)**: **100% sampling** — every request is captured for debugging.
- **Production (`NODE_ENV=production`)**: **20% ParentBased sampling** (`TraceIdRatioBasedSampler(0.2)`) with root-trace propagation.

---

## 📊 Prometheus Metrics & Grafana Dashboards

### Standard Metric Providers

The application exposes the following pre-configured Prometheus metrics:

| Metric Name                     | Type      | Labels                           | Description                              |
| :------------------------------ | :-------- | :------------------------------- | :--------------------------------------- |
| `http_requests_total`           | Counter   | `method`, `route`, `status_code` | Total HTTP requests handled              |
| `http_request_duration_seconds` | Histogram | `method`, `route`, `status_code` | Request latency buckets (5ms to 10s)     |
| `http_errors_total`             | Counter   | `method`, `route`, `status_code` | 4xx and 5xx error counter                |
| `db_query_duration_seconds`     | Histogram | `operation`, `table`, `status`   | Drizzle query execution time (1ms to 5s) |
| `active_users_total`            | Gauge     | —                                | Business metric: active user count       |

### Automatic HTTP Metrics Interceptor

The global [`HttpMetricsInterceptor`](src/metrics/http-metrics.interceptor.ts) captures every incoming request, measures total execution time, extracts normalized route paths (e.g. `/api/v1/users/:id`), and records duration and counters without requiring manual decorators on controllers.

### Pre-Built Grafana Dashboard Overview

When you open [http://localhost:3001](http://localhost:3001), navigate to **Dashboards → NestJS → NestJS Enterprise Observability**:

1. **Total Requests (5m)**: Request volume single-stat panel with traffic warning thresholds.
2. **Error Rate (%)**: Calculated percentage `sum(http_errors) / sum(http_requests) * 100`.
3. **P95 Latency (ms)**: 95th-percentile response time computed using `histogram_quantile`.
4. **Active Users**: Real-time business gauge.
5. **HTTP Request Rate by Route**: Multi-series throughput graph broken down by `GET /api/v1/users`, `POST /api/v1/users`, etc.
6. **Latency Percentiles (P50, P95, P99)**: Visual latency distribution over time.
7. **DB Query Duration (P95) by Operation**: Database performance breakdown by `select`, `insert`, `update`, `delete`.

---

## 🪵 Structured Pino Logging with Trace Correlation

Every log statement produced by `Logger` in `nestjs-pino` automatically includes the current OpenTelemetry `trace_id` and `span_id`:

```json
{
  "level": "info",
  "time": 1723472400000,
  "pid": 1234,
  "hostname": "api-server",
  "context": "UsersService",
  "trace_id": "4bf92f3577b34da6a3ce929d0e0e4736",
  "span_id": "00f067aa0ba902b7",
  "msg": "Created user: a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11"
}
```

Copy the `trace_id` from your log output, paste it into the **Jaeger UI search box**, and immediately see the exact distributed trace that produced the log!

---

## 📄 Generic Pagination, Sorting & Filtering

Standardized pagination is built into [src/common/dto/pagination.dto.ts](src/common/dto/pagination.dto.ts).

### Example Query Request:

```http
GET /api/v1/users?page=1&limit=10&sortBy=createdAt&sortOrder=desc&search=Alice
```

### Standardized Paginated JSON Response:

```json
{
  "statusCode": 200,
  "data": {
    "data": [
      {
        "id": "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11",
        "name": "Alice Johnson",
        "email": "alice@example.com",
        "bio": "Senior Backend Engineer",
        "isActive": true,
        "createdAt": "2026-08-12T10:00:00.000Z",
        "updatedAt": "2026-08-12T10:00:00.000Z"
      }
    ],
    "meta": {
      "page": 1,
      "limit": 10,
      "totalItems": 45,
      "totalPages": 5,
      "hasNextPage": true,
      "hasPreviousPage": false
    }
  },
  "traceId": "4bf92f3577b34da6a3ce929d0e0e4736",
  "timestamp": "2026-08-12T11:45:00.000Z"
}
```

---

## 🧪 Testcontainers E2E Testing

### Why Testcontainers over Mocks?

Unit tests with mocked database repositories cannot catch:

- SQL syntax errors in custom queries
- Foreign key and unique constraint violations
- Migration schema drift between environments
- Connection pool exhaustion under concurrency

**Testcontainers** programmatically boots a real, disposable `postgres:16-alpine` Docker container inside Jest's `beforeAll` lifecycle, applies all Drizzle migrations, runs the E2E suite, and tears the container down cleanly:

```typescript
// test/users.e2e-spec.ts
beforeAll(async () => {
  await startContainers(); // Real PostgreSQL Docker container
  await runMigrations(); // Apply latest Drizzle schema

  const module = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();
  app = module.createNestApplication();
  await app.init();
}, 90_000);
```

### Test Suite Breakdown

| Suite                           | Test Cases | What It Tests                                                                                                                      |
| :------------------------------ | :--------: | :--------------------------------------------------------------------------------------------------------------------------------- |
| `tracing.service.spec.ts`       |     5      | `startSpan`, `withSpan` async context, exception recording, active trace/span ID extraction                                        |
| `metrics.service.spec.ts`       |     6      | HTTP request recording, latency observation, error counter increments, DB timers, active users gauge                               |
| `health.controller.spec.ts`     |     3      | Healthy state (`200 OK`), degraded state (`503 Service Unavailable`), uptime reporting                                             |
| `http-exception.filter.spec.ts` |     3      | Status code mapping, trace ID injection, 500 fallback error formatting                                                             |
| `users.service.spec.ts`         |     6      | User creation (conflict, success), findOne (found, not found), remove, metrics recording                                           |
| **`users.e2e-spec.ts`**         |   **15**   | Real PostgreSQL database writes, unique constraint conflicts, pagination, search, ID retrieval, patch, delete, `/metrics` endpoint |

### Running E2E Tests

```bash
# Run real E2E tests against live Docker PostgreSQL container
npm run test:e2e
```

---

## 🛠️ Working with Drizzle ORM

### 1. Defining Tables & Relations

Create schema files inside `src/database/schema/`:

```typescript
// src/database/schema/products.schema.ts
import {
  pgTable,
  uuid,
  varchar,
  integer,
  timestamp,
  boolean,
  index,
} from 'drizzle-orm/pg-core';

export const products = pgTable(
  'products',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    name: varchar('name', { length: 255 }).notNull(),
    priceInCents: integer('price_in_cents').notNull(),
    isAvailable: boolean('is_available').default(true).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    nameIdx: index('products_name_idx').on(table.name),
  }),
);

export type Product = typeof products.$inferSelect;
export type NewProduct = typeof products.$inferInsert;
```

Export your new table from `src/database/schema/index.ts`:

```typescript
export * from './users.schema';
export * from './products.schema'; // Add your schema export
```

### 2. Generating Migrations

```bash
npm run db:generate
```

### 3. Applying Migrations

```bash
npm run db:migrate
```

### 4. Visualizing with Drizzle Studio

```bash
npm run db:studio
```

Navigate to [https://local.drizzle.studio](https://local.drizzle.studio) to view, search, and edit records.

### 5. Seeding Realistic Mock Data

```bash
npm run db:seed
```

---

## 🧩 Step-by-Step: How to Add a New Domain Module

Follow this 4-step blueprint to add a new domain module (e.g. `Articles`):

### Step 1: Define Drizzle Schema

`src/database/schema/articles.schema.ts`:

```typescript
import { pgTable, uuid, varchar, text, timestamp } from 'drizzle-orm/pg-core';

export const articles = pgTable('articles', {
  id: uuid('id').defaultRandom().primaryKey(),
  title: varchar('title', { length: 255 }).notNull(),
  body: text('body').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export type Article = typeof articles.$inferSelect;
export type NewArticle = typeof articles.$inferInsert;
```

Generate and apply migrations:

```bash
npm run db:generate
npm run db:migrate
```

### Step 2: Create DTOs

`src/modules/articles/dto/create-article.dto.ts`:

```typescript
import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class CreateArticleDto {
  @ApiProperty({ example: 'Observability in Modern NestJS' })
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  title: string;

  @ApiProperty({ example: 'Full article body goes here...' })
  @IsString()
  @IsNotEmpty()
  body: string;
}
```

### Step 3: Create Service with Tracing & DB Metrics

`src/modules/articles/articles.service.ts`:

```typescript
import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { DRIZZLE_DB, DrizzleDb } from '../../database/database.service';
import { articles } from '../../database/schema';
import { TracingService } from '../../tracing/tracing.service';
import { MetricsService } from '../../metrics/metrics.service';
import { CreateArticleDto } from './dto/create-article.dto';

@Injectable()
export class ArticlesService {
  constructor(
    @Inject(DRIZZLE_DB) private readonly db: DrizzleDb,
    private readonly tracingService: TracingService,
    private readonly metricsService: MetricsService,
  ) {}

  async create(dto: CreateArticleDto) {
    return this.tracingService.withSpan('articles.create', async (span) => {
      span.setAttribute('article.title', dto.title);

      const end = this.metricsService.startDbTimer('insert', 'articles');
      const [article] = await this.db.insert(articles).values(dto).returning();
      this.metricsService.endDbTimer(end, 'success');

      return article;
    });
  }

  async findOne(id: string) {
    return this.tracingService.withSpan('articles.findOne', async (span) => {
      span.setAttribute('article.id', id);

      const end = this.metricsService.startDbTimer('select', 'articles');
      const article = await this.db.query.articles.findFirst({
        where: eq(articles.id, id),
      });
      this.metricsService.endDbTimer(end, article ? 'success' : 'error');

      if (!article) throw new NotFoundException(`Article ${id} not found`);
      return article;
    });
  }
}
```

### Step 4: Create Controller & Module

`src/modules/articles/articles.controller.ts`:

```typescript
import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { ArticlesService } from './articles.service';
import { CreateArticleDto } from './dto/create-article.dto';

@ApiTags('Articles')
@Controller('articles')
export class ArticlesController {
  constructor(private readonly articlesService: ArticlesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new article' })
  create(@Body() dto: CreateArticleDto) {
    return this.articlesService.create(dto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get article by ID' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.articlesService.findOne(id);
  }
}
```

Register `ArticlesModule` in `src/app.module.ts`.

---

## 📖 Interactive Swagger Documentation

OpenAPI 3.0 documentation is auto-generated and available at:

```
http://localhost:3000/docs
```

Features included:

- Full OpenAPI 3.0 interactive playground
- Schema validation models and example payloads
- Bearer token authentication support
- Auto-disabled in production (`SWAGGER_ENABLED=false`)

---

## 🛡️ Production Hardening & Security

- **Helmet**: 15+ secure HTTP response headers enabled by default.
- **Compression**: Gzip/Deflate payload compression reduces transfer sizes by up to 70%.
- **Rate Limiting**: `@nestjs/throttler` protects against brute-force attacks (100 req / 60s per IP).
- **CORS Allow-List**: Configurable `ALLOWED_ORIGINS` variable (defaults to `*` in dev, restrict in prod).
- **Body Payload Limit**: Strict 10MB JSON body limit to prevent memory exhaustion attacks.
- **Zod Runtime Config Validation**: Fails fast at startup if critical variables like `DATABASE_URL` are missing.

---

## 🚀 CI/CD & Migration Deployment Pipeline

### 1. Continuous Integration (`.github/workflows/ci.yml`)

Runs automatically on every Pull Request or Push to `main`:

- Checks out code and installs dependencies using npm cache.
- Runs ESLint and Prettier code quality checks.
- Validates Drizzle schema generation (`drizzle-kit generate`).
- Runs unit test suite with coverage report.
- Executes full Testcontainers E2E test suite against live Docker PostgreSQL containers.

### 2. Database Migration Pipeline (`.github/workflows/db-migrate.yml`)

- Triggers on merges to `main` touching `schema/**` or `migrations/**`.
- Supports manual deployment (`workflow_dispatch`) with environment selection (`staging` or `production`).

### 3. Dependency Security (`.github/dependabot.yml`)

- **Weekly**: Scans npm dependencies for updates and opens automated PRs.
- **Monthly**: Scans GitHub Actions versions for updates.

---

## ⚙️ Environment Variables Reference

| Variable                      | Default Value                                                    | Description                                            |
| :---------------------------- | :--------------------------------------------------------------- | :----------------------------------------------------- |
| `NODE_ENV`                    | `development`                                                    | Environment mode (`development`, `production`, `test`) |
| `PORT`                        | `3000`                                                           | HTTP port                                              |
| `API_PREFIX`                  | `api/v1`                                                         | Global route prefix                                    |
| `ALLOWED_ORIGINS`             | `*`                                                              | Comma-separated CORS whitelist                         |
| `DATABASE_URL`                | `postgresql://postgres:postgres@localhost:5432/observability_db` | PostgreSQL connection string                           |
| `OTEL_SERVICE_NAME`           | `enterprise-observability`                                       | Service identifier reported in traces                  |
| `OTEL_EXPORTER_OTLP_ENDPOINT` | `http://localhost:4317`                                          | OTel Collector gRPC receiver endpoint                  |
| `THROTTLE_TTL`                | `60000`                                                          | Rate limiter window in milliseconds                    |
| `THROTTLE_LIMIT`              | `100`                                                            | Max requests allowed per window                        |
| `SWAGGER_ENABLED`             | `true` (dev) / `false` (prod)                                    | Toggle Swagger UI at `/docs`                           |
| `SWAGGER_PATH`                | `docs`                                                           | Swagger endpoint path                                  |

---

## 📜 Available NPM Scripts

| Command                | Description                                                       |
| :--------------------- | :---------------------------------------------------------------- |
| `npm run start:dev`    | Starts NestJS development server with hot-reload                  |
| `npm run build`        | Compiles TypeScript into the `dist/` directory                    |
| `npm run start:prod`   | Runs compiled production application                              |
| `npm run docker:up`    | Boots PostgreSQL, OTel Collector, Jaeger, Prometheus, and Grafana |
| `npm run docker:down`  | Stops and removes observability Docker containers                 |
| `npm run docker:logs`  | Streams live logs from all Docker containers                      |
| `npm run docker:reset` | Tears down containers and purges all persistent data volumes      |
| `npm run db:generate`  | Generates SQL migration files from Drizzle schemas                |
| `npm run db:migrate`   | Applies pending migrations to PostgreSQL                          |
| `npm run db:seed`      | Populates database with realistic mock users via Faker.js         |
| `npm run db:studio`    | Launches visual Drizzle Studio web interface                      |
| `npm test`             | Runs Jest unit test suite                                         |
| `npm run test:e2e`     | Runs E2E integration test suite with Testcontainers               |
| `npm run test:cov`     | Generates test coverage report                                    |
| `npm run lint`         | Runs ESLint with automated fixes                                  |
| `npm run format`       | Formats all code with Prettier                                    |

---

## 🤝 Contributing & License

Contributions are always welcome! Check out our [CONTRIBUTING.md](CONTRIBUTING.md) to get started.

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

---

<p align="center">
  Built with ❤️ by the team at <a href="https://macromodule.com"><b>Macromodule</b></a>.<br>
  <i>Empowering modern engineering teams with scalable, production-grade backend architecture.</i>
</p>
