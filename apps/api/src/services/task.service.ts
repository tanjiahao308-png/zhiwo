import { CalendarImportEvent, CreateTaskRequest, OverdueActionRequest, Priority, ScheduleTask, TaskFilterQuery, TaskType, UpdateTaskRequest } from '@zhiwo/shared';
import { Prisma } from '@prisma/client';
import { prisma } from '../prisma';
import { AppError } from '../utils/http';
import { isOverdue, parseDateOrNull } from '../utils/time';
import { mapTask } from './mapper';
import { sortTodoTasks, validateTaskInput } from './taskRules';

function taskWriteData(input: CreateTaskRequest): Prisma.ScheduleTaskUncheckedCreateInput {
  validateTaskInput(input);
  return {
    userId: '',
    taskName: input.taskName.trim(),
    startTime: parseDateOrNull(input.startTime),
    endTime: parseDateOrNull(input.endTime),
    taskType: input.taskType,
    repeatRule: input.repeatRule,
    priority: input.priority ?? Priority.MEDIUM,
    remark: input.remark ?? null
  };
}

export async function createTask(userId: string, input: CreateTaskRequest): Promise<ScheduleTask> {
  const data = taskWriteData(input);
  const created = await prisma.scheduleTask.create({
    data: {
      ...data,
      userId,
      isOverdue: isOverdue(input.taskType, parseDateOrNull(input.endTime), false)
    }
  });
  return mapTask(created);
}

export async function bulkCreateTasks(userId: string, inputs: CreateTaskRequest[]): Promise<ScheduleTask[]> {
  const tasks: ScheduleTask[] = [];
  for (const input of inputs) {
    tasks.push(await createTask(userId, input));
  }
  return tasks;
}

export async function listTasks(userId: string, filter: TaskFilterQuery): Promise<ScheduleTask[]> {
  const where: Prisma.ScheduleTaskWhereInput = { userId };
  if (filter.taskType) {
    where.taskType = filter.taskType;
  }
  if (filter.priority) {
    where.priority = filter.priority;
  }
  if (filter.isCompleted !== undefined) {
    where.isCompleted = filter.isCompleted;
  }
  if (filter.startTime || filter.endTime) {
    where.OR = [
      {
        startTime: {
          gte: filter.startTime ? new Date(filter.startTime) : undefined,
          lte: filter.endTime ? new Date(filter.endTime) : undefined
        }
      },
      {
        endTime: {
          gte: filter.startTime ? new Date(filter.startTime) : undefined,
          lte: filter.endTime ? new Date(filter.endTime) : undefined
        }
      }
    ];
  }

  const tasks = await prisma.scheduleTask.findMany({ where, orderBy: [{ endTime: 'asc' }, { updatedAt: 'desc' }] });
  const mapped = tasks.map((task) => mapTask({ ...task, isOverdue: isOverdue(task.taskType, task.endTime, task.isCompleted) }));
  return filter.isCompleted === false ? sortTodoTasks(mapped) : mapped;
}

export async function getTask(userId: string, taskId: string): Promise<ScheduleTask> {
  const task = await prisma.scheduleTask.findFirst({ where: { userId, taskId } });
  if (!task) {
    throw new AppError(404, 'TASK_NOT_FOUND', '任务不存在');
  }
  return mapTask(task);
}

export async function updateTask(userId: string, taskId: string, input: UpdateTaskRequest): Promise<ScheduleTask> {
  const existing = await prisma.scheduleTask.findFirst({ where: { userId, taskId } });
  if (!existing) {
    throw new AppError(404, 'TASK_NOT_FOUND', '任务不存在');
  }

  const next: CreateTaskRequest = {
    taskName: input.taskName ?? existing.taskName,
    startTime: input.startTime ?? (existing.startTime ? existing.startTime.toISOString() : null),
    endTime: input.endTime ?? (existing.endTime ? existing.endTime.toISOString() : null),
    taskType: input.taskType ?? (existing.taskType as TaskType),
    repeatRule: input.repeatRule ?? existing.repeatRule,
    priority: input.priority ?? (existing.priority as Priority),
    remark: input.remark === undefined ? existing.remark : input.remark
  };
  validateTaskInput(next);

  const isCompleted = input.isCompleted ?? existing.isCompleted;
  const updated = await prisma.scheduleTask.update({
    where: { taskId },
    data: {
      taskName: next.taskName.trim(),
      startTime: parseDateOrNull(next.startTime),
      endTime: parseDateOrNull(next.endTime),
      taskType: next.taskType,
      repeatRule: next.repeatRule,
      priority: next.priority,
      remark: next.remark,
      isCompleted,
      completedAt: input.completedAt === undefined ? existing.completedAt : parseDateOrNull(input.completedAt),
      isOverdue: isOverdue(next.taskType, parseDateOrNull(next.endTime), isCompleted)
    }
  });
  return mapTask(updated);
}

export async function deleteTask(userId: string, taskId: string): Promise<void> {
  await getTask(userId, taskId);
  await prisma.scheduleTask.delete({ where: { taskId } });
}

export async function completeTask(userId: string, taskId: string): Promise<ScheduleTask> {
  return updateTask(userId, taskId, { isCompleted: true, completedAt: new Date().toISOString() });
}

export async function restoreTask(userId: string, taskId: string): Promise<ScheduleTask> {
  return updateTask(userId, taskId, { isCompleted: false, completedAt: null });
}

export async function applyOverdueAction(userId: string, taskId: string, input: OverdueActionRequest): Promise<ScheduleTask> {
  const task = await getTask(userId, taskId);
  if (task.taskType !== TaskType.DEADLINE) {
    throw new AppError(400, 'INVALID_TASK_TYPE', '只有DEADLINE任务支持逾期处理');
  }

  if (input.action === 'ABANDON') {
    return updateTask(userId, taskId, {
      isCompleted: true,
      completedAt: new Date().toISOString(),
      remark: [task.remark, '已标记放弃'].filter(Boolean).join('\n')
    });
  }

  const now = new Date();
  const nextEnd =
    input.action === 'POSTPONE_TODAY'
      ? new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 0, 0).toISOString()
      : input.customEndTime;
  if (!nextEnd) {
    throw new AppError(400, 'VALIDATION_ERROR', '请提供新的截止时间');
  }
  return updateTask(userId, taskId, { endTime: nextEnd, isCompleted: false, completedAt: null });
}

export async function findConflicts(userId: string, startTime: string | null, endTime: string | null, excludeTaskId?: string): Promise<ScheduleTask[]> {
  if (!startTime && !endTime) {
    return [];
  }
  const start = parseDateOrNull(startTime) ?? parseDateOrNull(endTime);
  const end = parseDateOrNull(endTime) ?? parseDateOrNull(startTime);
  if (!start || !end) {
    return [];
  }
  const tasks = await prisma.scheduleTask.findMany({
    where: {
      userId,
      isCompleted: false,
      taskId: excludeTaskId ? { not: excludeTaskId } : undefined,
      OR: [
        { startTime: { lte: end }, endTime: { gte: start } },
        { startTime: null, endTime: { gte: start, lte: end } },
        { endTime: null, startTime: { gte: start, lte: end } }
      ]
    }
  });
  return tasks.map(mapTask);
}

export function importEventsToTasks(events: CalendarImportEvent[]): CreateTaskRequest[] {
  return events.map((event) => ({
    taskName: [...event.title.trim()].slice(0, 20).join(''),
    startTime: event.startDate,
    endTime: event.endDate ?? event.startDate,
    taskType: TaskType.REMINDER,
    repeatRule: null,
    priority: Priority.MEDIUM,
    remark: event.notes ?? null
  }));
}
