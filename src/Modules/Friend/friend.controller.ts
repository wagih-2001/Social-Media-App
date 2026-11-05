import { Router } from 'express';
import { validation } from '../../Middlewares/validation.middelwares';
import {
  authentication,
  TokenTypeEnum
} from '../../Middlewares/authentication.middleware';
import * as validators from './friend.validation';
import friendService from './friend.service';

const router = Router();

// Send Friend Request
router.post(
  '/send-requests',
  authentication({ tokenType: TokenTypeEnum.Access }),
  validation(validators.SendFriendRequestSchema),
  friendService.sendFriendRequest
);

// Get Received Friend Requests
router.get(
  '/received-requests',
  authentication({ tokenType: TokenTypeEnum.Access }),
  validation(validators.GetReceivedRequestsSchema),
  friendService.getReceivedRequests
);

// Get Sent Friend Requests
router.get(
  '/sent-requests',
  authentication({ tokenType: TokenTypeEnum.Access }),
  validation(validators.GetSentRequestsSchema),
  friendService.getSentRequests
);

// Accept Friend Request
router.patch(
  '/accept-requests/:requestId',
  authentication({ tokenType: TokenTypeEnum.Access }),
  validation(validators.AcceptFriendRequestSchema),
  friendService.acceptFriendRequest
);

// Reject Friend Request
router.patch(
  '/reject-requests/:requestId',
  authentication({ tokenType: TokenTypeEnum.Access }),
  validation(validators.RejectFriendRequestSchema),
  friendService.rejectFriendRequest
);

// Cancel Friend Request
router.delete(
  '/cancel-requests/:requestId',
  authentication({ tokenType: TokenTypeEnum.Access }),
  validation(validators.CancelFriendRequestSchema),
  friendService.cancelFriendRequest
);

// Remove Friend
router.delete(
  '/remove-friends/:friendId',
  authentication({ tokenType: TokenTypeEnum.Access }),
  validation(validators.RemoveFriendSchema),
  friendService.removeFriend
);

export default router;
