import { create } from 'zustand';
import type { WaChat, WaContact } from '@scheduler/types';

export type ConnectionStatus = 'idle' | 'initializing' | 'qr_ready' | 'authenticated' | 'connected' | 'ready' | 'error';

interface WaStoreState {
  status: ConnectionStatus;
  qrCode: string | null;
  phoneNumber: string | null;
  name: string | null;
  imgThumbnail: string | null;
  isContactSyncCompleted: number | boolean | null;
  isSyncing: boolean;
  chats: WaChat[];
  contacts: WaContact[];
  error: string | null;
  setStatus: (status: ConnectionStatus) => void;
  setQrCode: (qrCode: string | null) => void;
  setPhoneNumber: (phoneNumber: string | null) => void;
  setName: (name: string | null) => void;
  setImgThumbnail: (imgThumbnail: string | null) => void;
  setIsContactSyncCompleted: (isContactSyncCompleted: number | boolean | null) => void;
  setIsSyncing: (isSyncing: boolean) => void;
  setChats: (chats: WaChat[]) => void;
  setContacts: (contacts: WaContact[]) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

export const useWaStore = create<WaStoreState>((set) => ({
  status: 'idle',
  qrCode: null,
  phoneNumber: null,
  name: null,
  imgThumbnail: null,
  isContactSyncCompleted: null,
  isSyncing: false,
  chats: [],
  contacts: [],
  error: null,
  setStatus: (status) => set({ status }),
  setQrCode: (qrCode) => set({ qrCode }),
  setPhoneNumber: (phoneNumber) => set({ phoneNumber }),
  setName: (name) => set({ name }),
  setImgThumbnail: (imgThumbnail) => set({ imgThumbnail }),
  setIsContactSyncCompleted: (isContactSyncCompleted) => set({ isContactSyncCompleted }),
  setIsSyncing: (isSyncing) => set({ isSyncing }),
  setChats: (chats) => set({ chats }),
  setContacts: (contacts) => set({ contacts }),
  setError: (error) => set({ error }),
  reset: () =>
    set({
      status: 'idle',
      qrCode: null,
      phoneNumber: null,
      name: null,
      imgThumbnail: null,
      isContactSyncCompleted: null,
      isSyncing: false,
      chats: [],
      contacts: [],
      error: null,
    }),
}));