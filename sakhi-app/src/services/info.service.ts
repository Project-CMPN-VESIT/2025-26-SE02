import api from './api';

export const getHealthArticles = async () => {
  const response = await api.get('/info/health/articles');
  return response.data;
};

export const getSchemes = async () => {
  const response = await api.get('/info/schemes');
  return response.data;
};

export const getSchemeById = async (id: string) => {
  const response = await api.get(`/info/schemes/${id}`);
  return response.data;
};
