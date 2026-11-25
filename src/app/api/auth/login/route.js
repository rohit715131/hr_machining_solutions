import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import { connectDB } from '@/lib/db';
import { User } from '@/lib/models';
import { createSessionToken, sessionCookieOptions, SESSION_COOKIE } from '@/lib/session';

async function bootstrapAdmin(UserModel) {
  if (await UserModel.estimatedDocumentCount()) return;
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) return;
  await UserModel.create({ email, name: 'Admin', passwordHash: await bcrypt.hash(password, 12) });
}

export async function POST(request) {
  const { email = '', password = '' } = await request.json().catch(() => ({}));
  if (!email || !password) {
    return Response.json({ error: 'Email and password are required' }, { status: 400 });
  }
  await connectDB();
  const UserModel = User();
  await bootstrapAdmin(UserModel);

  const user = await UserModel.findOne({ email: String(email).toLowerCase().trim() }).lean();
  const ok = user && (await bcrypt.compare(String(password), user.passwordHash));
  if (!ok) {
    await new Promise((r) => setTimeout(r, 600)); // slow down guessing
    return Response.json({ error: 'Wrong email or password' }, { status: 401 });
  }
  (await cookies()).set(SESSION_COOKIE, await createSessionToken(user), sessionCookieOptions);
  return Response.json({ ok: true });
}
