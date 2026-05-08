import PushNotification from 'react-native-push-notification';
import { Priority, ScheduleTask, TaskType } from '@zhiwo/shared';

const channelId = 'zhiwo-reminders';

export function configureNotifications(onAction: (taskId: string, action: 'complete' | 'delay') => void): void {
  PushNotification.configure({
    requestPermissions: false,
    popInitialNotification: true,
    onNotification: (notification) => {
      const taskId = notification.userInfo?.taskId;
      if (!taskId) {
        return;
      }
      if (notification.action === '已完成') {
        onAction(taskId, 'complete');
      }
      if (notification.action === '延后1小时') {
        onAction(taskId, 'delay');
      }
    }
  });
  PushNotification.createChannel({ channelId, channelName: '知我日程提醒', importance: 4 }, () => undefined);
}

export function scheduleTaskNotifications(task: ScheduleTask): void {
  const target = task.endTime ?? task.startTime;
  if (!target) {
    return;
  }
  const fireAt = new Date(target);
  const offsets = task.taskType === TaskType.DEADLINE ? [1440, 120, 10, 0] : [0];
  offsets.forEach((minutes) => {
    const date = new Date(fireAt.getTime() - minutes * 60_000);
    if (date.getTime() <= Date.now()) {
      return;
    }
    PushNotification.localNotificationSchedule({
      id: `${task.taskId}-${minutes}`,
      channelId,
      title: task.taskType === TaskType.DEADLINE ? '截止任务提醒' : '日程提醒',
      message: `${task.taskName}${minutes > 0 ? `，还有${minutes}分钟` : ''}`,
      date: shouldDelayForQuietHours(date, task.priority) ? nextQuietEnd(date) : date,
      allowWhileIdle: task.priority === Priority.HIGH,
      actions: ['已完成', '延后1小时'],
      userInfo: { taskId: task.taskId }
    });
  });
}

export function scheduleDailySummary(defaultRemindTime: string, count: number): void {
  const [hourText, minuteText] = defaultRemindTime.split(':');
  const date = new Date();
  date.setHours(Number(hourText ?? 8), Number(minuteText ?? 0), 0, 0);
  if (date.getTime() <= Date.now()) {
    date.setDate(date.getDate() + 1);
  }
  PushNotification.localNotificationSchedule({
    id: 'daily-summary',
    channelId,
    title: '今日待办',
    message: count > 0 ? `今天有${count}项待办需要处理` : '今天暂时没有待办',
    date,
    allowWhileIdle: false
  });
}

export function shouldDelayForQuietHours(date: Date, priority: Priority): boolean {
  const hour = date.getHours();
  return priority !== Priority.HIGH && (hour >= 22 || hour < 7);
}

function nextQuietEnd(date: Date): Date {
  const next = new Date(date);
  if (next.getHours() >= 22) {
    next.setDate(next.getDate() + 1);
  }
  next.setHours(7, 0, 0, 0);
  return next;
}
