export type UserRole = 'admin' | 'user' | 'technician';

export interface User {
  id: number;
  name: string;
  employee_id: string;
  department: string;
  email: string;
  mobile: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface JWTPayload {
  id: number;
  email: string;
  role: UserRole;
  employee_id: string;
  name: string;
  iat?: number;
  exp?: number;
}

export interface RegisterInput {
  name: string;
  employee_id: string;
  department: string;
  email: string;
  mobile: string;
  password: string;
  role: UserRole;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  errors?: Record<string, string[]>;
}
