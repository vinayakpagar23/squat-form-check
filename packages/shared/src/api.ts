import { z } from 'zod';

export const API_PREFIX = '/api';

export const API_ROUTES = {
  health: '/health',
  skill: '/v1/skill',
  assessments: '/v1/assessments',
} as const;

export const REQUEST_ID_HEADER = 'x-request-id';

export const healthResponseSchema = z.object({
  status: z.literal('ok'),
  version: z.string(),
});

export type THealthResponse = z.infer<typeof healthResponseSchema>;
