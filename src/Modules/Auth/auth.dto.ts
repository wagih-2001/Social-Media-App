import { z } from 'zod';
import {
  ConfirmOTPSchema,
  SignUpSchema,
  LoginSchema,
  ForgetPasswordSchema,
  ResetPasswordSchema
} from './auth.validation';

export type ISignUpDTO = z.infer<typeof SignUpSchema.body>;

export type IConfirmOTPDTO = z.infer<typeof ConfirmOTPSchema.body>;

export type ILoginDTO = z.infer<typeof LoginSchema.body>;

export type IForgetPasswordDTO = z.infer<typeof ForgetPasswordSchema.body>;

export type IResetPasswordDTO = z.infer<typeof ResetPasswordSchema.body>;
