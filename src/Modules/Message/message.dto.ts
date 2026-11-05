import { z } from 'zod';

import {
  CreateMessageSchema,
  GetConversationMessagesSchema,
  DeleteMessageSchema
} from './message.validation';

export type ICreateMessageDTO = z.infer<typeof CreateMessageSchema.body>;

export type IGetConversationMessagesDTO = z.infer<
  typeof GetConversationMessagesSchema.query
>;

export type IGetConversationMessagesParamsDTO = z.infer<
  typeof GetConversationMessagesSchema.params
>;

export type IDeleteMessageDTO = z.infer<typeof DeleteMessageSchema.params>;
