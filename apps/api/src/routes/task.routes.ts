import { Router } from 'express';
import { ConflictCheckRequest, CreateTaskRequest, OverdueActionRequest, TaskFilterQuery, UpdateTaskRequest } from '@zhiwo/shared';
import { auth } from '../middleware/auth';
import { asyncHandler, assertAuth, parseBool, sendSuccess } from '../utils/http';
import {
  applyOverdueAction,
  bulkCreateTasks,
  completeTask,
  createTask,
  deleteTask,
  findConflicts,
  getTask,
  listTasks,
  restoreTask,
  updateTask
} from '../services/task.service';
import { recordTypeCorrection } from '../services/habit.service';

export const taskRouter = Router();

taskRouter.use(auth);

taskRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const user = assertAuth(req);
    const filter: TaskFilterQuery = {
      taskType: req.query.taskType as TaskFilterQuery['taskType'],
      priority: req.query.priority as TaskFilterQuery['priority'],
      isCompleted: parseBool(req.query.isCompleted),
      startTime: typeof req.query.startTime === 'string' ? req.query.startTime : undefined,
      endTime: typeof req.query.endTime === 'string' ? req.query.endTime : undefined
    };
    sendSuccess(res, { tasks: await listTasks(user.userId, filter) });
  })
);

taskRouter.post(
  '/',
  asyncHandler(async (req, res) => {
    const user = assertAuth(req);
    const task = await createTask(user.userId, req.body as CreateTaskRequest);
    sendSuccess(res, { task }, 201);
  })
);

taskRouter.post(
  '/bulk',
  asyncHandler(async (req, res) => {
    const user = assertAuth(req);
    const tasksInput = (req.body as { tasks?: CreateTaskRequest[] }).tasks;
    const tasks = await bulkCreateTasks(user.userId, Array.isArray(tasksInput) ? tasksInput : []);
    sendSuccess(res, { tasks }, 201);
  })
);

taskRouter.post(
  '/conflicts',
  asyncHandler(async (req, res) => {
    const user = assertAuth(req);
    const body = req.body as ConflictCheckRequest;
    const conflicts = await findConflicts(user.userId, body.startTime, body.endTime, body.excludeTaskId);
    sendSuccess(res, { hasConflict: conflicts.length > 0, conflicts });
  })
);

taskRouter.get(
  '/:taskId',
  asyncHandler(async (req, res) => {
    const user = assertAuth(req);
    sendSuccess(res, { task: await getTask(user.userId, req.params.taskId) });
  })
);

taskRouter.patch(
  '/:taskId',
  asyncHandler(async (req, res) => {
    const user = assertAuth(req);
    const task = await updateTask(user.userId, req.params.taskId, req.body as UpdateTaskRequest);
    if ((req.body as UpdateTaskRequest).taskType) {
      await recordTypeCorrection(user.userId, (req.body as UpdateTaskRequest).taskType);
    }
    sendSuccess(res, { task });
  })
);

taskRouter.delete(
  '/:taskId',
  asyncHandler(async (req, res) => {
    const user = assertAuth(req);
    await deleteTask(user.userId, req.params.taskId);
    sendSuccess(res, { deleted: true });
  })
);

taskRouter.post(
  '/:taskId/complete',
  asyncHandler(async (req, res) => {
    const user = assertAuth(req);
    sendSuccess(res, { task: await completeTask(user.userId, req.params.taskId) });
  })
);

taskRouter.post(
  '/:taskId/restore',
  asyncHandler(async (req, res) => {
    const user = assertAuth(req);
    sendSuccess(res, { task: await restoreTask(user.userId, req.params.taskId) });
  })
);

taskRouter.post(
  '/:taskId/overdue-action',
  asyncHandler(async (req, res) => {
    const user = assertAuth(req);
    sendSuccess(res, { task: await applyOverdueAction(user.userId, req.params.taskId, req.body as OverdueActionRequest) });
  })
);
