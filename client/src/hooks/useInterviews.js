import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getAllInterviews,
  getUpcomingInterviews,
  getInterviewsByApplication,
  createInterview,
  updateInterview,
  deleteInterview,
  addQuestion,
} from '../api/interviewApi';

export function useAllInterviews() {
  return useQuery({
    queryKey: ['interviews'],
    queryFn: getAllInterviews,
  });
}

export function useUpcomingInterviews() {
  return useQuery({
    queryKey: ['interviews', 'upcoming'],
    queryFn: getUpcomingInterviews,
  });
}

export function useInterviewsByApplication(appId) {
  return useQuery({
    queryKey: ['interviews', 'application', appId],
    queryFn: () => getInterviewsByApplication(appId),
    enabled: !!appId,
  });
}

export function useCreateInterview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createInterview,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['interviews'] });
    },
  });
}

export function useUpdateInterview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateInterview,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['interviews'] });
    },
  });
}

export function useDeleteInterview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteInterview,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['interviews'] });
    },
  });
}

export function useAddQuestion() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: addQuestion,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['interviews'] });
    },
  });
}
