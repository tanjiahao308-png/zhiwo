import React, { useEffect } from 'react';
import { useColorScheme } from 'react-native';
import { PaperProvider } from 'react-native-paper';
import { PrivacyConsentDialog } from '@/components/PrivacyConsentDialog';
import { RootNavigator } from '@/navigation/RootNavigator';
import { configureNotifications } from '@/services/reminderService';
import { darkTheme, lightTheme } from '@/theme';
import { useAuthStore } from '@/stores/authStore';
import { useNetworkStore } from '@/stores/networkStore';
import { usePrivacyStore } from '@/stores/privacyStore';
import { useTaskStore } from '@/stores/taskStore';

export default function App(): React.JSX.Element {
  const scheme = useColorScheme();
  const hydrateAuth = useAuthStore((state) => state.hydrate);
  const hydratePrivacy = usePrivacyStore((state) => state.hydrate);
  const subscribeNetwork = useNetworkStore((state) => state.subscribe);
  const completeTask = useTaskStore((state) => state.complete);
  const updateTask = useTaskStore((state) => state.updateTask);

  useEffect(() => {
    void hydrateAuth();
    void hydratePrivacy();
    const unsubscribe = subscribeNetwork();
    configureNotifications((taskId, action) => {
      if (action === 'complete') {
        void completeTask(taskId);
      } else {
        const delayed = new Date(Date.now() + 60 * 60_000).toISOString();
        void updateTask(taskId, { startTime: delayed, endTime: delayed });
      }
    });
    return unsubscribe;
  }, [completeTask, hydrateAuth, hydratePrivacy, subscribeNetwork, updateTask]);

  return (
    <PaperProvider theme={scheme === 'dark' ? darkTheme : lightTheme}>
      <RootNavigator />
      <PrivacyConsentDialog />
    </PaperProvider>
  );
}
