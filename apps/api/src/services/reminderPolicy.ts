import { Priority, ScheduleTask, TaskType } from '@zhiwo/shared';

export interface ReminderSchedule {
  notificationId: string;
  taskId: string;
  fireAt: string;
  channel: 'LOCAL_PUSH' | 'SYSTEM_CALENDAR' | 'SMS';
  action: 'TASK_REMINDER' | 'OVERDUE_REMINDER' | 'DAILY_SUMMARY';
}

function minutesBefore(iso: string, minutes: number): string {
  return new Date(Date.parse(iso) - minutes * 60_000).toISOString();
}

export function buildTaskReminderSchedule(task: ScheduleTask, smsEnabled: boolean): ReminderSchedule[] {
  const schedules: ReminderSchedule[] = [];
  const targetTime = task.endTime ?? task.startTime;
  if (!targetTime) {
    return schedules;
  }

  if (task.taskType === TaskType.DEADLINE) {
    [1440, 120, 10, 0].forEach((minutes) => {
      schedules.push({
        notificationId: `${task.taskId}:deadline:${minutes}`,
        taskId: task.taskId,
        fireAt: minutes === 0 ? targetTime : minutesBefore(targetTime, minutes),
        channel: 'LOCAL_PUSH',
        action: 'TASK_REMINDER'
      });
    });
  } else {
    schedules.push({
      notificationId: `${task.taskId}:reminder:0`,
      taskId: task.taskId,
      fireAt: targetTime,
      channel: 'LOCAL_PUSH',
      action: 'TASK_REMINDER'
    });
  }

  schedules.push({
    notificationId: `${task.taskId}:calendar`,
    taskId: task.taskId,
    fireAt: targetTime,
    channel: 'SYSTEM_CALENDAR',
    action: 'TASK_REMINDER'
  });

  if (smsEnabled && task.priority === Priority.HIGH) {
    schedules.push({
      notificationId: `${task.taskId}:sms`,
      taskId: task.taskId,
      fireAt: targetTime,
      channel: 'SMS',
      action: 'TASK_REMINDER'
    });
  }

  return schedules;
}

export function shouldDelayForDoNotDisturb(fireAt: Date, priority: Priority, quietStartHour = 22, quietEndHour = 7): boolean {
  const hour = fireAt.getHours();
  const inQuietHours = quietStartHour > quietEndHour ? hour >= quietStartHour || hour < quietEndHour : hour >= quietStartHour && hour < quietEndHour;
  return inQuietHours && priority !== Priority.HIGH;
}
