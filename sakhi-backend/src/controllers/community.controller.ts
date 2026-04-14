import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import prisma from '../utils/prisma';
import { sendPushNotification } from '../utils/notifications';

// ─── Pagination helper ────────────────────────────────────────────────────────

function parsePagination(query: any) {
  const page = Math.max(1, parseInt(query.page) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(query.limit) || 20));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
}

// ─── POSTS ────────────────────────────────────────────────────────────────────

/** GET /community/posts?page=1&limit=20 */
export const getPosts = async (req: Request, res: Response): Promise<void> => {
  try {
    const { page, limit, skip } = parsePagination(req.query);

    const [posts, total] = await Promise.all([
      prisma.post.findMany({
        skip,
        take: limit,
        include: {
          user: { select: { id: true, profile: { select: { fullName: true, avatarUrl: true } } } },
          comments: {
            take: 2,
            orderBy: { createdAt: 'desc' },
            include: {
              user: { select: { id: true, profile: { select: { fullName: true, avatarUrl: true } } } },
            },
          },
          _count: { select: { likes: true, comments: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.post.count(),
    ]);

    res.json({
      data: posts,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasMore: skip + limit < total,
      },
    });
  } catch (error) {
    console.error('getPosts error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

/** POST /community/posts */
export const createPost = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const { content, imageUrl } = req.body;

    if (!userId) { res.status(401).json({ error: 'Unauthorized' }); return; }

    const post = await prisma.post.create({
      data: {
        userId,
        content: content || '',
        imageUrl,
      },
      include: {
        user: { select: { id: true, profile: { select: { fullName: true, avatarUrl: true } } } },
      },
    });

    // Notify followers — non-blocking
    (async () => {
      try {
        const currentUser = await prisma.user.findUnique({
          where: { id: userId },
          include: {
            profile: true,
            followers: { include: { follower: true } },
          },
        });

        if (currentUser?.followers?.length) {
          const authorName = currentUser.profile?.fullName || 'Someone you follow';
          const bodySnippet = content && content.length > 50
            ? content.substring(0, 50) + '...'
            : content || 'Posted an image';

          await Promise.allSettled(
            currentUser.followers.map((f: any) =>
              sendPushNotification(f.follower.id, `New Post by ${authorName}`, bodySnippet, { postId: post.id })
            )
          );
        }
      } catch (e) {
        console.warn('[Notify] Failed to send follower notifications:', e);
      }
    })();

    res.status(201).json(post);
  } catch (error) {
    console.error('createPost error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// ─── LIKES ─────────────────────────────────────────────────────────────────────

/** POST /community/posts/:id/like */
export const likePost = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const postId = req.params.id as string;

    if (!userId) { res.status(401).json({ error: 'Unauthorized' }); return; }

    const existingLike = await prisma.like.findUnique({
      where: { postId_userId: { postId, userId } },
    });

    if (existingLike) {
      await prisma.like.delete({ where: { id: existingLike.id } });
      res.json({ liked: false });
    } else {
      await prisma.like.create({ data: { postId, userId } });
      res.json({ liked: true });
    }
  } catch (error) {
    console.error('likePost error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// ─── COMMENTS ──────────────────────────────────────────────────────────────────

/** POST /community/posts/:id/comments */
export const addComment = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const postId = req.params.id as string;
    const { content } = req.body;

    if (!userId) { res.status(401).json({ error: 'Unauthorized' }); return; }

    const comment = await prisma.comment.create({
      data: { postId, userId, content },
      include: {
        user: { select: { id: true, profile: { select: { fullName: true, avatarUrl: true } } } },
      },
    });

    res.status(201).json(comment);
  } catch (error) {
    console.error('addComment error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

/** DELETE /community/posts/:id */
export const deletePost = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const role = req.user?.role;
    const postId = req.params.id as string;

    if (!userId) { res.status(401).json({ error: 'Unauthorized' }); return; }

    const post = await prisma.post.findUnique({ where: { id: postId } });
    if (!post) { res.status(404).json({ error: 'Post not found' }); return; }

    if (post.userId !== userId && role !== 'ADMIN') {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }

    // Delete related likes and comments first to prevent foreign key constraint failures
    await prisma.$transaction([
      prisma.like.deleteMany({ where: { postId } }),
      prisma.comment.deleteMany({ where: { postId } }),
      prisma.post.delete({ where: { id: postId } })
    ]);

    res.json({ success: true });
  } catch (error) {
    console.error('deletePost error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

/** DELETE /community/comments/:id */
export const deleteComment = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const role = req.user?.role;
    const commentId = req.params.id as string;

    if (!userId) { res.status(401).json({ error: 'Unauthorized' }); return; }

    const comment = await prisma.comment.findUnique({ where: { id: commentId } });
    if (!comment) { res.status(404).json({ error: 'Comment not found' }); return; }

    if (comment.userId !== userId && role !== 'ADMIN') {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }

    await prisma.comment.delete({ where: { id: commentId } });
    res.json({ success: true });
  } catch (error) {
    console.error('deleteComment error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};