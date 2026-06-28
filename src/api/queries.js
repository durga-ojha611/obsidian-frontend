import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from './client.js';

// ---------- Auth Queries & Mutations ----------
export const useAuthUser = (enabled = false) => {
  return useQuery({
    queryKey: ['authUser'],
    queryFn: () => fetchClient('/auth/me').then(res => res.user),
    enabled,
    retry: false,
  });
};

// ---------- Task Queries & Mutations ----------
export const useTasks = (filters = {}) => {
  const { status, priority, labelId, search } = filters;
  const params = new URLSearchParams();
  if (status) params.append('status', status);
  if (priority) params.append('priority', priority);
  if (labelId) params.append('labelId', labelId);
  if (search) params.append('search', search);

  return useQuery({
    queryKey: ['tasks', { status, priority, labelId, search }],
    queryFn: () => fetchClient(`/tasks?${params.toString()}`).then(res => res.tasks),
    staleTime: 5000,
  });
};

export const useTaskDetails = (taskId) => {
  return useQuery({
    queryKey: ['task', taskId],
    queryFn: () => fetchClient(`/tasks/${taskId}`).then(res => res.task),
    enabled: !!taskId,
  });
};

export const useCreateTask = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (taskData) => fetchClient('/tasks', {
      method: 'POST',
      body: JSON.stringify(taskData),
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
    },
  });
};

export const useUpdateTask = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ taskId, taskData }) => fetchClient(`/tasks/${taskId}`, {
      method: 'PATCH',
      body: JSON.stringify(taskData),
    }),
    // Optimistic Update implementation
    onMutate: async ({ taskId, taskData }) => {
      await queryClient.cancelQueries({ queryKey: ['tasks'] });
      const previousTasks = queryClient.getQueryData(['tasks']);

      queryClient.setQueriesData({ queryKey: ['tasks'] }, (oldTasks) => {
        if (!oldTasks) return [];
        return oldTasks.map((t) => 
          t._id === taskId ? { ...t, ...taskData } : t
        );
      });

      return { previousTasks };
    },
    onError: (err, variables, context) => {
      if (context?.previousTasks) {
        queryClient.setQueriesData({ queryKey: ['tasks'] }, context.previousTasks);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
    },
  });
};

export const useDeleteTask = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (taskId) => fetchClient(`/tasks/${taskId}`, {
      method: 'DELETE',
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
    },
  });
};


// ---------- Label Queries & Mutations ----------
export const useLabels = () => {
  return useQuery({
    queryKey: ['labels'],
    queryFn: () => fetchClient('/labels').then(res => res.labels),
  });
};

export const useCreateLabel = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (labelData) => fetchClient('/labels', {
      method: 'POST',
      body: JSON.stringify(labelData),
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['labels'] });
    },
  });
};

export const useDeleteLabel = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (labelId) => fetchClient(`/labels/${labelId}`, {
      method: 'DELETE',
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['labels'] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
};

// ---------- Analytics Query ----------
export const useAnalytics = () => {
  return useQuery({
    queryKey: ['analytics'],
    queryFn: () => fetchClient('/analytics').then(res => res.analytics),
    staleTime: 10000,
  });
};

// ---------- Notification Queries & Mutations ----------
export const useNotifications = () => {
  return useQuery({
    queryKey: ['notifications'],
    queryFn: () => fetchClient('/notifications').then(res => res.notifications),
  });
};

export const useMarkNotificationRead = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (notificationId) => fetchClient(`/notifications/${notificationId}/read`, {
      method: 'PATCH',
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
};

export const useMarkAllNotificationsRead = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => fetchClient('/notifications/mark-all-read', {
      method: 'PATCH',
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
};
