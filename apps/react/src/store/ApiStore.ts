import { create } from 'zustand';

interface ApiStoreState {
  isApiOffline: boolean;
  setIsApiOffline: (isOffline: boolean) => void;
}

export const useApiStore = create<ApiStoreState>((set) => ({
  isApiOffline: false,
  setIsApiOffline: (isOffline) => set({ isApiOffline: isOffline }),
}));
