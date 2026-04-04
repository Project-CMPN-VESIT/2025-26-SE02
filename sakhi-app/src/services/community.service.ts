import api from './api';

export const getPosts = async () => {
  const response = await api.get('/community/posts');
  return response.data;
};

export const createPost = async (content: string, imageFile?: any) => {
  const formData = new FormData();
  formData.append('content', content);
  
  if (imageFile) {
    formData.append('image', {
      uri: imageFile.uri,
      name: imageFile.fileName || 'post_image.jpg',
      type: imageFile.type || 'image/jpeg'
    } as any);
  }

  const response = await api.post('/community/posts', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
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
