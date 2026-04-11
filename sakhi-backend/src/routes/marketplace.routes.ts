import { Router } from 'express';
import {
  getProducts,
  getProductById,
  createProduct,
  becomeSeller,
  updateProduct,
  deleteProduct,
  getMyProducts,
  createOrder,
  getMyOrders,
  updateOrderStatus,
} from '../controllers/marketplace.controller';
import { protect } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { createProductSchema, createOrderSchema } from '../schemas/marketplace.schema';

const router = Router();

router.get('/products', getProducts);
router.get('/products/me', protect, getMyProducts);
router.get('/products/:id', getProductById);
router.post('/seller', protect, becomeSeller);
router.post('/products', protect, validate(createProductSchema), createProduct);
router.put('/products/:id', protect, updateProduct);
router.delete('/products/:id', protect, deleteProduct);
router.post('/orders', protect, validate(createOrderSchema), createOrder);
router.get('/orders', protect, getMyOrders);
router.put('/orders/:id/status', protect, updateOrderStatus);

export default router;
