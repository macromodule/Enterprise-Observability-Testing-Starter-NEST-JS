import { z } from 'zod';

export const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),
  PORT: z.coerce.number().default(3000),
  API_PREFIX: z.string().default('api/v1'),
  ALLOWED_ORIGINS: z.string().default('*'),

  // Database
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),

  // OpenTelemetry
  OTEL_SERVICE_NAME: z.string().default('enterprise-observability'),
  OTEL_EXPORTER_OTLP_ENDPOINT: z.string().default('http://localhost:4317'),

  // Rate Limiting
  THROTTLE_TTL: z.coerce.number().default(60000),
  THROTTLE_LIMIT: z.coerce.number().default(100),

  // Swagger
  SWAGGER_ENABLED: z.coerce.boolean().default(false),
  SWAGGER_PATH: z.string().default('docs'),
  SWAGGER_TITLE: z.string().default('Enterprise Observability API'),
  SWAGGER_VERSION: z.string().default('1.0'),
});

export type EnvironmentVariables = z.infer<typeof envSchema>;

export function validateEnv(
  config: Record<string, unknown>,
): EnvironmentVariables {
  const result = envSchema.safeParse(config);
  if (!result.success) {
    // Zod v4 uses .issues, v3 uses .errors — support both
    const issues =
      (result.error as any).issues ?? (result.error as any).errors ?? [];
    const errorMsg = issues
      .map((e: any) => `[${e.path.join('.')}] ${e.message}`)
      .join(', ');
    throw new Error(
      `❌ Environment validation failed: ${errorMsg || result.error.message}`,
    );
  }
  return result.data;
}
