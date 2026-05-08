import { create } from 'zustand';
import { GenerateFrameRequest, ScheduleFrame, ScheduleTask } from '@zhiwo/shared';
import { api } from '@/services/api';

interface FrameState {
  frames: ScheduleFrame[];
  loading: boolean;
  error: string | null;
  fetchFrames(): Promise<void>;
  generate(input: GenerateFrameRequest): Promise<ScheduleFrame | null>;
  createTasks(frameId: string): Promise<ScheduleTask[]>;
}

export const useFrameStore = create<FrameState>((set) => ({
  frames: [],
  loading: false,
  error: null,
  async fetchFrames() {
    set({ loading: true, error: null });
    try {
      const response = await api.listFrames();
      set({ frames: response.frames, loading: false });
    } catch (error) {
      set({ loading: false, error: error instanceof Error ? error.message : '获取规划失败' });
    }
  },
  async generate(input) {
    set({ loading: true, error: null });
    try {
      const response = await api.generateFrame(input);
      set((state) => ({ frames: [response.frame, ...state.frames], loading: false }));
      return response.frame;
    } catch (error) {
      set({ loading: false, error: error instanceof Error ? error.message : '生成规划失败' });
      return null;
    }
  },
  async createTasks(frameId) {
    const response = await api.frameToTasks(frameId);
    return response.tasks;
  }
}));
