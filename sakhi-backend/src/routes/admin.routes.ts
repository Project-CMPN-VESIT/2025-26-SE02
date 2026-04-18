import { Router } from 'express';
import {
  createCategory,
  listCategories,
  updateCategory,
  deleteCategory,
  listCourses,
  createCourse,
  updateCourse,
  deleteCourse,
  listLessons,
  createLesson,
  updateLesson,
  deleteLesson,
  getQuiz,
  upsertQuiz,
  createHealthCategory,
  listHealthCategories,
  updateHealthCategory,
  deleteHealthCategory,
  createHealthArticle,
  listHealthArticles,
  updateHealthArticle,
  deleteHealthArticle,
  createScheme,
  listSchemes,
  updateScheme,
  deleteScheme,
  listUsers,
  updateUserRole,
  getPendingSellers,
  approveSeller,
  rejectSeller,
} from '../controllers/admin.controller';
import { protect, authorizeRole } from '../middleware/auth.middleware';

const router = Router();

// All admin routes require authentication + ADMIN role
router.use(protect, authorizeRole(['ADMIN']));

// Skills content
router.get('/categories', listCategories);
router.post('/categories', createCategory);
router.patch('/categories/:id', updateCategory);
router.delete('/categories/:id', deleteCategory);

router.get('/courses', listCourses);
router.post('/courses', createCourse);
router.patch('/courses/:id', updateCourse);
router.delete('/courses/:id', deleteCourse);

router.get('/lessons', listLessons);
router.post('/lessons', createLesson);
router.patch('/lessons/:id', updateLesson);
router.delete('/lessons/:id', deleteLesson);
router.get('/lessons/:id/quiz', getQuiz);
router.put('/lessons/:id/quiz', upsertQuiz);

// Health content
router.get('/health-categories', listHealthCategories);
router.post('/health-categories', createHealthCategory);
router.patch('/health-categories/:id', updateHealthCategory);
router.delete('/health-categories/:id', deleteHealthCategory);

router.get('/health-articles', listHealthArticles);
router.post('/health-articles', createHealthArticle);
router.patch('/health-articles/:id', updateHealthArticle);
router.delete('/health-articles/:id', deleteHealthArticle);

// Government schemes
router.get('/schemes', listSchemes);
router.post('/schemes', createScheme);
router.patch('/schemes/:id', updateScheme);
router.delete('/schemes/:id', deleteScheme);

// User management
router.get('/users', listUsers);
router.patch('/users/:id/role', updateUserRole);

// Seller Applications
router.get('/seller-applications', getPendingSellers);
router.patch('/seller-applications/:id/approve', approveSeller);
router.patch('/seller-applications/:id/reject', rejectSeller);

export default router;
