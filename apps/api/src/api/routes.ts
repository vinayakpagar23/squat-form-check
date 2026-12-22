import { API_ROUTES } from '@sfc/shared';
import { Router } from 'express';

import { healthRouter } from './health/health.routes';

export const apiRouter = Router();

apiRouter.use(API_ROUTES.health, healthRouter);
