import 'server-only';
import { cookies } from 'next/headers';
import { SESSION_COOKIE, verifySessionToken } from './session';

/** Returns the admin session payload or null. */
export async function getAdmin() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  return verifySessionToken(token);
}

/** Use at the top of admin route handlers. Returns a 401 Response when not logged in. */
export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) return { error: Response.json({ error: 'Unauthorized' }, { status: 401 }) };
  return { admin };
}
