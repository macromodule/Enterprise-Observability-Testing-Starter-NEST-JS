import { NodeSDK } from '@opentelemetry/sdk-node';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-grpc';
import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node';
import { resourceFromAttributes } from '@opentelemetry/resources';
import {
  ATTR_SERVICE_NAME,
  ATTR_SERVICE_VERSION,
} from '@opentelemetry/semantic-conventions';
import {
  ParentBasedSampler,
  TraceIdRatioBasedSampler,
} from '@opentelemetry/sdk-trace-node';
import * as dotenv from 'dotenv';

dotenv.config();

const isProd = process.env.NODE_ENV === 'production';

const sdk = new NodeSDK({
  resource: resourceFromAttributes({
    [ATTR_SERVICE_NAME]:
      process.env.OTEL_SERVICE_NAME || 'enterprise-observability',
    [ATTR_SERVICE_VERSION]: process.env.npm_package_version || '1.0.0',
    'deployment.environment': process.env.NODE_ENV || 'development',
  }),

  // Export traces to the OTel Collector via gRPC
  // The Collector then fans out to Jaeger, Datadog, New Relic, etc.
  traceExporter: new OTLPTraceExporter({
    url: process.env.OTEL_EXPORTER_OTLP_ENDPOINT || 'http://localhost:4317',
  }),

  // Production: sample 20% of traces to avoid overwhelming backends
  // Development: capture 100% for full visibility
  sampler: isProd
    ? new ParentBasedSampler({ root: new TraceIdRatioBasedSampler(0.2) })
    : new ParentBasedSampler({ root: new TraceIdRatioBasedSampler(1.0) }),

  instrumentations: [
    getNodeAutoInstrumentations({
      // Disable noisy fs instrumentation
      '@opentelemetry/instrumentation-fs': { enabled: false },
      // Skip health & metrics polling from traces
      '@opentelemetry/instrumentation-http': {
        ignoreIncomingRequestHook: (req) => {
          const url = req.url ?? '';
          return url === '/metrics' || url.startsWith('/api/v1/health');
        },
      },
      // Auto-instrument PostgreSQL queries
      '@opentelemetry/instrumentation-pg': { enabled: true },
    }),
  ],
});

sdk.start();

console.log(
  `[OTel] SDK started. Exporting to: ${process.env.OTEL_EXPORTER_OTLP_ENDPOINT || 'http://localhost:4317'}`,
);

// Graceful shutdown: flush all in-flight spans before process exits
process.on('SIGTERM', async () => {
  try {
    await sdk.shutdown();
    console.log('[OTel] SDK shut down successfully.');
  } catch (err) {
    console.error('[OTel] Error shutting down SDK:', err);
  } finally {
    process.exit(0);
  }
});
