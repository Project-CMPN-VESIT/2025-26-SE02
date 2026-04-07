import api from './api';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const sendOtp = async (email: string) => {
  const response = await api.post('/auth/send-otp', { email });
  return response.data;
};

export const verifyOtp = async (email: string, otp: string) => {
  const response = await api.post('/auth/verify-otp', { email, otp });
  return response.data;
};

export const login = async (email: string, pin: string) => {
  const response = await api.post('/auth/login', { email, pin });
  const { accessToken, refreshToken, user } = response.data;
  await AsyncStorage.setItem('accessToken', accessToken);
  await AsyncStorage.setItem('refreshToken', refreshToken);
  return { ...user, accessToken };
};

export const register = async (email: string, pin: string, fullName: string) => {
  const response = await api.post('/auth/register', { email, pin, fullName });
  const { accessToken, refreshToken, user } = response.data;
  await AsyncStorage.setItem('accessToken', accessToken);
  await AsyncStorage.setItem('refreshToken', refreshToken);
  return { ...user, accessToken };
};

export const logout = async () => {
  await api.post('/auth/logout');
  await AsyncStorage.multiRemove(['accessToken', 'refreshToken']);
};