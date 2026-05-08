import { CreateTaskRequest, DEADLINE_KEYWORDS, Priority, REMINDER_KEYWORDS, ScheduleTask, TaskType } from '@zhiwo/shared';
import { AppError } from '../utils/http';

export function inferTaskTypeByKeywords(text: string): TaskType | 'UNCERTAIN' {
  if (DEADLINE_KEYWORDS.some((keyword) => text.includes(keyword))) {
    return TaskType.DEADLINE;
  }
  if (REMINDER_KEYWORDS.some((keyword) => text.includes(keyword))) {
    return TaskType.REMINDER;
  }
  return 'UNCERTAIN';
}

export function validateTaskInput(input: CreateTaskRequest): void {
  const nameLength = [...input.taskName.trim()].length;
  if (nameLength === 0 || nameLength > 20) {
    throw new AppError(400, 'VALIDATION_ERROR', '任务名称必填且不能超过20字');
  }
  if (input.taskType === TaskType.DEADLINE && !input.endTime) {
    throw new AppError(400, 'VALIDATION_ERROR', 'DEADLINE任务必须填写截止时间');
  }
  if (input.startTime && Number.isNaN(Date.parse(input.startTime))) {
    throw new AppError(400, 'VALIDATION_ERROR', '开始时间格式无效');
  }
  if (input.endTime && Number.isNaN(Date.parse(input.endTime))) {
    throw new AppError(400, 'VALIDATION_ERROR', '结束时间格式无效');
  }
  if (input.startTime && input.endTime && Date.parse(input.startTime) > Date.parse(input.endTime)) {
    throw new AppError(400, 'VALIDATION_ERROR', '开始时间不能晚于结束时间');
  }
}

const priorityWeight: Record<Priority, number> = {
  [Priority.HIGH]: 0,
  [Priority.MEDIUM]: 1,
  [Priority.LOW]: 2
};

export function sortTodoTasks(tasks: ScheduleTask[]): ScheduleTask[] {
  return [...tasks].sort((a, b) => {
    if (a.isOverdue !== b.isOverdue) {
      return a.isOverdue ? -1 : 1;
    }
    if (a.taskType !== b.taskType) {
      return a.taskType === TaskType.DEADLINE ? -1 : 1;
    }
    const byPriority = priorityWeight[a.priority] - priorityWeight[b.priority];
    if (byPriority !== 0) {
      return byPriority;
    }
    const aTime = a.endTime ? Date.parse(a.endTime) : Number.MAX_SAFE_INTEGER;
    const bTime = b.endTime ? Date.parse(b.endTime) : Number.MAX_SAFE_INTEGER;
    return aTime - bTime;
  });
}

export function missingFieldsForParsed(input: {
  taskName?: string | null;
  startTime?: string | null;
  endTime?: string | null;
  taskType?: TaskType | null;
}): Array<'taskName' | 'startTime' | 'endTime' | 'taskType'> {
  const missing: Array<'taskName' | 'startTime' | 'endTime' | 'taskType'> = [];
  if (!input.taskName) {
    missing.push('taskName');
  }
  if (!input.taskType) {
    missing.push('taskType');
  }
  if (input.taskType === TaskType.DEADLINE && !input.endTime) {
    missing.push('endTime');
  }
  if (input.taskType === TaskType.REMINDER && !input.startTime && !input.endTime) {
    missing.push('startTime');
  }
  return missing;
}
