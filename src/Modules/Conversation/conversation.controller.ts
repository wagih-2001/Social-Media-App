import { Router } from 'express';

import conversationService from './conversation.service';

import {
  CreateConversationSchema,
  GetMyConversationsSchema,
  GetConversationSchema
} from './conversation.validation';

import { authentication } from '../../Middlewares/authentication.middleware';
import { TokenTypeEnum } from '../../Middlewares/authentication.middleware';
import { validation } from '../../Middlewares/validation.middelwares';

const router = Router();

// Create Conversation
router.post(
  '/create-conversation',
  authentication({ tokenType: TokenTypeEnum.Access }),
  validation(CreateConversationSchema),
  conversationService.createConversation
);

// Get My Conversations
router.get(
  '/',
  authentication({ tokenType: TokenTypeEnum.Access }),
  validation(GetMyConversationsSchema),
  conversationService.getMyConversations
);

// Get Single Conversation
router.get(
  '/:conversationId',
  authentication({ tokenType: TokenTypeEnum.Access }),
  validation(GetConversationSchema),
  conversationService.getConversation
);

export default router;
