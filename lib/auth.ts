import { UserRole } from '@/types/auth';

export const DEPARTMENTS = [
  'Engineering',
  'Operations',
  'Commercial',
  'Accounts',
  'Personnel',
  'Medical',
  'Signal & Telecom',
  'Electrical',
  'Mechanical',
  'Civil',
  'Stores',
  'Security',
  'IT Cell',
  'Headquarters',
] as const;

export type Department = typeof DEPARTMENTS[number];

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: 'Administrator',
  user: 'Railway Staff',
  technician: 'AMC Technician',
};

export const ROLE_REDIRECT: Record<UserRole, string> = {
  admin: '/admin/dashboard',
  user: '/user/dashboard',
  technician: '/technician/dashboard',
};

export function hasRole(role: UserRole, ...roles: UserRole[]): boolean {
  return roles.includes(role);
}
