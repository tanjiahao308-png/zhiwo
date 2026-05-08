import RNCalendarEvents from 'react-native-calendar-events';
import { CalendarImportEvent, ScheduleTask } from '@zhiwo/shared';

export async function requestCalendarPermission(): Promise<boolean> {
  const status = await RNCalendarEvents.requestPermissions();
  return status === 'authorized';
}

export async function fetchSystemCalendarEvents(startDate: string, endDate: string): Promise<CalendarImportEvent[]> {
  const authorized = await requestCalendarPermission();
  if (!authorized) {
    return [];
  }
  const events = await RNCalendarEvents.fetchAllEvents(startDate, endDate);
  return events.map((event) => ({
    title: event.title,
    startDate: event.startDate,
    endDate: event.endDate,
    notes: event.notes ?? null,
    calendarId: event.calendar?.id
  }));
}

export async function syncTaskToSystemCalendar(task: ScheduleTask): Promise<string | null> {
  if (!task.startTime && !task.endTime) {
    return null;
  }
  const authorized = await requestCalendarPermission();
  if (!authorized) {
    return null;
  }
  return RNCalendarEvents.saveEvent(task.taskName, {
    startDate: task.startTime ?? task.endTime ?? new Date().toISOString(),
    endDate: task.endTime ?? task.startTime ?? new Date().toISOString(),
    notes: task.remark ?? undefined,
    alarms: [{ date: -10 }]
  });
}
