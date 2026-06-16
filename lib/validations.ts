import { z } from 'zod';

export const registerSchema = z.object({
  name: z
    .string()
    .min(3, 'Name must be at least 3 characters')
    .max(100, 'Name must not exceed 100 characters')
    .regex(/^[a-zA-Z\s.'-]+$/, 'Name can only contain letters, spaces, dots, hyphens, and apostrophes'),

  employee_id: z
    .string()
    .min(4, 'Employee ID must be at least 4 characters')
    .max(20, 'Employee ID must not exceed 20 characters')
    .regex(/^[A-Z0-9/-]+$/i, 'Employee ID can only contain letters, numbers, hyphens, and forward slashes'),

  department: z
    .string()
    .min(1, 'Department is required'),

  email: z
    .string()
    .email('Enter a valid email address')
    .max(150, 'Email must not exceed 150 characters'),

  mobile: z
    .string()
    .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number'),

  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(72, 'Password is too long')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),

  role: z.enum(['admin', 'user', 'technician'] as const, {
    message: 'Select a valid role',
  }),
});

// Login now includes role for validation
export const loginSchema = z.object({
  email: z
    .string()
    .email('Enter a valid email address'),

  password: z
    .string()
    .min(1, 'Password is required'),

  role: z.enum(['admin', 'user', 'technician'] as const, {
    message: 'Select your role to sign in',
  }),
});

export type RegisterSchema = z.infer<typeof registerSchema>;
export type LoginSchema = z.infer<typeof loginSchema>;
