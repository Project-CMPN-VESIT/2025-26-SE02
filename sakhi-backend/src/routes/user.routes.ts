import { Router } from 'express';
import { getMe, updateMe, updateAvatar, avatarUpload, getAnalytics, updateFcmToken } from '../controllers/user.controller';
import { protect } from '../middleware/auth.middleware';

const router = Router();

router.get('/me', protect, getMe);
router.put('/me', protect, updateMe);
router.post('/me/avatar', protect, avatarUpload, updateAvatar);
router.get('/analytics', protect, getAnalytics);
router.put('/fcm-token', protect, updateFcmToken);

export default router;
