import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/Api';
import type { IAutomation } from '@scheduler/types';
import type { AutomationInput } from '@scheduler/schemas';

export const useAutomations = () => {
  return useQuery<IAutomation[]>({
    queryKey: ['automations'],
    queryFn: async () => {
      const { data } = await api.get('/automations');
      return data;
    },
  });
};

export const useCreateAutomation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (automation: AutomationInput) => {
      const { data } = await api.post('/automations', automation);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['automations'] });
    },
  });
};

export const useUpdateAutomation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<AutomationInput> }) => {
      const { data: responseData } = await api.put(`/automations/${id}`, data);
      return responseData;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['automations'] });
    },
  });
};

export const useDeleteAutomation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/automations/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['automations'] });
    },
  });
};
