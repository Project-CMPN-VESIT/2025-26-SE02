import { Router } from 'express';
import {
  getHealthArticles,
  getHealthArticleById,
  getHealthCategories,
  getSchemes,
  getSchemeById,
} from '../controllers/info.controller';

import { protect } from '../middleware/auth.middleware';

const router = Router();

router.get('/health-categories', protect, getHealthCategories);
router.get('/articles', protect, getHealthArticles);       // ?categoryId=...
router.get('/articles/:id', protect, getHealthArticleById);
router.get('/schemes', protect, getSchemes);               // ?category=...
router.get('/schemes/:id', protect, getSchemeById);

export default router;
