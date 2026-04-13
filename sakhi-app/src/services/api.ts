import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const api = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL || 'http://192.168.29.169:3000/api/v1'
});

import { Alert } from 'react-native';

// Request Interceptor: Attach token
api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Response Interceptor: Refresh Token on 401 + Global Error Handling
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    // Handle 401 Unauthorized (Token Expiration)
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refreshToken = await AsyncStorage.getItem('refreshToken');
        if (!refreshToken) throw new Error('No refresh token');
        
        const response = await axios.post(`${api.defaults.baseURL}/auth/refresh`, { refreshToken });
        const { accessToken } = response.data;
        await AsyncStorage.setItem('accessToken', accessToken);
        api.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        await AsyncStorage.multiRemove(['accessToken', 'refreshToken']);
        return Promise.reject(refreshError);
      }
    }

    // Global Error Reporting (skip for auth refreshes)
    if (!originalRequest.url?.includes('/auth/refresh')) {
      const errorMessage = error.response?.data?.error || error.message || 'An unexpected error occurred';
      const errorTitle = error.response?.status ? `Error ${error.response.status}` : 'Connection Error';
      
      // Only show Alert if not a 401 (which we handled above)
      if (error.response?.status !== 401) {
        Alert.alert(errorTitle, errorMessage);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
