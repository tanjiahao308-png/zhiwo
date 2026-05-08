import { ScheduleFrame, ScheduleFrameMilestone, ScheduleTask, User, isPriority, isTaskType, isUserTag, Priority, TaskType } from '@zhiwo/shared';
import { toIsoOrNull } from '../utils/time';

interface DbUser {
  userId: string;
  nickname: string;
  userTag: string;
  defaultRemindTime: string;
  timezone: string;
  createdAt: Date;
  updatedAt: Date;
}

interface DbTask {
  taskId: string;
  userId: string;
  taskName: string;
  startTime: Date | null;
  endTime: Date | null;
  taskType: string;
  repeatRule: string | null;
  priority: string;
  remark: string | null;
  isCompleted: boolean;
  isOverdue: boolean;
  createdAt: Date;
  updatedAt: Date;
  completedAt: Date | null;
}

interface DbFrame {
  frameId: string;
  userId: string;
  frameType: string;
  startTime: Date;
  endTime: Date;
  frameName: string;
  milestoneList: unknown;
  createdAt: Date;
}

export function mapUser(user: DbUser): User {
  return {
    userId: user.userId,
    nickname: user.nickname,
    userTag: isUserTag(user.userTag) ? user.userTag : 'OTHER',
    defaultRemindTime: user.defaultRemindTime,
    timezone: user.timezone,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString()
  };
}

export function mapTask(task: DbTask): ScheduleTask {
  return {
    taskId: task.taskId,
    userId: task.userId,
    taskName: task.taskName,
    startTime: toIsoOrNull(task.startTime),
    endTime: toIsoOrNull(task.endTime),
    taskType: isTaskType(task.taskType) ? task.taskType : TaskType.REMINDER,
    repeatRule: task.repeatRule,
    priority: isPriority(task.priority) ? task.priority : Priority.MEDIUM,
    remark: task.remark,
    isCompleted: task.isCompleted,
    isOverdue: task.isOverdue,
    createdAt: task.createdAt.toISOString(),
    updatedAt: task.updatedAt.toISOString(),
    completedAt: toIsoOrNull(task.completedAt)
  };
}

export function mapFrame(frame: DbFrame): ScheduleFrame {
  return {
    frameId: frame.frameId,
    userId: frame.userId,
    frameType: frame.frameType === 'SHORT_TERM' || frame.frameType === 'LONG_TERM' || frame.frameType === 'CUSTOM' ? frame.frameType : 'CUSTOM',
    startTime: frame.startTime.toISOString(),
    endTime: frame.endTime.toISOString(),
    frameName: frame.frameName,
    milestoneList: Array.isArray(frame.milestoneList) ? (frame.milestoneList as ScheduleFrameMilestone[]) : [],
    createdAt: frame.createdAt.toISOString()
  };
}
