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
      where: { id: userId },
      include: { profile: true },
    });

    if (!user) { res.status(404).json({ error: 'User not found' }); return; }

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
      where: { userId },
      data: { fullName, city, state, bio, language },
    });

    res.json(updatedProfile);
  } catch (error) {
    console.error('Error updating profile:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updateAvatar = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) { res.status(401).json({ error: 'Unauthorized' }); return; }

    if (!req.file) {
      res.status(400).json({ error: 'No image file provided. Use field name "avatar".' });
      return;
    }

    const profile = await prisma.profile.findUnique({
      where: { userId },
      select: { avatarPublicId: true },
    });

    if (profile?.avatarPublicId) {
      try {
        await deleteAsset(profile.avatarPublicId);
      } catch (err) {
        console.warn('[Cloudinary] Failed to delete old avatar:', err);
      }
    }

    const { secure_url, public_id } = await uploadStream(req.file.buffer, 'sakhi/avatars');

    const updatedProfile = await prisma.profile.update({
      where: { userId },
      data: { avatarUrl: secure_url, avatarPublicId: public_id },
    });

    res.json(updatedProfile);
  } catch (error) {
    console.error('Error updating avatar:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// ─── Analytics ────────────────────────────────────────────────────────────────

/**
 * GET /api/v1/users/analytics
 * Query: { range: '7days' | '30days' | 'alltime' }
 */
export const getAnalytics = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) { res.status(401).json({ error: 'Unauthorized' }); return; }

    const range = (req.query.range as string) || 'alltime';
    let dateFilter: Date | undefined;

    if (range === '7days') {
      dateFilter = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    } else if (range === '30days') {
      dateFilter = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    }

    const whereClause = dateFilter ? { createdAt: { gte: dateFilter } } : {};

    const [totalOrders, coursesCompleted, totalProducts, totalCourses, orders] = await Promise.all([
      prisma.order.count({ where: { userId, ...whereClause } }),
      prisma.userCourseProgress.count({
        where: { userId, isCompleted: true, ...(dateFilter ? { updatedAt: { gte: dateFilter } } : {}) },
      }),
      prisma.product.count({
        where: {
          seller: { userId },
          ...(dateFilter ? { } : {}), // Products don't have createdAt in schema yet
        },
      }),
      prisma.course.count(),
      prisma.order.findMany({
        where: { userId, ...whereClause },
        select: { totalAmount: true },
      }),
    ]);

    const totalRevenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);

    res.json({
      range,
      totalOrders,
      totalRevenue,
      coursesCompleted,
      totalCourses,
      totalProducts,
    });
  } catch (error) {
    console.error('getAnalytics error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// ─── FCM Token ────────────────────────────────────────────────────────────────

/**
 * PUT /api/v1/users/fcm-token
 * Body: { fcmToken: string }
 */
export const updateFcmToken = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) { res.status(401).json({ error: 'Unauthorized' }); return; }

    const { fcmToken } = req.body;
    if (!fcmToken || typeof fcmToken !== 'string') {
      res.status(400).json({ error: 'fcmToken is required' });
      return;
    }

    await prisma.user.update({ where: { id: userId }, data: { fcmToken } });
    res.json({ message: 'FCM token updated' });
  } catch (error) {
    console.error('updateFcmToken error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
