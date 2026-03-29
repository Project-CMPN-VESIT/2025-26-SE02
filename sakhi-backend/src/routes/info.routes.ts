import { Router } from 'express';
import {
  getHealthArticles,
  getHealthArticleById,
  getHealthCategories,
  getSchemes,
  getSchemeById,
} from '../controllers/info.controller';

const router = Router();

router.get('/health-categories', getHealthCategories);
router.get('/articles', getHealthArticles);       // ?categoryId=...
router.get('/articles/:id', getHealthArticleById);
router.get('/schemes', getSchemes);               // ?category=...
router.get('/schemes/:id', getSchemeById);

export default router;
