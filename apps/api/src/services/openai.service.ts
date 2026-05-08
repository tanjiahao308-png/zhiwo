import fs from 'fs';
import OpenAI from 'openai';
import {
  assertParsedScheduleTaskInput,
  assertScheduleFrameGenerationResult,
  ClassifyTaskResponse,
  fillPrompt,
  NATURAL_LANGUAGE_TO_TASK_PROMPT,
  parseJsonObject,
  ParsedScheduleTaskInput,
  ScheduleFrameGenerationResult,
  SCHEDULE_FRAME_GENERATION_PROMPT,
  TASK_TYPE_CLASSIFICATION_PROMPT,
  TaskType,
  UserTag
} from '@zhiwo/shared';
import { env } from '../config/env';
import { AppError } from '../utils/http';
import { classifyByHabit } from './habit.service';
import { inferTaskTypeByKeywords } from './taskRules';

const client = new OpenAI({ apiKey: env.openaiApiKey || 'missing-key' });

function ensureOpenAIKey(): void {
  if (!env.openaiApiKey) {
    throw new AppError(503, 'OPENAI_NOT_CONFIGURED', 'OpenAI API Key未配置');
  }
}

async function askJson(prompt: string): Promise<string> {
  ensureOpenAIKey();
  const response = await client.chat.completions.create({
    model: env.openaiChatModel,
    temperature: 0.1,
    messages: [{ role: 'user', content: prompt }]
  });
  const content = response.choices[0]?.message?.content;
  if (!content) {
    throw new AppError(502, 'AI_EMPTY_RESPONSE', 'AI未返回有效内容');
  }
  return content;
}

export async function transcribeAudio(filePath: string): Promise<string> {
  ensureOpenAIKey();
  try {
    const response = await client.audio.transcriptions.create({
      file: fs.createReadStream(filePath),
      model: env.openaiWhisperModel
    });
    return response.text;
  } catch (error) {
    throw new AppError(502, 'WHISPER_FAILED', '语音转写失败', { cause: String(error) });
  } finally {
    await fs.promises.rm(filePath, { force: true }).catch(() => undefined);
  }
}

export async function parseNaturalLanguageTask(userInput: string, timezone: string): Promise<ParsedScheduleTaskInput> {
  const prompt = fillPrompt(NATURAL_LANGUAGE_TO_TASK_PROMPT, { userInput, timezone });
  const content = await askJson(prompt);
  try {
    return assertParsedScheduleTaskInput(parseJsonObject(content));
  } catch (error) {
    throw new AppError(502, 'AI_PARSE_INVALID', 'AI结构化解析结果无效', { cause: String(error) });
  }
}

export async function classifyTask(userId: string, taskDesc: string): Promise<ClassifyTaskResponse> {
  const keywordResult = inferTaskTypeByKeywords(taskDesc);
  if (keywordResult !== 'UNCERTAIN') {
    return { taskType: keywordResult, source: 'KEYWORD' };
  }

  const habitResult = await classifyByHabit(userId);
  if (habitResult !== 'UNCERTAIN') {
    return { taskType: habitResult, source: 'HABIT' };
  }

  const prompt = fillPrompt(TASK_TYPE_CLASSIFICATION_PROMPT, { taskDesc });
  const content = (await askJson(prompt)).trim();
  if (content === TaskType.DEADLINE || content === TaskType.REMINDER || content === 'UNCERTAIN') {
    return { taskType: content, source: 'AI' };
  }
  throw new AppError(502, 'AI_CLASSIFY_INVALID', 'AI任务类型判断结果无效');
}

export async function generateScheduleFrame(input: {
  coreGoal: string;
  frameType: string;
  startTime: string;
  endTime: string;
  userTag: UserTag;
}): Promise<ScheduleFrameGenerationResult> {
  const prompt = fillPrompt(SCHEDULE_FRAME_GENERATION_PROMPT, {
    coreGoal: input.coreGoal,
    frameType: input.frameType,
    startTime: input.startTime,
    endTime: input.endTime,
    userTag: input.userTag
  });
  const content = await askJson(prompt);
  try {
    return assertScheduleFrameGenerationResult(parseJsonObject(content));
  } catch (error) {
    throw new AppError(502, 'AI_FRAME_INVALID', 'AI规划框架结果无效', { cause: String(error) });
  }
}
