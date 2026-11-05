import { NextFunction, Request, Response } from 'express';
import { HUserDocument, RoleEnum, UserModel } from '../DB/Models/user.model';
import {
  ForbiddenException,
  NotFoundException
} from '../Utils/response/error.response';
import { verifyToken } from '../Utils/tokens/token.security';
import { env } from '../config/config.service';
import type { JwtPayload } from 'jsonwebtoken';

export enum TokenTypeEnum {
  Access = 'Access',
  Refresh = 'Refresh'
}

export const decodedToken = async ({
  authorization,
  tokenType = TokenTypeEnum.Access
}: {
  authorization?: string;
  tokenType?: TokenTypeEnum;
}): Promise<[HUserDocument, JwtPayload]> => {
  if (!authorization) {
    throw new Error('Authorization header missing');
  }

  const [Bearer, token] = authorization.split(' ');

  if (!token) {
    throw new Error('Token missing or invalid format');
  }

  if (Bearer !== 'ADMIN' && Bearer !== 'USER') {
    throw new Error('Invalid Signature');
  }

  const isAdmin = Bearer === 'ADMIN';

  const accessSecret = isAdmin
    ? env.ACCESS_TOKEN_ADMIN_SECRET
    : env.ACCESS_TOKEN_USER_SECRET;

  const refreshSecret = isAdmin
    ? env.REFRESH_TOKEN_ADMIN_SECRET
    : env.REFRESH_TOKEN_USER_SECRET;

  const decoded = verifyToken({
    token,
    secret: tokenType === TokenTypeEnum.Access ? accessSecret : refreshSecret
  });

  if (typeof decoded === 'string' || !decoded.id) {
    throw new Error('Invalid Token Payload');
  }

  const user = await UserModel.findOne({
    _id: decoded.id,
    deletedAt: null,
    bannedAt: null
  });

  if (!user) {
    throw new NotFoundException('User Not Found');
  }

  return [user as HUserDocument, decoded];
};

export const authentication = ({
  tokenType = TokenTypeEnum.Access
}: {
  tokenType?: TokenTypeEnum;
} = {}) => {
  return async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    const [user, decoded] = await decodedToken({
      authorization: req.headers.authorization,
      tokenType
    });

    req.user = user;
    req.decoded = decoded;

    next();
  };
};

export const authorization = (accessRoles: RoleEnum[] = []) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user || !accessRoles.includes(req.user.role)) {
      throw new ForbiddenException('Not authorized to access this resource');
    }

    next();
  };
};
