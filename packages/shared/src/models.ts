// 用户信息模型
export interface User {
  userId: string; // 唯一标识，UUID生成
  nickname: string;
  userTag: 'STUDENT' | 'WORKER' | 'FREELANCER' | 'OTHER'; // 用户身份标签，用于AI规划适配
  defaultRemindTime: string; // 每日待办推送默认时间，格式HH:mm
  timezone: string; // 用户时区，默认Asia/Shanghai
  createdAt: string;
  updatedAt: string;
}

// 任务类型枚举（核心业务规则，禁止修改）
export enum TaskType {
  DEADLINE = 'DEADLINE', // 到时截止任务：强约束，有明确截止时间，逾期标记
  REMINDER = 'REMINDER' // 到时提醒任务：弱约束，仅时间提醒，无截止要求
}

// 优先级枚举
export enum Priority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH'
}

// 日程任务核心模型
export interface ScheduleTask {
  taskId: string; // 唯一标识，UUID生成
  userId: string; // 所属用户ID
  taskName: string; // 任务名称，必填，≤20字
  startTime: string | null; // 开始时间，ISO 8601格式
  endTime: string | null; // 结束时间/截止时间，ISO 8601格式，DEADLINE类型必填
  taskType: TaskType; // 任务类型，必填
  repeatRule: string | null; // 重复规则，符合rrule规范，无重复则为null
  priority: Priority; // 优先级，默认MEDIUM
  remark: string | null; // 任务备注
  isCompleted: boolean; // 是否完成，默认false
  isOverdue: boolean; // 是否逾期，仅DEADLINE类型生效
  createdAt: string;
  updatedAt: string;
  completedAt: string | null; // 完成时间
}

export type FrameType = 'SHORT_TERM' | 'LONG_TERM' | 'CUSTOM';

export type UserTag = User['userTag'];

export interface ScheduleFrameMilestone {
  milestoneName: string;
  deadline: string;
  subtaskList: Array<Omit<ScheduleTask, 'userId' | 'taskId' | 'createdAt'>>;
}

// AI日程规划框架模型
export interface ScheduleFrame {
  frameId: string;
  userId: string;
  frameType: FrameType; // 周期类型，对应用户初始选项
  startTime: string; // 框架开始时间，ISO 8601
  endTime: string; // 框架结束时间，ISO 8601
  frameName: string; // 框架名称（如"2周备考计划"）
  milestoneList: ScheduleFrameMilestone[]; // 里程碑+子任务拆解结构
  createdAt: string;
}

export interface ParsedScheduleTaskInput {
  taskName: string;
  startTime: string | null;
  endTime: string | null;
  taskType: TaskType | null;
  repeatRule: string | null;
  remark: string | null;
  priority: Priority | null;
}

export interface ScheduleFrameGenerationResult {
  frameName: string;
  milestoneList: Array<{
    milestoneName: string;
    deadline: string;
    subtaskList: Array<{
      taskName: string;
      startTime: string;
      endTime: string;
      taskType: TaskType.DEADLINE;
      priority: Priority.MEDIUM | Priority.HIGH;
      remark: string | null;
    }>;
  }>;
}
