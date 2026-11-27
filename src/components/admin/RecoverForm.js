'use client';

import { useState } from 'react';
import { toast } from '@/components/Toaster';

const field = 'w-full rounded-md border border-white/10 bg-white/5 px-3 py-2.5 text-white outline-none focus:border-amber-400';

export default function RecoverForm() {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError('');
    const f = new FormData(e.currentTarget);
    if (f.get('password') !== f.get('confirm')) {
      setError('The two new passwords do not match');
      toast.warning('The two new passwords do not match');
      return;
    }
    setBusy(true);
    let res, data;
    try {
      res = await fetch('/api/auth/recover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: f.get('email'), code: f.get('code'), password: f.get('password') }),
      });
      data = await res.json().catch(() => ({}));
    } catch {
      res = { ok: false };
      data = { error: 'Could not reach the server. Check your internet and try again.' };
    }
    setBusy(false);
    if (!res.ok) {
      setError(data.error || 'Something went wrong');
      toast.error(data.error || 'Something went wrong');
      return;
    }
    toast.success('Password changed. You can sign in now.');
    setDone(true);
  }

  if (done) {
    return (
      <div className="space-y-4 text-center">
        <p className="text-4xl">✓</p>
        <p className="font-semibold text-white">Password changed.</p>
        <p className="text-sm text-zinc-400">Your recovery code has now been used up. After you sign in, create a new one in Settings → Password.</p>
        <a href="/admin/login" className="block w-full rounded-md bg-amber-500 py-2.5 font-semibold text-black hover:bg-amber-400">
          Go to sign in
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="mb-1 block text-sm text-zinc-300" htmlFor="email">
          Admin email
        </label>
        <input id="email" name="email" type="email" required autoComplete="username" className={field} />
      </div>
      <div>
        <label className="mb-1 block text-sm text-zinc-300" htmlFor="code">
          Recovery code
        </label>
        <input id="code" name="code" required autoComplete="off" placeholder="XXXX-XXXX-XXXX" className={`${field} font-mono uppercase tracking-widest`} />
      </div>
      <div>
        <label className="mb-1 block text-sm text-zinc-300" htmlFor="password">
          New password
        </label>
        <input id="password" name="password" type="password" required minLength={8} autoComplete="new-password" className={field} />
      </div>
      <div>
        <label className="mb-1 block text-sm text-zinc-300" htmlFor="confirm">
          Repeat new password
        </label>
        <input id="confirm" name="confirm" type="password" required minLength={8} autoComplete="new-password" className={field} />
      </div>
      {error && <p className="text-sm text-red-400">{error}</p>}
      <button disabled={busy} className="w-full rounded-md bg-amber-500 py-2.5 font-semibold text-black hover:bg-amber-400 disabled:opacity-60">
        {busy ? 'Checking…' : 'Reset password'}
      </button>
      <p className="text-center text-xs text-zinc-500">
        No recovery code? Ask your website developer to reset the password.
      </p>
    </form>
  );
}
