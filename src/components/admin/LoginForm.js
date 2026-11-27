'use client';

import { useState } from 'react';
import { toast } from '@/components/Toaster';

export default function LoginForm() {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const form = new FormData(e.currentTarget);
    let res, data;
    try {
      res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: form.get('email'), password: form.get('password') }),
      });
      data = await res.json().catch(() => ({}));
    } catch {
      res = { ok: false };
      data = { error: 'Could not reach the server. Check your internet and try again.' };
    }
    if (!res.ok) {
      setError(data.error || 'Login failed');
      toast.error(data.error || 'Login failed');
      setBusy(false);
      return;
    }
    toast.flash('success', 'Signed in. Welcome back!');
    const next = new URLSearchParams(window.location.search).get('next');
    window.location.href = next && next.startsWith('/admin') ? next : '/admin';
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="mb-1 block text-sm text-zinc-300" htmlFor="email">
          Email
        </label>
        <input id="email" name="email" type="email" required autoComplete="username" className="w-full rounded-md border border-white/10 bg-white/5 px-3 py-2.5 text-white outline-none focus:border-amber-400" />
      </div>
      <div>
        <label className="mb-1 block text-sm text-zinc-300" htmlFor="password">
          Password
        </label>
        <input id="password" name="password" type="password" required autoComplete="current-password" className="w-full rounded-md border border-white/10 bg-white/5 px-3 py-2.5 text-white outline-none focus:border-amber-400" />
      </div>
      {error && <p className="text-sm text-red-400">{error}</p>}
      <button disabled={busy} className="w-full rounded-md bg-amber-500 py-2.5 font-semibold text-black hover:bg-amber-400 disabled:opacity-60">
        {busy ? 'Signing in…' : 'Sign in'}
      </button>
      <a href="/admin/forgot-password" className="block text-center text-sm text-zinc-400 hover:text-amber-400">
        Forgot password?
      </a>
    </form>
  );
}
