import { Router } from 'express';
import {
  createCategory,
  listCategories,
  createCourse,
  createLesson,
  createHealthCategory,
  createHealthArticle,
  createScheme,
  listUsers,
  updateUserRole,
} from '../controllers/admin.controller';
import { protect, authorizeRole } from '../middleware/auth.middleware';

const router = Router();

// All admin routes require authentication + ADMIN role
router.use(protect, authorizeRole(['ADMIN']));

// Skills content
router.get('/categories', listCategories);
router.post('/categories', createCategory);
router.post('/courses', createCourse);
router.post('/lessons', createLesson);

// Health content
router.post('/health-categories', createHealthCategory);
router.post('/health-articles', createHealthArticle);

// Government schemes
router.post('/schemes', createScheme);

// User management
router.get('/users', listUsers);
router.patch('/users/:id/role', updateUserRole);

export default router;
