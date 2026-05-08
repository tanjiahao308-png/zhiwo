import React, { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { Button, Card, Text } from 'react-native-paper';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { RootStackParamList } from '@/navigation/types';
import { parseTranscriptWithFallback, startSpeechRecognition, stopSpeechRecognition, VoiceStatus } from '@/services/voiceService';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function VoiceInputScreen(): React.JSX.Element {
  const navigation = useNavigation<Nav>();
  const [status, setStatus] = useState<VoiceStatus>('IDLE');
  const [transcript, setTranscript] = useState('');

  const start = async () => {
    try {
      setStatus('RECORDING');
      await startSpeechRecognition({
        onPartialText: setTranscript,
        onError: (message) => {
          setStatus('ERROR');
          Alert.alert('语音识别失败', message);
        }
      });
    } catch {
      setStatus('ERROR');
      navigation.replace('ManualTask');
    }
  };

  const stop = async () => {
    setStatus('PROCESSING');
    await stopSpeechRecognition();
    if (!transcript.trim()) {
      Alert.alert('没有识别到内容');
      setStatus('IDLE');
      return;
    }
    const parsed = await parseTranscriptWithFallback(transcript.trim());
    if (!parsed) {
      Alert.alert('已离线暂存', '联网后会自动结构化解析。');
      navigation.navigate('MainTabs', { screen: 'Today' });
      return;
    }
    navigation.replace('ManualTask', { transcript });
  };

  return (
    <View style={styles.container}>
      <Card style={styles.card}>
        <Card.Content style={styles.content}>
          <Text variant="headlineSmall">语音输入</Text>
          <Text variant="bodyLarge">{transcript || '点击开始，说出你的日程。'}</Text>
          <View style={styles.actions}>
            <Button icon="microphone" mode="contained" disabled={status === 'RECORDING'} onPress={() => void start()}>
              开始
            </Button>
            <Button icon="pause" mode="outlined" disabled={status !== 'RECORDING'} onPress={() => setStatus('PAUSED')}>
              暂停
            </Button>
            <Button icon="stop" mode="contained-tonal" disabled={status !== 'RECORDING' && status !== 'PAUSED'} onPress={() => void stop()}>
              停止
            </Button>
          </View>
        </Card.Content>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 16
  },
  card: {
    borderRadius: 8
  },
  content: {
    gap: 18
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12
  }
});
