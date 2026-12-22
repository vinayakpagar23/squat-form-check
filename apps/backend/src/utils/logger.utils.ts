import { createLogger, format, transports } from 'winston';

import { APP_CONFIG, ENV } from '@/config';

import { getRequestContext } from './async-context.utils';

const REDACTED = '[redacted]';
const MAX_DEPTH = 5;
const SENSITIVE_KEY = /pass(word)?|secret|token|authorization|cookie|api[-_]?key/i;

export const sanitizeLogMeta = (value: unknown, depth = 0): unknown => {
  if (value instanceof Error) {
    return { name: value.name, message: value.message, stack: value.stack };
  }
  if (value === null || typeof value !== 'object') return value;
  if (depth >= MAX_DEPTH) return '[truncated]';
  if (Array.isArray(value)) return value.map((item) => sanitizeLogMeta(item, depth + 1));

  return Object.fromEntries(
    Object.entries(value).map(([key, item]) => [
      key,
      SENSITIVE_KEY.test(key) ? REDACTED : sanitizeLogMeta(item, depth + 1),
    ]),
  );
};

const enrich = format((info) => {
  for (const key of Object.keys(info)) {
    if (key !== 'level' && key !== 'message') {
      info[key] = SENSITIVE_KEY.test(key) ? REDACTED : sanitizeLogMeta(info[key]);
    }
  }
  const context = getRequestContext();
  if (context && info.requestId === undefined) info.requestId = context.requestId;
  return info;
});

const devFormat = format.printf(({ level, message, timestamp, ...meta }) => {
  const extra = Object.keys(meta).length > 0 ? ` ${JSON.stringify(meta)}` : '';
  return `${String(timestamp)} ${level} ${String(message)}${extra}`;
});

export const logger = createLogger({
  level: ENV.LOG_LEVEL,
  silent: APP_CONFIG.isTest,
  defaultMeta: { service: 'backend', version: APP_CONFIG.version },
  format: APP_CONFIG.isProduction
    ? format.combine(enrich(), format.timestamp(), format.json())
    : format.combine(
        enrich(),
        format.timestamp({ format: 'HH:mm:ss.SSS' }),
        format.colorize(),
        devFormat,
      ),
  transports: [new transports.Console()],
});
