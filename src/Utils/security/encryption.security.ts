import crypto from 'node:crypto';
import { env } from '../../config/config.service';

const IV_LENGTH = 16;
const ENCRYPTION_ALGORITHM = 'aes-256-cbc';
const ENCRYPTION_SECRET_KEY = Buffer.from(env.ENCRYPTION_KEY);

const validateEncryptionKey = (): void => {
  if (ENCRYPTION_SECRET_KEY.length !== 32) {
    throw new Error('MOBILE_ENCRYPTION_KEY must be exactly 32 bytes');
  }
};

export const encrypt = (text: string): string => {
  validateEncryptionKey();

  const iv = crypto.randomBytes(IV_LENGTH);

  const cipher = crypto.createCipheriv(
    ENCRYPTION_ALGORITHM,
    ENCRYPTION_SECRET_KEY,
    iv
  );

  let encryptionData = cipher.update(text, 'utf8', 'hex');

  encryptionData += cipher.final('hex');

  return `${iv.toString('hex')}:${encryptionData}`;
};

export const decrypt = (encryptionData: string): string => {
  validateEncryptionKey();

  const [ivHex, encryptionText] = encryptionData.split(':');

  if (!ivHex || !encryptionText) {
    throw new Error('Invalid encrypted data');
  }

  const iv = Buffer.from(ivHex, 'hex');

  const decipher = crypto.createDecipheriv(
    ENCRYPTION_ALGORITHM,
    ENCRYPTION_SECRET_KEY,
    iv
  );

  let decryptionData = decipher.update(encryptionText, 'hex', 'utf8');

  decryptionData += decipher.final('utf8');

  return decryptionData;
};
