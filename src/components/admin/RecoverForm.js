'use client';

import { useState } from 'react';
import { toast } from '@/components/Toaster';

const field = 'w-full rounded-xl border border-blue-100 bg-white px-3 py-2.5 text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10';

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
        <p className="font-semibold text-slate-900">Password changed.</p>
        <p className="text-sm text-slate-600">Your recovery code has now been used up. After you sign in, create a new one in Settings → Password.</p>
        <a href="/admin/login" className="block w-full rounded-xl py-2.5 font-semibold bg-gradient-to-r from-blue-600 to-indigo-500 text-white shadow-sm shadow-blue-600/20 hover:brightness-110">
          Go to sign in
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="email">
          Admin email
        </label>
        <input id="email" name="email" type="email" required autoComplete="username" className={field} />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="code">
          Recovery code
        </label>
        <input id="code" name="code" required autoComplete="off" placeholder="XXXX-XXXX-XXXX" className={`${field} font-mono uppercase tracking-widest`} />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="password">
          New password
        </label>
        <input id="password" name="password" type="password" required minLength={8} autoComplete="new-password" className={field} />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="confirm">
          Repeat new password
        </label>
        <input id="confirm" name="confirm" type="password" required minLength={8} autoComplete="new-password" className={field} />
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button disabled={busy} className="w-full rounded-xl py-2.5 font-semibold bg-gradient-to-r from-blue-600 to-indigo-500 text-white shadow-sm shadow-blue-600/20 hover:brightness-110 disabled:opacity-60">
        {busy ? 'Checking…' : 'Reset password'}
      </button>
      <p className="text-center text-xs text-slate-600">
        No recovery code? Ask your website developer to reset the password.
      </p>
    </form>
  );
}
