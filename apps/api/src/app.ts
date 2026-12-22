import { API_PREFIX } from '@sfc/shared';
import express, { type Express } from 'express';

import { apiRouter } from '@/api/routes';
import { APP_CONFIG, ENV } from '@/config';
import { correlation, errorHandler, notFound, requestLogger, security } from '@/middleware';

export const createApp = (): Express => {
  const app = express();

  app.set('trust proxy', ENV.TRUST_PROXY_HOPS);
  app.disable('x-powered-by');

  app.use(correlation, requestLogger, ...security);
  app.use(express.json({ limit: APP_CONFIG.jsonBodyLimit }));

  app.use(API_PREFIX, apiRouter);

  app.use(notFound);
  app.use(errorHandler);

  return app;
};
