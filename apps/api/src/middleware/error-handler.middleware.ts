import { ERROR_CODES, type TErrorBody } from '@sfc/shared';
import type { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';

import { AppError, getRequestContext, logger, ValidationError } from '@/utils';

const INTERNAL_MESSAGE = 'Something went wrong on our side. Please try again.';

const BODY_PARSER_ERRORS: Record<string, () => AppError> = {
  'entity.parse.failed': () =>
    new AppError(ERROR_CODES.MALFORMED_JSON, 'The request body is not valid JSON.'),
  'entity.too.large': () =>
    new AppError(ERROR_CODES.PAYLOAD_TOO_LARGE, 'The request is too large.'),
};

const toAppError = (err: unknown): AppError => {
  if (err instanceof AppError) return err;

  if (err instanceof ZodError) {
    const details = err.issues.map((issue) => ({
      path: issue.path.map(String).join('.'),
      message: issue.message,
    }));
    return new ValidationError(undefined, { details });
  }

  if (typeof err === 'object' && err !== null && 'type' in err && typeof err.type === 'string') {
    const build = BODY_PARSER_ERRORS[err.type];
    if (build) return build();
  }

  return new AppError(ERROR_CODES.INTERNAL, INTERNAL_MESSAGE, { cause: err });
};

export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  if (res.headersSent) {
    next(err);
    return;
  }

  const appError = toAppError(err);

  if (appError.isServerError) {
    logger.error(appError.message, { err: appError.cause ?? appError, path: req.path });
  } else {
    logger.warn(appError.message, { code: appError.code, path: req.path });
  }

  const body: TErrorBody = {
    error: {
      code: appError.code,
      message: appError.message,
      requestId: getRequestContext()?.requestId,
      ...(appError.isServerError || appError.details === undefined
        ? {}
        : { details: appError.details }),
    },
  };

  res.status(appError.status).json(body);
};
