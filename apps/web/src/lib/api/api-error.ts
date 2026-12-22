import type { TErrorCode } from '@sfc/shared';

export const NETWORK_ERROR = 'NETWORK_ERROR';
export const BAD_RESPONSE = 'BAD_RESPONSE';

export type TApiErrorCode = TErrorCode | typeof NETWORK_ERROR | typeof BAD_RESPONSE;

export class ApiError extends Error {
  readonly code: TApiErrorCode;
  readonly status: number;
  readonly requestId: string | undefined;

  constructor(code: TApiErrorCode, message: string, status = 0, requestId?: string) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
    this.requestId = requestId;
  }

  get isClientError(): boolean {
    return this.status >= 400 && this.status < 500;
  }
}
