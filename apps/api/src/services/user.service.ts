import { DataExportResponse } from '@zhiwo/shared';
import { prisma } from '../prisma';
import { AppError } from '../utils/http';
import { mapFrame, mapTask, mapUser } from './mapper';

export async function exportUserData(userId: string): Promise<DataExportResponse> {
  const user = await prisma.user.findUnique({
    where: { userId },
    include: { scheduleTasks: true, scheduleFrames: true }
  });
  if (!user) {
    throw new AppError(404, 'USER_NOT_FOUND', '用户不存在');
  }
  return {
    user: mapUser(user),
    tasks: user.scheduleTasks.map(mapTask),
    frames: user.scheduleFrames.map(mapFrame)
  };
}

export async function deleteUserAccount(userId: string): Promise<void> {
  await prisma.user.delete({ where: { userId } });
}
