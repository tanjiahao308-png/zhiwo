import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet } from 'react-native';
import { Button, List, Switch, Text, TextInput } from 'react-native-paper';
import { api } from '@/services/api';
import { fetchSystemCalendarEvents } from '@/services/calendarService';
import { pickExcelTasks } from '@/services/excelImportService';
import { useAuthStore } from '@/stores/authStore';
import { useTaskStore } from '@/stores/taskStore';

export function SettingsScreen(): React.JSX.Element {
  const logout = useAuthStore((state) => state.logout);
  const fetchTasks = useTaskStore((state) => state.fetchTasks);
  const [defaultRemindTime, setDefaultRemindTime] = useState('08:00');
  const [smsEnabled, setSmsEnabled] = useState(false);

  const importCalendar = async () => {
    const start = new Date();
    const end = new Date();
    end.setMonth(end.getMonth() + 1);
    const events = await fetchSystemCalendarEvents(start.toISOString(), end.toISOString());
    await api.importCalendar({ events });
    await fetchTasks();
    Alert.alert('导入完成', `已导入${events.length}条系统日历`);
  };

  const importExcel = async () => {
    const tasks = await pickExcelTasks();
    for (const task of tasks) {
      await useTaskStore.getState().createTask(task);
    }
    await fetchTasks();
    Alert.alert('导入完成', `已导入${tasks.length}条Excel任务`);
  };

  const exportData = async () => {
    const data = await api.exportData();
    Alert.alert('导出完成', `已导出${data.tasks.length}条任务和${data.frames.length}个规划`);
  };

  const deleteAccount = async () => {
    await api.deleteAccount();
    await logout();
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text variant="titleLarge">设置</Text>
      <TextInput label="每日待办推送时间" value={defaultRemindTime} onChangeText={setDefaultRemindTime} />
      <List.Item title="高优先级短信兜底" right={() => <Switch value={smsEnabled} onValueChange={setSmsEnabled} />} />
      <Button mode="outlined" icon="calendar-import" onPress={() => void importCalendar()}>
        批量导入系统日历
      </Button>
      <Button mode="outlined" icon="file-excel" onPress={() => void importExcel()}>
        批量导入Excel模板
      </Button>
      <Button mode="outlined" icon="download" onPress={() => void exportData()}>
        导出个人数据
      </Button>
      <Button mode="outlined" icon="logout" onPress={() => void logout()}>
        退出登录
      </Button>
      <Button mode="contained-tonal" icon="delete" onPress={() => void deleteAccount()}>
        注销并删除云端数据
      </Button>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 14,
    padding: 16
  }
});
