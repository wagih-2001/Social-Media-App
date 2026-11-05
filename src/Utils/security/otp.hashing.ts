import { generateHash, compareHash } from './hashing.security';

export const hashOTP = async (otp: string): Promise<string> => {
  return generateHash(otp);
};
export const generateOTPHash = async (otp: string): Promise<string> => {
  return generateHash(otp);
};

export const compareOTPHash = async (
  otp: string,
  hashedOTP: string
): Promise<boolean> => {
  return compareHash(otp, hashedOTP);
};
