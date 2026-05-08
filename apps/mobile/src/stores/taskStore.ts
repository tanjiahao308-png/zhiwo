import { create } from 'zustand';
import { CreateTaskRequest, ScheduleTask, TaskType, UpdateTaskRequest } from '@zhiwo/shared';
import { api } from '@/services/api';
import { enqueue } from '@/services/offlineQueue';
import { scheduleTaskNotifications } from '@/services/reminderService';
import { getEncryptedItem, setEncryptedItem } from '@/services/secureStorage';
import { sortTodoTasks } from '@/utils/taskSort';

interface TaskState {
  tasks: ScheduleTask[];
  loading: boolean;
  error: string | null;
  hydrate(): Promise<void>;
  fetchTasks(params?: Record<string, string | boolean | undefined>): Promise<void>;
  createTask(input: CreateTaskRequest, offline?: boolean): Promise<ScheduleTask | null>;
  updateTask(taskId: string, input: UpdateTaskRequest): Promise<void>;
  complete(taskId: string): Promise<void>;
  restore(taskId: string): Promise<void>;
  handleOverdue(taskId: string, action: 'POSTPONE_TODAY' | 'CUSTOM_TIME' | 'ABANDON' | 'EDIT_DEADLINE', customEndTime?: string): Promise<void>;
}

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: [],
  loading: false,
  error: null,
  async hydrate() {
    const tasks = (await getEncryptedItem<ScheduleTask[]>('tasks-cache')) ?? [];
    set({ tasks: sortTodoTasks(tasks) });
  },
  async fetchTasks(params = { isCompleted: false }) {
    set({ loading: true, error: null });
    try {
      const response = await api.listTasks(params);
      await setEncryptedItem('tasks-cache', response.tasks);
      set({ tasks: sortTodoTasks(response.tasks), loading: false });
    } catch (error) {
      set({ loading: false, error: error instanceof Error ? error.message : '获取任务失败' });
    }
  },
  async createTask(input, offline = false) {
    set({ loading: true, error: null });
    try {
      if (offline) {
        await enqueue({ id: `${Date.now()}-task`, type: 'CREATE_TASK', payload: input, createdAt: new Date().toISOString() });
        set({ loading: false });
        return null;
      }
      const response = await api.createTask(input);
      const tasks = sortTodoTasks([...get().tasks, response.task]);
      await setEncryptedItem('tasks-cache', tasks);
      scheduleTaskNotifications(response.task);
      set({ tasks, loading: false });
      return response.task;
    } catch (error) {
      set({ loading: false, error: error instanceof Error ? error.message : '创建任务失败' });
      return null;
    }
  },
  async updateTask(taskId, input) {
    const response = await api.updateTask(taskId, input);
    const tasks = sortTodoTasks(get().tasks.map((task) => (task.taskId === taskId ? response.task : task)));
    await setEncryptedItem('tasks-cache', tasks);
    set({ tasks });
  },
  async complete(taskId) {
    const response = await api.completeTask(taskId);
    const tasks = get().tasks.filter((task) => task.taskId !== response.task.taskId);
    await setEncryptedItem('tasks-cache', tasks);
    set({ tasks });
  },
  async restore(taskId) {
    const response = await api.restoreTask(taskId);
    const tasks = sortTodoTasks([...get().tasks, response.task].filter((task) => task.taskType === TaskType.DEADLINE || task.taskType === TaskType.REMINDER));
    await setEncryptedItem('tasks-cache', tasks);
    set({ tasks });
  },
  async handleOverdue(taskId, action, customEndTime) {
    const response = await api.overdueAction(taskId, { action, customEndTime });
    const tasks = sortTodoTasks(get().tasks.map((task) => (task.taskId === taskId ? response.task : task)).filter((task) => !task.isCompleted));
    await setEncryptedItem('tasks-cache', tasks);
    set({ tasks });
  }
}));
