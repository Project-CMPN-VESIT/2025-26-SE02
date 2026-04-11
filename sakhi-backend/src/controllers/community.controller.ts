import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import prisma from '../utils/prisma';

// ─── TEMP: Push Notification Function ─────────────────────────────────────
const sendPushNotification = async (
  userId: string,
  title: string,
  body: string,
  data: any
) => {
  console.log('🔔 Notification:', { userId, title, body, data });
};

// ─── POSTS ────────────────────────────────────────────────────────────────

// GET ALL POSTS
export const getPosts = async (req: Request, res: Response): Promise<void> => {
  try {
    const posts = await prisma.post.findMany({
      include: {
        user: { select: { profile: true } },
        comments: {
          include: {
            user: { select: { profile: true } },
          },
        },
        likes: true,
        _count: {
          select: { likes: true, comments: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(posts);
  } catch (error) {
    console.error('❌ getPosts error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// CREATE POST
export const createPost = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const { content, imageUrl } = req.body;

    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    // 1. Create post
    const post = await prisma.post.create({
      data: {
        userId: userId as string,
        content: content || '',
        imageUrl,
      },
      include: {
        user: { select: { profile: true } },
      },
    });

    // 2. Get user with followers + profile
    const currentUser: any = await prisma.user.findUnique({
      where: { id: userId as string },
      include: {
        profile: true,
        followers: {
          include: {
            follower: true,
          },
        },
      },
    });

    // 3. Send notifications to followers
    if (currentUser?.followers?.length) {
      const authorName =
        currentUser.profile?.fullName || 'Someone you follow';

      const bodySnippet =
        content && content.length > 50
          ? content.substring(0, 50) + '...'
          : content || 'Viewed image post';

      const notifyPromises = currentUser.followers.map((f: any) =>
        sendPushNotification(
          f.follower.id,
          `New Post by ${authorName}`,
          bodySnippet,
          { postId: post.id }
        )
      );

      await Promise.all(notifyPromises);
    }

    res.status(201).json(post);
  } catch (error) {
    console.error('❌ createPost error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// ─── LIKES (TOGGLE) ───────────────────────────────────────────────────────

// LIKE / UNLIKE POST
export const likePost = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const postId = req.params.id as string;

    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const existingLike = await prisma.like.findUnique({
      where: {
        postId_userId: {
          postId,
          userId: userId as string,
        },
      },
    });

    if (existingLike) {
      await prisma.like.delete({
        where: { id: existingLike.id },
      });
      res.json({ liked: false });
    } else {
      await prisma.like.create({
        data: {
          postId,
          userId: userId as string,
        },
      });
      res.json({ liked: true });
    }
  } catch (error) {
    console.error('❌ likePost error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// ─── COMMENTS ─────────────────────────────────────────────────────────────

// ADD COMMENT
export const addComment = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const postId = req.params.id as string;
    const { content } = req.body;

    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const comment = await prisma.comment.create({
      data: {
        postId,
        userId: userId as string,
        content,
      },
      include: {
        user: { select: { profile: true } },
      },
    });

    res.status(201).json(comment);
  } catch (error) {
    console.error('❌ addComment error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};