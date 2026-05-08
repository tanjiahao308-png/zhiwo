import { NextFunction, Request, Response } from 'express';
import { ApiErrorResponse } from '@zhiwo/shared';
import { AppError } from '../utils/http';

export function notFound(req: Request, _res: Response, next: NextFunction): void {
  next(new AppError(404, 'NOT_FOUND', `接口不存在: ${req.method} ${req.path}`));
}

export function errorHandler(error: unknown, req: Request, res: Response, _next: NextFunction): void {
  const appError = error instanceof AppError ? error : new AppError(500, 'INTERNAL_ERROR', '服务暂时不可用');
  if (!(error instanceof AppError)) {
    console.error('[api-error]', req.requestId, error);
  }

  const body: ApiErrorResponse = {
    success: false,
    code: appError.code,
    message: appError.message,
    requestId: req.requestId,
    details: appError.details
  };
  res.status(appError.status).json(body);
}
