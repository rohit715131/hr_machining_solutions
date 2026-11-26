'use client';

import { useEffect, useState } from 'react';
import { settingsSections } from '@/lib/resources';
import { api } from './api';
import { Field, inputCls } from './fields';

export default function SettingsForm() {
  const [doc, setDoc] = useState(null);
  const [tab, setTab] = useState(0);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    api('/api/admin/settings')
      .then((d) => setDoc(d.item))
      .catch((e) => setMsg({ type: 'error', text: e.message }));
    // Deep link: /admin/settings?tab=password (or any tab title)
    const want = new URLSearchParams(window.location.search).get('tab')?.toLowerCase();
    if (want) {
      const i = settingsSections.findIndex((s) => s.title.toLowerCase() === want);
      setTab(want === 'password' ? settingsSections.length : i >= 0 ? i : 0);
    }
  }, []);

  if (!doc) return <p className="text-sm text-zinc-500">{msg?.text || 'Loading…'}</p>;

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const { item } = await api('/api/admin/settings', { method: 'PUT', body: doc });
      setDoc(item);
      setMsg({ type: 'ok', text: 'Settings saved & live on the website.' });
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  }

  const tabs = [...settingsSections.map((s) => s.title), 'Password'];
  const isPasswordTab = tab === settingsSections.length;
  const section = settingsSections[tab];
  return (
    <div>
      <div className="mb-5 flex items-center gap-3">
        <h1 className="flex-1 text-xl font-semibold">Site settings</h1>
        {!isPasswordTab && (
          <button form="settings-form" disabled={saving} className="rounded-md bg-amber-500 px-4 py-2 text-sm font-semibold text-black hover:bg-amber-400 disabled:opacity-50">
            {saving ? 'Saving…' : 'Save settings'}
          </button>
        )}
      </div>
      {msg && !isPasswordTab && (
        <div className={`mb-4 rounded-md px-4 py-2 text-sm ${msg.type === 'error' ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>{msg.text}</div>
      )}
      <div className="mb-4 flex flex-wrap gap-1 border-b">
        {tabs.map((title, i) => (
          <button
            type="button"
            key={title}
            onClick={() => setTab(i)}
            className={`-mb-px border-b-2 px-4 py-2 text-sm ${i === tab ? 'border-amber-500 font-semibold' : 'border-transparent text-zinc-500 hover:text-zinc-800'}`}
          >
            {title}
          </button>
        ))}
      </div>
      {isPasswordTab ? (
        <PasswordForm />
      ) : (
        <form id="settings-form" onSubmit={save} className="space-y-5 rounded-lg border bg-white p-5">
          {section.fields.map((f) => (
            <Field key={f.name} field={f} value={doc[f.name]} doc={doc} onChange={(v) => setDoc((d) => ({ ...d, [f.name]: v }))} />
          ))}
        </form>
      )}
    </div>
  );
}

function PasswordForm() {
  return (
    <div className="space-y-6">
      <ChangePasswordForm />
      <RecoveryCodeBox />
    </div>
  );
}

/** One-time recovery code for "Forgot password". Shown once, only a hash is stored. */
function RecoveryCodeBox() {
  const [status, setStatus] = useState(null);
  const [current, setCurrent] = useState('');
  const [code, setCode] = useState('');
  const [msg, setMsg] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    api('/api/admin/recovery-code').then(setStatus).catch(() => setStatus({ hasCode: false }));
  }, []);

  async function create(e) {
    e.preventDefault();
    setMsg(null);
    try {
      const r = await api('/api/admin/recovery-code', { method: 'POST', body: { currentPassword: current } });
      setCode(r.code);
      setCurrent('');
      setStatus({ hasCode: true, createdAt: r.createdAt });
    } catch (err) {
      setMsg(err.message);
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="space-y-4 rounded-lg border bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-semibold">Recovery code</h2>
          <p className="mt-1 max-w-xl text-sm text-zinc-600">
            If you ever forget your password, use this code on the login page (“Forgot password?”) to set a new one. Each code works once.
          </p>
        </div>
        {status && (
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${status.hasCode ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'}`}>
            {status.hasCode ? `Active · created ${new Date(status.createdAt).toLocaleDateString('en-IN')}` : 'Not set up'}
          </span>
        )}
      </div>

      {code ? (
        <div className="rounded-lg border-2 border-dashed border-amber-400 bg-amber-50 p-5">
          <p className="text-sm font-semibold text-amber-900">Save this code now. It will not be shown again.</p>
          <p className="mt-3 select-all font-mono text-2xl font-bold tracking-[0.2em] text-zinc-900">{code}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={copy} className="rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm hover:bg-zinc-50">
              {copied ? 'Copied ✓' : 'Copy code'}
            </button>
            <button type="button" onClick={() => window.print()} className="rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm hover:bg-zinc-50">
              Print
            </button>
            <button type="button" onClick={() => setCode('')} className="rounded-md bg-zinc-900 px-3 py-1.5 text-sm text-white">
              I have saved it
            </button>
          </div>
          <p className="mt-3 text-xs text-amber-900">Keep it somewhere safe and offline, e.g. a diary or your phone notes. Anyone with this code and your email can reset the password.</p>
        </div>
      ) : (
        <form onSubmit={create} className="flex flex-wrap items-center gap-2">
          <input
            type="password"
            className={`${inputCls.replace('w-full', 'w-64')}`}
            placeholder="Current password"
            value={current}
            onChange={(e) => setCurrent(e.target.value)}
            required
          />
          <button className="rounded-md bg-amber-500 px-4 py-2 text-sm font-semibold text-black hover:bg-amber-400">
            {status?.hasCode ? 'Create a new code' : 'Create recovery code'}
          </button>
          {status?.hasCode && <span className="text-xs text-zinc-500">A new code replaces the old one.</span>}
        </form>
      )}
      {msg && <p className="text-sm text-red-600">{msg}</p>}
    </div>
  );
}

function ChangePasswordForm() {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [msg, setMsg] = useState(null);
  async function submit(e) {
    e.preventDefault();
    setMsg(null);
    try {
      await api('/api/admin/password', { method: 'POST', body: { current, next } });
      setCurrent('');
      setNext('');
      setMsg({ type: 'ok', text: 'Password changed.' });
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    }
  }
  return (
    <form onSubmit={submit} className="space-y-3 rounded-lg border bg-white p-5 [&>input]:max-w-md">
      <h2 className="font-semibold">Change admin password</h2>
      <input type="password" className={inputCls} placeholder="Current password" value={current} onChange={(e) => setCurrent(e.target.value)} required />
      <input type="password" className={inputCls} placeholder="New password (min 8 characters)" value={next} onChange={(e) => setNext(e.target.value)} required minLength={8} />
      {msg && <p className={`text-sm ${msg.type === 'error' ? 'text-red-600' : 'text-green-700'}`}>{msg.text}</p>}
      <button className="rounded-md border px-4 py-2 text-sm hover:bg-zinc-50">Update password</button>
    </form>
  );
}
