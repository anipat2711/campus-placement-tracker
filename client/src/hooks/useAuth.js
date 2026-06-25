import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import useAuthStore from '../store/authStore';
import api from '../api/axios';

// Hydrates the current user from the API when a token exists but the user
// object hasn't been loaded yet (e.g. after a page refresh).
export default function useAuth() {
  const token = useAuthStore((s) => s.token);
  const user = useAuthStore((s) => s.user);
  const setAuth = useAuthStore((s) => s.setAuth);
  const logout = useAuthStore((s) => s.logout);

  const enabled = Boolean(token) && !user;

  const query = useQuery({
    queryKey: ['auth', 'me'],
    enabled,
    retry: false,
    queryFn: async () => {
      const { data } = await api.get('/auth/me');
      return data.user;
    },
  });

  useEffect(() => {
    if (query.data) {
      setAuth(query.data, token);
    }
  }, [query.data, token, setAuth]);

  useEffect(() => {
    if (query.error?.response?.status === 401) {
      logout();
    }
  }, [query.error, logout]);

  return { user, token, isLoading: query.isLoading && enabled };
}
