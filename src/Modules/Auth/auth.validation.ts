import { z } from 'zod';
import { GenderEnum } from '../../DB/Models/user.model';

// Shared password validation schema
export const passwordSchema = z
  .string({
    error: 'Password is required'
  })
  .min(8, {
    message: 'Password must be at least 8 characters long'
  })
  .max(64, {
    message: 'Password must be at most 64 characters long'
  })
  .regex(/[A-Z]/, {
    message: 'Password must contain at least one uppercase letter'
  })
  .regex(/[a-z]/, {
    message: 'Password must contain at least one lowercase letter'
  })
  .regex(/[0-9]/, {
    message: 'Password must contain at least one number'
  });

// User signup validation
export const SignUpSchema = {
  body: z
    .object({
      firstName: z
        .string({
          error: 'First name is required'
        })
        .trim()
        .min(3, {
          message: 'First name must be at least 3 characters long'
        })
        .max(30, {
          message: 'First name must be at most 30 characters long'
        }),

      lastName: z
        .string({
          error: 'Last name is required'
        })
        .trim()
        .min(3, {
          message: 'Last name must be at least 3 characters long'
        })
        .max(30, {
          message: 'Last name must be at most 30 characters long'
        }),

      email: z
        .string({
          error: 'Email is required'
        })
        .trim()
        .toLowerCase()
        .email({
          message: 'Invalid email address'
        }),

      password: passwordSchema,

      confirmPassword: z.string({
        error: 'Confirm password is required'
      }),

      gender: z.enum(GenderEnum, {
        error: 'Gender must be either MALE or FEMALE'
      }),

      DOB: z.coerce.date({
        error: 'Date of birth is required'
      }),

      phone: z
        .string({
          error: 'Phone number is required'
        })
        .regex(/^01[0125][0-9]{8}$/, {
          message: 'Invalid Egyptian mobile number'
        })
    })
    .superRefine((data, ctx) => {
      // Password confirmation
      if (data.password !== data.confirmPassword) {
        ctx.addIssue({
          code: 'custom',
          path: ['confirmPassword'],
          message: 'Passwords do not match'
        });
      }

      const today = new Date();

      // DOB must be before today
      if (data.DOB >= today) {
        ctx.addIssue({
          code: 'custom',
          path: ['DOB'],
          message: 'Date of birth must be before today'
        });

        return;
      }

      // Calculate age
      let age = today.getFullYear() - data.DOB.getFullYear();

      const currentMonth = today.getMonth();
      const birthMonth = data.DOB.getMonth();

      const currentDay = today.getDate();
      const birthDay = data.DOB.getDate();

      if (
        currentMonth < birthMonth ||
        (currentMonth === birthMonth && currentDay < birthDay)
      ) {
        age--;
      }

      // Must be 18 or older
      if (age < 18) {
        ctx.addIssue({
          code: 'custom',
          path: ['DOB'],
          message: 'User must be at least 18 years old'
        });
      }
    })
};

// Confirm Email OTP
export const ConfirmOTPSchema = {
  body: z.object({
    email: z
      .string({
        error: 'Email is required'
      })
      .trim()
      .toLowerCase()
      .email({
        message: 'Invalid email address'
      }),

    otp: z
      .string({
        error: 'OTP is required'
      })
      .regex(/^\d{6}$/, {
        message: 'OTP must be exactly 6 digits'
      })
  })
};

// Sign In
export const LoginSchema = {
  body: z.object({
    email: z
      .string({
        error: 'Email is required'
      })
      .trim()
      .toLowerCase()
      .email({
        message: 'Invalid email address'
      }),

    password: z.string({
      error: 'Password is required'
    })
  })
};

// Forget Password
export const ForgetPasswordSchema = {
  body: z.object({
    email: z
      .string({
        error: 'Email is required'
      })
      .trim()
      .toLowerCase()
      .email({
        message: 'Invalid email address'
      })
  })
};

// Reset Password
export const ResetPasswordSchema = {
  body: z
    .object({
      email: z
        .string({
          error: 'Email is required'
        })
        .trim()
        .toLowerCase()
        .email({
          message: 'Invalid email address'
        }),

      otp: z
        .string({
          error: 'OTP is required'
        })
        .regex(/^\d{6}$/, {
          message: 'OTP must be exactly 6 digits'
        }),

      password: passwordSchema,

      confirmPassword: z.string({
        error: 'Confirm password is required'
      })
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
