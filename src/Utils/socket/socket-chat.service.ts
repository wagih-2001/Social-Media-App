import type { Server, Socket } from 'socket.io';
import { Types } from 'mongoose';

import { ConversationModel } from '../../DB/Models/conversation.model';
import { MessageModel } from '../../DB/Models/message.model';

interface ISocketPayload {
  conversationId: string;
  content?: string;
  messageId?: string;
}

class SocketChatService {
  // Validate Socket Payload
  private getPayload = (payload: unknown): ISocketPayload | null => {
    if (
      typeof payload !== 'object' ||
      payload === null ||
      !('conversationId' in payload) ||
      typeof payload.conversationId !== 'string' ||
      !Types.ObjectId.isValid(payload.conversationId)
    ) {
      return null;
    }

    return payload as ISocketPayload;
  };

  // Check Conversation Access
  private checkConversation = async (
    socket: Socket,
    conversationId: string
  ) => {
    const userId = socket.data.user.id;

    return ConversationModel.findOne({
      _id: conversationId,
      participants: userId
    });
  };

  // Emit Unread Messages Count
  private emitUnreadCount = async (
    io: Server,
    userId: string
  ): Promise<void> => {
    const conversationIds = await ConversationModel.find({
      participants: userId
    }).distinct('_id');

    const total = await MessageModel.countDocuments({
      conversationId: { $in: conversationIds },
      sender: { $ne: userId },
      isDeleted: false,
      seenAt: null
    });

    io.to(`user:${userId}`).emit('unreadMessagesCount', { total });
  };

  // Join Conversation Room
  joinConversation = async (
    io: Server,
    socket: Socket,
    payload: unknown
  ): Promise<void> => {
    try {
      const data = this.getPayload(payload);

      if (!data) {
        socket.emit('socketError', {
          message: 'Invalid Conversation ID'
        });
        return;
      }

      const { conversationId } = data;
      const userId = socket.data.user.id;

      const conversation = await this.checkConversation(socket, conversationId);

      if (!conversation) {
        socket.emit('socketError', {
          message: 'Conversation not found or access denied'
        });
        return;
      }

      const room = `conversation:${conversationId}`;

      await socket.join(room);

      socket.emit('conversationJoined', {
        conversationId,
        room,
        message: 'Joined conversation successfully'
      });

      // Mark Incoming Messages As Delivered
      const messages = await MessageModel.find({
        conversationId,
        sender: { $ne: userId },
        isDeleted: false,
        deliveredAt: null
      }).select('_id sender');

      if (messages.length) {
        const now = new Date();

        await MessageModel.updateMany(
          {
            _id: { $in: messages.map(message => message._id) }
          },
          {
            $set: { deliveredAt: now }
          }
        );

        for (const message of messages) {
          io.to(`user:${message.sender.toString()}`).emit('messageDelivered', {
            conversationId,
            messageId: message._id.toString(),
            deliveredAt: now
          });
        }
      }

      await this.emitUnreadCount(io, userId);
    } catch {
      socket.emit('socketError', {
        message: 'Failed to join conversation'
      });
    }
  };

  // Send Message
  sendMessage = async (
    io: Server,
    socket: Socket,
    payload: unknown
  ): Promise<void> => {
    try {
      const data = this.getPayload(payload);

      if (
        !data ||
        typeof data.content !== 'string' ||
        !data.content.trim() ||
        data.content.trim().length > 5000
      ) {
        socket.emit('socketError', {
          message: 'Invalid message content or conversation ID'
        });
        return;
      }

      const { conversationId } = data;
      const content = data.content.trim();
      const userId = socket.data.user.id;

      const conversation = await this.checkConversation(socket, conversationId);

      if (!conversation) {
        socket.emit('socketError', {
          message: 'Conversation not found or access denied'
        });
        return;
      }

      const room = `conversation:${conversationId}`;

      if (!socket.rooms.has(room)) {
        socket.emit('socketError', {
          message: 'Join the conversation first'
        });
        return;
      }

      const receiverId = conversation.participants
        .find(participant => participant.toString() !== userId)
        ?.toString();

      if (!receiverId) {
        socket.emit('socketError', {
          message: 'Conversation receiver not found'
        });
        return;
      }

      // Check If Receiver Is In Conversation Room
      const roomSockets = await io.in(room).fetchSockets();

      const receiverIsInRoom = roomSockets.some(
        roomSocket => roomSocket.data.user?.id === receiverId
      );

      const now = new Date();

      const message = await MessageModel.create({
        conversationId,
        sender: userId,
        content,
        isDeleted: false,
        deliveredAt: receiverIsInRoom ? now : null,
        seenAt: null
      });

      // Update Last Message
      conversation.lastMessage = message._id;
      await conversation.save();

      await message.populate('sender', 'firstName lastName profileImage');

      const messageData = {
        message,
        conversationId
      };

      // Send Message To Other Participant
      socket.to(room).emit('newMessage', messageData);

      // Confirm Message To Sender
      socket.emit('messageSent', messageData);

      // Notify Sender That Message Was Delivered
      if (receiverIsInRoom) {
        io.to(`user:${userId}`).emit('messageDelivered', {
          conversationId,
          messageId: message._id.toString(),
          deliveredAt: now
        });
      }

      await this.emitUnreadCount(io, receiverId);
    } catch {
      socket.emit('socketError', {
        message: 'Failed to send message'
      });
    }
  };

  // Typing Indicator
  typing = async (socket: Socket, payload: unknown): Promise<void> => {
    try {
      const data = this.getPayload(payload);

      if (!data) {
        return;
      }

      const room = `conversation:${data.conversationId}`;

      if (!socket.rooms.has(room)) {
        return;
      }

      socket.to(room).emit('userTyping', {
        conversationId: data.conversationId,
        userId: socket.data.user.id
      });
    } catch {
      socket.emit('socketError', {
        message: 'Failed to send typing status'
      });
    }
  };

