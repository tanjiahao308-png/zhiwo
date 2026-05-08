import { Priority } from '@zhiwo/shared';
import { shouldDelayForQuietHours } from '../src/services/reminderService';

describe('移动端免打扰提醒', () => {
  it('非高优先级在夜间延后', () => {
    expect(shouldDelayForQuietHours(new Date('2026-05-09T23:30:00+08:00'), Priority.MEDIUM)).toBe(true);
  });

  it('高优先级不延后', () => {
    expect(shouldDelayForQuietHours(new Date('2026-05-09T23:30:00+08:00'), Priority.HIGH)).toBe(false);
  });
});
