import {
  NATURAL_LANGUAGE_TO_TASK_PROMPT,
  SCHEDULE_FRAME_GENERATION_PROMPT,
  TASK_TYPE_CLASSIFICATION_PROMPT,
  fillPrompt
} from '@zhiwo/shared';

describe('固定AI Prompt', () => {
  it('保留自然语言结构化解析Prompt关键规则', () => {
    expect(NATURAL_LANGUAGE_TO_TASK_PROMPT).toContain('不得新增字段，无对应信息的字段设为null');
    expect(NATURAL_LANGUAGE_TO_TASK_PROMPT).toContain('{{timezone}}');
    expect(NATURAL_LANGUAGE_TO_TASK_PROMPT).toContain('{{userInput}}');
  });

  it('保留任务类型判断Prompt的唯一输出约束', () => {
    expect(TASK_TYPE_CLASSIFICATION_PROMPT).toContain('仅输出对应的类型字符串');
    expect(TASK_TYPE_CLASSIFICATION_PROMPT).toContain('{{taskDesc}}');
  });

  it('保留规划Prompt的三级拆解约束', () => {
    expect(SCHEDULE_FRAME_GENERATION_PROMPT).toContain('生成可落地的三级日程拆解框架');
    expect(SCHEDULE_FRAME_GENERATION_PROMPT).toContain('{{coreGoal}}');
  });

  it('只替换模板变量', () => {
    const filled = fillPrompt('A {{x}} B {{y}}', { x: '1', y: '2' });
    expect(filled).toBe('A 1 B 2');
  });
});
