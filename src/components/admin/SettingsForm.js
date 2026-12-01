'use client';

import { useEffect, useState } from 'react';
import { settingsSections } from '@/lib/resources';
import { api } from './api';
import { toast } from '@/components/Toaster';
import { Field, inputCls } from './fields';
import { Icon, btnPrimary, btnSecondary, card } from './ui';

export default function SettingsForm() {
  const [doc, setDoc] = useState(null);
  const [tab, setTab] = useState(0);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    api('/api/admin/settings')
      .then((d) => setDoc(d.item))
      .catch((e) => {
        setMsg({ type: 'error', text: e.message });
        toast.error(e.message);
      });
    // Deep link: /admin/settings?tab=password (or any tab title)
    const want = new URLSearchParams(window.location.search).get('tab')?.toLowerCase();
    if (want) {
      const i = settingsSections.findIndex((s) => s.title.toLowerCase() === want);
      setTab(want === 'password' ? settingsSections.length : i >= 0 ? i : 0);
    }
  }, []);

  if (!doc) return <p className="text-sm text-slate-600">{msg?.text || 'Loading…'}</p>;

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const { item } = await api('/api/admin/settings', { method: 'PUT', body: doc });
      setDoc(item);
      toast.success('Settings saved & live on the website.');
    } catch (err) {
      toast.error(err.message || 'Could not save settings. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  const tabs = [...settingsSections.map((s) => s.title), 'Password'];
  const isPasswordTab = tab === settingsSections.length;
  const section = settingsSections[tab];
  const meta = TAB_META[tabs[tab]] || { icon: 'settings', text: '' };

  function pick(i) {
    setTab(i);
    const url = new URL(window.location.href);
    url.searchParams.set('tab', tabs[i].toLowerCase());
    window.history.replaceState(null, '', url);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Site settings</h1>
          <p className="mt-1 text-sm text-slate-600">Business details, page text, colours and SEO. Changes go live when you save.</p>
        </div>
        {!isPasswordTab && (
          <button form="settings-form" disabled={saving} className={btnPrimary}>
            {saving ? 'Saving…' : 'Save settings'}
          </button>
        )}
      </div>

      {/* Pill tabs */}
      <div role="tablist" aria-label="Settings sections" className="admin-scroll -mx-1 flex gap-1.5 overflow-x-auto rounded-2xl border border-blue-100 bg-white/80 p-1.5 shadow-sm backdrop-blur">
        {tabs.map((title, i) => {
          const on = i === tab;
          const m = TAB_META[title] || { icon: 'settings' };
          return (
            <button
              type="button"
              role="tab"
              aria-selected={on}
              key={title}
              onClick={() => pick(i)}
              className={`flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-3.5 py-2 text-sm font-medium transition ${
                on ? 'bg-gradient-to-r from-blue-600 to-indigo-500 text-white shadow-md shadow-blue-600/25' : 'text-slate-600 hover:bg-blue-50 hover:text-blue-700'
              }`}
            >
              <Icon name={m.icon} className={`h-4 w-4 ${on ? 'text-white' : 'text-slate-500'}`} />
              {title}
            </button>
          );
        })}
      </div>

      {isPasswordTab ? (
        <PasswordForm />
      ) : (
        <section className={card}>
          <header className="flex items-center gap-3 border-b border-blue-100/70 px-6 py-4">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-50 to-indigo-100 text-blue-600">
              <Icon name={meta.icon} className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-semibold text-slate-900">{section.title}</h2>
              {meta.text && <p className="text-xs text-slate-600">{meta.text}</p>}
            </div>
          </header>
          <form id="settings-form" onSubmit={save} className="space-y-6 p-6">
            {section.fields.map((f) => (
              <Field key={f.name} field={f} value={doc[f.name]} doc={doc} onChange={(v) => setDoc((d) => ({ ...d, [f.name]: v }))} />
            ))}
          </form>
        </section>
      )}
    </div>
  );
}

const TAB_META = {
  Brand: { icon: 'brand', text: 'Business name, tagline and logo.' },
  Theme: { icon: 'palette', text: 'Website colours. Preview before saving.' },
  Contact: { icon: 'phone', text: 'Phone numbers, address, email, maps and social links.' },
  Homepage: { icon: 'home', text: 'Text and sections on the homepage.' },
  'About page': { icon: 'info', text: 'Story, numbers and text on the About page.' },
  'Other pages': { icon: 'pages', text: 'Contact, quote, gallery, capabilities and privacy pages.' },
  'Page SEO': { icon: 'seo', text: 'Google title and description for each page.' },
  'SEO & social': { icon: 'share', text: 'Default SEO, share image and Google verification.' },
  Password: { icon: 'lock', text: 'Change password and recovery code.' },
};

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
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    api('/api/admin/recovery-code').then(setStatus).catch(() => setStatus({ hasCode: false }));
  }, []);

  async function create(e) {
    e.preventDefault();
    try {
      const r = await api('/api/admin/recovery-code', { method: 'POST', body: { currentPassword: current } });
      setCode(r.code);
      setCurrent('');
      setStatus({ hasCode: true, createdAt: r.createdAt });
      toast.warning('Recovery code created. Save it now, it will not be shown again.', 8000);
    } catch (err) {
      toast.error(err.message);
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      toast.success('Recovery code copied.');
    } catch {
      setCopied(false);
      toast.warning('Could not copy automatically. Please select the code and copy it.');
    }
  }

  return (
    <div className={`${card} space-y-4 p-6`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-semibold">Recovery code</h2>
          <p className="mt-1 max-w-xl text-sm text-slate-600">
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
          <p className="mt-3 select-all font-mono text-2xl font-bold tracking-[0.2em] text-slate-900">{code}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={copy} className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 hover:border-blue-200 hover:text-blue-700">
              {copied ? 'Copied ✓' : 'Copy code'}
            </button>
            <button type="button" onClick={() => window.print()} className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 hover:border-blue-200 hover:text-blue-700">
              Print
            </button>
            <button type="button" onClick={() => setCode('')} className="rounded-md bg-slate-900 px-3 py-1.5 text-sm text-white">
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
          <button className={btnPrimary}>
            {status?.hasCode ? 'Create a new code' : 'Create recovery code'}
          </button>
          {status?.hasCode && <span className="text-xs text-slate-600">A new code replaces the old one.</span>}
        </form>
      )}
    </div>
  );
}

function ChangePasswordForm() {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  async function submit(e) {
    e.preventDefault();
    try {
      await api('/api/admin/password', { method: 'POST', body: { current, next } });
      setCurrent('');
      setNext('');
      toast.success('Password changed.');
    } catch (err) {
      toast.error(err.message);
    }
  }
  return (
    <form onSubmit={submit} className={`${card} space-y-3 p-6 [&>input]:max-w-md`}>
      <h2 className="font-semibold">Change admin password</h2>
      <input type="password" className={inputCls} placeholder="Current password" value={current} onChange={(e) => setCurrent(e.target.value)} required />
      <input type="password" className={inputCls} placeholder="New password (min 8 characters)" value={next} onChange={(e) => setNext(e.target.value)} required minLength={8} />
      <button className={btnSecondary}>Update password</button>
    </form>
  );
}
