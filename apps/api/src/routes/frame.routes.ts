import { Router } from 'express';
import { GenerateFrameRequest, RegenerateFrameRequest } from '@zhiwo/shared';
import { auth } from '../middleware/auth';
import { asyncHandler, assertAuth, sendSuccess } from '../utils/http';
import { createFrame, createTasksFromFrame, getFrame, listFrames, regenerateFrame } from '../services/frame.service';

export const frameRouter = Router();

frameRouter.use(auth);

frameRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const user = assertAuth(req);
    sendSuccess(res, { frames: await listFrames(user.userId) });
  })
);

frameRouter.post(
  '/generate',
  asyncHandler(async (req, res) => {
    const user = assertAuth(req);
    sendSuccess(res, { frame: await createFrame(user, req.body as GenerateFrameRequest) }, 201);
  })
);

frameRouter.get(
  '/:frameId',
  asyncHandler(async (req, res) => {
    const user = assertAuth(req);
    sendSuccess(res, { frame: await getFrame(user.userId, req.params.frameId) });
  })
);

frameRouter.post(
  '/:frameId/regenerate',
  asyncHandler(async (req, res) => {
    const user = assertAuth(req);
    sendSuccess(res, { frame: await regenerateFrame(user, req.params.frameId, req.body as RegenerateFrameRequest) });
  })
);

frameRouter.post(
  '/:frameId/create-tasks',
  asyncHandler(async (req, res) => {
    const user = assertAuth(req);
    sendSuccess(res, { tasks: await createTasksFromFrame(user.userId, req.params.frameId) }, 201);
  })
);
