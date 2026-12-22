import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  LOG_LEVEL: z.enum(['error', 'warn', 'info', 'debug']).default('info'),
  // Number of proxies in front of the app; Vercel adds one.
  TRUST_PROXY_HOPS: z.coerce.number().int().min(0).max(5).default(0),
  VERCEL_GIT_COMMIT_SHA: z.string().optional(),
  // Free key from Google AI Studio. Without it, feedback is written from the rule files alone.
  GEMINI_API_KEY: z.string().min(10).optional(),
  // "-latest" follows Google's current model, so a retired version name can't break the app.
  GEMINI_MODEL: z.string().min(1).default('gemini-flash-lite-latest'),
  GEMINI_TIMEOUT_MS: z.coerce.number().int().min(1000).max(25_000).default(20_000),
  // Assessments per minute from one address. Each one may use the free AI quota.
  ASSESSMENTS_PER_MINUTE: z.coerce.number().int().min(1).max(600).default(10),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  throw new Error(`Invalid environment variables:\n${z.prettifyError(parsed.error)}`);
}

export const ENV = parsed.data;
