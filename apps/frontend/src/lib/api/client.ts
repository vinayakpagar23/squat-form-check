import { API_PREFIX, errorBodySchema, REQUEST_ID_HEADER } from '@sfc/shared';
import type { z } from 'zod';

import { logger } from '@/lib/logger';

import { ApiError, BAD_RESPONSE, NETWORK_ERROR } from './api-error';

const readJson = async (response: Response): Promise<unknown> => {
  try {
    return (await response.json()) as unknown;
  } catch {
    return undefined;
  }
};

const request = async <T>(path: string, schema: z.ZodType<T>, init: RequestInit): Promise<T> => {
  let response: Response;
  try {
    response = await fetch(`${API_PREFIX}${path}`, {
      ...init,
      headers: { Accept: 'application/json', ...init.headers },
    });
  } catch (cause) {
    logger.warn('Network request failed', { path, cause });
    throw new ApiError(NETWORK_ERROR, 'Could not reach the server. Check your connection.');
  }

  const body = await readJson(response);
  const requestId = response.headers.get(REQUEST_ID_HEADER) ?? undefined;

  if (!response.ok) {
    const parsedError = errorBodySchema.safeParse(body);
    if (parsedError.success) {
      const { code, message } = parsedError.data.error;
      throw new ApiError(code, message, response.status, requestId);
    }
    throw new ApiError(
      BAD_RESPONSE,
      'The server sent an unexpected reply.',
      response.status,
      requestId,
    );
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    logger.error('Response did not match schema', { path, issues: parsed.error.issues });
    throw new ApiError(
      BAD_RESPONSE,
      'The server sent an unexpected reply.',
      response.status,
      requestId,
    );
  }
  return parsed.data;
};

export const apiGet = <T>(path: string, schema: z.ZodType<T>): Promise<T> =>
  request(path, schema, { method: 'GET' });

export const apiPost = <T>(path: string, body: unknown, schema: z.ZodType<T>): Promise<T> =>
  request(path, schema, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
