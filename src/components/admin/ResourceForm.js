'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { getResource, slugify } from '@/lib/resources';
import { api } from './api';
import { toast } from '@/components/Toaster';
import { Field } from './fields';
import { Icon, StatusPill, btnPrimary, btnSecondary, card } from './ui';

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
      .catch((e) => {
        setMsg({ type: 'error', text: e.message });
        toast.error(e.message);
      });
  }, [resource, id, isNew, config]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  if (!config) return <p>Unknown section.</p>;
  if (!doc) return <p className="text-sm text-slate-600">{msg?.text || 'Loading…'}</p>;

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
        toast.success(
          item.status === 'published'
            ? statusOverride === 'published' && doc.status !== 'published'
              ? 'Published. It is now live on the website.'
              : 'Saved & live on the website.'
            : statusOverride === 'draft' && doc.status === 'published'
              ? 'Unpublished. It is hidden from the website now.'
              : 'Saved as draft.',
        );
      }
    } catch (e) {
      toast.error(e.message || 'Could not save. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!confirm(`Delete this ${config.singular.toLowerCase()}? This cannot be undone.`)) return;
    try {
      await api(`/api/admin/${resource}/${id}`, { method: 'DELETE' });
    } catch (e) {
      toast.error(e.message || 'Could not delete. Please try again.');
      return;
    }
    setDirty(false);
    toast.success(`${config.singular} deleted.`);
    router.push(`/admin/${resource}`);
  }

  const liveUrl = !isNew && config.publicPath && doc.slug && (!hasStatus || doc.status === 'published') ? config.publicPath(doc) : null;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
      className="space-y-5"
    >
      {/* Sticky header */}
      <div className="sticky top-14 z-10 -mx-4 border-b border-blue-100/70 bg-[#f3f7ff]/85 px-4 py-3 backdrop-blur-xl md:-mx-8 md:px-8 lg:top-0">
        <div className="flex flex-wrap items-center gap-3">
          <Link href={`/admin/${resource}`} aria-label={`Back to ${config.label}`} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-blue-100 bg-white text-slate-600 shadow-sm transition hover:text-blue-700">
            <Icon name="back" />
          </Link>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-slate-500">
              <Link href={`/admin/${resource}`} className="hover:text-blue-700">
                {config.label}
              </Link>{' '}
              / {isNew ? 'New' : 'Edit'}
            </p>
            <h1 className="flex items-center gap-2.5 truncate text-xl font-bold tracking-tight text-slate-900">
              <span className="truncate">{isNew ? `New ${config.singular.toLowerCase()}` : title || config.singular}</span>
              {hasStatus && !isNew && <StatusPill value={doc.status} />}
              {dirty && <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700 ring-1 ring-inset ring-amber-200">Unsaved</span>}
            </h1>
          </div>
          {liveUrl && (
            <a href={liveUrl} target="_blank" className={btnSecondary}>
              <Icon name="open" /> <span className="hidden sm:inline">View on website</span>
            </a>
          )}
          {hasStatus ? (
            <>
              <button type="button" disabled={saving} onClick={() => save('draft')} className={btnSecondary}>
                {doc.status === 'published' && !isNew ? 'Unpublish' : 'Save draft'}
              </button>
              <button type="button" disabled={saving} onClick={() => save('published')} className={btnPrimary}>
                {saving ? 'Saving…' : doc.status === 'published' && !isNew ? 'Update' : 'Publish'}
              </button>
            </>
          ) : (
            <button type="submit" disabled={saving} className={btnPrimary}>
              {saving ? 'Saving…' : 'Save'}
            </button>
          )}
        </div>
      </div>

      <SavedNotice published={doc.status === 'published'} />

      <div className={`grid gap-5 ${side.length ? 'lg:grid-cols-[1fr_320px]' : ''}`}>
        <section className={`${card} min-w-0`}>
          <header className="flex items-center gap-3 border-b border-blue-100/70 px-6 py-4">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-50 to-indigo-100 text-blue-600">
              <Icon name="doc" />
            </span>
            <div>
              <h2 className="font-semibold text-slate-900">{config.singular} details</h2>
              <p className="text-xs text-slate-600">Fields marked * are required.</p>
            </div>
          </header>
          <div className="space-y-6 p-6">
            {main.map((f) =>
              f.type === 'slug' ? (
                <div key={f.name}>
                  <label className="mb-1.5 block text-sm font-semibold text-slate-700">{f.label}</label>
                  <div className="flex items-center overflow-hidden rounded-xl border border-slate-200 bg-white text-sm transition focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/10">
                    <span className="flex items-center gap-1.5 self-stretch border-r border-slate-200 bg-slate-50 px-3 text-slate-600">
                      <Icon name="link" className="h-3.5 w-3.5" />
                      {config.publicPath ? config.publicPath({ slug: '' }) : '/'}
                    </span>
                    <input
                      className="flex-1 bg-transparent px-3 py-2.5 text-slate-900 outline-none placeholder:text-slate-400"
                      value={doc.slug || ''}
                      placeholder={slugify(doc[f.from] || '') || 'auto-generated'}
                      onChange={(e) => set('slug', e.target.value)}
                      onBlur={(e) => set('slug', slugify(e.target.value))}
                    />
                  </div>
                  <p className="mt-1.5 text-xs text-slate-600">{f.help || 'Leave blank to create it from the name automatically.'}</p>
                </div>
              ) : (
                <Field key={f.name} field={f} value={doc[f.name]} doc={doc} onChange={(v) => set(f.name, v)} />
              ),
            )}
          </div>
        </section>

        {side.length > 0 && (
          <aside className="space-y-5 self-start lg:sticky lg:top-24">
            <section className={card}>
              <header className="flex items-center gap-3 border-b border-blue-100/70 px-5 py-4">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-50 to-indigo-100 text-blue-600">
                  <Icon name="settings" />
                </span>
                <h2 className="font-semibold text-slate-900">{hasStatus ? 'Publishing' : 'Options'}</h2>
              </header>
              <div className="space-y-5 p-5">
                {side.map((f) => (
                  <Field key={f.name} field={f} value={doc[f.name]} doc={doc} onChange={(v) => set(f.name, v)} />
                ))}
              </div>
            </section>
            {!isNew && (
              <section className={`${card} space-y-3 p-5 text-xs text-slate-600`}>
                <p className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5">
                    <Icon name="clock" className="h-3.5 w-3.5" /> Created
                  </span>
                  <span className="font-medium text-slate-700">{new Date(doc.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</span>
                </p>
                <p className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5">
                    <Icon name="edit" className="h-3.5 w-3.5" /> Last updated
                  </span>
                  <span className="font-medium text-slate-700">{new Date(doc.updatedAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</span>
                </p>
                <button type="button" onClick={remove} className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50/60 px-3 py-2.5 text-sm font-medium text-rose-600 transition hover:bg-rose-100">
                  <Icon name="trash" /> Delete {config.singular.toLowerCase()}
                </button>
              </section>
            )}
          </aside>
        )}
      </div>
    </form>
  );
}

/** After "create", the page reloads on the new item's URL with ?saved=1. */
function SavedNotice({ published }) {
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('saved')) {
      toast.success(published ? 'Created and published. It is now live on the website.' : 'Created and saved as draft.');
      window.history.replaceState(null, '', window.location.pathname);
    }
  }, [published]);
  return null;
}
