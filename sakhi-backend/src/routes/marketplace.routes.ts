import { Router } from 'express';
import {
  getProducts,
  getProductById,
  createProduct,
  becomeSeller,
  getMySellerProfile,
  updateProduct,
  deleteProduct,
  getMyProducts,
  uploadProductImage,
  getSellerAnalytics,
  createOrder,
  getMyOrders,
  getSellerOrders,
  updateOrderStatus,
  upload,
} from '../controllers/marketplace.controller';
import { protect } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { createProductSchema, createOrderSchema } from '../schemas/marketplace.schema';

const router = Router();

// Seller onboarding
router.post('/seller', protect, becomeSeller);
router.get('/seller/me', protect, getMySellerProfile);

// Analytics (must be before /products/:id)
router.get('/analytics', protect, getSellerAnalytics);

// Product listing  
router.get('/products', getProducts);

// My products (MUST be before /:id to avoid route collision)
router.get('/products/me', protect, getMyProducts);

// Product by ID
router.get('/products/:id', getProductById);

// Product CRUD (protected)
router.post('/products', protect, validate(createProductSchema), createProduct);
router.put('/products/:id', protect, updateProduct);
router.delete('/products/:id', protect, deleteProduct);

// Image upload
router.post('/products/upload-image', protect, upload.single('image'), uploadProductImage);

// Orders
router.post('/orders', protect, validate(createOrderSchema), createOrder);
router.get('/orders', protect, getMyOrders);
router.get('/seller/orders', protect, getSellerOrders);
router.put('/orders/:id/status', protect, updateOrderStatus);

export default router;
