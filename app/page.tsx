import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import { ROLE_REDIRECT } from '@/lib/auth';

export default async function RootPage() {
  const session = await getSession();
  if (session) {
    redirect(ROLE_REDIRECT[session.role]);
  }
  redirect('/login');
}
