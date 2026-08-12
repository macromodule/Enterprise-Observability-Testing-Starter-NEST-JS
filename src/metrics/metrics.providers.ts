import {
  makeCounterProvider,
  makeHistogramProvider,
  makeGaugeProvider,
} from '@willsoto/nestjs-prometheus';

// ──────────────────────────────────────────────────────────────────────────────
// HTTP Request Metrics
// ──────────────────────────────────────────────────────────────────────────────

export const HTTP_REQUESTS_TOTAL = makeCounterProvider({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests received',
  labelNames: ['method', 'route', 'status_code'],
});

export const HTTP_REQUEST_DURATION = makeHistogramProvider({
  name: 'http_request_duration_seconds',
  help: 'HTTP request duration in seconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10],
});

export const HTTP_ERRORS_TOTAL = makeCounterProvider({
  name: 'http_errors_total',
  help: 'Total number of HTTP error responses (4xx and 5xx)',
  labelNames: ['method', 'route', 'status_code'],
});

// ──────────────────────────────────────────────────────────────────────────────
// Database Metrics
// ──────────────────────────────────────────────────────────────────────────────

export const DB_QUERY_DURATION = makeHistogramProvider({
  name: 'db_query_duration_seconds',
  help: 'Database query execution duration in seconds',
  labelNames: ['operation', 'table', 'status'],
  buckets: [0.001, 0.005, 0.01, 0.05, 0.1, 0.5, 1, 5],
});

// ──────────────────────────────────────────────────────────────────────────────
// Business Metrics
// ──────────────────────────────────────────────────────────────────────────────

export const ACTIVE_USERS_GAUGE = makeGaugeProvider({
  name: 'active_users_total',
  help: 'Total number of active users in the system',
});

export const METRIC_PROVIDERS = [
  HTTP_REQUESTS_TOTAL,
  HTTP_REQUEST_DURATION,
  HTTP_ERRORS_TOTAL,
  DB_QUERY_DURATION,
  ACTIVE_USERS_GAUGE,
];
