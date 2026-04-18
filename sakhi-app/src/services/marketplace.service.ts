import api from './api';

export interface Product {
  id: string;
  nameEn: string;
  nameHi: string;
  nameMr: string;
  descriptionEn: string;
  descriptionHi: string;
  descriptionMr: string;
  price: number;
  imageUrl: string | null;
  imagePublicId: string | null;
  category: string;
  stock: number;
  sellerId: string;
  createdAt: string;
  seller?: {
    businessName: string;
  };
}

export interface Order {
  id: string;
  totalAmount: number;
  status: 'PENDING' | 'PAID' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
  createdAt: string;
  items: Array<{
    id: string;
    quantity: number;
    price: number;
    product: Product;
  }>;
}

export interface SellerAnalytics {
  totalProducts: number;
  totalOrders: number;
  totalRevenue: number;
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

  updateProduct: (id: string, productData: any) =>
    api.put(`/marketplace/products/${id}`, productData),

  deleteProduct: (id: string) =>
    api.delete(`/marketplace/products/${id}`),

  // Seller
  becomeSeller: (sellerData: { businessName: string, description: string, category: string }) =>
    api.post(`/marketplace/seller`, sellerData),

  getMySellerProfile: () =>
    api.get(`/marketplace/seller/me`),

  // Analytics  
  getAnalytics: () =>
    api.get<SellerAnalytics>(`/marketplace/analytics`),

  // Image Upload
  uploadProductImage: (formData: FormData) =>
    api.post(`/marketplace/products/upload-image`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  // Orders & Payments
  createOrder: (orderData: { totalAmount: number; items: any[] }) => 
    api.post(`/marketplace/orders`, orderData),

  createPaymentOrder: (amount: number, items: any[]) => 
    api.post(`/payments/create-order`, { amount, items }),

  verifyPayment: (paymentDetails: { 
    razorpay_order_id: string; 
    razorpay_payment_id: string; 
    razorpay_signature: string; 
  }) => api.post(`/payments/verify`, paymentDetails),

  getMyOrders: () => 
    api.get(`/marketplace/orders`),

  getSellerOrders: () => 
    api.get(`/marketplace/seller/orders`),
};
