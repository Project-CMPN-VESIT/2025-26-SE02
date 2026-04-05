import { Platform } from 'react-native';
import api from './api';

export const getPosts = async () => {
  const response = await api.get('/community/posts');
  return response.data;
};

export const createPost = async (content: string, imageFile?: any) => {
  const formData = new FormData();
  formData.append('content', content);
  
  if (imageFile) {
    // In React Native, the object MUST have 'uri', 'name', and 'type'
    const photo = {
      uri: imageFile.uri,
      type: 'image/jpeg', // Standard type works best
      name: 'photo.jpg',
    };

    // @ts-ignore
    formData.append('image', photo);
  }

  // IMPORTANT: We let Axios handle the Content-Type automatically.
  // Manually setting it often breaks the "boundary" and causes Network Error.
  const response = await api.post('/community/posts', formData, {
    headers: {
      'Accept': 'application/json',
      'Content-Type': 'multipart/form-data',
    },
    transformRequest: (data, headers) => {
      return data; // This is the key for Android uploads
    },
  });

  return response.data;
};

export const likePost = async (id: string) => {
  const response = await api.post(`/community/posts/${id}/like`);
  return response.data;
};

export const addComment = async (postId: string, content: string) => {
  const response = await api.post(`/community/posts/${postId}/comments`, { content });
  return response.data;
};

export const deletePost = async (postId: string) => {
  const response = await api.delete(`/community/posts/${postId}`);
  return response.data;
};
