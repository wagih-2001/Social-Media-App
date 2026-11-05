import { z } from 'zod';

import {
  SendFriendRequestSchema,
  GetReceivedRequestsSchema,
  GetSentRequestsSchema,
  AcceptFriendRequestSchema,
  RejectFriendRequestSchema,
  CancelFriendRequestSchema,
  RemoveFriendSchema
} from './friend.validation';

// Send Friend Request
export type ISendFriendRequestDTO = z.infer<
  typeof SendFriendRequestSchema.body
>;

// Get Received Requests
export type IGetReceivedRequestsDTO = z.infer<
  typeof GetReceivedRequestsSchema.query
>;

// Get Sent Requests
export type IGetSentRequestsDTO = z.infer<typeof GetSentRequestsSchema.query>;

// Accept Friend Request
export type IAcceptFriendRequestDTO = z.infer<
  typeof AcceptFriendRequestSchema.params
>;

// Reject Friend Request
export type IRejectFriendRequestDTO = z.infer<
  typeof RejectFriendRequestSchema.params
>;

// Cancel Friend Request
export type ICancelFriendRequestDTO = z.infer<
  typeof CancelFriendRequestSchema.params
>;

// Remove Friend
export type IRemoveFriendDTO = z.infer<typeof RemoveFriendSchema.params>;
