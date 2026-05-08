import { create } from 'zustand';
import { getEncryptedItem, setEncryptedItem } from '@/services/secureStorage';

interface PrivacyState {
  accepted: boolean;
  hydrated: boolean;
  hydrate(): Promise<void>;
  accept(): Promise<void>;
}

export const usePrivacyStore = create<PrivacyState>((set) => ({
  accepted: false,
  hydrated: false,
  async hydrate() {
    const accepted = (await getEncryptedItem<boolean>('privacy-accepted')) ?? false;
    set({ accepted, hydrated: true });
  },
  async accept() {
    await setEncryptedItem('privacy-accepted', true);
    set({ accepted: true });
  }
}));
