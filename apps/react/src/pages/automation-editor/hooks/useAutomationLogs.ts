import { useEffect, useState, useRef, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import api from '@/lib/Api';
import { type IAutomationLog } from '@scheduler/types';

export const useAutomationLogs = (automationId: string | undefined) => {
  const [logs, setLogs] = useState<IAutomationLog[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const socketRef = useRef<Socket | null>(null);

  const fetchLogs = useCallback(async () => {
    if (!automationId || automationId === 'new') return;
    try {
      const { data } = await api.get(`/automations/${automationId}/logs`);
      // We reverse them because the terminal usually shows newest at bottom
      setLogs(Array.isArray(data) ? [...data].reverse() : []);
    } catch (err) {
      console.error('Failed to fetch logs', err);
    }
  }, [automationId]);

  const clearLogs = useCallback(async () => {
    if (!automationId || automationId === 'new') {
      setLogs([]);
      return;
    }
    try {
      await api.delete(`/automations/${automationId}/logs`);
      setLogs([]);
    } catch (err) {
      console.error('Failed to clear logs', err);
    }
  }, [automationId]);

  useEffect(() => {
    if (!automationId || automationId === 'new') return;

    fetchLogs();

    const socket = io('/automation-logs', {
      transports: ['websocket'],
      autoConnect: true,
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      setIsConnected(true);
      socket.emit('subscribe_to_logs', automationId);
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
    });

    socket.on('new_log', (log: IAutomationLog) => {
      setLogs(prev => [...prev, log]);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [automationId, fetchLogs]);

  return { logs, isConnected, clearLogs };
};
