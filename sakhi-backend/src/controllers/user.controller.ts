import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import prisma from '../utils/prisma';
import { uploadStream, deleteAsset } from '../config/cloudinary';
import multer from 'multer';

// ─── Multer config (memory storage — buffer uploaded to Cloudinary) ──────────
const storage = multer.memoryStorage();

export const avatarUpload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      cb(new Error('Only image files are allowed'));
      return;
    }
    cb(null, true);
  },
}).single('avatar');

// ─── Profile ──────────────────────────────────────────────────────────────────

export const getMe = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) { res.status(401).json({ error: 'Unauthorized' }); return; }

    const user = await prisma.user.findUnique({
      where: { id: userId as string },
      include: { profile: true },
    });

    if (!user) { res.status(404).json({ error: 'User not found' }); return; }

    // Strip hashed PIN from response
    const { pin: _pin, ...userSafe } = user;
    res.json(userSafe);
  } catch (error) {
    console.error('Error fetching profile:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updateMe = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const { fullName, city, state, bio, language } = req.body;

    if (!userId) { res.status(401).json({ error: 'Unauthorized' }); return; }

    const updatedProfile = await prisma.profile.update({
      where: { userId: userId as string },
      data: { fullName, city, state, bio, language },
    });

    res.json(updatedProfile);
  } catch (error) {
    console.error('Error updating profile:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

/**
 * POST /api/v1/users/me/avatar
 * Content-Type: multipart/form-data  field name: "avatar"
 * Uploads to Cloudinary, deletes old image, saves new URL + public_id to Profile.
 */
export const updateAvatar = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) { res.status(401).json({ error: 'Unauthorized' }); return; }

    if (!req.file) {
      res.status(400).json({ error: 'No image file provided. Use field name "avatar".' });
      return;
    }

    // Get current profile to delete old Cloudinary image
    const profile = await prisma.profile.findUnique({
      where: { userId: userId as string },
      select: { avatarPublicId: true },
    });

    if (profile?.avatarPublicId) {
      try {
        await deleteAsset(profile.avatarPublicId);
      } catch (err) {
        // Non-fatal — old image deletion failure shouldn't block the upload
        console.warn('[Cloudinary] Failed to delete old avatar:', err);
      }
    }

    // Upload new image to Cloudinary
    const { secure_url, public_id } = await uploadStream(
      req.file.buffer,
      'sakhi/avatars'
    );

    // Save to DB
    const updatedProfile = await prisma.profile.update({
      where: { userId: userId as string },
      data: { avatarUrl: secure_url, avatarPublicId: public_id },
    });

    res.json(updatedProfile);
  } catch (error) {
    console.error('Error updating avatar:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const saveFcmToken = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const { token } = req.body;
    if (!userId) { res.status(401).json({ error: 'Unauthorized' }); return; }

    await prisma.user.update({
      where: { id: userId as string },
      data: { fcmToken: token },
    });

    res.json({ success: true, message: 'FCM Token saved successfully' });
  } catch (error) {
    console.error('Error saving FCM token:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
