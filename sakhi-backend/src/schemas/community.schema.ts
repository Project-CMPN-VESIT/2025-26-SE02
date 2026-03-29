import { z } from 'zod';

export const createPostSchema = z.object({
  content: z.string().min(1, 'Post content cannot be empty').max(2000),
  imageUrl: z.string().url('Invalid image URL').optional().or(z.literal('')),
});

export const addCommentSchema = z.object({
  content: z.string().min(1, 'Comment cannot be empty').max(500),
});

export type CreatePostInput = z.infer<typeof createPostSchema>;
export type AddCommentInput = z.infer<typeof addCommentSchema>;
