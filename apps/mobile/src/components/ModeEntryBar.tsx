import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, FAB } from 'react-native-paper';

interface ModeEntryBarProps {
  onVoice(): void;
  onManual(): void;
}

export function ModeEntryBar({ onVoice, onManual }: ModeEntryBarProps): React.JSX.Element {
  return (
    <View style={styles.container}>
      <FAB icon="microphone" label="语音输入" onPress={onVoice} style={styles.fab} />
      <Button icon="calendar-plus" mode="contained-tonal" onPress={onManual} style={styles.manual}>
        手动输入
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 10
  },
  fab: {
    flex: 1,
    borderRadius: 8
  },
  manual: {
    flex: 1,
    borderRadius: 8
  }
});
