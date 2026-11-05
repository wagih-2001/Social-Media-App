import { UserModel } from '../../DB/Models/user.model';
import {
  addSocketConnection,
  removeSocketConnection
} from './socket-connection.manager';

class SocketPresenceService {
  async handleConnection(userId: string, socketId: string): Promise<void> {
    const isFirstConnection = addSocketConnection(userId, socketId);

    if (isFirstConnection) {
      await UserModel.updateOne(
        { _id: userId },
        {
          $set: { isOnline: true },
          $unset: { lastSeen: '' }
        }
      );
    }
  }

  async handleDisconnection(userId: string, socketId: string): Promise<void> {
    const isLastConnection = removeSocketConnection(userId, socketId);

    if (isLastConnection) {
      await UserModel.updateOne(
        { _id: userId },
        {
          $set: {
            isOnline: false,
            lastSeen: new Date()
          }
        }
      );
    }
  }
}

export default new SocketPresenceService();
