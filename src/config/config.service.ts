import { resolve } from 'node:path';

import { config } from 'dotenv';
config({ path: resolve('./config/dev.env') });

export const env = {
  PORT: Number(process.env.PORT) || 8080,
  MODE: process.env.MODE || 'DEVELOPMENT',
  APPLICATION_NAME: process.env.APPLICATION_NAME || 'Social Media App',

  // Database
  MONGO_URI: process.env.MONGO_URI as string,

  // email
  EMAIL_USERNAME: process.env.EMAIL_USERNAME as string,
  EMAIL_PASSWORD: process.env.EMAIL_PASSWORD as string,
  EMAIL_HOST: process.env.EMAIL_HOST as string,
  EMAIL_PORT: Number(process.env.EMAIL_PORT) || 587,

  // JWT
  ACCESS_USER_SIGNATURE: process.env.ACCESS_USER_SIGNATURE as string,
  REFRESH_USER_SIGNATURE: process.env.REFRESH_USER_SIGNATURE as string,
  ACCESS_ADMIN_SIGNATURE: process.env.ACCESS_ADMIN_SIGNATURE as string,
  REFRESH_ADMIN_SIGNATURE: process.env.REFRESH_ADMIN_SIGNATURE as string,
  ACCESS_TOKEN_EXPIRES_IN: Number(process.env.ACCESS_TOKEN_EXPIRES_IN) || 3600,
  REFRESH_TOKEN_EXPIRES_IN:
    Number(process.env.REFRESH_TOKEN_EXPIRES_IN) || 604800,

  // encryption (aes-256-cbc needs exactly 32 characters )
  ENCRYPTION_KEY: process.env.ENCRYPTION_KEY as string,

  // WHITELISTED_DOMAINS: process.env.WHITELISTED_DOMAINS?.split(',') || [],
  WHITE_LISTED_URLS: process.env.WHITE_LISTED_URLS as string
};

export type env = typeof env;
