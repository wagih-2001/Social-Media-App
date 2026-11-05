import { z } from 'zod';

// Create Comment
export const CreateCommentSchema = {
  params: z.object({
    postId: z
      .string({ error: 'Post ID is required' })
      .regex(/^[0-9a-fA-F]{24}$/, {
        message: 'Invalid Post ID'
      })
  }),

  body: z.object({
    content: z
      .string({ error: 'Comment content must be a string' })
      .trim()
      .min(1, { message: 'Comment content is required' })
      .max(2000, {
        message: 'Comment content must be at most 2000 characters'
      })
  })
};

// Get All Comments
export const GetCommentsSchema = {
  params: z.object({
    postId: z
      .string({ error: 'Post ID is required' })
      .regex(/^[0-9a-fA-F]{24}$/, {
        message: 'Invalid Post ID'
      })
  }),

  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(10)
  })
};

// Get Single Comment
export const GetCommentSchema = {
  params: z.object({
    postId: z
      .string({ error: 'Post ID is required' })
      .regex(/^[0-9a-fA-F]{24}$/, {
        message: 'Invalid Post ID'
      }),

    commentId: z
      .string({ error: 'Comment ID is required' })
      .regex(/^[0-9a-fA-F]{24}$/, {
        message: 'Invalid Comment ID'
      })
  })
};

// Update Comment
export const UpdateCommentSchema = {
  params: z.object({
    commentId: z
      .string({ error: 'Comment ID is required' })
      .regex(/^[0-9a-fA-F]{24}$/, {
        message: 'Invalid Comment ID'
      })
  }),

  body: z.object({
    content: z
      .string({ error: 'Comment content must be a string' })
      .trim()
      .min(1, { message: 'Comment content is required' })
      .max(2000, {
        message: 'Comment content must be at most 2000 characters'
      })
  })
};

// Delete Comment
export const DeleteCommentSchema = {
  params: z.object({
    commentId: z
      .string({ error: 'Comment ID is required' })
      .regex(/^[0-9a-fA-F]{24}$/, {
        message: 'Invalid Comment ID'
      })
  })
};
