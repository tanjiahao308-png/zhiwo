import { FrameType, ParsedScheduleTaskInput, Priority, ScheduleFrame, ScheduleTask, TaskType, User, UserTag } from './models';

export interface ApiErrorResponse {
  success: false;
  message: string;
  code: string;
  requestId?: string;
  details?: Record<string, unknown>;
}

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  requestId?: string;
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

export interface RegisterRequest {
  nickname: string;
  password: string;
  userTag?: UserTag;
  timezone?: string;
}

export interface LoginRequest {
  nickname: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface CreateTaskRequest {
  taskName: string;
  startTime: string | null;
  endTime: string | null;
  taskType: TaskType;
  repeatRule: string | null;
  priority?: Priority;
  remark?: string | null;
}

export interface UpdateTaskRequest extends Partial<CreateTaskRequest> {
  isCompleted?: boolean;
  completedAt?: string | null;
}

export interface TaskFilterQuery {
  taskType?: TaskType;
  priority?: Priority;
  isCompleted?: boolean;
  startTime?: string;
  endTime?: string;
}

export interface ConflictCheckRequest {
  startTime: string | null;
  endTime: string | null;
  excludeTaskId?: string;
}

export interface ConflictCheckResponse {
  hasConflict: boolean;
  conflicts: ScheduleTask[];
}

export type OverdueAction = 'POSTPONE_TODAY' | 'CUSTOM_TIME' | 'ABANDON' | 'EDIT_DEADLINE';

export interface OverdueActionRequest {
  action: OverdueAction;
  customEndTime?: string;
}

export interface ParseTaskRequest {
  userInput: string;
  timezone: string;
}

export interface ParseTaskResponse {
  parsed: ParsedScheduleTaskInput;
  missingFields: Array<keyof ParsedScheduleTaskInput>;
}

export interface ClassifyTaskRequest {
  taskDesc: string;
}

export interface ClassifyTaskResponse {
  taskType: TaskType | 'UNCERTAIN';
  source: 'KEYWORD' | 'HABIT' | 'AI';
}

export interface ModifyTaskRequest {
  command: string;
  timezone: string;
}

export interface ModifyTaskResponse {
  matchedTask: ScheduleTask | null;
  updatedTask: ScheduleTask | null;
  parsedPatch: Partial<CreateTaskRequest>;
  confidence: number;
}

export interface GenerateFrameRequest {
  coreGoal: string;
  frameType: FrameType;
  startTime: string;
  endTime: string;
  granularity?: 'DAY' | 'WEEK' | 'MONTH';
}

export interface RegenerateFrameRequest {
  granularity: 'DAY' | 'WEEK' | 'MONTH';
}

export interface FrameResponse {
  frame: ScheduleFrame;
}

export interface CalendarImportEvent {
  title: string;
  startDate: string;
  endDate?: string;
  notes?: string | null;
  calendarId?: string;
}

export interface CalendarImportRequest {
  events: CalendarImportEvent[];
}

export interface DataExportResponse {
  user: User;
  tasks: ScheduleTask[];
  frames: ScheduleFrame[];
}
