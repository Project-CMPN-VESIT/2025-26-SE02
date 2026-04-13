import api from './api';

export const getMe = async () => {
  const response = await api.get('/users/me');
  return response.data;
};

export const updateMe = async (data: any) => {
  const response = await api.put('/users/me', data);
  return response.data;
};

export const updateAvatar = async (avatarUrl: string) => {
  const response = await api.post('/users/me/avatar', { avatarUrl });
  return response.data;
};

export const getUserAnalytics = async (range: string = 'alltime') => {
  const response = await api.get(`/users/analytics?range=${range}`);
  return response.data;
};
