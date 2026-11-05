import { z } from 'zod';

// Create Post
export const CreatePostSchema = {
  body: z
    .object({
      content: z
        .string({
          error: 'Post content must be a string'
        })
        .trim()
        .max(5000, {
          message: 'Post content must be at most 5000 characters'
        })
        .optional()
    })
    .refine(data => data.content !== undefined, {
      message: 'Post must contain text or at least one image',
      path: ['content']
    })
};

// Update Post
export const UpdatePostSchema = {
  body: z
    .object({
      content: z
        .string({
          error: 'Post content must be a string'
        })
        .trim()
        .max(5000, {
          message: 'Post content must be at most 5000 characters'
        })
        .optional()
    })
    .refine(data => data.content !== undefined, {
      message: 'At least one field is required to update the post',
      path: ['content']
    })
};

// Get All Posts
export const GetPostsSchema = {
  query: z.object({
    page: z.coerce
      .number()
      .int()
      .min(1, {
        message: 'Page must be at least 1'
      })
      .default(1),

    limit: z.coerce
      .number()
      .int()
      .min(1, {
        message: 'Limit must be at least 1'
      })
      .max(50, {
        message: 'Limit cannot exceed 50'
      })
      .default(10)
  })
};

// Post ID
export const PostIdSchema = {
  params: z.object({
    postId: z
      .string({
        error: 'Post ID is required'
      })
      .regex(/^[0-9a-fA-F]{24}$/, {
        message: 'Invalid Post ID'
      })
  })
};
