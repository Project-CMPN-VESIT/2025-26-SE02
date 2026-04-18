import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuthStore } from '../store/authStore';
import { Alert } from 'react-native';

// Android Emulator uses 10.0.2.2 to reach the host machine's localhost
const BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://10.0.2.2:3000/api/v1';

console.log('[API] Initializing with BASE_URL:', BASE_URL);

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Attach token
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Silent 401 handling + Refresh Token
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;

    // 1. Handle 401 Unauthorized (Stale/Expired Token)
    if (status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refreshToken = await AsyncStorage.getItem('refreshToken');
        if (!refreshToken) {
          console.warn('[API] No refresh token found, forcing logout.');
          await useAuthStore.getState().logout();
          return Promise.reject(error);
        }

        console.log('[API] Attempting token refresh...');
        const response = await axios.post(`${BASE_URL}/auth/refresh`, { refreshToken });
        const { accessToken } = response.data;
        
        await AsyncStorage.setItem('accessToken', accessToken);
        api.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        
        console.log('[API] Token refreshed, retrying original request.');
        return api(originalRequest);
      } catch (refreshError) {
        console.error('[API] Refresh token failed or expired, logging out.');
        await useAuthStore.getState().logout();
        return Promise.reject(refreshError);
      }
    }

    // 2. Alert logic for other errors (Squelch noise)
    if (!originalRequest.url?.includes('/auth/refresh')) {
      if (!error.response) {
        // Network Error (server down or wrong IP)
        console.error('[API] No response from server. Check backend and IP:', BASE_URL);
        Alert.alert(
          'Connection Error',
          'Cannot connect to the server. Please check if your backend is running or your network IP is correctly set in .env.'
        );
      } else if (status && status !== 401 && status !== 404 && status !== 403) {
        // Unexpected server error (500, etc.)
        const errorMessage = error.response?.data?.message || error.response?.data?.error || 'Server error occurred';
        console.error(`[API] Server returned ${status}:`, errorMessage);
        Alert.alert(`Error ${status}`, errorMessage);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
