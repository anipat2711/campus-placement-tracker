import api from './axios';

export const getLeaderboard = (params) => api.get('/leaderboard', { params });
export const optIn = (data) => api.post('/leaderboard/opt-in', data);
export const optOut = () => api.delete('/leaderboard/opt-out');
export const refreshStats = () => api.put('/leaderboard/refresh');
export const getMyRank = () => api.get('/leaderboard/my-rank');
