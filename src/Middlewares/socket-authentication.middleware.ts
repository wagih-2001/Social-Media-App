import type { Server } from 'socket.io';
import { RoleEnum, UserModel } from '../DB/Models/user.model';
import { env } from '../config/config.service';
import { verifyToken } from '../Utils/tokens/token.security';

export const socketAuthentication = (io: Server): void => {
  io.use(async (socket, next) => {
    try {
      const { token, role } = socket.handshake.auth ?? {};
      if (!token || !role) {
        return next(new Error('Authentication required'));
      }
      if (role !== RoleEnum.ADMIN && role !== RoleEnum.USER) {
        return next(new Error('Invalid account role'));
      }

      const isAdmin = role === RoleEnum.ADMIN;

      const secret = isAdmin
        ? env.ACCESS_TOKEN_ADMIN_SECRET
        : env.ACCESS_TOKEN_USER_SECRET;

      const decoded = verifyToken({
        token,
        secret
      });

      if (typeof decoded === 'string' || typeof decoded.id !== 'string') {
        return next(new Error('Invalid token payload'));
      }

      const user = await UserModel.findOne({
        _id: decoded.id,
        deletedAt: null
      });

      if (!user) {
        return next(new Error('User not found or unavailable'));
      }

      socket.data.user = {
        id: user._id.toString(),
        role: user.role
      };

      next();
    } catch {
      next(new Error('Authentication failed'));
    }
  });
};
