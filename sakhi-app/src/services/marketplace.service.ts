import api from './api';

export interface Product {
  id: string;
  nameEn: string;
  nameHi: string;
  description: string;
  price: number;
  imageUrl: string | null;
  category: string;
  stock: number;
  sellerId: string;
  seller: {
    businessName: string;
  };
}

export interface Order {
  id: string;
  totalAmount: number;
  status: 'PENDING' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
  createdAt: string;
  items: Array<{
    id: string;
    quantity: number;
    price: number;
    product: Product;
  }>;
}

export const marketplaceService = {
  // Products
  getProducts: (page = 1, limit = 20, category?: string) => 
    api.get(`/marketplace/products`, { params: { page, limit, category } }),

  getProductById: (id: string) => 
    api.get(`/marketplace/products/${id}`),

  getMyProducts: () => 
    api.get(`/marketplace/products/me`),

  createProduct: (productData: any) => 
    api.post(`/marketplace/products`, productData),

  becomeSeller: (sellerData: { businessName: string, description: string, category: string }) =>
    api.post(`/marketplace/seller`, sellerData),

  // Orders & Payments
  createOrder: (orderData: { totalAmount: number; items: any[] }) => 
    api.post(`/marketplace/orders`, orderData),

  createPaymentOrder: (amount: number, orderId: string) => 
    api.post(`/payments/create-order`, { amount, orderId }),

  verifyPayment: (paymentDetails: { 
    razorpay_order_id: string; 
    razorpay_payment_id: string; 
    razorpay_signature: string; 
  }) => api.post(`/payments/verify`, paymentDetails),

  getMyOrders: () => 
    api.get(`/marketplace/orders`),
};
