import api from './api';

export const getPosts = async (page = 1, limit = 20) => {
  const response = await api.get(`/community/posts?page=${page}&limit=${limit}`);
  return response.data;
};

export const createPost = async (content: string, imageUrl?: string) => {
  const response = await api.post('/community/posts', { content, imageUrl });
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

export const deletePost = async (id: string) => {
  const response = await api.delete(`/community/posts/${id}`);
  return response.data;
};

export const deleteComment = async (id: string) => {
  const response = await api.delete(`/community/comments/${id}`);
  return response.data;
};
