import AsyncStorage from '@react-native-async-storage/async-storage';
import api from './api';

const CACHE_COURSES = 'cache:courses';
const CACHE_CATEGORIES = 'cache:categories';

export const getCourses = async (categoryId?: string) => {
  try {
    const response = await api.get('/skills/courses', { params: { categoryId } });
    await AsyncStorage.setItem(CACHE_COURSES, JSON.stringify(response.data));
    return response.data;
  } catch (e) {
    const cached = await AsyncStorage.getItem(CACHE_COURSES);
    if (cached) return JSON.parse(cached);
    throw e;
  }
};

export const getCourseById = async (id: string) => {
  const CACHE_KEY = `cache:course:${id}`;
  try {
    const response = await api.get(`/skills/courses/${id}`);
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(response.data));
    return response.data;
  } catch (e) {
    const cached = await AsyncStorage.getItem(CACHE_KEY);
    if (cached) return JSON.parse(cached);
    throw e;
  }
};

export const enrollCourse = async (id: string) => {
  const response = await api.post(`/skills/courses/${id}/enroll`);
  return response.data;
};

export const getCategories = async () => {
  try {
    const response = await api.get('/skills/categories');
    await AsyncStorage.setItem(CACHE_CATEGORIES, JSON.stringify(response.data));
    return response.data;
  } catch (e) {
    const cached = await AsyncStorage.getItem(CACHE_CATEGORIES);
    if (cached) return JSON.parse(cached);
    throw e;
  }
};

export const submitQuiz = async (courseId: string, data: { lessonId: string, answers: string[] }) => {
  return api.post(`/skills/courses/${courseId}/quiz`, data);
};

export const getMyCertificates = async () => {
  const response = await api.get('/skills/certificates/me');
  return response.data;
};

export const skillsService = {
  getCourses,
  getCourseById,
  enrollCourse,
  getCategories,
  submitQuiz,
  getMyCertificates
};