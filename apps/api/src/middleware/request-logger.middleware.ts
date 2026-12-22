import { API_PREFIX, API_ROUTES } from '@sfc/shared';
import type { RequestHandler } from 'express';

import { getRequestContext, logger } from '@/utils';

const QUIET_PATHS = new Set([`${API_PREFIX}${API_ROUTES.health}`]);

export const requestLogger: RequestHandler = (req, res, next) => {
  const startedAt = performance.now();
  const requestId = getRequestContext()?.requestId;
  // Read now: routers rewrite req.path while the request is handled.
  const { method, path } = req;

  res.on('finish', () => {
    const meta = {
      requestId,
      method,
      path,
      status: res.statusCode,
      durationMs: Math.round(performance.now() - startedAt),
    };

    if (res.statusCode >= 400) logger.warn('request', meta);
    else if (QUIET_PATHS.has(path)) logger.debug('request', meta);
    else logger.info('request', meta);
  });

  next();
};
