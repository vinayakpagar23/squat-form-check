import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';

import { APP_CONFIG } from '@/config';
import { RateLimitedError } from '@/utils';

import { postAssessment } from './assessments.controller';

// Kept in memory, so on serverless each instance counts on its own. Good enough to stop one
// visitor draining the free AI quota.
const limiter = rateLimit({
  windowMs: 60_000,
  limit: APP_CONFIG.assessmentsPerMinute,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: (_req, _res, next) => next(new RateLimitedError()),
});

export const assessmentsRouter = Router();

assessmentsRouter.post('/', limiter, postAssessment);
