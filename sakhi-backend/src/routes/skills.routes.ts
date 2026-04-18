import { Router } from 'express';
import {
  getCategories,
  getCourses,
  getCourseById,
  enrollCourse,
  updateLessonProgress,
  completeLesson,
  submitQuiz,
  getMyCertificates,
  getMyEnrolledCourses,
} from '../controllers/skills.controller';
import { protect } from '../middleware/auth.middleware';

const router = Router();

// Certificates (must be before /:id routes to avoid param conflict)
router.get('/certificates/me', protect, getMyCertificates);

// Categories
router.get('/categories', protect, getCategories);

// Courses
router.get('/courses/enrolled', protect, getMyEnrolledCourses);
router.get('/courses', protect, getCourses);
router.get('/courses/:id', protect, getCourseById);
router.post('/courses/:id/enroll', protect, enrollCourse);
router.post('/courses/:id/quiz', protect, submitQuiz);

// Lessons
router.put('/lessons/:id/progress', protect, updateLessonProgress);
router.post('/lessons/:id/complete', protect, completeLesson);

export default router;
