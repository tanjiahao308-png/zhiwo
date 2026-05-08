import { buildRepeatRule, isValidRRule } from '../src/utils/repeatRule';

describe('重复规则', () => {
  it('生成每日RRULE', () => {
    const rule = buildRepeatRule({ kind: 'DAILY', interval: 1, dtstart: new Date('2026-05-09T00:00:00.000Z') });
    expect(rule).toContain('FREQ=DAILY');
    expect(isValidRRule(rule)).toBe(true);
  });

  it('允许自定义规则', () => {
    const rule = buildRepeatRule({ kind: 'CUSTOM', customRRule: 'FREQ=WEEKLY;INTERVAL=2;BYDAY=MO' });
    expect(rule).toBe('FREQ=WEEKLY;INTERVAL=2;BYDAY=MO');
    expect(isValidRRule(rule)).toBe(true);
  });
});
