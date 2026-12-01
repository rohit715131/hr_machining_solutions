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
        <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="email">
          Email
        </label>
        <input id="email" name="email" type="email" required autoComplete="username" className="w-full rounded-xl border border-blue-100 bg-white px-3 py-2.5 text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10" />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="password">
          Password
        </label>
        <input id="password" name="password" type="password" required autoComplete="current-password" className="w-full rounded-xl border border-blue-100 bg-white px-3 py-2.5 text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10" />
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button disabled={busy} className="w-full rounded-xl py-2.5 font-semibold bg-gradient-to-r from-blue-600 to-indigo-500 text-white shadow-sm shadow-blue-600/20 hover:brightness-110 disabled:opacity-60">
        {busy ? 'Signing in…' : 'Sign in'}
      </button>
      <a href="/admin/forgot-password" className="block text-center text-sm text-slate-600 hover:text-blue-700">
        Forgot password?
      </a>
    </form>
  );
}
