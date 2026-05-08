import { RRule, Frequency } from 'rrule';

export type RepeatKind = 'NONE' | 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY' | 'CUSTOM';

export interface RepeatRuleInput {
  kind: RepeatKind;
  interval?: number;
  byWeekday?: number[];
  customRRule?: string;
  dtstart?: Date;
}

const frequencyMap: Record<Exclude<RepeatKind, 'NONE' | 'CUSTOM'>, Frequency> = {
  DAILY: RRule.DAILY,
  WEEKLY: RRule.WEEKLY,
  MONTHLY: RRule.MONTHLY,
  YEARLY: RRule.YEARLY
};

export function buildRepeatRule(input: RepeatRuleInput): string | null {
  if (input.kind === 'NONE') {
    return null;
  }
  if (input.kind === 'CUSTOM') {
    return input.customRRule?.trim() || null;
  }
  const rule = new RRule({
    freq: frequencyMap[input.kind],
    interval: input.interval && input.interval > 0 ? input.interval : 1,
    byweekday: input.byWeekday,
    dtstart: input.dtstart
  });
  return rule.toString();
}

export function isValidRRule(value: string | null): boolean {
  if (!value) {
    return true;
  }
  try {
    RRule.fromString(value);
    return true;
  } catch {
    return false;
  }
}
