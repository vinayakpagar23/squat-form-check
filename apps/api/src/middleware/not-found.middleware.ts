import type { RequestHandler } from 'express';

import { NotFoundError } from '@/utils';

export const notFound: RequestHandler = (_req, _res, next) => {
  next(new NotFoundError('Route not found.'));
};
