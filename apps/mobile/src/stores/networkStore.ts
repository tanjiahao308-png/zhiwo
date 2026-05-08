import NetInfo from '@react-native-community/netinfo';
import { create } from 'zustand';
import { flushQueue } from '@/services/offlineQueue';

interface NetworkState {
  online: boolean;
  syncing: boolean;
  subscribe(): () => void;
  flush(): Promise<void>;
}

export const useNetworkStore = create<NetworkState>((set, get) => ({
  online: true,
  syncing: false,
  subscribe() {
    return NetInfo.addEventListener((state) => {
      const online = Boolean(state.isConnected);
      set({ online });
      if (online) {
        void get().flush();
      }
    });
  },
  async flush() {
    set({ syncing: true });
    try {
      await flushQueue();
    } finally {
      set({ syncing: false });
    }
  }
}));
