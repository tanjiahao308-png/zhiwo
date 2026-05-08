import NetInfo from '@react-native-community/netinfo';
import { CreateTaskRequest, ScheduleTask } from '@zhiwo/shared';
import { api } from './api';
import { getEncryptedItem, setEncryptedItem } from './secureStorage';

export type OfflineOperation =
  | { id: string; type: 'CREATE_TASK'; payload: CreateTaskRequest; createdAt: string }
  | { id: string; type: 'VOICE_TRANSCRIPT'; payload: { text: string; timezone: string }; createdAt: string };

const queueKey = 'offline-queue';

export async function enqueue(operation: OfflineOperation): Promise<void> {
  const queue = (await getEncryptedItem<OfflineOperation[]>(queueKey)) ?? [];
  await setEncryptedItem(queueKey, [...queue, operation]);
}

export async function readQueue(): Promise<OfflineOperation[]> {
  return (await getEncryptedItem<OfflineOperation[]>(queueKey)) ?? [];
}

export async function flushQueue(): Promise<ScheduleTask[]> {
  const state = await NetInfo.fetch();
  if (!state.isConnected) {
    return [];
  }
  const queue = await readQueue();
  const created: ScheduleTask[] = [];
  const remaining: OfflineOperation[] = [];

  for (const item of queue) {
    try {
      if (item.type === 'CREATE_TASK') {
        const result = await api.createTask(item.payload);
        created.push(result.task);
      } else {
        const parsed = await api.parseTask({ userInput: item.payload.text, timezone: item.payload.timezone });
        const result = await api.createTask(parsed.parsed);
        created.push(result.task);
      }
    } catch {
      remaining.push(item);
    }
  }
  await setEncryptedItem(queueKey, remaining);
  return created;
}
