import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { loginSchema } from '@/lib/validations';
import { query } from '@/lib/db';
import { signToken, TOKEN_COOKIE_NAME, COOKIE_OPTIONS } from '@/lib/jwt';
import { ROLE_REDIRECT } from '@/lib/auth';
import { User, UserRole } from '@/types/auth';

interface UserRow extends User {
  password_hash: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate input including role
    const result = loginSchema.safeParse(body);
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

    const { email, password, role } = result.data;

    // Fetch user by email
    const users = await query<UserRow[]>(
      `SELECT id, name, employee_id, department, email, mobile,
              password_hash, role, is_active
       FROM users
       WHERE email = ?
       LIMIT 1`,
      [email]
    );

    if (users.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Invalid email, password, or role.' },
        { status: 401 }
      );
    }

    const user = users[0];

    // Role mismatch — deliberate generic message to avoid enumeration
    if (user.role !== (role as UserRole)) {
      return NextResponse.json(
        { success: false, message: 'Invalid email, password, or role.' },
        { status: 401 }
      );
    }

    if (!user.is_active) {
      return NextResponse.json(
        {
          success: false,
          message: 'Your account has been deactivated. Contact the system administrator.',
        },
        { status: 403 }
      );
    }

    // Verify password
    const passwordMatch = await bcrypt.compare(password, user.password_hash);
    if (!passwordMatch) {
      return NextResponse.json(
        { success: false, message: 'Invalid email, password, or role.' },
        { status: 401 }
      );
    }

    // Record last login timestamp
    await query('UPDATE users SET last_login_at = NOW() WHERE id = ?', [user.id]);

    // Issue JWT containing role
    const token = signToken({
      id: user.id,
      email: user.email,
      role: user.role,
      employee_id: user.employee_id,
      name: user.name,
    });

    const response = NextResponse.json(
      {
        success: true,
        message: 'Login successful.',
        data: {
          redirect: ROLE_REDIRECT[user.role],
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            employee_id: user.employee_id,
            department: user.department,
          },
        },
      },
      { status: 200 }
    );

    response.cookies.set(TOKEN_COOKIE_NAME, token, COOKIE_OPTIONS);
    return response;
  } catch (error) {
    console.error('[LOGIN]', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error. Please try again.' },
      { status: 500 }
    );
  }
}
