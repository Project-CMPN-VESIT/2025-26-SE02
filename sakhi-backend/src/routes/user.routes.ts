import { Router } from 'express';
import { getMe, updateMe, updateAvatar, avatarUpload, saveFcmToken } from '../controllers/user.controller';
import { protect } from '../middleware/auth.middleware';

const router = Router();

router.get('/me', protect, getMe);
router.put('/me', protect, updateMe);
// avatarUpload is the multer middleware — must come before updateAvatar handler
router.post('/me/avatar', protect, avatarUpload, updateAvatar);
router.post('/fcm-token', protect, saveFcmToken);

export default router;
