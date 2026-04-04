import { Router } from 'express';
import { getPosts, createPost, likePost, addComment, postUpload, deletePost } from '../controllers/community.controller';
import { protect } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { createPostSchema, addCommentSchema } from '../schemas/community.schema';

const router = Router();

router.get('/posts', getPosts);
router.post('/posts', protect, postUpload, validate(createPostSchema), createPost);
router.post('/posts/:id/like', protect, likePost);
router.post('/posts/:id/comments', protect, validate(addCommentSchema), addComment);
router.delete('/posts/:id', protect, deletePost);

export default router;
