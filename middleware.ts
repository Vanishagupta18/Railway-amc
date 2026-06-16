import { NextRequest, NextResponse } from 'next/server';
import { verifyToken, TOKEN_COOKIE_NAME } from './lib/jwt';
import { ROLE_REDIRECT } from './lib/auth';

// Route protection map
const PROTECTED_ROUTES: Record<string, string[]> = {
  '/admin': ['admin'],
  '/user': ['user'],
  '/technician': ['technician'],
};

const PUBLIC_ROUTES = ['/login', '/register', '/'];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow public routes and API auth routes
  if (
    PUBLIC_ROUTES.some((r) => pathname === r) ||
    pathname.startsWith('/api/auth') ||
    pathname.startsWith('/_next') ||
    pathname.startsWith('/favicon')
  ) {
    return NextResponse.next();
  }

  const token = request.cookies.get(TOKEN_COOKIE_NAME)?.value;

  if (!token) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  try {
    const payload = verifyToken(token);

    // Check role-based access
    for (const [route, allowedRoles] of Object.entries(PROTECTED_ROUTES)) {
      if (pathname.startsWith(route)) {
        if (!allowedRoles.includes(payload.role)) {
          return NextResponse.redirect(new URL(ROLE_REDIRECT[payload.role], request.url));
        }
        break;
      }
    }

    const response = NextResponse.next();
    response.headers.set('x-user-id', String(payload.id));
    response.headers.set('x-user-role', payload.role);
    response.headers.set('x-user-name', encodeURIComponent(payload.name));
    response.headers.set('x-user-email', payload.email);
    return response;
  } catch {
    const response = NextResponse.redirect(new URL('/login', request.url));
    response.cookies.delete(TOKEN_COOKIE_NAME);
    return response;
  }
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|public/).*)',
  ],
};
