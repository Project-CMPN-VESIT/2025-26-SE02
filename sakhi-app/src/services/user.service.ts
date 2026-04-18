import api from './api';

export const getMe = async () => {
  const response = await api.get('/users/me');
  return response.data;
};

export const updateMe = async (data: any) => {
  const response = await api.put('/users/me', data);
  return response.data;
};

export const updateAvatar = async (uri: string) => {
  const formData = new FormData();
  
  // Create a file object from the URI
  const filename = uri.split('/').pop() || 'avatar.jpg';
  const match = /\.(\w+)$/.exec(filename);
  const type = match ? `image/${match[1]}` : `image`;

  formData.append('avatar', {
    uri,
    name: filename,
    type,
  } as any);

  const response = await api.post('/users/me/avatar', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export const getUserAnalytics = async (range: string = 'alltime') => {
  const response = await api.get(`/users/analytics?range=${range}`);
  return response.data;
};
