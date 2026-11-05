import { Router } from 'express';

import { validation } from '../../Middlewares/validation.middelwares';
import {
  authentication,
  TokenTypeEnum
} from '../../Middlewares/authentication.middleware';



import * as validators from './post.validation';
import postService from './post.service';
import { upload } from '../../Utils/upload/multer.util';
import { validatePostImages } from '../../Utils/upload/upload.validation';

const router = Router();

// Create Post
router.post(
  '/create-post',
  authentication({ tokenType: TokenTypeEnum.Access }),
  upload.array('images', 5),
  validatePostImages,
  validation(validators.CreatePostSchema),
  postService.createPost
);

// Get All Posts
router.get('/', validation(validators.GetPostsSchema), postService.getAllPosts);

// Get My Posts
router.get(
  '/me',
  authentication({ tokenType: TokenTypeEnum.Access }),
  validation(validators.GetPostsSchema),
  postService.getMyPosts
);

// Get Single Post
router.get(
  '/:postId',
  validation(validators.PostIdSchema),
  postService.getPost
);

// Update Post
router.patch(
  '/update-post/:postId',
  authentication({ tokenType: TokenTypeEnum.Access }),
  upload.array('images', 5),
  validatePostImages,
  validation(validators.PostIdSchema),
  validation(validators.UpdatePostSchema),
  postService.updatePost
);

// Delete Post
router.delete(
  '/delete-post/:postId',
  authentication({ tokenType: TokenTypeEnum.Access }),
  validation(validators.PostIdSchema),
  postService.deletePost
);

// Toggle Like
router.patch(
  '/like/:postId',
  authentication({ tokenType: TokenTypeEnum.Access }),
  validation(validators.PostIdSchema),
  postService.toggleLike
);

export default router;
