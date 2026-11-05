import type { Request, Response } from 'express';

import { MessageModel } from '../../DB/Models/message.model';
import { ConversationModel } from '../../DB/Models/conversation.model';

import {
  NotFoundException,
  UnauthorizedException
} from '../../Utils/response/error.response';

import type {
  ICreateMessageDTO,
  IGetConversationMessagesDTO,
  IGetConversationMessagesParamsDTO,
  IDeleteMessageDTO
} from './message.dto';

class MessageService {
  constructor() {}

  // Send Message
  sendMessage = async (req: Request, res: Response): Promise<Response> => {
    // Get message data and authenticated user
    const { conversationId } =
      req.params as unknown as IGetConversationMessagesParamsDTO;
    const { content } = req.body as ICreateMessageDTO;
    const senderId = req.user?._id;

    if (!senderId) {
      throw new UnauthorizedException('Authentication required');
    }

    // Check conversation existence and user participation
    const conversation = await ConversationModel.findOne({
      _id: conversationId,
      participants: senderId
    });

    if (!conversation) {
      throw new NotFoundException('Conversation not found');
    }

    // Create new message
    const message = await MessageModel.create({
      conversationId,
      sender: senderId,
      content
    });

    // Update conversation last message
    await ConversationModel.updateOne(
      { _id: conversationId },
      { $set: { lastMessage: message._id } }
    );

    // Populate sender information
    await message.populate('sender', 'firstName lastName profileImage');

    // Return created message
    return res.status(201).json({
      statusCode: 201,
      message: 'Message sent successfully',
      data: {
        message
      }
    });
  };

  // Get Conversation Messages
  getConversationMessages = async (
    req: Request,
    res: Response
  ): Promise<Response> => {
    // Get conversation ID and authenticated user
    const { conversationId } =
      req.params as unknown as IGetConversationMessagesParamsDTO;
    const userId = req.user?._id;

    if (!userId) {
      throw new UnauthorizedException('Authentication required');
    }

    // Check conversation existence and user participation
    const conversation = await ConversationModel.findOne({
      _id: conversationId,
      participants: userId
    });

    if (!conversation) {
      throw new NotFoundException('Conversation not found');
    }

    // Get pagination data
    const { page, limit } = req.query as unknown as IGetConversationMessagesDTO;

    const skip = (page - 1) * limit;

    // Get messages and total count
    const [messages, total] = await Promise.all([
      MessageModel.find({
        conversationId,
        isDeleted: false
      })
        .populate('sender', 'firstName lastName profileImage')
        .sort({ createdAt: 1 })
        .skip(skip)
        .limit(limit),

      MessageModel.countDocuments({
        conversationId,
        isDeleted: false
      })
    ]);

    // Return messages with pagination
    return res.status(200).json({
      statusCode: 200,
      message: 'Messages retrieved successfully',
      data: {
        messages,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit)
        }
      }
    });
  };

  // Delete Message
  deleteMessage = async (req: Request, res: Response): Promise<Response> => {
    // Get message data and authenticated user
    const { conversationId, messageId } =
      req.params as unknown as IDeleteMessageDTO;
    const userId = req.user?._id;

    if (!userId) {
      throw new UnauthorizedException('Authentication required');
    }

    // Check conversation existence and user participation
    const conversation = await ConversationModel.findOne({
      _id: conversationId,
      participants: userId
    });

    if (!conversation) {
      throw new NotFoundException('Conversation not found');
    }

    // Find message created by authenticated user
    const message = await MessageModel.findOne({
      _id: messageId,
      conversationId,
      sender: userId,
      isDeleted: false
    });

    if (!message) {
      throw new NotFoundException('Message not found');
    }

    // Soft delete message
    message.isDeleted = true;
    message.content = 'This message was deleted';
    await message.save();

    // Get latest available message
    const lastMessage = await MessageModel.findOne({
      conversationId,
      isDeleted: false
    }).sort({ createdAt: -1 });

    // Update conversation last message
    await ConversationModel.updateOne(
      { _id: conversationId },
      { $set: { lastMessage: lastMessage?._id ?? null } }
    );

    // Return deleted message
    return res.status(200).json({
      statusCode: 200,
      message: 'Message deleted successfully',
      data: {
        message
      }
    });
  };
}

export default new MessageService();
