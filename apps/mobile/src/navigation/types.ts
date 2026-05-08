import { NavigatorScreenParams } from '@react-navigation/native';

export type RootStackParamList = {
  MainTabs: NavigatorScreenParams<TabParamList>;
  ManualTask: { transcript?: string } | undefined;
  VoiceInput: undefined;
  Planning: undefined;
  Login: undefined;
};

export type TabParamList = {
  Today: undefined;
  Completed: undefined;
  Frames: undefined;
  Settings: undefined;
};
