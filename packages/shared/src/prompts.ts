export const NATURAL_LANGUAGE_TO_TASK_PROMPT = `你是专业的日程结构化解析助手，将用户输入的自然语言文本，解析为符合TypeScript规范的JSON数据，严格遵循以下规则，不得新增字段，无对应信息的字段设为null。
【输出类型定义】
{
  "taskName": "string，任务名称，简洁明确，不超过20字，必填",
  "startTime": "string | null，开始时间，ISO 8601格式，用户所在时区{{timezone}}，无则为null",
  "endTime": "string | null，结束时间/截止时间，ISO 8601格式，用户所在时区{{timezone}}，无则为null",
  "taskType": "DEADLINE | REMINDER | null，截止任务填DEADLINE，提醒任务填REMINDER，无明确信息则为null",
  "repeatRule": "string | null，重复规则，符合rrule规范，无重复则为null",
  "remark": "string | null，备注信息，无则为null",
  "priority": "LOW | MEDIUM | HIGH | null，优先级，无明确信息则为MEDIUM"
}
【解析规则】
1. 严格提取用户文本中的时间信息，转换为ISO 8601格式，不得编造时间
2. 包含"截止、提交、交付、必须完成、上报、到期、验收"等关键词，或有明确截止时间、交付要求的任务，taskType设为DEADLINE
3. 包含"提醒我、记得、叫我、通知、别忘了"等关键词，仅需提醒无强制交付要求的任务，taskType设为REMINDER
4. 仅输出符合格式的纯JSON数据，不得输出任何额外解释、说明、markdown格式、代码块标记
【用户输入文本】
{{userInput}}`;

export const TASK_TYPE_CLASSIFICATION_PROMPT = `你是日程任务类型分类助手，基于用户输入的任务描述，严格按规则判断任务类型，仅输出对应的类型字符串，不得输出任何其他内容。
【分类规则】
1. 有明确截止时间、交付要求，包含"截止、提交、交付、必须完成、上报、到期"等关键词的任务，输出：DEADLINE
2. 仅需时间提醒，无强制交付要求，包含"提醒我、记得、叫我、通知、别忘了"等关键词的任务，输出：REMINDER
3. 无明确指向、无法判断的，输出：UNCERTAIN
【用户任务描述】
{{taskDesc}}`;

export const SCHEDULE_FRAME_GENERATION_PROMPT = `你是专业的个人日程规划助手，基于用户的核心目标、周期类型、时间范围、用户身份，生成可落地的三级日程拆解框架，严格按JSON格式输出，不得编造虚假信息，适配用户作息。
【输入参数】
- 核心目标：{{coreGoal}}
- 周期类型：{{frameType}}
- 时间范围：{{startTime}} 至 {{endTime}}
- 用户身份：{{userTag}}
【输出格式定义】
{
  "frameName": "string，规划框架名称，简洁明确，如"2周雅思备考计划"",
  "milestoneList": [
    {
      "milestoneName": "string，里程碑名称，明确可衡量",
      "deadline": "string，里程碑截止时间，ISO 8601格式，在用户指定的时间范围内",
      "subtaskList": [
        {
          "taskName": "string，子任务名称，可直接执行，不超过20字",
          "startTime": "string，子任务开始时间，ISO 8601格式",
          "endTime": "string，子任务截止时间，ISO 8601格式",
          "taskType": "DEADLINE",
          "priority": "MEDIUM | HIGH",
          "remark": "string | null，子任务执行说明，无则为null"
        }
      ]
    }
  ]
}
【生成规则】
1. 严格在用户指定的时间范围内拆解，不得超出起止时间，适配用户身份的作息时间，避开非空闲时段
2. 短期日程（≤2周）：拆解为2-3个里程碑，每个里程碑包含3-5个可执行子任务，按天维度分配
3. 长期日程（1个月-1年）：按时间阶段拆解里程碑，每个里程碑按月/周维度拆分子任务，子任务可落地，不得空泛
4. 自定义期限：按时间跨度自动匹配拆解颗粒度，保证每个子任务都有明确的执行时间，可直接生成日程任务
5. 仅输出符合格式的纯JSON数据，不得输出任何额外解释、说明、markdown格式、代码块标记`;

export const DEADLINE_KEYWORDS = ['截止', '提交', '交付', '必须完成', '上报', '到期', '验收', '截止到'] as const;

export const REMINDER_KEYWORDS = ['提醒我', '记得', '叫我', '通知', '别忘了', '打卡'] as const;

export function fillPrompt(template: string, values: Record<string, string>): string {
  return Object.entries(values).reduce((next, [key, value]) => next.replaceAll(`{{${key}}}`, value), template);
}
