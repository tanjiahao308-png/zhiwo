import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Card, Chip, Text, useTheme } from 'react-native-paper';
import { ScheduleTask, TaskType } from '@zhiwo/shared';

interface TaskCardProps {
  task: ScheduleTask;
  onComplete?: (taskId: string) => void;
  onRestore?: (taskId: string) => void;
  onEdit?: (task: ScheduleTask) => void;
}

export function TaskCard({ task, onComplete, onRestore, onEdit }: TaskCardProps): React.JSX.Element {
  const theme = useTheme();
  const borderColor = task.isOverdue ? theme.colors.error : theme.colors.outlineVariant;
  const timeText = task.endTime ?? task.startTime;

  return (
    <Card style={[styles.card, { borderColor }]}>
      <Card.Content>
        <View style={styles.header}>
          <Text variant="titleMedium" numberOfLines={1} style={styles.title}>
            {task.taskName}
          </Text>
          <Chip compact mode="outlined">{task.taskType}</Chip>
        </View>
        <Text variant="bodyMedium">{timeText ? new Date(timeText).toLocaleString() : '未设置时间'}</Text>
        {task.remark ? <Text variant="bodySmall">{task.remark}</Text> : null}
        <View style={styles.actions}>
          <Chip compact>{task.priority}</Chip>
          {task.isOverdue ? <Chip compact textStyle={{ color: theme.colors.error }}>逾期</Chip> : null}
          {task.isCompleted ? (
            <Button mode="outlined" onPress={() => onRestore?.(task.taskId)}>
              恢复
            </Button>
          ) : (
            <Button mode="contained" onPress={() => onComplete?.(task.taskId)}>
              完成
            </Button>
          )}
          {task.taskType === TaskType.DEADLINE && !task.isCompleted ? (
            <Button mode="text" onPress={() => onEdit?.(task)}>
              处理
            </Button>
          ) : null}
        </View>
      </Card.Content>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginVertical: 6,
    borderWidth: 1,
    borderRadius: 8
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  title: {
    flex: 1
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
    flexWrap: 'wrap'
  }
});
