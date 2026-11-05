import type { Request, Response } from 'express';
import { Types } from 'mongoose';

import { ConversationModel } from '../../DB/Models/conversation.model';
import { UserModel } from '../../DB/Models/user.model';

import {
  BadRequestException,
  NotFoundException,
  UnauthorizedException
} from '../../Utils/response/error.response';

import type {
  ICreateConversationDTO,
  IGetMyConversationsDTO,
  IGetConversationDTO
} from './conversation.dto';

class ConversationService {
  constructor() {}

  // Create Conversation
  createConversation = async (
    req: Request<{}, {}, ICreateConversationDTO>,
    res: Response
  ): Promise<Response> => {
    const { receiverId } = req.body;

    // Check authenticated user
    const senderId = req.user?._id;

    if (!senderId) {
      throw new UnauthorizedException('Authentication required');
    }

    // Convert receiver ID to ObjectId
    const receiverObjectId = new Types.ObjectId(receiverId);

    // Check self conversation
    if (senderId.toString() === receiverId) {
      throw new BadRequestException(
        'You cannot create a conversation with yourself'
      );
    }

    // Check receiver existence
    const receiver = await UserModel.findOne({
      _id: receiverObjectId,
      deletedAt: null
    });

    if (!receiver) {
      throw new NotFoundException('User not found');
    }

    // Check friendship
    const sender = await UserModel.findById(senderId);

    if (!sender?.friends.some(friendId => friendId.toString() === receiverId)) {
      throw new BadRequestException(
        'You can only create conversations with your friends'
      );
    }

    // Generate participants key
    const participants = [
      senderId.toString(),
      receiverObjectId.toString()
    ].sort();

    const participantsKey = participants.join('_');

    // Check existing conversation
    const existingConversation = await ConversationModel.findOne({
      participantsKey
    }).populate(
      'participants',
      'firstName lastName profileImage isOnline lastSeen'
    );

    if (existingConversation) {
      return res.status(200).json({
        statusCode: 200,
        message: 'Conversation already exists',
        data: {
          conversation: existingConversation
        }
      });
    }

    // Create new conversation
    try {
      const conversation = await ConversationModel.create({
        participants: [senderId, receiverObjectId],
        participantsKey
      });

      await conversation.populate(
        'participants',
        'firstName lastName profileImage isOnline lastSeen'
      );

      return res.status(201).json({
        statusCode: 201,
        message: 'Conversation created successfully',
        data: {
          conversation
        }
      });
    } catch (error: unknown) {
      // Handle concurrent conversation creation
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 11000
      ) {
        const conversation = await ConversationModel.findOne({
          participantsKey
        }).populate(
          'participants',
          'firstName lastName profileImage isOnline lastSeen'
        );

        if (conversation) {
          return res.status(200).json({
            statusCode: 200,
            message: 'Conversation already exists',
            data: {
              conversation
            }
          });
        }
      }

      throw error;
    }
  };

  // Get My Conversations
  getMyConversations = async (
    req: Request,
    res: Response
  ): Promise<Response> => {
    // Check authenticated user
    const userId = req.user?._id;

    if (!userId) {
      throw new UnauthorizedException('Authentication required');
    }

    // Get pagination data
    const { page, limit } = req.query as unknown as IGetMyConversationsDTO;

    const skip = (page - 1) * limit;

    // Get conversations and total count
    const [conversations, total] = await Promise.all([
      ConversationModel.find({
        participants: userId
      })
        .populate(
          'participants',
          'firstName lastName profileImage isOnline lastSeen'
        )
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(limit),

      ConversationModel.countDocuments({
        participants: userId
      })
    ]);

    // Return conversations with pagination
    return res.status(200).json({
      statusCode: 200,
      message: 'Conversations retrieved successfully',
      data: {
        conversations,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit)
        }
      }
    });
  };

  // Get Single Conversation
  getConversation = async (
    req: Request<IGetConversationDTO>,
    res: Response
  ): Promise<Response> => {
    // Get conversation ID and authenticated user
    const { conversationId } = req.params;
    const userId = req.user?._id;

    if (!userId) {
      throw new UnauthorizedException('Authentication required');
    }

    // Find conversation belonging to authenticated user
    const conversation = await ConversationModel.findOne({
      _id: conversationId,
      participants: userId
    }).populate(
      'participants',
      'firstName lastName profileImage isOnline lastSeen'
    );

    if (!conversation) {
      throw new NotFoundException('Conversation not found');
    }

    // Return conversation
    return res.status(200).json({
      statusCode: 200,
      message: 'Conversation retrieved successfully',
      data: {
        conversation
      }
    });
  };
}

export default new ConversationService();
