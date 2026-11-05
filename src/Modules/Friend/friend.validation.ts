import { z } from 'zod';

// Send Friend Request
export const SendFriendRequestSchema = {
  body: z.object({
    receiverId: z
      .string({ error: 'Receiver ID is required' })
      .regex(/^[0-9a-fA-F]{24}$/, {
        message: 'Invalid Receiver ID'
      })
  })
};

// Get Received Requests
export const GetReceivedRequestsSchema = {
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(10)
  })
};

// Get Sent Requests
export const GetSentRequestsSchema = {
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(10)
  })
};

// Accept Friend Request
export const AcceptFriendRequestSchema = {
  params: z.object({
    requestId: z
      .string({ error: 'Request ID is required' })
      .regex(/^[0-9a-fA-F]{24}$/, {
        message: 'Invalid Request ID'
      })
  })
};

// Reject Friend Request
export const RejectFriendRequestSchema = {
  params: z.object({
    requestId: z
      .string({ error: 'Request ID is required' })
      .regex(/^[0-9a-fA-F]{24}$/, {
        message: 'Invalid Request ID'
      })
  })
};

// Cancel Friend Request
export const CancelFriendRequestSchema = {
  params: z.object({
    requestId: z
      .string({ error: 'Request ID is required' })
      .regex(/^[0-9a-fA-F]{24}$/, {
        message: 'Invalid Request ID'
      })
  })
};

// Remove Friend
export const RemoveFriendSchema = {
  params: z.object({
    friendId: z
      .string({ error: 'Friend ID is required' })
      .regex(/^[0-9a-fA-F]{24}$/, {
        message: 'Invalid Friend ID'
      })
  })
};
