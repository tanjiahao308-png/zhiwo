import DateTimePicker from '@react-native-community/datetimepicker';
import NetInfo from '@react-native-community/netinfo';
import React, { useEffect, useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Dialog, HelperText, Portal, SegmentedButtons, Text, TextInput } from 'react-native-paper';
import { Priority, TaskType } from '@zhiwo/shared';
import { api } from '@/services/api';
import { useTaskStore } from '@/stores/taskStore';
import { buildRepeatRule, RepeatKind } from '@/utils/repeatRule';

interface ManualTaskScreenProps {
  route?: { params?: { transcript?: string } };
  navigation?: { goBack(): void; navigate(name: string): void };
}

export function ManualTaskScreen({ route, navigation }: ManualTaskScreenProps): React.JSX.Element {
  const transcript = route?.params?.transcript;
  const createTask = useTaskStore((state) => state.createTask);
  const [taskName, setTaskName] = useState('');
  const [taskType, setTaskType] = useState<TaskType>(TaskType.REMINDER);
  const [priority, setPriority] = useState<Priority>(Priority.MEDIUM);
  const [startTime, setStartTime] = useState<Date | null>(new Date());
  const [endTime, setEndTime] = useState<Date | null>(null);
  const [remark, setRemark] = useState('');
  const [repeatKind, setRepeatKind] = useState<RepeatKind>('NONE');
  const [customRRule, setCustomRRule] = useState('');
  const [conflictText, setConflictText] = useState('');
  const [showTypeDialog, setShowTypeDialog] = useState(false);

  const repeatRule = useMemo(() => buildRepeatRule({ kind: repeatKind, customRRule, dtstart: startTime ?? undefined }), [customRRule, repeatKind, startTime]);
  const nameTooLong = [...taskName].length > 20;
  const deadlineMissing = taskType === TaskType.DEADLINE && !endTime;

  useEffect(() => {
    if (!transcript) {
      return;
    }
    void api
      .parseTask({ userInput: transcript, timezone: 'Asia/Shanghai' })
      .then((response) => {
        setTaskName(response.parsed.taskName);
        setTaskType(response.parsed.taskType ?? TaskType.REMINDER);
        setPriority(response.parsed.priority ?? Priority.MEDIUM);
        setStartTime(response.parsed.startTime ? new Date(response.parsed.startTime) : null);
        setEndTime(response.parsed.endTime ? new Date(response.parsed.endTime) : null);
        setRemark(response.parsed.remark ?? '');
        if (response.parsed.taskType === null) {
          setShowTypeDialog(true);
        }
      })
      .catch(() => setTaskName(transcript));
  }, [transcript]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void api
        .conflicts({ startTime: startTime?.toISOString() ?? null, endTime: endTime?.toISOString() ?? null })
        .then((response) => {
          setConflictText(response.hasConflict ? `发现${response.conflicts.length}个时间冲突，可调整时间或忽略。` : '');
        })
        .catch(() => setConflictText(''));
    }, 400);
    return () => clearTimeout(timer);
  }, [startTime, endTime]);

  const submit = async () => {
    if (!taskName.trim() || nameTooLong || deadlineMissing) {
      Alert.alert('请补全必填信息');
      return;
    }
    const network = await NetInfo.fetch();
    const task = await createTask(
      {
        taskName: taskName.trim(),
        startTime: startTime?.toISOString() ?? null,
        endTime: endTime?.toISOString() ?? null,
        taskType,
        repeatRule,
        priority,
        remark: remark.trim() || null
      },
      !network.isConnected
    );
    Alert.alert(task ? '保存成功' : '已离线保存', task ? '任务已加入今日待办' : '联网后将自动同步');
    navigation?.navigate('MainTabs');
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text variant="titleLarge">手动输入</Text>
      <TextInput label="任务名称" value={taskName} onChangeText={setTaskName} maxLength={20} />
      <HelperText type={nameTooLong ? 'error' : 'info'}>任务名称不超过20字</HelperText>
      <SegmentedButtons
        value={taskType}
        onValueChange={(value) => setTaskType(value as TaskType)}
        buttons={[
          { value: TaskType.DEADLINE, label: '截止任务' },
          { value: TaskType.REMINDER, label: '提醒任务' }
        ]}
      />
      <SegmentedButtons
        value={priority}
        onValueChange={(value) => setPriority(value as Priority)}
        buttons={[
          { value: Priority.LOW, label: '低' },
          { value: Priority.MEDIUM, label: '中' },
          { value: Priority.HIGH, label: '高' }
        ]}
      />
      <Text>开始时间</Text>
      <DateTimePicker value={startTime ?? new Date()} mode="datetime" onChange={(_, date) => setStartTime(date ?? startTime)} />
      <Text>结束/截止时间</Text>
      <DateTimePicker value={endTime ?? new Date()} mode="datetime" onChange={(_, date) => setEndTime(date ?? endTime)} />
      {deadlineMissing ? <HelperText type="error">截止任务必须填写截止时间</HelperText> : null}
      <SegmentedButtons
        value={repeatKind}
        onValueChange={(value) => setRepeatKind(value as RepeatKind)}
        buttons={[
          { value: 'NONE', label: '不重复' },
          { value: 'DAILY', label: '每天' },
          { value: 'WEEKLY', label: '每周' },
          { value: 'CUSTOM', label: '自定义' }
        ]}
      />
      {repeatKind === 'CUSTOM' ? <TextInput label="RRULE自定义规则" value={customRRule} onChangeText={setCustomRRule} /> : null}
      <TextInput label="备注" value={remark} onChangeText={setRemark} multiline />
      {conflictText ? <HelperText type="info">{conflictText}</HelperText> : null}
      <View style={styles.actions}>
        <Button mode="outlined" onPress={() => navigation?.goBack()}>
          取消
        </Button>
        <Button mode="contained" onPress={() => void submit()}>
          保存
        </Button>
      </View>
      <Portal>
        <Dialog visible={showTypeDialog} onDismiss={() => setShowTypeDialog(false)}>
          <Dialog.Title>确认任务类型</Dialog.Title>
          <Dialog.Actions>
            <Button onPress={() => { setTaskType(TaskType.DEADLINE); setShowTypeDialog(false); }}>截止任务</Button>
            <Button onPress={() => { setTaskType(TaskType.REMINDER); setShowTypeDialog(false); }}>提醒任务</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
    padding: 16
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'flex-end'
  }
});
