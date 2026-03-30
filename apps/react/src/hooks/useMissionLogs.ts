import { useQuery } from '@tanstack/react-query';
import api from '@/lib/Api';
import { LogLevel } from '@scheduler/types';

export interface MissionLog {
  id: string;
  missionId: string;
  level: LogLevel;
  message: string;
  timestamp: string;
}

export const useMissionLogs = (missionId: string | null) => {
  return useQuery<MissionLog[]>({
    queryKey: ['mission-logs', missionId],
    queryFn: async () => {
      if (!missionId) return [];
      const response = await api.get(`/missions/${missionId}/logs`);
      return response.data;
    },
    enabled: !!missionId,
    refetchInterval: 5000
  });
};
