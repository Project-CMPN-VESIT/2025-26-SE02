import { z } from 'zod';

export const createPostSchema = z.object({
  content: z.string().max(2000).optional(),
  imageUrl: z.string().optional(),
});

export const addCommentSchema = z.object({
  content: z.string().min(1, 'Comment cannot be empty').max(500),
});

export type CreatePostInput = z.infer<typeof createPostSchema>;
export type AddCommentInput = z.infer<typeof addCommentSchema>;
