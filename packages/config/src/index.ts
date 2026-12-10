import { z } from 'zod';

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  LOG_LEVEL: z.enum(['trace', 'debug', 'info', 'warn', 'error']).default('info'),

  WEB_PORT: z.coerce.number().default(3000),
  API_PORT: z.coerce.number().default(4000),
  API_GLOBAL_PREFIX: z.string().default('api'),
  API_DOCS_ENABLED: z.coerce.boolean().default(true),
  API_CORS_ORIGINS: z.string().default('http://localhost:3000'),

  DATABASE_URL: z.string().url(),
  POSTGRES_SSL: z.coerce.boolean().default(false),

  JWT_SECRET: z.string().min(32),
  JWT_EXPIRES_IN: z.string().default('900s'),
  REFRESH_TOKEN_SECRET: z.string().min(32),
  REFRESH_TOKEN_EXPIRES_IN: z.string().default('7d'),
  BCRYPT_ROUNDS: z.coerce.number().default(12),

  DEFAULT_TENANT_ID: z.string().uuid().default('00000000-0000-0000-0000-000000000000'),
  TENANT_RESOLVER_STRATEGY: z.enum(['hostname', 'header', 'subdomain']).default('hostname'),
  TENANT_HEADER_NAME: z.string().default('x-healthgrid-tenant'),

  SUPPORTED_LOCALES: z.string().default('en,bn'),
  FALLBACK_LOCALE: z.enum(['en', 'bn']).default('en'),

  DGHS_SHS_BASE_URL: z.string().url().optional(),
  DGHS_SHS_CLIENT_ID: z.string().optional(),
  DGHS_SHS_CLIENT_SECRET: z.string().optional(),
  DGHS_SHS_TIMEOUT_MS: z.coerce.number().default(15000),
  DGHS_ENV: z.enum(['sandbox', 'production']).default('sandbox'),

  SENTRY_DSN: z.string().url().optional(),
  OTEL_EXPORTER_OTLP_ENDPOINT: z.string().url().optional(),
});

export type AppConfig = z.infer<typeof schema>;

export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const parsed = schema.safeParse(env);
  if (!parsed.success) {
    // eslint-disable-next-line no-console
    console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
    throw new Error('Invalid environment configuration');
  }
  return parsed.data;
}
