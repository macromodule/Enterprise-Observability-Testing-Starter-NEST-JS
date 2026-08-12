export default () => ({
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '3000', 10),
  apiPrefix: process.env.API_PREFIX || 'api/v1',
  allowedOrigins: process.env.ALLOWED_ORIGINS || '*',
  database: {
    url:
      process.env.DATABASE_URL ||
      'postgresql://postgres:postgres@localhost:5432/observability_db',
  },
  otel: {
    serviceName: process.env.OTEL_SERVICE_NAME || 'enterprise-observability',
    exporterEndpoint:
      process.env.OTEL_EXPORTER_OTLP_ENDPOINT || 'http://localhost:4317',
  },
  throttle: {
    ttl: parseInt(process.env.THROTTLE_TTL || '60000', 10),
    limit: parseInt(process.env.THROTTLE_LIMIT || '100', 10),
  },
  swagger: {
    enabled:
      process.env.SWAGGER_ENABLED === 'true' ||
      (process.env.NODE_ENV !== 'production' &&
        process.env.SWAGGER_ENABLED !== 'false'),
    path: process.env.SWAGGER_PATH || 'docs',
    title: process.env.SWAGGER_TITLE || 'Enterprise Observability API',
    version: process.env.SWAGGER_VERSION || '1.0',
  },
});
