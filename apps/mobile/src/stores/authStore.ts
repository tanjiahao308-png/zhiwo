import { create } from 'zustand';
import { User } from '@zhiwo/shared';
import { api } from '@/services/api';
import { removeEncryptedItem, setEncryptedItem, getEncryptedItem } from '@/services/secureStorage';

interface AuthState {
  user: User | null;
  loading: boolean;
  error: string | null;
  login(nickname: string, password: string): Promise<void>;
  register(nickname: string, password: string): Promise<void>;
  hydrate(): Promise<void>;
  logout(): Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: false,
  error: null,
  async login(nickname, password) {
    set({ loading: true, error: null });
    try {
      const response = await api.login({ nickname, password });
      await setEncryptedItem('current-user', response.user);
      set({ user: response.user, loading: false });
    } catch (error) {
      set({ loading: false, error: error instanceof Error ? error.message : '登录失败' });
    }
  },
  async register(nickname, password) {
    set({ loading: true, error: null });
    try {
      const response = await api.register({ nickname, password, timezone: 'Asia/Shanghai' });
      await setEncryptedItem('current-user', response.user);
      set({ user: response.user, loading: false });
    } catch (error) {
      set({ loading: false, error: error instanceof Error ? error.message : '注册失败' });
    }
  },
  async hydrate() {
    const user = await getEncryptedItem<User>('current-user');
    set({ user });
  },
  async logout() {
    await removeEncryptedItem('auth-token');
    await removeEncryptedItem('current-user');
    set({ user: null });
  }
}));
