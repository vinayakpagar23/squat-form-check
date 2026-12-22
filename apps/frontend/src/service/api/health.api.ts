import { API_ROUTES, healthResponseSchema, type THealthResponse } from '@sfc/shared';

import { apiGet } from '@/lib/api';

export const fetchHealth = (): Promise<THealthResponse> =>
  apiGet(API_ROUTES.health, healthResponseSchema);
