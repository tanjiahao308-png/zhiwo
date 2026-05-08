import { Router } from 'express';
import { LoginRequest, RegisterRequest } from '@zhiwo/shared';
import { asyncHandler, sendSuccess } from '../utils/http';
import { login, register } from '../services/auth.service';
import { requireStringBody } from '../middleware/validate';

export const authRouter = Router();

authRouter.post(
  '/register',
  requireStringBody('nickname', 24),
  requireStringBody('password'),
  asyncHandler(async (req, res) => {
    const body = req.body as RegisterRequest;
    sendSuccess(res, await register(body), 201);
  })
);

authRouter.post(
  '/login',
  requireStringBody('nickname', 24),
  requireStringBody('password'),
  asyncHandler(async (req, res) => {
    const body = req.body as LoginRequest;
    sendSuccess(res, await login(body.nickname, body.password));
  })
);
