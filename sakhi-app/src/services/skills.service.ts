import api from './api';

export const getCourses = async (categoryId?: string) => {
  const response = await api.get('/skills/courses', { params: { categoryId } });
  return response.data;
};

export const getCourseById = async (id: string) => {
  const response = await api.get(`/skills/courses/${id}`);
  return response.data;
};

export const enrollCourse = async (id: string) => {
  const response = await api.post(`/skills/courses/${id}/enroll`);
  return response.data;
};

export const getCategories = async () => {
  const response = await api.get('/skills/categories');
  return response.data;
};
