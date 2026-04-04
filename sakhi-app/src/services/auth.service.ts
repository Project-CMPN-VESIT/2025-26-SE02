import api from './api';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const sendOtp = async (phoneNumber: string) => {
  const response = await api.post('/auth/send-otp', { phoneNumber });
  return response.data;
};

export const verifyOtp = async (phoneNumber: string, otp: string) => {
  const response = await api.post('/auth/verify-otp', { phoneNumber, otp });
  return response.data;
};

export const login = async (phoneNumber: string, pin: string) => {
  const response = await api.post('/auth/login', { phoneNumber, pin });
  const { accessToken, refreshToken, user } = response.data;
  await AsyncStorage.setItem('accessToken', accessToken);
  await AsyncStorage.setItem('refreshToken', refreshToken);
  return user;
};

export const register = async (phoneNumber: string, pin: string, fullName: string) => {
  const response = await api.post('/auth/register', { phoneNumber, pin, fullName });
  const { accessToken, refreshToken, user } = response.data;
  await AsyncStorage.setItem('accessToken', accessToken);
  await AsyncStorage.setItem('refreshToken', refreshToken);
  return user;
};

export const logout = async () => {
  await api.post('/auth/logout');
  await AsyncStorage.multiRemove(['accessToken', 'refreshToken']);
};
