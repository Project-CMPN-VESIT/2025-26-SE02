import api from './api';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const getHealthArticles = async () => {
  try {
    const response = await api.get('/info/health/articles');
    await AsyncStorage.setItem('cache:health', JSON.stringify(response.data));
    return response.data;
  } catch (error: any) {
    if (!error.response) {
      const cached = await AsyncStorage.getItem('cache:health');
      if (cached) return JSON.parse(cached);
    }
    throw error;
  }
};

export const getSchemes = async () => {
  try {
    const response = await api.get('/info/schemes');
    await AsyncStorage.setItem('cache:schemes', JSON.stringify(response.data));
    return response.data;
  } catch (error: any) {
    if (!error.response) {
      const cached = await AsyncStorage.getItem('cache:schemes');
      if (cached) return JSON.parse(cached);
    }
    throw error;
  }
};

export const getSchemeById = async (id: string) => {
  const response = await api.get(`/info/schemes/${id}`);
  return response.data;
};