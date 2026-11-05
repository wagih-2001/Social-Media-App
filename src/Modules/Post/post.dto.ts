import { z } from 'zod';
import {
  CreatePostSchema,
  UpdatePostSchema,
  GetPostsSchema,
  PostIdSchema
} from './post.validation';

// Create Post
export type ICreatePostDTO = z.infer<typeof CreatePostSchema.body>;

// Update Post
export type IUpdatePostDTO = z.infer<typeof UpdatePostSchema.body>;

// Get All Posts
export type IGetPostsDTO = z.infer<typeof GetPostsSchema.query>;

// Post ID
export type IPostIdDTO = z.infer<typeof PostIdSchema.params>;
