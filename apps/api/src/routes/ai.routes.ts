import fs from 'fs';
import multer from 'multer';
import { Router } from 'express';
import { ModifyTaskRequest, ParseTaskRequest } from '@zhiwo/shared';
import { auth } from '../middleware/auth';
import { env } from '../config/env';
import { asyncHandler, assertAuth, sendSuccess } from '../utils/http';
import { classifyTask, parseNaturalLanguageTask, transcribeAudio } from '../services/openai.service';
import { missingFieldsForParsed } from '../services/taskRules';
import { findConflicts, updateTask } from '../services/task.service';

fs.mkdirSync(env.uploadTmpDir, { recursive: true });
const upload = multer({ dest: env.uploadTmpDir, limits: { fileSize: 20 * 1024 * 1024 } });

export const aiRouter = Router();

aiRouter.use(auth);

aiRouter.post(
  '/transcribe',
  upload.single('audio'),
  asyncHandler(async (req, res) => {
    if (!req.file) {
      sendSuccess(res, { text: '' });
      return;
    }
    const text = await transcribeAudio(req.file.path);
    sendSuccess(res, { text });
  })
);

aiRouter.post(
  '/parse-task',
  asyncHandler(async (req, res) => {
    const body = req.body as ParseTaskRequest;
    const parsed = await parseNaturalLanguageTask(body.userInput, body.timezone);
    sendSuccess(res, { parsed, missingFields: missingFieldsForParsed(parsed) });
  })
);

aiRouter.post(
  '/classify-task',
  asyncHandler(async (req, res) => {
    const user = assertAuth(req);
    const body = req.body as { taskDesc?: string };
    sendSuccess(res, await classifyTask(user.userId, body.taskDesc ?? ''));
  })
);

aiRouter.post(
  '/modify-task',
  asyncHandler(async (req, res) => {
    const user = assertAuth(req);
    const body = req.body as ModifyTaskRequest;
    const parsedPatch = await parseNaturalLanguageTask(body.command, body.timezone);
    const candidates = await findConflicts(user.userId, parsedPatch.startTime, parsedPatch.endTime);
    const matchedTask = candidates[0] ?? null;
    if (!matchedTask) {
      sendSuccess(res, { matchedTask: null, updatedTask: null, parsedPatch, confidence: 0 });
      return;
    }
    const updatedTask = await updateTask(user.userId, matchedTask.taskId, {
      startTime: parsedPatch.startTime ?? matchedTask.startTime,
      endTime: parsedPatch.endTime ?? matchedTask.endTime,
      taskName: parsedPatch.taskName || matchedTask.taskName,
      taskType: parsedPatch.taskType ?? matchedTask.taskType,
      priority: parsedPatch.priority ?? matchedTask.priority,
      repeatRule: parsedPatch.repeatRule ?? matchedTask.repeatRule,
      remark: parsedPatch.remark ?? matchedTask.remark
    });
    sendSuccess(res, { matchedTask, updatedTask, parsedPatch, confidence: 0.72 });
  })
);
