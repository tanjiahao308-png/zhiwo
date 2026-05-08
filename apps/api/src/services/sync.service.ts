import { CalendarImportRequest } from '@zhiwo/shared';
import { AppError } from '../utils/http';
import { bulkCreateTasks, importEventsToTasks } from './task.service';
import { prisma } from '../prisma';

export type SyncProvider = 'google' | 'outlook' | 'feishu' | 'dingtalk';

export interface ProviderStatus {
  provider: SyncProvider;
  configured: boolean;
  connected: boolean;
  message: string;
}

const providers = new Set<string>(['google', 'outlook', 'feishu', 'dingtalk']);

export function assertProvider(provider: string): SyncProvider {
  if (!providers.has(provider)) {
    throw new AppError(400, 'INVALID_PROVIDER', '不支持的同步服务');
  }
  return provider as SyncProvider;
}

export async function importCalendarEvents(userId: string, input: CalendarImportRequest) {
  return bulkCreateTasks(userId, importEventsToTasks(input.events));
}

export async function getProviderStatus(userId: string, provider: SyncProvider): Promise<ProviderStatus> {
  const binding = await prisma.syncBinding.findUnique({
    where: { userId_provider: { userId, provider } }
  });
  return {
    provider,
    configured: isConfigured(provider),
    connected: binding?.status === 'CONNECTED',
    message: isConfigured(provider) ? '适配层已配置，可接入真实OAuth流程' : '当前未配置平台凭据，适配层处于安全占位模式'
  };
}

export async function connectProvider(userId: string, provider: SyncProvider): Promise<ProviderStatus> {
  await prisma.syncBinding.upsert({
    where: { userId_provider: { userId, provider } },
    create: { userId, provider, status: isConfigured(provider) ? 'CONNECTED' : 'DISCONNECTED' },
    update: { status: isConfigured(provider) ? 'CONNECTED' : 'DISCONNECTED' }
  });
  return getProviderStatus(userId, provider);
}

function isConfigured(provider: SyncProvider): boolean {
  const envName =
    provider === 'google'
      ? 'GOOGLE_CALENDAR_CLIENT_ID'
      : provider === 'outlook'
        ? 'OUTLOOK_CLIENT_ID'
        : provider === 'feishu'
          ? 'FEISHU_APP_ID'
          : 'DINGTALK_APP_KEY';
  return Boolean(process.env[envName]);
}
