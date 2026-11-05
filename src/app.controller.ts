import express, { Express, Request, Response } from 'express';
import { createServer } from 'node:http';
import { Server } from 'socket.io';

import helmet from 'helmet';
import cors from 'cors';
import rateLimit, { RateLimitRequestHandler } from 'express-rate-limit';

import { env } from './config/config.service';
import { corsOptions } from './Utils/cors/cors';

import {
  globalErrorHandler,
  NotFoundException
} from './Utils/response/error.response';

import {
  authController,
  commentController,
  conversationController,
  friendController,
  messageController,
  postController
} from './Modules';

import connectDB from './DB/connections';
import { socketAuthentication } from './Middlewares/socket-authentication.middleware';
import socketPresenceService from './Utils/socket/socket-presence.service';
import socketChatService from './Utils/socket/socket-chat.service';

const limiter: RateLimitRequestHandler = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 50,
  message: {
    status: 429,
    message: 'Too many requests from this IP, please try again later.'
  },
  standardHeaders: 'draft-8',
  legacyHeaders: false
});

export const boostrap = async (): Promise<void> => {
  const app: Express = express();
  const server = createServer(app);
  const io = new Server(server);

  app.use(helmet(), limiter, cors(corsOptions));
  app.use(express.json());

  await connectDB();

  // Socket.IO Authentication
  socketAuthentication(io);

  // Socket.IO Connection
  io.on('connection', socket => {
    const userId = socket.data.user.id;

    // Join User Room
    void socket.join(`user:${userId}`);

    // Handle Online / Offline Status
    socketPresenceService
      .handleConnection(userId, socket.id)
      .catch(() => socket.disconnect(true));

    // Register Chat Events
    socketChatService.registerEvents(io, socket);

    // Handle Disconnection
    socket.on('disconnect', () => {
      socketPresenceService
        .handleDisconnection(userId, socket.id)
        .catch(() => {});
    });
  });

  // Home Route
  app.get('/', (req: Request, res: Response) => {
    return res.status(200).json({
      status: 200,
      message: `Welcome to ${env.APPLICATION_NAME} API`
    });
  });

  // REST APIs
  app.use('/api/v1/auth', authController);
  app.use('/api/v1/post', postController);
  app.use('/api/v1/comment', commentController);
  app.use('/api/v1/friend', friendController);
  app.use('/api/v1/conversation', conversationController);
  app.use('/api/v1/message', messageController);

  // Not Found
  app.use((req: Request, res: Response) => {
    throw new NotFoundException('Route not found');
  });

  // Global Error Handler
  app.use(globalErrorHandler);

  server.listen(env.PORT, () => {
    console.log(`Server is running on http://127.0.0.1:${env.PORT}`);
  });
};
