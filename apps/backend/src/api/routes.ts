import { API_ROUTES } from '@sfc/shared';
import { Router } from 'express';

import { assessmentsRouter } from './assessments/assessments.routes';
import { healthRouter } from './health/health.routes';
import { skillRouter } from './skill/skill.routes';

export const apiRouter = Router();

apiRouter.use(API_ROUTES.health, healthRouter);
apiRouter.use(API_ROUTES.skill, skillRouter);
apiRouter.use(API_ROUTES.assessments, assessmentsRouter);
