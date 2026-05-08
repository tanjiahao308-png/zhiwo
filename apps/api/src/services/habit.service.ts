import { TaskType } from '@zhiwo/shared';
import { prisma } from '../prisma';

interface TypeStats {
  deadlineCorrections?: number;
  reminderCorrections?: number;
}

function readStats(value: unknown): TypeStats {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return {};
  }
  const record = value as Record<string, unknown>;
  return {
    deadlineCorrections: typeof record.deadlineCorrections === 'number' ? record.deadlineCorrections : 0,
    reminderCorrections: typeof record.reminderCorrections === 'number' ? record.reminderCorrections : 0
  };
}

export async function recordTypeCorrection(userId: string, correctedType: TaskType): Promise<void> {
  const profile = await prisma.userHabitProfile.upsert({
    where: { userId },
    update: { correctionCount: { increment: 1 } },
    create: { userId, correctionCount: 1 }
  });
  const stats = readStats(profile.typeCorrectionStats);
  const nextStats: TypeStats = {
    deadlineCorrections: (stats.deadlineCorrections ?? 0) + (correctedType === TaskType.DEADLINE ? 1 : 0),
    reminderCorrections: (stats.reminderCorrections ?? 0) + (correctedType === TaskType.REMINDER ? 1 : 0)
  };
  const shouldOptimize = (profile.correctionCount + 1) % 10 === 0;
  await prisma.userHabitProfile.update({
    where: { userId },
    data: {
      typeCorrectionStats: nextStats,
      optimizedPromptHint: shouldOptimize ? buildHabitHint(nextStats) : profile.optimizedPromptHint
    }
  });
}

export async function classifyByHabit(userId: string): Promise<TaskType | 'UNCERTAIN'> {
  const profile = await prisma.userHabitProfile.findUnique({ where: { userId } });
  if (!profile) {
    return 'UNCERTAIN';
  }
  const stats = readStats(profile.typeCorrectionStats);
  const deadline = stats.deadlineCorrections ?? 0;
  const reminder = stats.reminderCorrections ?? 0;
  if (deadline >= reminder + 5) {
    return TaskType.DEADLINE;
  }
  if (reminder >= deadline + 5) {
    return TaskType.REMINDER;
  }
  return 'UNCERTAIN';
}

function buildHabitHint(stats: TypeStats): string {
  const deadline = stats.deadlineCorrections ?? 0;
  const reminder = stats.reminderCorrections ?? 0;
  return `用户近10次以上修正统计：DEADLINE=${deadline}, REMINDER=${reminder}。本字段仅用于本地习惯优先级，不改写固定OpenAI Prompt。`;
}