  // Stop Typing Indicator
  stopTyping = async (socket: Socket, payload: unknown): Promise<void> => {
    try {
      const data = this.getPayload(payload);

      if (!data) {
        return;
      }

      const room = `conversation:${data.conversationId}`;

      if (!socket.rooms.has(room)) {
        return;
      }

      socket.to(room).emit('userStopTyping', {
        conversationId: data.conversationId,
        userId: socket.data.user.id
      });
    } catch {
      socket.emit('socketError', {
        message: 'Failed to stop typing status'
      });
    }
  };

  // Mark Messages As Seen
  markMessagesSeen = async (
    io: Server,
    socket: Socket,
    payload: unknown
  ): Promise<void> => {
    try {
      const data = this.getPayload(payload);

      if (!data) {
        socket.emit('socketError', {
          message: 'Invalid Conversation ID'
        });
        return;
      }

      const { conversationId } = data;
      const userId = socket.data.user.id;

      const conversation = await this.checkConversation(socket, conversationId);

      if (!conversation) {
        socket.emit('socketError', {
          message: 'Conversation not found or access denied'
        });
        return;
      }

      const room = `conversation:${conversationId}`;

      if (!socket.rooms.has(room)) {
        socket.emit('socketError', {
          message: 'Join the conversation first'
        });
        return;
      }

      const messages = await MessageModel.find({
        conversationId,
        sender: { $ne: userId },
        isDeleted: false,
        seenAt: null
      }).select('_id sender');

      if (!messages.length) {
        await this.emitUnreadCount(io, userId);
        return;
      }

      const now = new Date();
      const messageIds = messages.map(message => message._id);

      await MessageModel.updateMany(
        {
          _id: { $in: messageIds }
        },
        {
          $set: {
            deliveredAt: now,
            seenAt: now
          }
        }
      );

      // Notify Conversation Participants
      io.to(room).emit('messagesSeen', {
        conversationId,
        messageIds: messageIds.map(id => id.toString()),
        seenBy: userId,
        seenAt: now
      });

      await this.emitUnreadCount(io, userId);
    } catch {
      socket.emit('socketError', {
        message: 'Failed to mark messages as seen'
      });
    }
  };

  // Delete Message
  deleteMessage = async (
    io: Server,
    socket: Socket,
    payload: unknown
  ): Promise<void> => {
    try {
      const data = this.getPayload(payload);

      if (
        !data ||
        typeof data.messageId !== 'string' ||
        !Types.ObjectId.isValid(data.messageId)
      ) {
        socket.emit('socketError', {
          message: 'Invalid Message ID or Conversation ID'
        });
        return;
      }

      const { conversationId, messageId } = data;
      const userId = socket.data.user.id;

      const conversation = await this.checkConversation(socket, conversationId);

      if (!conversation) {
        socket.emit('socketError', {
          message: 'Conversation not found or access denied'
        });
        return;
      }

      const room = `conversation:${conversationId}`;

      if (!socket.rooms.has(room)) {
        socket.emit('socketError', {
          message: 'Join the conversation first'
        });
        return;
      }

      const message = await MessageModel.findOne({
        _id: messageId,
        conversationId,
        isDeleted: false
      });

      if (!message) {
        socket.emit('socketError', {
          message: 'Message not found'
        });
        return;
      }

      if (message.sender.toString() !== userId) {
        socket.emit('socketError', {
          message: 'You can only delete your own messages'
        });
        return;
      }

      message.isDeleted = true;
      message.content = 'This message was deleted';

      await message.save();

      // Update Last Message
      if (conversation.lastMessage?.toString() === messageId) {
        const latestMessage = await MessageModel.findOne({
          conversationId,
          isDeleted: false
        }).sort({ createdAt: -1 });

        conversation.lastMessage = latestMessage?._id ?? null;
        await conversation.save();
      }

      io.to(room).emit('messageDeleted', {
        conversationId,
        messageId
      });

      await this.emitUnreadCount(io, userId);

      const receiverId = conversation.participants
        .find(participant => participant.toString() !== userId)
        ?.toString();

      if (receiverId) {
        await this.emitUnreadCount(io, receiverId);
      }
    } catch {
      socket.emit('socketError', {
        message: 'Failed to delete message'
      });
    }
  };

  // Get Unread Messages Count
  getUnreadMessagesCount = async (
    io: Server,
    socket: Socket
  ): Promise<void> => {
    try {
      const userId = socket.data.user.id;

      await this.emitUnreadCount(io, userId);
    } catch {
      socket.emit('socketError', {
        message: 'Failed to get unread messages count'
      });
    }
  };

  // Register Socket Events
  registerEvents = (io: Server, socket: Socket): void => {
    socket.on('joinConversation', payload => {
      void this.joinConversation(io, socket, payload);
    });

    socket.on('sendMessage', payload => {
      void this.sendMessage(io, socket, payload);
    });

    socket.on('typing', payload => {
      void this.typing(socket, payload);
    });

    socket.on('stopTyping', payload => {
      void this.stopTyping(socket, payload);
    });

    socket.on('markMessagesSeen', payload => {
      void this.markMessagesSeen(io, socket, payload);
    });

    socket.on('deleteMessage', payload => {
      void this.deleteMessage(io, socket, payload);
    });

    socket.on('getUnreadMessagesCount', () => {
      void this.getUnreadMessagesCount(io, socket);
    });
  };
}

export default new SocketChatService();
