import { ENV } from '@/config/env';

type TLevel = 'debug' | 'info' | 'warn' | 'error';

const ENABLED: Record<TLevel, boolean> = {
  debug: ENV.isDev,
  info: ENV.isDev,
  warn: true,
  error: true,
};

const emit = (level: TLevel, message: string, meta?: unknown): void => {
  if (!ENABLED[level]) return;
  console[level](`[${level}] ${message}`, ...(meta === undefined ? [] : [meta]));
};

export const logger = {
  debug: (message: string, meta?: unknown): void => emit('debug', message, meta),
  info: (message: string, meta?: unknown): void => emit('info', message, meta),
  warn: (message: string, meta?: unknown): void => emit('warn', message, meta),
  error: (message: string, meta?: unknown): void => emit('error', message, meta),
};
