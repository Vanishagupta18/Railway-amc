import { cookies } from 'next/headers';
import { verifyToken } from './jwt';
import { TOKEN_COOKIE_NAME } from './jwt';
import { JWTPayload } from '@/types/auth';

export async function getSession(): Promise<JWTPayload | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(TOKEN_COOKIE_NAME)?.value;
    if (!token) return null;
    return verifyToken(token);
  } catch {
    return null;
  }
}
