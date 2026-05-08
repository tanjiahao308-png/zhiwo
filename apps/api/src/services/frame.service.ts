import { CreateTaskRequest, GenerateFrameRequest, Priority, RegenerateFrameRequest, ScheduleFrame, ScheduleFrameGenerationResult, TaskType } from '@zhiwo/shared';
import { prisma } from '../prisma';
import { AppError } from '../utils/http';
import { parseDateOrNull } from '../utils/time';
import { mapFrame } from './mapper';
import { generateScheduleFrame } from './openai.service';
import { bulkCreateTasks } from './task.service';

function assertFrameRange(startTime: string, endTime: string): void {
  const start = parseDateOrNull(startTime);
  const end = parseDateOrNull(endTime);
  if (!start || !end || start.getTime() >= end.getTime()) {
    throw new AppError(400, 'VALIDATION_ERROR', '规划起止时间无效');
  }
}

function toCreateTaskRequests(result: ScheduleFrameGenerationResult): CreateTaskRequest[] {
  return result.milestoneList.flatMap((milestone) =>
    milestone.subtaskList.map((task) => ({
      taskName: task.taskName,
      startTime: task.startTime,
      endTime: task.endTime,
      taskType: TaskType.DEADLINE,
      repeatRule: null,
      priority: task.priority ?? Priority.MEDIUM,
      remark: task.remark
    }))
  );
}

export async function createFrame(user: Express.AuthUser, input: GenerateFrameRequest): Promise<ScheduleFrame> {
  assertFrameRange(input.startTime, input.endTime);
  const generated = await generateScheduleFrame({
    coreGoal: input.coreGoal,
    frameType: input.frameType,
    startTime: input.startTime,
    endTime: input.endTime,
    userTag: user.userTag
  });
  const frame = await prisma.scheduleFrame.create({
    data: {
      userId: user.userId,
      frameType: input.frameType,
      startTime: new Date(input.startTime),
      endTime: new Date(input.endTime),
      frameName: generated.frameName,
      milestoneList: generated.milestoneList
    }
  });
  return mapFrame(frame);
}

export async function listFrames(userId: string): Promise<ScheduleFrame[]> {
  const frames = await prisma.scheduleFrame.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } });
  return frames.map(mapFrame);
}

export async function getFrame(userId: string, frameId: string): Promise<ScheduleFrame> {
  const frame = await prisma.scheduleFrame.findFirst({ where: { userId, frameId } });
  if (!frame) {
    throw new AppError(404, 'FRAME_NOT_FOUND', '规划不存在');
  }
  return mapFrame(frame);
}

export async function regenerateFrame(user: Express.AuthUser, frameId: string, input: RegenerateFrameRequest): Promise<ScheduleFrame> {
  const existing = await getFrame(user.userId, frameId);
  const generated = await generateScheduleFrame({
    coreGoal: `${existing.frameName}，按${input.granularity}颗粒度重新拆解`,
    frameType: existing.frameType,
    startTime: existing.startTime,
    endTime: existing.endTime,
    userTag: user.userTag
  });
  const updated = await prisma.scheduleFrame.update({
    where: { frameId },
    data: {
      frameName: generated.frameName,
      milestoneList: generated.milestoneList
    }
  });
  return mapFrame(updated);
}

export async function createTasksFromFrame(userId: string, frameId: string) {
  const frame = await getFrame(userId, frameId);
  const generated: ScheduleFrameGenerationResult = {
    frameName: frame.frameName,
    milestoneList: frame.milestoneList.map((milestone) => ({
      milestoneName: milestone.milestoneName,
      deadline: milestone.deadline,
      subtaskList: milestone.subtaskList.map((task) => ({
        taskName: task.taskName,
        startTime: task.startTime ?? milestone.deadline,
        endTime: task.endTime ?? milestone.deadline,
        taskType: TaskType.DEADLINE,
        priority: task.priority === Priority.HIGH ? Priority.HIGH : Priority.MEDIUM,
        remark: task.remark
      }))
    }))
  };
  return bulkCreateTasks(userId, toCreateTaskRequests(generated));
}
