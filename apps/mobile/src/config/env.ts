import Config from 'react-native-config';

export const env = {
  apiBaseUrl: Config.API_BASE_URL ?? 'http://10.0.2.2:4000',
  timezone: Config.APP_TIMEZONE ?? 'Asia/Shanghai',
  encryptionNamespace: Config.LOCAL_ENCRYPTION_NAMESPACE ?? 'zhiwo.secure.v1',
  enableSmsFallback: Config.ENABLE_SMS_FALLBACK === 'true'
} as const;
