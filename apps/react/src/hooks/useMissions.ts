import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/Api';
import { type IMission, MissionStatus } from '@scheduler/types';

export const useMissions = () => {
  return useQuery<IMission[]>({
    queryKey: ['missions'],
    queryFn: async () => {
      const { data } = await api.get('/missions');
      return data;
    },
  });
};

export const useCreateMission = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (mission: Partial<IMission>) => {
      const { data } = await api.post('/missions', mission);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['missions'] });
    },
  });
};

export const useUpdateMissionStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: MissionStatus }) => {
      const { data } = await api.patch(`/missions/${id}/status`, { status });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['missions'] });
    },
  });
};

export const useDeleteMission = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/missions/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['missions'] });
    },
  });
};
