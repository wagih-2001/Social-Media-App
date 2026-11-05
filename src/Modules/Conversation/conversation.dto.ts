import { z } from 'zod';

import {
  CreateConversationSchema,
  GetMyConversationsSchema,
  GetConversationSchema
} from './conversation.validation';

export type ICreateConversationDTO = z.infer<
  typeof CreateConversationSchema.body
>;

export type IGetMyConversationsDTO = z.infer<
  typeof GetMyConversationsSchema.query
>;

export type IGetConversationDTO = z.infer<typeof GetConversationSchema.params>;
