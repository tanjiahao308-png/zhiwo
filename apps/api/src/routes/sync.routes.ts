import { Router } from 'express';
import { CalendarImportRequest } from '@zhiwo/shared';
import { auth } from '../middleware/auth';
import { asyncHandler, assertAuth, sendSuccess } from '../utils/http';
import { assertProvider, connectProvider, getProviderStatus, importCalendarEvents } from '../services/sync.service';

export const syncRouter = Router();

syncRouter.use(auth);

syncRouter.post(
  '/import-calendar',
  asyncHandler(async (req, res) => {
    const user = assertAuth(req);
    sendSuccess(res, { tasks: await importCalendarEvents(user.userId, req.body as CalendarImportRequest) }, 201);
  })
);

syncRouter.get(
  '/providers/:provider/status',
  asyncHandler(async (req, res) => {
    const user = assertAuth(req);
    sendSuccess(res, await getProviderStatus(user.userId, assertProvider(req.params.provider)));
  })
);

syncRouter.post(
  '/providers/:provider/connect',
  asyncHandler(async (req, res) => {
    const user = assertAuth(req);
    sendSuccess(res, await connectProvider(user.userId, assertProvider(req.params.provider)));
  })
);

syncRouter.post(
  '/providers/:provider/pull',
  asyncHandler(async (req, res) => {
    const provider = assertProvider(req.params.provider);
    sendSuccess(res, { provider, pulled: 0, message: '真实平台拉取由provider适配器接入凭据后启用' });
  })
);

syncRouter.post(
  '/providers/:provider/push',
  asyncHandler(async (req, res) => {
    const provider = assertProvider(req.params.provider);
    sendSuccess(res, { provider, pushed: 0, message: '真实平台推送由provider适配器接入凭据后启用' });
  })
);
