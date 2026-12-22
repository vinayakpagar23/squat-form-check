import { ENV } from './env';

export const APP_CONFIG = {
  isProduction: ENV.NODE_ENV === 'production',
  isTest: ENV.NODE_ENV === 'test',
  version: ENV.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? 'dev',
  jsonBodyLimit: '1mb',
  shutdownTimeoutMs: 10_000,
  ai: {
    apiKey: ENV.GEMINI_API_KEY,
    model: ENV.GEMINI_MODEL,
    timeoutMs: ENV.GEMINI_TIMEOUT_MS,
  },
  assessmentsPerMinute: ENV.ASSESSMENTS_PER_MINUTE,
} as const;
