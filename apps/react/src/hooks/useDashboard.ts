import { useQuery } from '@tanstack/react-query';
import api from '@/lib/Api';
import { useWaStore } from '@/store/WaStore';

export interface DashboardStats {
  missions: {
    total: number;
    active: number;
  };
  automations: {
    total: number;
    active: number;
  };
  recentActivity: Array<{
    id: string;
    type: 'mission' | 'automation';
    name: string;
    message: string;
    timestamp: string;
    level: string;
  }>;
}

export const useDashboard = () => {
  const { phoneNumber } = useWaStore();

  return useQuery<DashboardStats>({
    queryKey: ['dashboard-stats', phoneNumber],
    queryFn: async () => {
      const response = await api.get('/dashboard/stats', {
        params: { phoneNumber },
      });
      return response.data;
    },
    refetchInterval: 30000, // Refresh every 30s
  });
};
