import React, { useEffect, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { SegmentedButtons, Text } from 'react-native-paper';
import { TaskCard } from '@/components/TaskCard';
import { useTaskStore } from '@/stores/taskStore';

export function CompletedScreen(): React.JSX.Element {
  const [type, setType] = useState<string>('ALL');
  const { tasks, loading, fetchTasks, restore } = useTaskStore();

  useEffect(() => {
    void fetchTasks({ isCompleted: true, taskType: type === 'ALL' ? undefined : type });
  }, [fetchTasks, type]);

  return (
    <View style={styles.container}>
      <SegmentedButtons
        value={type}
        onValueChange={setType}
        buttons={[
          { value: 'ALL', label: '全部' },
          { value: 'DEADLINE', label: '截止' },
          { value: 'REMINDER', label: '提醒' }
        ]}
        style={styles.filter}
      />
      <FlatList
        data={tasks}
        keyExtractor={(item) => item.taskId}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={() => void fetchTasks({ isCompleted: true })} />}
        ListEmptyComponent={<Text style={styles.empty}>暂无已完成任务</Text>}
        renderItem={({ item }) => <TaskCard task={item} onRestore={(taskId) => void restore(taskId)} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  filter: {
    margin: 16
  },
  empty: {
    textAlign: 'center',
    marginTop: 40
  }
});
