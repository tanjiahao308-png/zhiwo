import DateTimePicker from '@react-native-community/datetimepicker';
import React, { useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Card, Dialog, Portal, SegmentedButtons, Text, TextInput } from 'react-native-paper';
import { FrameType } from '@zhiwo/shared';
import { useFrameStore } from '@/stores/frameStore';

export function PlanningScreen(): React.JSX.Element {
  const [coreGoal, setCoreGoal] = useState('');
  const [frameType, setFrameType] = useState<FrameType>('SHORT_TERM');
  const [startTime, setStartTime] = useState(new Date());
  const [endTime, setEndTime] = useState(() => {
    const next = new Date();
    next.setDate(next.getDate() + 14);
    return next;
  });
  const [dialogVisible, setDialogVisible] = useState(false);
  const { generate, createTasks, loading, frames } = useFrameStore();
  const latest = frames[0];

  const rangeText = useMemo(() => `${startTime.toLocaleDateString()} - ${endTime.toLocaleDateString()}`, [startTime, endTime]);

  const submit = async () => {
    if (!coreGoal.trim()) {
      Alert.alert('请输入核心目标');
      return;
    }
    const frame = await generate({ coreGoal, frameType, startTime: startTime.toISOString(), endTime: endTime.toISOString() });
    if (frame) {
      setDialogVisible(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text variant="titleLarge">AI 周期规划</Text>
      <TextInput label="核心目标" value={coreGoal} onChangeText={setCoreGoal} placeholder="例如：2周项目上线" />
      <Button mode="contained" onPress={() => setDialogVisible(true)}>
        选择周期
      </Button>
      <Text>{rangeText}</Text>
      {latest ? (
        <Card style={styles.card}>
          <Card.Title title={latest.frameName} subtitle={`${latest.milestoneList.length}个里程碑`} />
          <Card.Content>
            {latest.milestoneList.map((milestone) => (
              <View key={milestone.milestoneName} style={styles.milestone}>
                <Text variant="titleSmall">{milestone.milestoneName}</Text>
                <Text variant="bodySmall">{new Date(milestone.deadline).toLocaleDateString()}</Text>
                <Text variant="bodySmall">{milestone.subtaskList.length}个子任务</Text>
              </View>
            ))}
          </Card.Content>
          <Card.Actions>
            <Button onPress={() => void createTasks(latest.frameId).then(() => Alert.alert('已生成全部日程'))}>一键生成全部日程</Button>
          </Card.Actions>
        </Card>
      ) : null}
      <Portal>
        <Dialog visible={dialogVisible} onDismiss={() => setDialogVisible(false)}>
          <Dialog.Title>周期选择</Dialog.Title>
          <Dialog.Content style={styles.dialog}>
            <SegmentedButtons
              value={frameType}
              onValueChange={(value) => setFrameType(value as FrameType)}
              buttons={[
                { value: 'SHORT_TERM', label: '短期' },
                { value: 'LONG_TERM', label: '长期' },
                { value: 'CUSTOM', label: '自定义' }
              ]}
            />
            <Text>开始时间</Text>
            <DateTimePicker value={startTime} mode="date" onChange={(_, date) => setStartTime(date ?? startTime)} />
            <Text>结束时间</Text>
            <DateTimePicker value={endTime} mode="date" onChange={(_, date) => setEndTime(date ?? endTime)} />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setDialogVisible(false)}>取消</Button>
            <Button loading={loading} onPress={() => void submit()}>生成</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 14,
    padding: 16
  },
  card: {
    borderRadius: 8
  },
  milestone: {
    paddingVertical: 8
  },
  dialog: {
    gap: 12
  }
});
