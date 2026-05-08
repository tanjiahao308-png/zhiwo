import { Priority, ScheduleTask, TaskType } from '@zhiwo/shared';
import { buildTaskReminderSchedule, shouldDelayForDoNotDisturb } from '../src/services/reminderPolicy';

const baseTask: ScheduleTask = {
  taskId: 'task-1',
  userId: 'user-1',
  taskName: '交付版本',
  startTime: null,
  endTime: '2026-05-10T10:00:00.000Z',
  taskType: TaskType.DEADLINE,
  repeatRule: null,
  priority: Priority.HIGH,
  remark: null,
  isCompleted: false,
  isOverdue: false,
  createdAt: '2026-05-08T00:00:00.000Z',
  updatedAt: '2026-05-08T00:00:00.000Z',
  completedAt: null
};

describe('提醒策略', () => {
  it('DEADLINE默认生成四阶提醒并包含系统日历', () => {
    const schedules = buildTaskReminderSchedule(baseTask, false);
    expect(schedules.filter((item) => item.channel === 'LOCAL_PUSH')).toHaveLength(4);
    expect(schedules.some((item) => item.channel === 'SYSTEM_CALENDAR')).toBe(true);
  });

  it('HIGH优先级在免打扰时段不延后', () => {
    expect(shouldDelayForDoNotDisturb(new Date('2026-05-10T23:00:00+08:00'), Priority.HIGH)).toBe(false);
    expect(shouldDelayForDoNotDisturb(new Date('2026-05-10T23:00:00+08:00'), Priority.MEDIUM)).toBe(true);
  });
});
