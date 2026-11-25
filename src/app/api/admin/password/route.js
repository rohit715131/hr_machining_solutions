import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/db';
import { User } from '@/lib/models';
import { requireAdmin } from '@/lib/auth';

export async function POST(request) {
  const { error, admin } = await requireAdmin();
  if (error) return error;
  const { current = '', next = '' } = await request.json().catch(() => ({}));
  if (String(next).length < 8) {
    return Response.json({ error: 'New password must be at least 8 characters' }, { status: 400 });
  }
  await connectDB();
  const user = await User().findById(admin.sub);
  if (!user || !(await bcrypt.compare(String(current), user.passwordHash))) {
    return Response.json({ error: 'Current password is wrong' }, { status: 400 });
  }
  user.passwordHash = await bcrypt.hash(String(next), 12);
  await user.save();
  return Response.json({ ok: true });
}
