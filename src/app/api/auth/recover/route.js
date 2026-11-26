import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/db';
import { User } from '@/lib/models';
import { MAX_RECOVERY_FAILS, RECOVERY_LOCK_MINUTES, normalizeRecoveryCode } from '@/lib/recovery';

const GENERIC = 'Email or recovery code is wrong';
const slow = () => new Promise((r) => setTimeout(r, 700)); // slows down guessing

// Forgot password: email + one-time recovery code + new password.
export async function POST(request) {
  const { email = '', code = '', password = '' } = await request.json().catch(() => ({}));
  if (String(password).length < 8) {
    return Response.json({ error: 'New password must be at least 8 characters' }, { status: 400 });
  }
  const normalized = normalizeRecoveryCode(code);

  await connectDB();
  const user = await User().findOne({ email: String(email).toLowerCase().trim() });
  if (!user || !user.recoveryHash || !normalized) {
    await slow();
    return Response.json({ error: GENERIC }, { status: 400 });
  }
  if (user.recoveryLockedUntil && user.recoveryLockedUntil > new Date()) {
    const mins = Math.ceil((user.recoveryLockedUntil - Date.now()) / 60000);
    return Response.json({ error: `Too many wrong attempts. Try again in ${mins} minute${mins === 1 ? '' : 's'}.` }, { status: 429 });
  }

  const ok = await bcrypt.compare(normalized, user.recoveryHash);
  if (!ok) {
    user.recoveryFails = (user.recoveryFails || 0) + 1;
    if (user.recoveryFails >= MAX_RECOVERY_FAILS) {
      user.recoveryFails = 0;
      user.recoveryLockedUntil = new Date(Date.now() + RECOVERY_LOCK_MINUTES * 60000);
    }
    await user.save();
    await slow();
    return Response.json({ error: GENERIC }, { status: 400 });
  }

  // Success: set the new password and use up the code.
  user.passwordHash = await bcrypt.hash(String(password), 12);
  user.recoveryHash = undefined;
  user.recoveryCreatedAt = undefined;
  user.recoveryFails = 0;
  user.recoveryLockedUntil = undefined;
  await user.save();
  return Response.json({ ok: true });
}
