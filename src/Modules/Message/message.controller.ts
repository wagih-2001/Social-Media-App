import { Router } from 'express';

import messageService from './message.service';

import {
  CreateMessageSchema,
  GetConversationMessagesSchema,
  DeleteMessageSchema
} from './message.validation';

import {
  authentication,
  TokenTypeEnum
} from '../../Middlewares/authentication.middleware';

import { validation } from '../../Middlewares/validation.middelwares';

const router = Router();

// Send Message
router.post(
  '/send-message/:conversationId',
  authentication({ tokenType: TokenTypeEnum.Access }),
  validation(CreateMessageSchema),
  messageService.sendMessage
);

// Get Conversation Messages
router.get(
  '/:conversationId',
  authentication({ tokenType: TokenTypeEnum.Access }),
  validation(GetConversationMessagesSchema),
  messageService.getConversationMessages
);

// Delete Message
router.delete(
  '/delete-message/:conversationId/:messageId',
  authentication({ tokenType: TokenTypeEnum.Access }),
  validation(DeleteMessageSchema),
  messageService.deleteMessage
);

export default router;
