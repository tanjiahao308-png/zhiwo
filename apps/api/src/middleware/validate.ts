import { NextFunction, Request, Response } from 'express';
import { AppError } from '../utils/http';

export function requireStringBody(field: string, maxLength?: number): (req: Request, _res: Response, next: NextFunction) => void {
  return (req, _res, next) => {
    const value = (req.body as Record<string, unknown>)[field];
    if (typeof value !== 'string' || value.trim().length === 0) {
      next(new AppError(400, 'VALIDATION_ERROR', `${field}不能为空`));
      return;
    }
    if (maxLength && [...value.trim()].length > maxLength) {
      next(new AppError(400, 'VALIDATION_ERROR', `${field}长度不能超过${maxLength}`));
      return;
    }
    next();
  };
}
