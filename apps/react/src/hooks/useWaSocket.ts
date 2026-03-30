import { useEffect, useCallback, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { useWaStore } from '@/store/WaStore';

export const useWaSocket = () => {
  const { setStatus, setQrCode, setPhoneNumber, setName, setImgThumbnail, setIsContactSyncCompleted, setIsSyncing, setChats, setContacts, setError } = useWaStore();
  const socketRef = useRef<Socket | null>(null);

  const initialize = useCallback(() => {
    if (socketRef.current) {
      socketRef.current.emit('initialize_wa');
    }
  }, []);

  useEffect(() => {
    const socket = io({
      transports: ['websocket'],
      autoConnect: true,
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('Connected to WA backend');
    });

    socket.on('wa_status', (data: { status: string }) => {
      setStatus(data.status as any);
    });

    socket.on('wa_qr', (data: { qr: string }) => {
      setStatus('qr_ready');
      setQrCode(data.qr);
    });

    socket.on('wa_authenticated', (data: { phoneNumber?: string, name?: string, imgThumbnail?: string, isContactSyncCompleted?: number | boolean }) => {
      setStatus('authenticated');
      if (data.phoneNumber) {
        setPhoneNumber(data.phoneNumber);
      }
      if (data.name) {
        setName(data.name);
      }
      if (data.imgThumbnail) {
        setImgThumbnail(data.imgThumbnail);
      }
      if (data.isContactSyncCompleted !== undefined) {
        setIsContactSyncCompleted(data.isContactSyncCompleted);
      }
    });

    socket.on('wa_chats', (chats: any[]) => {
      console.log(`Received ${chats.length} chats`);
      setChats(chats);
    });

    socket.on('wa_contacts', (contacts: any[]) => {
      console.log(`Received ${contacts.length} contacts`);
      const uniqueContacts = Array.from(new Map(contacts.map(c => [c.id, c])).values());
      setContacts(uniqueContacts);
    });

    socket.on('wa_ready', () => {
      setStatus('ready');
      setIsSyncing(false);
    });

    socket.on('wa_syncing', (data: { isSyncing: boolean }) => {
      setIsSyncing(data.isSyncing);
    });

    socket.on('wa_error', (data: { message: string }) => {
      setStatus('error');
      setError(data.message);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [setStatus, setQrCode, setPhoneNumber, setName, setImgThumbnail, setIsContactSyncCompleted, setIsSyncing, setChats, setContacts, setError]);

  return { initialize };
};
