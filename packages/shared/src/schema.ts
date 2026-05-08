import { ParsedScheduleTaskInput, Priority, ScheduleFrameGenerationResult, TaskType, UserTag } from './models';

const taskTypes = new Set<string>(Object.values(TaskType));
const priorities = new Set<string>(Object.values(Priority));
const userTags = new Set<string>(['STUDENT', 'WORKER', 'FREELANCER', 'OTHER']);

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isTaskType(value: unknown): value is TaskType {
  return typeof value === 'string' && taskTypes.has(value);
}

export function isPriority(value: unknown): value is Priority {
  return typeof value === 'string' && priorities.has(value);
}

export function isUserTag(value: unknown): value is UserTag {
  return typeof value === 'string' && userTags.has(value);
}

export function isIsoStringOrNull(value: unknown): value is string | null {
  if (value === null) {
    return true;
  }
  return typeof value === 'string' && !Number.isNaN(Date.parse(value));
}

export function assertParsedScheduleTaskInput(value: unknown): ParsedScheduleTaskInput {
  if (!isRecord(value)) {
    throw new Error('AI解析结果不是JSON对象');
  }

  const taskName = value.taskName;
  const startTime = value.startTime;
  const endTime = value.endTime;
  const taskType = value.taskType;
  const repeatRule = value.repeatRule;
  const remark = value.remark;
  const priority = value.priority;

  if (typeof taskName !== 'string' || taskName.trim().length === 0 || [...taskName.trim()].length > 20) {
    throw new Error('AI解析结果taskName无效');
  }
  if (!isIsoStringOrNull(startTime) || !isIsoStringOrNull(endTime)) {
    throw new Error('AI解析结果时间格式无效');
  }
  if (!(taskType === null || isTaskType(taskType))) {
    throw new Error('AI解析结果taskType无效');
  }
  if (!(repeatRule === null || typeof repeatRule === 'string')) {
    throw new Error('AI解析结果repeatRule无效');
  }
  if (!(remark === null || typeof remark === 'string')) {
    throw new Error('AI解析结果remark无效');
  }
  if (!(priority === null || isPriority(priority))) {
    throw new Error('AI解析结果priority无效');
  }

  return {
    taskName: taskName.trim(),
    startTime,
    endTime,
    taskType,
    repeatRule,
    remark,
    priority
  };
}

export function assertScheduleFrameGenerationResult(value: unknown): ScheduleFrameGenerationResult {
  if (!isRecord(value) || typeof value.frameName !== 'string' || !Array.isArray(value.milestoneList)) {
    throw new Error('AI规划结果格式无效');
  }

  const milestoneList = value.milestoneList.map((milestone): ScheduleFrameGenerationResult['milestoneList'][number] => {
    if (!isRecord(milestone) || typeof milestone.milestoneName !== 'string' || typeof milestone.deadline !== 'string' || !Array.isArray(milestone.subtaskList)) {
      throw new Error('AI规划里程碑格式无效');
    }

    return {
      milestoneName: milestone.milestoneName,
      deadline: milestone.deadline,
      subtaskList: milestone.subtaskList.map((task) => {
        if (!isRecord(task) || typeof task.taskName !== 'string' || typeof task.startTime !== 'string' || typeof task.endTime !== 'string') {
          throw new Error('AI规划子任务格式无效');
        }
        if (task.taskType !== TaskType.DEADLINE || !(task.priority === Priority.MEDIUM || task.priority === Priority.HIGH)) {
          throw new Error('AI规划子任务类型或优先级无效');
        }
        if (!(task.remark === null || typeof task.remark === 'string')) {
          throw new Error('AI规划子任务备注无效');
        }
        return {
          taskName: task.taskName,
          startTime: task.startTime,
          endTime: task.endTime,
          taskType: TaskType.DEADLINE,
          priority: task.priority,
          remark: task.remark
        };
      })
    };
  });

  return {
    frameName: value.frameName,
    milestoneList
  };
}

export function parseJsonObject(text: string): unknown {
  const trimmed = text.trim();
  if (trimmed.startsWith('```')) {
    throw new Error('AI返回包含代码块标记，违反固定输出协议');
  }
  return JSON.parse(trimmed) as unknown;
}
