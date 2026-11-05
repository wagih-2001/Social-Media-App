import { env } from '../../config/config.service';
import { OTPTypeEnum, UserModel } from '../../DB/Models/user.model';
import { emailEvents } from '../../Utils/event/email.event';
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
  UnauthorizedException
} from '../../Utils/response/error.response';
import { generateOTP } from '../../Utils/security/generateOTP';
import {
  compareHash,
  generateHash
} from '../../Utils/security/hashing.security';
import { createLoginCredentials } from '../../Utils/tokens/token.security';
import {
  IConfirmOTPDTO,
  IForgetPasswordDTO,
  ILoginDTO,
  IResetPasswordDTO,
  ISignUpDTO
} from './auth.dto';
import type { Request, Response } from 'express';

class AuthService {
  constructor() {}

  signup = async (req: Request, res: Response): Promise<Response> => {
    const {
      email,
      firstName,
      lastName,
      password,
      gender,
      DOB,
      phone
    }: ISignUpDTO = req.body;

    const user = await UserModel.findOne({
      email
    }).select('email');

    if (user) {
      throw new ConflictException('User already exists');
    }

    const otp = generateOTP();
    const hashedOTP = await generateHash(otp);

    const createUser = await UserModel.create({
      firstName,
      lastName,
      email,
      password,
      gender,
      DOB,
      phone,
      otp: [
        {
          code: hashedOTP,
          type: OTPTypeEnum.CONFIRM_EMAIL,
          expiresIn: new Date(Date.now() + env.OTP_EXPIRES_IN)
        }
      ]
    });

    emailEvents.emit('confirmEmail', {
      to: email,
      otp,
      username: `${firstName} ${lastName}`
    });

    return res.status(201).json({
      statusCode: 201,
      message:
        'User registered successfully. Please check your email to confirm your account.',
      data: createUser
    });
  };

  confirmEmail = async (req: Request, res: Response): Promise<Response> => {
    const { email, otp }: IConfirmOTPDTO = req.body;

    const user = await UserModel.findOne({
      email,
      isConfirmed: false,
      'otp.type': OTPTypeEnum.CONFIRM_EMAIL
    }).select('+otp.code');

    if (!user) {
      throw new NotFoundException('Invalid Account');
    }

    const confirmEmailOTP = user.otp?.find(
      item => item.type === OTPTypeEnum.CONFIRM_EMAIL
    );

    if (!confirmEmailOTP) {
      throw new NotFoundException('Invalid OTP');
    }

    if (confirmEmailOTP.expiresIn <= new Date()) {
      throw new BadRequestException('OTP has expired');
    }

    const isValidOTP = await compareHash(otp, confirmEmailOTP.code);

    if (!isValidOTP) {
      throw new BadRequestException('Invalid OTP');
    }

    await UserModel.updateOne(
      {
        _id: user._id
      },
      {
        $set: {
          isConfirmed: true
        },
        $pull: {
          otp: {
            type: OTPTypeEnum.CONFIRM_EMAIL
          }
        }
      }
    );

    return res.status(200).json({
      statusCode: 200,
      message: 'Email confirmed successfully'
    });
  };

  login = async (req: Request, res: Response): Promise<Response> => {
    const { email, password }: ILoginDTO = req.body;

    const user = await UserModel.findOne({
      email,
      deletedAt: null
    }).select('+password');

    if (!user) {
      throw new NotFoundException('Invalid email or password');
    }

    if (!user.isConfirmed) {
      throw new BadRequestException('Please confirm your email first');
    }

    if (!user.password) {
      throw new BadRequestException('Invalid email or password');
    }

    const isValidPassword = await compareHash(password, user.password);

    if (!isValidPassword) {
      throw new BadRequestException('Invalid email or password');
    }

    const { accessToken, refreshToken } = createLoginCredentials(user);

    return res.status(200).json({
      statusCode: 200,
      message: 'Login successful',
      data: {
        accessToken,
        refreshToken
      }
    });
  };

  forgetPassword = async (req: Request, res: Response): Promise<Response> => {
    const { email }: IForgetPasswordDTO = req.body;

    const user = await UserModel.findOne({
      email
    }).select('email firstName lastName isConfirmed +otp.code');

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (!user.isConfirmed) {
      throw new BadRequestException('Please confirm your email first');
    }

    const otp = generateOTP();

    const hashedOTP = await generateHash(otp);

    user.otp = (user.otp ?? []).filter(
      item => item.type !== OTPTypeEnum.FORGET_PASSWORD
    );

    user.otp.push({
      code: hashedOTP,
      type: OTPTypeEnum.FORGET_PASSWORD,
      expiresIn: new Date(Date.now() + env.OTP_EXPIRES_IN)
    });
    await user.save();

    emailEvents.emit('forgetPassword', {
      to: user.email,
      otp,
      username: `${user.firstName} ${user.lastName}`
    });

    return res.status(200).json({
      statusCode: 200,
      message: 'OTP sent successfully. Please check your email.'
    });
  };

  resetPassword = async (req: Request, res: Response): Promise<Response> => {
    const { email, otp, password }: IResetPasswordDTO = req.body;

    const user = await UserModel.findOne({
      email,
      isConfirmed: true,
      'otp.type': OTPTypeEnum.FORGET_PASSWORD
    }).select('+otp.code');

    if (!user) {
      throw new NotFoundException('Invalid account or OTP');
    }

    const resetOTP = user.otp?.find(
      item => item.type === OTPTypeEnum.FORGET_PASSWORD
    );

    if (!resetOTP) {
      throw new NotFoundException('Invalid OTP');
    }

    if (resetOTP.expiresIn <= new Date()) {
      throw new BadRequestException('OTP has expired');
    }

    const isValidOTP = await compareHash(otp, resetOTP.code);

    if (!isValidOTP) {
      throw new BadRequestException('Invalid OTP');
    }

    user.password = password;

    user.changeCredentialTime = new Date();

    user.otp = user.otp?.filter(
      item => item.type !== OTPTypeEnum.FORGET_PASSWORD
    );

    await user.save();

    return res.status(200).json({
      statusCode: 200,
      message: 'Password reset successfully'
    });
  };

  refreshToken = async (req: Request, res: Response): Promise<Response> => {
    if (!req.user || !req.decoded) {
      throw new UnauthorizedException('Unauthorized');
    }

    const user = req.user;

    if (user.changeCredentialTime && req.decoded.iat) {
      const changeCredentialTime = Math.floor(
        user.changeCredentialTime.getTime() / 1000
      );

      if (req.decoded.iat <= changeCredentialTime) {
        throw new UnauthorizedException('Refresh token is no longer valid');
      }
    }

    const { accessToken } = createLoginCredentials(user);

    return res.status(200).json({
      statusCode: 200,
      message: 'Access token refreshed successfully',
      data: {
        accessToken
      }
    });
  };
}
export default new AuthService();
