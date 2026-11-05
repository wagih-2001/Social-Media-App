import { Secret, sign, verify, SignOptions } from 'jsonwebtoken';
import { HUserDocument, RoleEnum } from '../../DB/Models/user.model';
import { env } from '../../config/config.service';

export const generateToken = ({
  payload,
  secret,
  options
}: {
  payload: object;
  secret: Secret;
  options: SignOptions;
}): string => {
  if (!secret) {
    throw new Error('JWT Secret is missing');
  }

  return sign(payload, secret, options);
};

export const verifyToken = ({
  token,
  secret
}: {
  token: string;
  secret: Secret;
}) => {
  return verify(token, secret);
};

export const createLoginCredentials = (
  user: HUserDocument
): {
  accessToken: string;
  refreshToken: string;
} => {
  const isAdmin = user.role === RoleEnum.ADMIN;

  const accessSecret = isAdmin
    ? env.ACCESS_TOKEN_ADMIN_SECRET
    : env.ACCESS_TOKEN_USER_SECRET;

  const refreshSecret = isAdmin
    ? env.REFRESH_TOKEN_ADMIN_SECRET
    : env.REFRESH_TOKEN_USER_SECRET;

  const accessToken = generateToken({
    payload: {
      id: user._id
    },
    secret: accessSecret,
    options: {
      expiresIn: env.ACCESS_TOKEN_EXPIRES_IN
    }
  });

  const refreshToken = generateToken({
    payload: {
      id: user._id
    },
    secret: refreshSecret,
    options: {
      expiresIn: env.REFRESH_TOKEN_EXPIRES_IN
    }
  });

  return {
    accessToken,
    refreshToken
  };
};
