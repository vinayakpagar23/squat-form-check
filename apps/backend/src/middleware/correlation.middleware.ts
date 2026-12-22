import { randomUUID } from 'node:crypto';

import { REQUEST_ID_HEADER } from '@sfc/shared';
import type { RequestHandler } from 'express';

import { runWithContext } from '@/utils';

const VALID_REQUEST_ID = /^[A-Za-z0-9-]{8,64}$/;

export const correlation: RequestHandler = (req, res, next) => {
  const incoming = req.get(REQUEST_ID_HEADER);
  const requestId = incoming && VALID_REQUEST_ID.test(incoming) ? incoming : randomUUID();

  res.setHeader(REQUEST_ID_HEADER, requestId);
  runWithContext({ requestId }, next);
};
