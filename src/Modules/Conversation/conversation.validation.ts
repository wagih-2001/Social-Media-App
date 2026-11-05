import { z } from 'zod';

export const CreateConversationSchema = {
  body: z.object({
    receiverId: z
      .string({ error: 'Receiver ID is required' })
      .regex(/^[0-9a-fA-F]{24}$/, {
        message: 'Invalid Receiver ID'
      })
  })
};

export const GetMyConversationsSchema = {
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(10)
  })
};

export const GetConversationSchema = {
  params: z.object({
    conversationId: z
      .string({ error: 'Conversation ID is required' })
      .regex(/^[0-9a-fA-F]{24}$/, {
        message: 'Invalid Conversation ID'
      })
  })
};
