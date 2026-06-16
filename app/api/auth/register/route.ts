import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { registerSchema } from '@/lib/validations';
import { query } from '@/lib/db';
import { signToken, TOKEN_COOKIE_NAME, COOKIE_OPTIONS } from '@/lib/jwt';
import { ROLE_REDIRECT } from '@/lib/auth';
import { User } from '@/types/auth';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const result = registerSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          message: 'Validation failed.',
          errors: result.error.flatten().fieldErrors,
        },
        { status: 422 }
      );
    }

    const { name, employee_id, department, email, mobile, password, role } = result.data;

    // Duplicate email check
    const existingEmail = await query<User[]>(
      'SELECT id FROM users WHERE email = ? LIMIT 1',
      [email]
    );
    if (existingEmail.length > 0) {
      return NextResponse.json(
        { success: false, message: 'An account with this email already exists.' },
        { status: 409 }
      );
    }

    // Duplicate employee ID check
    const existingEmpId = await query<User[]>(
      'SELECT id FROM users WHERE employee_id = ? LIMIT 1',
      [employee_id]
    );
    if (existingEmpId.length > 0) {
      return NextResponse.json(
        { success: false, message: 'An account with this Employee ID already exists.' },
        { status: 409 }
      );
    }

    // Hash password — cost factor 12
    const passwordHash = await bcrypt.hash(password, 12);

    // Insert user with selected role
    const insertResult = await query<{ insertId: number }>(
      `INSERT INTO users
         (name, employee_id, department, email, mobile, password_hash, role, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
      [name, employee_id, department, email, mobile, passwordHash, role]
    );

    const userId = insertResult.insertId;

    // Issue JWT
    const token = signToken({ id: userId, email, role, employee_id, name });

    const response = NextResponse.json(
      {
        success: true,
        message: 'Account created successfully.',
        data: {
          redirect: ROLE_REDIRECT[role],
          user: { id: userId, name, email, role, employee_id, department },
        },
      },
      { status: 201 }
    );

    response.cookies.set(TOKEN_COOKIE_NAME, token, COOKIE_OPTIONS);
    return response;
  } catch (error) {
    console.error('[REGISTER]', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error. Please try again.' },
      { status: 500 }
    );
  }
}
