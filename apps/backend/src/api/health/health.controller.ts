import type { THealthResponse } from '@sfc/shared';
import type { Request, Response } from 'express';

import { APP_CONFIG } from '@/config';

export const getHealth = (_req: Request, res: Response<THealthResponse>): void => {
  res.json({ status: 'ok', version: APP_CONFIG.version });
};
