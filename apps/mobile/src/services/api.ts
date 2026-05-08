import axios, { AxiosError, AxiosInstance, AxiosRequestConfig } from 'axios';
import { ApiResponse, AuthResponse, CalendarImportRequest, CreateTaskRequest, DataExportResponse, GenerateFrameRequest, LoginRequest, ModifyTaskRequest, ParseTaskRequest, ParseTaskResponse, RegisterRequest, ScheduleFrame, ScheduleTask, UpdateTaskRequest } from '@zhiwo/shared';
import { env } from '@/config/env';
import { getEncryptedItem, setEncryptedItem } from './secureStorage';

interface TokenState {
  token: string;
}

const client: AxiosInstance = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 15000
});

client.interceptors.request.use(async (config) => {
  const tokenState = await getEncryptedItem<TokenState>('auth-token');
  if (tokenState?.token) {
    config.headers.set('Authorization', `Bearer ${tokenState.token}`);
  }
  return config;
});

async function request<T>(config: AxiosRequestConfig, retries = 2): Promise<T> {
  try {
    const response = await client.request<ApiResponse<T>>(config);
    if (!response.data.success) {
      throw new Error(response.data.message);
    }
    return response.data.data;
  } catch (error) {
    const axiosError = error as AxiosError;
    const canRetry = retries > 0 && (!axiosError.response || axiosError.code === 'ECONNABORTED');
    if (canRetry) {
      await new Promise((resolve) => setTimeout(resolve, 350));
      return request<T>(config, retries - 1);
    }
    throw error instanceof Error ? error : new Error('网络请求失败');
  }
}

export const api = {
  async register(input: RegisterRequest): Promise<AuthResponse> {
    const data = await request<AuthResponse>({ url: '/auth/register', method: 'POST', data: input });
    await setEncryptedItem('auth-token', { token: data.token });
    return data;
  },
  async login(input: LoginRequest): Promise<AuthResponse> {
    const data = await request<AuthResponse>({ url: '/auth/login', method: 'POST', data: input });
    await setEncryptedItem('auth-token', { token: data.token });
    return data;
  },
  listTasks(params: Record<string, string | boolean | undefined>): Promise<{ tasks: ScheduleTask[] }> {
    return request({ url: '/tasks', method: 'GET', params });
  },
  createTask(input: CreateTaskRequest): Promise<{ task: ScheduleTask }> {
    return request({ url: '/tasks', method: 'POST', data: input });
  },
  updateTask(taskId: string, input: UpdateTaskRequest): Promise<{ task: ScheduleTask }> {
    return request({ url: `/tasks/${taskId}`, method: 'PATCH', data: input });
  },
  completeTask(taskId: string): Promise<{ task: ScheduleTask }> {
    return request({ url: `/tasks/${taskId}/complete`, method: 'POST' });
  },
  restoreTask(taskId: string): Promise<{ task: ScheduleTask }> {
    return request({ url: `/tasks/${taskId}/restore`, method: 'POST' });
  },
  overdueAction(taskId: string, data: { action: 'POSTPONE_TODAY' | 'CUSTOM_TIME' | 'ABANDON' | 'EDIT_DEADLINE'; customEndTime?: string }): Promise<{ task: ScheduleTask }> {
    return request({ url: `/tasks/${taskId}/overdue-action`, method: 'POST', data });
  },
  conflicts(data: { startTime: string | null; endTime: string | null; excludeTaskId?: string }): Promise<{ hasConflict: boolean; conflicts: ScheduleTask[] }> {
    return request({ url: '/tasks/conflicts', method: 'POST', data });
  },
  parseTask(input: ParseTaskRequest): Promise<ParseTaskResponse> {
    return request({ url: '/ai/parse-task', method: 'POST', data: input });
  },
  classifyTask(taskDesc: string): Promise<{ taskType: string; source: string }> {
    return request({ url: '/ai/classify-task', method: 'POST', data: { taskDesc } });
  },
  modifyTask(input: ModifyTaskRequest): Promise<{ updatedTask: ScheduleTask | null }> {
    return request({ url: '/ai/modify-task', method: 'POST', data: input });
  },
  async transcribeAudio(fileUri: string): Promise<{ text: string }> {
    const formData = new FormData();
    formData.append('audio', {
      uri: fileUri,
      name: 'voice-input.m4a',
      type: 'audio/m4a'
    } as unknown as Blob);
    return request({ url: '/ai/transcribe', method: 'POST', data: formData, headers: { 'Content-Type': 'multipart/form-data' } });
  },
  generateFrame(input: GenerateFrameRequest): Promise<{ frame: ScheduleFrame }> {
    return request({ url: '/frames/generate', method: 'POST', data: input });
  },
  frameToTasks(frameId: string): Promise<{ tasks: ScheduleTask[] }> {
    return request({ url: `/frames/${frameId}/create-tasks`, method: 'POST' });
  },
  listFrames(): Promise<{ frames: ScheduleFrame[] }> {
    return request({ url: '/frames', method: 'GET' });
  },
  importCalendar(input: CalendarImportRequest): Promise<{ tasks: ScheduleTask[] }> {
    return request({ url: '/sync/import-calendar', method: 'POST', data: input });
  },
  exportData(): Promise<DataExportResponse> {
    return request({ url: '/users/me/export', method: 'GET' });
  },
  deleteAccount(): Promise<{ deleted: boolean }> {
    return request({ url: '/users/me/delete', method: 'DELETE' });
  }
};
