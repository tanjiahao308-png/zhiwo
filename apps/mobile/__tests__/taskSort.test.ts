import { Priority, ScheduleTask, TaskType } from '@zhiwo/shared';
import { isTodayTask, sortTodoTasks } from '../src/utils/taskSort';

function task(taskId: string, overrides: Partial<ScheduleTask>): ScheduleTask {
  return {
    taskId,
    userId: 'user',
    taskName: taskId,
    startTime: overrides.startTime ?? null,
    endTime: overrides.endTime ?? null,
    taskType: overrides.taskType ?? TaskType.REMINDER,
    repeatRule: null,
    priority: overrides.priority ?? Priority.MEDIUM,
    remark: null,
    isCompleted: false,
    isOverdue: overrides.isOverdue ?? false,
    createdAt: '2026-05-08T00:00:00.000Z',
    updatedAt: '2026-05-08T00:00:00.000Z',
    completedAt: null
  };
}

describe('移动端任务排序', () => {
  it('逾期DEADLINE置顶', () => {
    const sorted = sortTodoTasks([
      task('reminder', { taskType: TaskType.REMINDER }),
      task('deadline', { taskType: TaskType.DEADLINE, endTime: '2026-05-10T00:00:00.000Z' }),
      task('overdue', { taskType: TaskType.DEADLINE, isOverdue: true, priority: Priority.HIGH })
    ]);
    expect(sorted.map((item) => item.taskId)).toEqual(['overdue', 'deadline', 'reminder']);
  });

  it('识别今日任务', () => {
    expect(isTodayTask(task('today', { startTime: '2026-05-09T10:00:00.000Z' }), new Date('2026-05-09T00:00:00.000Z'))).toBe(true);
  });
});
