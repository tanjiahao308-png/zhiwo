import { Alert, Linking, PermissionsAndroid, Platform } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import Voice, { SpeechErrorEvent, SpeechResultsEvent } from 'react-native-voice';
import { ParseTaskResponse } from '@zhiwo/shared';
import { env } from '@/config/env';
import { api } from './api';
import { enqueue } from './offlineQueue';

export type VoiceStatus = 'IDLE' | 'RECORDING' | 'PAUSED' | 'PROCESSING' | 'ERROR';

export interface VoiceRecognitionCallbacks {
  onPartialText(text: string): void;
  onError(message: string): void;
}

export async function requestMicrophonePermission(): Promise<boolean> {
  if (Platform.OS !== 'android') {
    return true;
  }
  const result = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.RECORD_AUDIO);
  if (result !== PermissionsAndroid.RESULTS.GRANTED) {
    Alert.alert('需要麦克风权限', '你可以继续使用手动输入；如需语音录入，请在系统设置中开启麦克风权限。', [
      { text: '手动输入' },
      { text: '去设置', onPress: () => Linking.openSettings() }
    ]);
    return false;
  }
  return true;
}

export async function startSpeechRecognition(callbacks: VoiceRecognitionCallbacks): Promise<void> {
  const granted = await requestMicrophonePermission();
  if (!granted) {
    throw new Error('麦克风权限被拒绝');
  }
  Voice.onSpeechResults = (event: SpeechResultsEvent) => callbacks.onPartialText(event.value?.[0] ?? '');
  Voice.onSpeechError = (event: SpeechErrorEvent) => callbacks.onError(event.error?.message ?? '语音识别失败');
  await Voice.start('zh-CN');
}

export async function stopSpeechRecognition(): Promise<string> {
  await Voice.stop();
  await Voice.destroy();
  Voice.removeAllListeners();
  return '';
}

export async function parseTranscriptWithFallback(text: string): Promise<ParseTaskResponse | null> {
  const network = await NetInfo.fetch();
  if (!network.isConnected) {
    await enqueue({
      id: `${Date.now()}-voice`,
      type: 'VOICE_TRANSCRIPT',
      payload: { text, timezone: env.timezone },
      createdAt: new Date().toISOString()
    });
    return null;
  }
  const result = await api.parseTask({ userInput: text, timezone: env.timezone });
  return result;
}

export async function transcribeRecordedAudioWithWhisper(fileUri: string): Promise<string> {
  const network = await NetInfo.fetch();
  if (!network.isConnected) {
    throw new Error('离线状态下将使用端侧语音识别，音频文件不会上传');
  }
  const result = await api.transcribeAudio(fileUri);
  return result.text;
}
