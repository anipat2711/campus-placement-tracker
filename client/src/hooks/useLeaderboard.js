import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getLeaderboard,
  optIn,
  optOut,
  refreshStats,
  getMyRank,
} from '../api/leaderboardApi';

export function useLeaderboard(sortBy) {
  return useQuery({
    queryKey: ['leaderboard', sortBy],
    queryFn: () => getLeaderboard({ sortBy }),
  });
}

export function useMyRank() {
  return useQuery({
    queryKey: ['leaderboard', 'myRank'],
    queryFn: getMyRank,
  });
}

export function useOptIn() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: optIn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leaderboard'] });
    },
  });
}

export function useOptOut() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: optOut,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leaderboard'] });
    },
  });
}

export function useRefreshStats() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: refreshStats,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leaderboard'] });
    },
  });
}
