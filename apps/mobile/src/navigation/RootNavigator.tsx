import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTheme } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { CompletedScreen } from '@/screens/CompletedScreen';
import { FramesScreen } from '@/screens/FramesScreen';
import { LoginScreen } from '@/screens/LoginScreen';
import { ManualTaskScreen } from '@/screens/ManualTaskScreen';
import { PlanningScreen } from '@/screens/PlanningScreen';
import { SettingsScreen } from '@/screens/SettingsScreen';
import { TodayTasksScreen } from '@/screens/TodayTasksScreen';
import { VoiceInputScreen } from '@/screens/VoiceInputScreen';
import { useAuthStore } from '@/stores/authStore';
import { RootStackParamList, TabParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tabs = createBottomTabNavigator<TabParamList>();

function MainTabs(): React.JSX.Element {
  return (
    <Tabs.Navigator screenOptions={{ headerShown: true }}>
      <Tabs.Screen name="Today" component={TodayTasksScreen} options={{ title: '今日待办', tabBarIcon: ({ color, size }) => <Icon name="calendar-today" size={size} color={color} /> }} />
      <Tabs.Screen name="Completed" component={CompletedScreen} options={{ title: '已完成', tabBarIcon: ({ color, size }) => <Icon name="archive-check" size={size} color={color} /> }} />
      <Tabs.Screen name="Frames" component={FramesScreen} options={{ title: '我的规划', tabBarIcon: ({ color, size }) => <Icon name="timeline-clock" size={size} color={color} /> }} />
      <Tabs.Screen name="Settings" component={SettingsScreen} options={{ title: '设置', tabBarIcon: ({ color, size }) => <Icon name="cog" size={size} color={color} /> }} />
    </Tabs.Navigator>
  );
}

export function RootNavigator(): React.JSX.Element {
  const theme = useTheme();
  const user = useAuthStore((state) => state.user);

  return (
    <NavigationContainer
      theme={{
        dark: theme.dark,
        colors: {
          primary: theme.colors.primary,
          background: theme.colors.background,
          card: theme.colors.surface,
          text: theme.colors.onBackground,
          border: theme.colors.outline,
          notification: theme.colors.error
        }
      }}
    >
      <Stack.Navigator>
        {user ? (
          <>
            <Stack.Screen name="MainTabs" component={MainTabs} options={{ headerShown: false }} />
            <Stack.Screen name="ManualTask" component={ManualTaskScreen} options={{ title: '新建日程' }} />
            <Stack.Screen name="VoiceInput" component={VoiceInputScreen} options={{ title: '语音输入' }} />
            <Stack.Screen name="Planning" component={PlanningScreen} options={{ title: 'AI规划' }} />
          </>
        ) : (
          <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
