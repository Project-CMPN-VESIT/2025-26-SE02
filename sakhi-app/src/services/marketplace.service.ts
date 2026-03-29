import api from './api';

export const getProducts = async () => {
  const response = await api.get('/marketplace/products');
  return response.data;
};

export const getProductById = async (id: string) => {
  const response = await api.get(`/marketplace/products/${id}`);
  return response.data;
};

export const createProduct = async (data: any) => {
  const response = await api.post('/marketplace/products', data);
  return response.data;
};

export const createOrder = async (totalAmount: number, items: any[]) => {
  const response = await api.post('/marketplace/orders', { totalAmount, items });
  return response.data;
};

export const getMyOrders = async () => {
  const response = await api.get('/marketplace/orders/me');
  return response.data;
};
