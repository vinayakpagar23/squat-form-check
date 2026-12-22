import { ENV } from './env';

export const APP_CONFIG = {
  isProduction: ENV.NODE_ENV === 'production',
  isTest: ENV.NODE_ENV === 'test',
  version: ENV.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? 'dev',
  jsonBodyLimit: '1mb',
  shutdownTimeoutMs: 10_000,
} as const;
