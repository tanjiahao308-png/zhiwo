import { Priority, ScheduleTask, TaskType } from '@zhiwo/shared';
import { inferTaskTypeByKeywords, sortTodoTasks, validateTaskInput } from '../src/services/taskRules';

function task(partial: Partial<ScheduleTask>): ScheduleTask {
  return {
    taskId: partial.taskId ?? 't',
    userId: 'u',
    taskName: partial.taskName ?? '任务',
    startTime: partial.startTime ?? null,
    endTime: partial.endTime ?? null,
    taskType: partial.taskType ?? TaskType.REMINDER,
    repeatRule: null,
    priority: partial.priority ?? Priority.MEDIUM,
    remark: null,
    isCompleted: false,
    isOverdue: partial.isOverdue ?? false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    completedAt: null
  };
}

describe('任务核心业务规则', () => {
  it('按固定关键词判断DEADLINE', () => {
    expect(inferTaskTypeByKeywords('明天截止提交论文')).toBe(TaskType.DEADLINE);
  });

  it('按固定关键词判断REMINDER', () => {
    expect(inferTaskTypeByKeywords('提醒我下午打卡')).toBe(TaskType.REMINDER);
  });

  it('DEADLINE必须有endTime', () => {
    expect(() =>
      validateTaskInput({
        taskName: '交报告',
        taskType: TaskType.DEADLINE,
        startTime: null,
        endTime: null,
        repeatRule: null
      })
    ).toThrow('DEADLINE任务必须填写截止时间');
  });

  it('待办排序遵循逾期、DEADLINE、优先级、截止时间', () => {
    const tasks = [
      task({ taskId: 'low', taskType: TaskType.REMINDER, priority: Priority.LOW }),
      task({ taskId: 'deadline', taskType: TaskType.DEADLINE, priority: Priority.MEDIUM, endTime: '2026-05-10T01:00:00.000Z' }),
      task({ taskId: 'overdue', taskType: TaskType.DEADLINE, priority: Priority.HIGH, isOverdue: true, endTime: '2026-05-01T01:00:00.000Z' })
    ];
    expect(sortTodoTasks(tasks).map((item) => item.taskId)).toEqual(['overdue', 'deadline', 'low']);
  });
});
