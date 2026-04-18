import AsyncStorage from '@react-native-async-storage/async-storage';
import api from './api';
import { MOCK_COURSES, MOCK_SKILLS_CATEGORIES } from '../data/mockData';

const CACHE_COURSES = 'cache:courses';
const CACHE_CATEGORIES = 'cache:categories';

export const getCourses = async (categoryId?: string) => {
  try {
    const response = await api.get('/skills/courses', { params: { categoryId } });
    const data = response.data;
    await AsyncStorage.setItem(CACHE_COURSES, JSON.stringify(data));
    return data;
  } catch (e) {
    const cached = await AsyncStorage.getItem(CACHE_COURSES);
    if (cached) return JSON.parse(cached);
    // Fallback to rich mock data (with Marathi fields)
    console.warn('[Skills] Using mock courses fallback');
    return MOCK_COURSES;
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
    // Fallback to mock data
    const found = MOCK_COURSES.find(c => c.id === id);
    if (found) return found;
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
    // Fallback to mock data (now has name_mr fields)
    console.warn('[Skills] Using mock categories fallback');
    return MOCK_SKILLS_CATEGORIES.map(c => ({
      id: c.id,
      nameEn: c.name_en,
      nameHi: c.name_hi,
      nameMr: c.name_mr,
      icon: c.icon,
    }));
  }
};

export const submitQuiz = async (courseId: string, data: { lessonId: string, answers: string[] }) => {
  return api.post(`/skills/courses/${courseId}/quiz`, data);
};

export const getMyCertificates = async () => {
  const response = await api.get('/skills/certificates/me');
  return response.data;
};

export const getMyEnrolledCourses = async () => {
  const response = await api.get('/skills/courses/enrolled');
  return response.data;
};

export const completeLesson = async (lessonId: string) => {
  const response = await api.post(`/skills/lessons/${lessonId}/complete`);
  return response.data;
};

export const skillsService = {
  getCourses,
  getCourseById,
  enrollCourse,
  getCategories,
  submitQuiz,
  getMyCertificates,
  getMyEnrolledCourses,
  completeLesson
};