import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';
import { Button, SegmentedButtons, Text, TextInput } from 'react-native-paper';
import { useAuthStore } from '@/stores/authStore';

export function LoginScreen(): React.JSX.Element {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [nickname, setNickname] = useState('');
  const [password, setPassword] = useState('');
  const { login, register, loading, error } = useAuthStore();

  const submit = async () => {
    if (mode === 'login') {
      await login(nickname, password);
    } else {
      await register(nickname, password);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.container}>
      <View style={styles.panel}>
        <Text variant="headlineMedium">知我日程表</Text>
        <Text variant="bodyMedium">语音快速录入，AI 拆解规划，提醒一路跟上。</Text>
        <SegmentedButtons
          value={mode}
          onValueChange={(value) => setMode(value as 'login' | 'register')}
          buttons={[
            { value: 'login', label: '登录' },
            { value: 'register', label: '注册' }
          ]}
        />
        <TextInput label="昵称" value={nickname} onChangeText={setNickname} autoCapitalize="none" />
        <TextInput label="密码" value={password} onChangeText={setPassword} secureTextEntry />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Button mode="contained" loading={loading} disabled={!nickname || password.length < 8} onPress={() => void submit()}>
          {mode === 'login' ? '登录' : '注册'}
        </Button>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 24
  },
  panel: {
    gap: 16
  },
  error: {
    color: '#DC2626'
  }
});
