import { TaskType } from '@zhiwo/shared';

export function parseDateOrNull(value: string | null | undefined): Date | null {
  if (!value) {
    return null;
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error(`无效时间格式: ${value}`);
  }
  return parsed;
}

export function toIsoOrNull(value: Date | null): string | null {
  return value ? value.toISOString() : null;
}

export function isOverdue(taskType: string, endTime: Date | null, isCompleted: boolean, now = new Date()): boolean {
  return taskType === TaskType.DEADLINE && Boolean(endTime) && !isCompleted && endTime !== null && endTime.getTime() < now.getTime();
}

export function startOfLocalDay(date = new Date()): Date {
  const next = new Date(date);
  next.setHours(0, 0, 0, 0);
  return next;
}

export function endOfLocalDay(date = new Date()): Date {
  const next = new Date(date);
  next.setHours(23, 59, 59, 999);
  return next;
}
