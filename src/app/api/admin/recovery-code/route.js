import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/db';
import { User } from '@/lib/models';
import { requireAdmin } from '@/lib/auth';
import { generateRecoveryCode } from '@/lib/recovery';

// Status of the logged-in admin's recovery code (never returns the code itself).
export async function GET() {
  const { error, admin } = await requireAdmin();
  if (error) return error;
  await connectDB();
  const user = await User().findById(admin.sub).select('recoveryHash recoveryCreatedAt').lean();
  return Response.json({ hasCode: Boolean(user?.recoveryHash), createdAt: user?.recoveryCreatedAt || null });
}

// Create a new recovery code (replaces any old one). Needs the current password.
export async function POST(request) {
  const { error, admin } = await requireAdmin();
  if (error) return error;
  const { currentPassword = '' } = await request.json().catch(() => ({}));
  await connectDB();
  const user = await User().findById(admin.sub);
  if (!user || !(await bcrypt.compare(String(currentPassword), user.passwordHash))) {
    return Response.json({ error: 'Current password is wrong' }, { status: 400 });
  }
  const code = generateRecoveryCode();
  user.recoveryHash = await bcrypt.hash(code, 12);
  user.recoveryCreatedAt = new Date();
  user.recoveryFails = 0;
  user.recoveryLockedUntil = undefined;
  await user.save();
  // Shown once. Only the hash is stored.
  return Response.json({ code, createdAt: user.recoveryCreatedAt });
}
