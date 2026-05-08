import { NextFunction, Request, Response } from 'express';
import jwt, { Secret, SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';
import { prisma } from '../prisma';
import { AppError } from '../utils/http';
import { isUserTag } from '@zhiwo/shared';

interface JwtPayload {
  userId: string;
}

export function signToken(userId: string): string {
  const options: SignOptions = { expiresIn: env.jwtExpiresIn as SignOptions['expiresIn'] };
  return jwt.sign({ userId }, env.jwtSecret as Secret, options);
}

function readBearer(req: Request): string {
  const raw = req.header('authorization');
  if (!raw?.startsWith('Bearer ')) {
    throw new AppError(401, 'UNAUTHORIZED', '请先登录');
  }
  return raw.slice('Bearer '.length);
}

export async function auth(req: Request, _res: Response, next: NextFunction): Promise<void> {
  try {
    const decoded = jwt.verify(readBearer(req), env.jwtSecret) as JwtPayload;
    const user = await prisma.user.findUnique({
      where: { userId: decoded.userId },
      select: { userId: true, nickname: true, userTag: true, timezone: true }
    });
    if (!user || !isUserTag(user.userTag)) {
      throw new AppError(401, 'UNAUTHORIZED', '登录状态已失效');
    }
    req.user = {
      userId: user.userId,
      nickname: user.nickname,
      userTag: user.userTag,
      timezone: user.timezone
    };
    next();
  } catch (error) {
    next(error instanceof AppError ? error : new AppError(401, 'UNAUTHORIZED', '登录状态已失效'));
  }
}
