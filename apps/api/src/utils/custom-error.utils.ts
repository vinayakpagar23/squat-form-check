import { ERROR_CODES, type TErrorCode } from '@sfc/shared';

const HTTP_STATUS: Record<TErrorCode, number> = {
  VALIDATION_FAILED: 400,
  MALFORMED_JSON: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  PAYLOAD_TOO_LARGE: 413,
  RATE_LIMITED: 429,
  INTERNAL: 500,
  UPSTREAM_FAILED: 502,
};

type TAppErrorOptions = {
  details?: unknown;
  cause?: unknown;
};

export class AppError extends Error {
  readonly code: TErrorCode;
  readonly status: number;
  readonly details: unknown;

  constructor(code: TErrorCode, message: string, options: TAppErrorOptions = {}) {
    super(message, { cause: options.cause });
    this.name = new.target.name;
    this.code = code;
    this.status = HTTP_STATUS[code];
    this.details = options.details;
  }

  get isServerError(): boolean {
    return this.status >= 500;
  }
}

export class ValidationError extends AppError {
  constructor(message = 'Some of the submitted data is invalid.', options?: TAppErrorOptions) {
    super(ERROR_CODES.VALIDATION_FAILED, message, options);
  }
}

export class ForbiddenError extends AppError {
  constructor(message = 'You are not allowed to do that.', options?: TAppErrorOptions) {
    super(ERROR_CODES.FORBIDDEN, message, options);
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Not found.', options?: TAppErrorOptions) {
    super(ERROR_CODES.NOT_FOUND, message, options);
  }
}

export class ConflictError extends AppError {
  constructor(
    message = 'This changed while you were working on it. Try again.',
    options?: TAppErrorOptions,
  ) {
    super(ERROR_CODES.CONFLICT, message, options);
  }
}

export class RateLimitedError extends AppError {
  constructor(
    message = 'Too many requests. Wait a moment and try again.',
    options?: TAppErrorOptions,
  ) {
    super(ERROR_CODES.RATE_LIMITED, message, options);
  }
}

export class UpstreamError extends AppError {
  constructor(message = 'A service we depend on did not respond.', options?: TAppErrorOptions) {
    super(ERROR_CODES.UPSTREAM_FAILED, message, options);
  }
}
