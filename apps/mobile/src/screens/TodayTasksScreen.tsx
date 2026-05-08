import React, { useEffect, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { Button, Dialog, Portal, Text } from 'react-native-paper';
import { ScheduleTask } from '@zhiwo/shared';
import { ModeEntryBar } from '@/components/ModeEntryBar';
import { TaskCard } from '@/components/TaskCard';
import { RootStackParamList } from '@/navigation/types';
import { useTaskStore } from '@/stores/taskStore';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function TodayTasksScreen(): React.JSX.Element {
  const navigation = useNavigation<Nav>();
  const { tasks, loading, fetchTasks, hydrate, complete, handleOverdue } = useTaskStore();
  const [selectedTask, setSelectedTask] = useState<ScheduleTask | null>(null);

  useEffect(() => {
    void hydrate();
    void fetchTasks({ isCompleted: false });
  }, [fetchTasks, hydrate]);

  return (
    <View style={styles.container}>
      <ModeEntryBar onVoice={() => navigation.navigate('VoiceInput')} onManual={() => navigation.navigate('ManualTask')} />
      <FlatList
        data={tasks}
        keyExtractor={(item) => item.taskId}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={() => void fetchTasks({ isCompleted: false })} />}
        ListEmptyComponent={<Text style={styles.empty}>今天还没有待办</Text>}
        renderItem={({ item }) => <TaskCard task={item} onComplete={(taskId) => void complete(taskId)} onEdit={(task) => setSelectedTask(task)} />}
      />
      <Portal>
        <Dialog visible={Boolean(selectedTask)} onDismiss={() => setSelectedTask(null)}>
          <Dialog.Title>逾期处理</Dialog.Title>
          <Dialog.Content>
            <Text>{selectedTask?.taskName}</Text>
          </Dialog.Content>
          <Dialog.Actions style={styles.dialogActions}>
            <Button onPress={() => selectedTask && void handleOverdue(selectedTask.taskId, 'POSTPONE_TODAY').then(() => setSelectedTask(null))}>顺延至今日</Button>
            <Button onPress={() => selectedTask && void handleOverdue(selectedTask.taskId, 'CUSTOM_TIME', new Date(Date.now() + 24 * 60 * 60_000).toISOString()).then(() => setSelectedTask(null))}>自定义时间</Button>
            <Button onPress={() => selectedTask && void handleOverdue(selectedTask.taskId, 'ABANDON').then(() => setSelectedTask(null))}>标记放弃</Button>
            <Button onPress={() => { setSelectedTask(null); navigation.navigate('ManualTask'); }}>修改截止</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  empty: {
    textAlign: 'center',
    marginTop: 40
  },
  dialogActions: {
    flexWrap: 'wrap'
  }
});
