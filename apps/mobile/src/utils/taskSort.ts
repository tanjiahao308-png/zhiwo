import { Priority, ScheduleTask, TaskType } from '@zhiwo/shared';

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
    return (a.endTime ? Date.parse(a.endTime) : Number.MAX_SAFE_INTEGER) - (b.endTime ? Date.parse(b.endTime) : Number.MAX_SAFE_INTEGER);
  });
}

export function isTodayTask(task: ScheduleTask, now = new Date()): boolean {
  const candidate = task.startTime ?? task.endTime;
  if (!candidate) {
    return false;
  }
  const date = new Date(candidate);
  return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth() && date.getDate() === now.getDate();
}
