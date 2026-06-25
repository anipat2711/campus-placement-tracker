import api from './axios';

export const getAllInterviews = () => api.get('/interviews');
export const getUpcomingInterviews = () => api.get('/interviews/upcoming');
export const getInterviewsByApplication = (appId) =>
  api.get(`/interviews/application/${appId}`);
export const createInterview = (data) => api.post('/interviews', data);
export const updateInterview = ({ id, ...data }) => api.put(`/interviews/${id}`, data);
export const deleteInterview = (id) => api.delete(`/interviews/${id}`);
export const addQuestion = ({ id, ...data }) => api.post(`/interviews/${id}/questions`, data);
