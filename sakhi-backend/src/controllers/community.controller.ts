import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import prisma from '../utils/prisma';

// ─── Posts ───────────────────────────────────────────────────────────────────

export const getPosts = async (req: Request, res: Response): Promise<void> => {
  try {
    const posts = await prisma.post.findMany({
      include: {
        user: { select: { profile: true } },
        comments: { include: { user: { select: { profile: true } } } },
        likes: true,
        _count: { select: { likes: true, comments: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json(posts);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const createPost = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const { content, imageUrl } = req.body;
    if (!userId) { res.status(401).json({ error: 'Unauthorized' }); return; }

    const post = await prisma.post.create({
      data: { userId: userId as string, content: content || '', imageUrl },
      include: { user: { select: { profile: true } } },
    });

    // Send push notification to all followers
    const currentUser = await prisma.user.findUnique({
      where: { id: userId as string },
      include: { followers: true, profile: true }
    });

    if (currentUser?.followers?.length) {
      const authorName = currentUser.profile?.fullName || 'Someone you follow';
      const bodySnippet = content && content.length > 50 ? content.substring(0, 50) + '...' : (content || 'Viewed image post');
      
      const notifyPromises = currentUser.followers.map((follower: any) =>
        sendPushNotification(follower.id, `New Post by ${authorName}`, bodySnippet, { postId: post.id })
      );
      await Promise.all(notifyPromises);
    }

    res.status(201).json(post);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

// ─── Likes (toggle) ──────────────────────────────────────────────────────────

export const likePost = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const postId = req.params.id as string;
    if (!userId) { res.status(401).json({ error: 'Unauthorized' }); return; }

    const existingLike = await prisma.like.findUnique({
      where: { postId_userId: { postId, userId: userId as string } },
    });

    if (existingLike) {
      await prisma.like.delete({ where: { id: existingLike.id } });
      res.json({ liked: false });
    } else {
      await prisma.like.create({ data: { postId, userId: userId as string } });
      res.json({ liked: true });
    }
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

// ─── Comments ────────────────────────────────────────────────────────────────

export const addComment = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const postId = req.params.id as string;
    const { content } = req.body;
    if (!userId) { res.status(401).json({ error: 'Unauthorized' }); return; }

    const comment = await prisma.comment.create({
      data: { postId, userId: userId as string, content },
      include: { user: { select: { profile: true } } },
    });
    res.status(201).json(comment);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};
