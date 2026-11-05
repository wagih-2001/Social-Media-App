
import { z } from 'zod';

// Create Message
export const CreateMessageSchema = {
  params: z.object({
    conversationId: z.string({ error: 'Conversation ID is required' })
      .regex(/^[0-9a-fA-F]{24}$/, {
        message: 'Invalid Conversation ID'
      })
  }),

  body: z.object({
    content: z.string({ error: 'Message content is required' })
      .trim()
      .min(1, { message: 'Message cannot be empty' })
      .max(5000, { message: 'Message cannot exceed 5000 characters' })
  })
};

// Get Conversation Messages
export const GetConversationMessagesSchema = {
  params: z.object({
    conversationId: z.string({ error: 'Conversation ID is required' })
      .regex(/^[0-9a-fA-F]{24}$/, {
        message: 'Invalid Conversation ID'
      })
  }),

  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20)
  })
};

// Delete Message
export const DeleteMessageSchema = {
  params: z.object({
    conversationId: z.string({ error: 'Conversation ID is required' })
      .regex(/^[0-9a-fA-F]{24}$/, {
        message: 'Invalid Conversation ID'
      }),

    messageId: z.string({ error: 'Message ID is required' })
      .regex(/^[0-9a-fA-F]{24}$/, {
        message: 'Invalid Message ID'
      })
  })
};
