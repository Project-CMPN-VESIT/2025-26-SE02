import api from './api';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const login = async (phoneNumber: string, pin: string) => {
  const response = await api.post('/auth/login', { phoneNumber, pin });
  const { accessToken, refreshToken, user } = response.data;
  await AsyncStorage.setItem('accessToken', accessToken);
  await AsyncStorage.setItem('refreshToken', refreshToken);
  api.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
  return { ...user, accessToken };
};

export const register = async (phoneNumber: string, pin: string, fullName: string) => {
  const response = await api.post('/auth/register', { phoneNumber, pin, fullName });
  const { accessToken, refreshToken, user } = response.data;
  await AsyncStorage.setItem('accessToken', accessToken);
  await AsyncStorage.setItem('refreshToken', refreshToken);
  api.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
  return { ...user, accessToken };
};

export const logout = async () => {
  await api.post('/auth/logout');
  await AsyncStorage.multiRemove(['accessToken', 'refreshToken']);
  delete api.defaults.headers.common['Authorization'];
};
