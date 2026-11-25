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
