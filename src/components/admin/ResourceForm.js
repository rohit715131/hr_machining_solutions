'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { getResource, slugify } from '@/lib/resources';
import { api } from './api';
import { Field } from './fields';

const SIDE_TYPES = ['status', 'ref', 'boolean', 'number', 'date', 'select'];

export default function ResourceForm() {
  const { resource, id } = useParams();
  const isNew = !id;
  const config = getResource(resource);
  const router = useRouter();
  const [doc, setDoc] = useState(null);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    if (!config) return;
    if (isNew) {
      const blank = {};
      for (const f of config.fields) if (f.type === 'status') blank[f.name] = 'draft';
      setDoc(blank);
      return;
    }
    api(`/api/admin/${resource}/${id}`)
      .then((d) => setDoc(d.item))
      .catch((e) => setMsg({ type: 'error', text: e.message }));
  }, [resource, id, isNew, config]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  if (!config) return <p>Unknown section.</p>;
  if (!doc) return <p className="text-sm text-zinc-500">{msg?.text || 'Loading…'}</p>;

  const set = (name, value) => {
    setDoc((d) => ({ ...d, [name]: value }));
    setDirty(true);
  };
  const hasStatus = config.fields.some((f) => f.type === 'status');

  const main = config.fields.filter((f) => !SIDE_TYPES.includes(f.type));
  const side = config.fields.filter((f) => SIDE_TYPES.includes(f.type));
  const title = doc[config.titleField];

  async function save(statusOverride) {
    setSaving(true);
    setMsg(null);
    const body = { ...doc };
    if (statusOverride) body.status = statusOverride;
    for (const f of config.fields) {
      if (f.type === 'ref' && body[f.name] && typeof body[f.name] === 'object') body[f.name] = body[f.name]._id;
    }
    try {
      if (isNew) {
        const { item } = await api(`/api/admin/${resource}`, { method: 'POST', body });
        setDirty(false);
        router.replace(`/admin/${resource}/${item._id}?saved=1`);
      } else {
        const { item } = await api(`/api/admin/${resource}/${id}`, { method: 'PUT', body });
        setDoc(item);
        setDirty(false);
        setMsg({ type: 'ok', text: item.status === 'published' ? 'Saved & live on the website.' : 'Saved.' });
      }
    } catch (e) {
      setMsg({ type: 'error', text: e.message });
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!confirm(`Delete this ${config.singular.toLowerCase()}? This cannot be undone.`)) return;
    await api(`/api/admin/${resource}/${id}`, { method: 'DELETE' });
    setDirty(false);
    router.push(`/admin/${resource}`);
  }

  const liveUrl = !isNew && config.publicPath && doc.slug && (!hasStatus || doc.status === 'published') ? config.publicPath(doc) : null;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="min-w-0 flex-1">
          <Link href={`/admin/${resource}`} className="text-xs text-zinc-500 hover:text-zinc-800">
            ← {config.label}
          </Link>
          <h1 className="truncate text-xl font-semibold">{isNew ? `New ${config.singular.toLowerCase()}` : title || config.singular}</h1>
        </div>
        {liveUrl && (
          <a href={liveUrl} target="_blank" className="rounded-md border px-3 py-2 text-sm hover:bg-zinc-50">
            View on website ↗
          </a>
        )}
        {hasStatus ? (
          <>
            <button type="button" disabled={saving} onClick={() => save('draft')} className="rounded-md border bg-white px-4 py-2 text-sm font-medium hover:bg-zinc-50 disabled:opacity-50">
              {doc.status === 'published' && !isNew ? 'Unpublish' : 'Save draft'}
            </button>
            <button type="button" disabled={saving} onClick={() => save('published')} className="rounded-md bg-amber-500 px-4 py-2 text-sm font-semibold text-black hover:bg-amber-400 disabled:opacity-50">
              {saving ? 'Saving…' : doc.status === 'published' && !isNew ? 'Update' : 'Publish'}
            </button>
          </>
        ) : (
          <button type="submit" disabled={saving} className="rounded-md bg-amber-500 px-4 py-2 text-sm font-semibold text-black hover:bg-amber-400 disabled:opacity-50">
            {saving ? 'Saving…' : 'Save'}
          </button>
        )}
      </div>

      {msg && (
        <div className={`mb-4 rounded-md px-4 py-2 text-sm ${msg.type === 'error' ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>{msg.text}</div>
      )}
      <SavedNotice />

      <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
        <div className="space-y-5 rounded-lg border bg-white p-5">
          {main.map((f) =>
            f.type === 'slug' ? (
              <div key={f.name}>
                <label className="mb-1 block text-sm font-medium text-zinc-800">{f.label}</label>
                <div className="flex items-center rounded-md border border-zinc-300 bg-zinc-50 text-sm focus-within:border-amber-500">
                  <span className="pl-3 text-zinc-500">{config.publicPath ? config.publicPath({ slug: '' }) : '/'}</span>
                  <input
                    className="flex-1 bg-transparent py-2 pr-3 outline-none"
                    value={doc.slug || ''}
                    placeholder={slugify(doc[f.from] || '') || 'auto-generated'}
                    onChange={(e) => set('slug', e.target.value)}
                    onBlur={(e) => set('slug', slugify(e.target.value))}
                  />
                </div>
                <p className="mt-1 text-xs text-zinc-500">{f.help || 'Leave blank to create it from the name automatically.'}</p>
              </div>
            ) : (
              <Field key={f.name} field={f} value={doc[f.name]} doc={doc} onChange={(v) => set(f.name, v)} />
            ),
          )}
        </div>
        {side.length > 0 && (
          <aside className="space-y-5 self-start rounded-lg border bg-white p-5">
            {side.map((f) => (
              <Field key={f.name} field={f} value={doc[f.name]} doc={doc} onChange={(v) => set(f.name, v)} />
            ))}
            {!isNew && (
              <div className="border-t pt-4 text-xs text-zinc-500">
                <p>Created: {new Date(doc.createdAt).toLocaleString('en-IN')}</p>
                <p>Updated: {new Date(doc.updatedAt).toLocaleString('en-IN')}</p>
                <button type="button" onClick={remove} className="mt-3 text-red-600 hover:underline">
                  Delete {config.singular.toLowerCase()}
                </button>
              </div>
            )}
          </aside>
        )}
      </div>
    </form>
  );
}

function SavedNotice() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('saved')) {
      setShow(true);
      window.history.replaceState(null, '', window.location.pathname);
    }
  }, []);
  return show ? <div className="mb-4 rounded-md bg-green-50 px-4 py-2 text-sm text-green-700">Created successfully.</div> : null;
}
