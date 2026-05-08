import { NextFunction, Request, Response } from 'express';
import { randomUUID } from 'crypto';

export function requestId(req: Request, res: Response, next: NextFunction): void {
  const existing = req.header('x-request-id');
  req.requestId = existing && existing.trim().length > 0 ? existing : randomUUID();
  res.setHeader('x-request-id', req.requestId);
  next();
}
