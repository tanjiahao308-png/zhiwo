import { Router } from 'express';
import { auth } from '../middleware/auth';
import { asyncHandler, assertAuth, sendSuccess } from '../utils/http';
import { deleteUserAccount, exportUserData } from '../services/user.service';

export const userRouter = Router();

userRouter.use(auth);

userRouter.get(
  '/me/export',
  asyncHandler(async (req, res) => {
    const user = assertAuth(req);
    sendSuccess(res, await exportUserData(user.userId));
  })
);

userRouter.delete(
  '/me/delete',
  asyncHandler(async (req, res) => {
    const user = assertAuth(req);
    await deleteUserAccount(user.userId);
    sendSuccess(res, { deleted: true });
  })
);
