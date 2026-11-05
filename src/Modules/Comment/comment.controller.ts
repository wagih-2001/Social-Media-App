import { Router } from 'express';
import { validation } from '../../Middlewares/validation.middelwares';
import {
  authentication,
  TokenTypeEnum
} from '../../Middlewares/authentication.middleware';
import * as validators from './comment.validation';
import commentService from './comment.service';

const router = Router();

// Create Comment
router.post(
  '/create-comment/:postId',
  authentication({ tokenType: TokenTypeEnum.Access }),
  validation(validators.CreateCommentSchema),
  commentService.createComment
);

// Get All Comments for a Post
router.get(
  '/:postId',
  validation(validators.GetCommentsSchema),
  commentService.getAllComments
);

// Get Single Comment
router.get(
  '/:postId/:commentId',
  validation(validators.GetCommentSchema),
  commentService.getComment
);

// Update Comment
router.patch(
  '/update-comment/:commentId',
  authentication({ tokenType: TokenTypeEnum.Access }),
  validation(validators.UpdateCommentSchema),
  commentService.updateComment
);

// Delete Comment
router.delete(
  '/delete-comment/:commentId',
  authentication({ tokenType: TokenTypeEnum.Access }),
  validation(validators.DeleteCommentSchema),
  commentService.deleteComment
);

export default router;
