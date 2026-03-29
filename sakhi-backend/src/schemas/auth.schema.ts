import { z } from 'zod';

export const sendOtpSchema = z.object({
  phoneNumber: z
    .string()
    .min(10, 'Phone number must be at least 10 digits')
    .max(15, 'Phone number too long')
    .regex(/^\+?[0-9]+$/, 'Invalid phone number format'),
});

export const verifyOtpSchema = z.object({
  phoneNumber: z.string().min(10).max(15),
  otp: z
    .string()
    .length(6, 'OTP must be exactly 6 digits')
    .regex(/^[0-9]+$/, 'OTP must be numeric'),
});

export const registerSchema = z.object({
  phoneNumber: z
    .string()
    .min(10, 'Phone number must be at least 10 digits')
    .max(15, 'Phone number too long')
    .regex(/^\+?[0-9]+$/, 'Invalid phone number format'),
  pin: z
    .string()
    .min(4, 'PIN must be at least 4 characters')
    .max(6, 'PIN must be at most 6 characters'),
  fullName: z.string().min(1, 'Full name is required').max(100).optional(),
});

export const loginSchema = z.object({
  phoneNumber: z
    .string()
    .min(10, 'Phone number required')
    .max(15),
  pin: z.string().min(1, 'PIN required'),
});

export type SendOtpInput = z.infer<typeof sendOtpSchema>;
export type VerifyOtpInput = z.infer<typeof verifyOtpSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
