import { z } from 'zod';

export const loginSchema = {
  body: z.object({
    password: z
      .string({ error: 'Password is required' })
      .min(8, { message: 'Password must be at least 8 characters long' })
      .max(64, { message: 'Password must be at most 64 characters long' })
  })
};

export const signUpSchema = {
  body: loginSchema.body
    .extend({
      username: z
        .string({ error: 'Username is required' })
        .min(2, { message: 'Username must be at least 2 characters long' })
        .max(25, { message: 'Username must be at most 25 characters long' }),

      email: z
        .string({ error: 'Email is required' })
        .email({ message: 'Invalid email address' }),

      confirmPassword: z
        .string({ error: 'Confirm password is required' })
        .min(8, {
          message: 'Confirm password must be at least 8 characters long'
        })
        .max(64, {
          message: 'Confirm password must be at most 64 characters long'
        }),

      otp: z.string().regex(/^\d{6}$/, {
        message: 'OTP must be exactly 6 digits'
      }),

      role: z.enum(['USER', 'ADMIN']).default('USER'),

      gender: z.enum(['MALE', 'FEMALE']).default('FEMALE')
    })
    .superRefine((data, ctx) => {
      if (data.password !== data.confirmPassword) {
        ctx.addIssue({
          code: 'custom',
          path: ['confirmPassword'],
          message: 'Passwords do not match'
        });
      }
    })
};
