'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { getResource, LEAD_STATUS_OPTIONS, STATUS_OPTIONS } from '@/lib/resources';
import { api, formatDate } from './api';
import { toast } from '@/components/Toaster';
import { Icon, StatusPill, btnPrimary, card } from './ui';

const SUBTITLE = {
  leads: 'Quote requests and messages from the website.',
  products: 'Parts and components shown on the Products page.',
  categories: 'Groups that organise your products.',
  services: 'Machining services listed on the website.',
  machines: 'Machines shown on the Capabilities page.',
  industries: 'Industries you work for.',
  gallery: 'Photos shown in the Gallery.',
  posts: 'Articles shown on the Blog.',
  testimonials: 'What your customers say about you.',
  faqs: 'Questions and answers shown on the website.',
};

function Cell({ name, item, config }) {
  const v = item[name];
  const field = config.fields.find((f) => f.name === name);
  if (name === 'createdAt' || field?.type === 'date') {
    return (
      <span className="inline-flex items-center gap-1.5 text-slate-600">
        <Icon name="clock" className="h-3.5 w-3.5 text-slate-500" />
        {formatDate(v)}
      </span>
    );
  }
  if (field?.type === 'status' || name === 'leadStatus') return <StatusPill value={v} />;
  if (field?.type === 'boolean') {
    return v ? (
      <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 ring-1 ring-inset ring-blue-200">
        <Icon name="star" className="h-3 w-3 fill-current" /> Yes
      </span>
    ) : (
      <span className="text-slate-300">—</span>
    );
  }
  if (field?.type === 'ref') {
    const label = v ? v[getResource(field.ref).titleField] : null;
    return label ? <span className="rounded-lg bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600">{label}</span> : <span className="text-slate-300">—</span>;
  }
  return <span className="text-slate-600">{v ?? '—'}</span>;
}

export default function ResourceList() {
  const { resource } = useParams();
  const config = getResource(resource);
  const [data, setData] = useState(null);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    const sp = new URLSearchParams({ page: String(page), limit: '25' });
    if (q) sp.set('q', q);
    if (status) sp.set('status', status);
    api(`/api/admin/${resource}?${sp}`)
      .then((d) => {
        setData(d);
        setError('');
      })
      .catch((e) => {
        setError(e.message);
        toast.error(e.message);
      });
  }, [resource, q, status, page]);

  useEffect(() => {
    const t = setTimeout(load, q ? 300 : 0);
    return () => clearTimeout(t);
  }, [load, q]);

  if (!config) return <p>Unknown section.</p>;
  const statusOptions = resource === 'leads' ? LEAD_STATUS_OPTIONS : config.fields.some((f) => f.type === 'status') ? STATUS_OPTIONS : null;
  const imgOf = (item) => {
    const v = config.imageField ? item[config.imageField] : null;
    const img = Array.isArray(v) ? v[0] : v;
    return img?.thumb || img?.url;
  };

  async function quickToggle(item) {
    const next = item.status === 'published' ? 'draft' : 'published';
    try {
      await api(`/api/admin/${resource}/${item._id}`, { method: 'PUT', body: { status: next } });
      toast.success(next === 'published' ? `"${item[config.titleField]}" is now live on the website.` : `"${item[config.titleField]}" is hidden from the website now.`);
    } catch (e) {
      toast.error(e.message || 'Could not update. Please try again.');
    }
    load();
  }

  async function remove(item) {
    if (!confirm(`Delete "${item[config.titleField]}"? This cannot be undone.`)) return;
    try {
      await api(`/api/admin/${resource}/${item._id}`, { method: 'DELETE' });
      toast.success(`"${item[config.titleField] || config.singular}" deleted.`);
    } catch (e) {
      toast.error(e.message || 'Could not delete. Please try again.');
    }
    load();
  }

  const pages = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1;
  const from = data && data.total ? (page - 1) * data.limit + 1 : 0;
  const to = data ? Math.min(page * data.limit, data.total) : 0;
  const colCount = config.columns.length + 2;
  const subPath = (item) => (resource === 'leads' ? item.phone : item.slug && config.publicPath ? config.publicPath(item) : null);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-3 text-2xl font-bold tracking-tight text-slate-900">
            {config.label}
            {data && <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-sm font-semibold text-blue-700">{data.total}</span>}
          </h1>
          <p className="mt-1 text-sm text-slate-600">{SUBTITLE[resource] || `Manage your ${config.label.toLowerCase()}.`}</p>
        </div>
        {!config.noCreate && (
          <Link href={`/admin/${resource}/new`} className={btnPrimary}>
            <Icon name="plus" strokeWidth={2.4} /> Add {config.singular.toLowerCase()}
          </Link>
        )}
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        <label className="relative min-w-56 flex-1 sm:max-w-xs">
          <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-500">
            <Icon name="search" />
          </span>
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            placeholder={`Search ${config.label.toLowerCase()}…`}
            className="w-full rounded-xl border border-blue-100 bg-white/90 py-2.5 pl-9 pr-3 text-sm text-slate-800 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
          />
        </label>
        {statusOptions && (
          <div className="flex max-w-full gap-1 overflow-x-auto rounded-xl border border-blue-100 bg-white/90 p-1 shadow-sm">
            {[{ value: '', label: 'All' }, ...statusOptions].map((o) => (
              <button
                key={o.value || 'all'}
                type="button"
                onClick={() => {
                  setStatus(o.value);
                  setPage(1);
                }}
                className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                  status === o.value ? 'bg-gradient-to-r from-blue-600 to-indigo-500 text-white shadow-sm shadow-blue-600/25' : 'text-slate-600 hover:bg-blue-50 hover:text-blue-700'
                }`}
              >
                {o.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-inset ring-red-200">{error}</p>}

      {/* Table */}
      <div className={`${card} overflow-hidden`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-blue-100 bg-gradient-to-r from-blue-50/80 via-indigo-50/40 to-white text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                <th className="px-5 py-3.5">{config.fields.find((f) => f.name === config.titleField)?.label || 'Title'}</th>
                {config.columns.map((c) => (
                  <th key={c} className="whitespace-nowrap px-5 py-3.5">
                    {c === 'createdAt' ? 'Received' : config.fields.find((f) => f.name === c)?.label || c}
                  </th>
                ))}
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {!data &&
                [0, 1, 2, 3].map((i) => (
                  <tr key={i}>
                    <td colSpan={colCount} className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <span className="h-11 w-11 animate-pulse rounded-xl bg-blue-100/60" />
                        <span className="h-3 w-48 animate-pulse rounded bg-blue-100/60" />
                      </div>
                    </td>
                  </tr>
                ))}
              {data?.items.length === 0 && (
                <tr>
                  <td colSpan={colCount} className="px-5 py-16 text-center">
                    <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-100 text-blue-500">
                      <Icon name={q || status ? 'search' : 'inbox'} className="h-6 w-6" />
                    </span>
                    <p className="mt-4 font-semibold text-slate-800">{q || status ? 'Nothing matches your search' : `No ${config.label.toLowerCase()} yet`}</p>
                    <p className="mt-1 text-sm text-slate-600">{q || status ? 'Try a different word or filter.' : 'When you add one, it will show up here.'}</p>
                    {!config.noCreate && !q && !status && (
                      <Link href={`/admin/${resource}/new`} className={`${btnPrimary} mt-5`}>
                        <Icon name="plus" strokeWidth={2.4} /> Add the first one
                      </Link>
                    )}
                  </td>
                </tr>
              )}
              {data?.items.map((item) => {
                const href = `/admin/${resource}/${item._id}`;
                const img = imgOf(item);
                const sub = subPath(item);
                return (
                  <tr key={item._id} className="group transition hover:bg-blue-50/40">
                    <td className="px-5 py-3">
                      <Link href={href} className="flex items-center gap-3.5">
                        {config.imageField &&
                          (img ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={img} alt="" className="h-11 w-11 shrink-0 rounded-xl object-cover ring-1 ring-slate-200 transition group-hover:ring-blue-200" />
                          ) : (
                            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-50 to-indigo-100 text-blue-400 ring-1 ring-blue-100">
                              <Icon name="image" className="h-5 w-5" />
                            </span>
                          ))}
                        <span className="min-w-0">
                          <span className="block truncate font-semibold text-slate-800 transition group-hover:text-blue-700">{item[config.titleField] || '(untitled)'}</span>
                          {sub && <span className="block truncate text-xs text-slate-500">{sub}</span>}
                        </span>
                      </Link>
                    </td>
                    {config.columns.map((c) => (
                      <td key={c} className="whitespace-nowrap px-5 py-3">
                        <Cell name={c} item={item} config={config} />
                      </td>
                    ))}
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-1.5">
                        {item.status && (
                          <ActionBtn
                            onClick={() => quickToggle(item)}
                            icon={item.status === 'published' ? 'eyeOff' : 'eye'}
                            label={item.status === 'published' ? 'Unpublish (hide from website)' : 'Publish (show on website)'}
                            tone={item.status === 'published' ? 'slate' : 'green'}
                          />
                        )}
                        <ActionLink href={href} icon={resource === 'leads' ? 'open' : 'edit'} label={resource === 'leads' ? 'Open' : 'Edit'} />
                        <ActionBtn onClick={() => remove(item)} icon="trash" label="Delete" tone="red" />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {data && data.total > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-blue-100 bg-blue-50/30 px-5 py-3 text-sm text-slate-600">
            <span>
              Showing <b className="font-semibold text-slate-700">{from}</b>–<b className="font-semibold text-slate-700">{to}</b> of{' '}
              <b className="font-semibold text-slate-700">{data.total}</b>
            </span>
            {pages > 1 && (
              <div className="flex items-center gap-1.5">
                <button disabled={page <= 1} onClick={() => setPage(page - 1)} aria-label="Previous page" className="flex h-8 w-8 items-center justify-center rounded-lg border border-blue-100 bg-white text-slate-600 transition hover:text-blue-700 disabled:opacity-40">
                  <Icon name="chevL" />
                </button>
                <span className="px-2 font-medium text-slate-700">
                  {page} / {pages}
                </span>
                <button disabled={page >= pages} onClick={() => setPage(page + 1)} aria-label="Next page" className="flex h-8 w-8 items-center justify-center rounded-lg border border-blue-100 bg-white text-slate-600 transition hover:text-blue-700 disabled:opacity-40">
                  <Icon name="chevR" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

const TONE = {
  blue: 'text-blue-600 hover:bg-blue-50 hover:ring-blue-200',
  green: 'text-emerald-600 hover:bg-emerald-50 hover:ring-emerald-200',
  slate: 'text-slate-600 hover:bg-slate-100 hover:ring-slate-200',
  red: 'text-rose-500 hover:bg-rose-50 hover:ring-rose-200',
};
const actionCls = (tone) =>
  `group/btn relative flex h-8 w-8 items-center justify-center rounded-lg ring-1 ring-inset ring-transparent transition ${TONE[tone]}`;

function Tip({ label }) {
  return (
    <span className="pointer-events-none absolute -top-1 left-1/2 z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-md bg-slate-900 px-2 py-1 text-[11px] font-medium text-white opacity-0 shadow-lg transition group-hover/btn:opacity-100">
      {label}
    </span>
  );
}

function ActionBtn({ onClick, icon, label, tone = 'blue' }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} className={actionCls(tone)}>
      <Icon name={icon} />
      <Tip label={label} />
    </button>
  );
}

function ActionLink({ href, icon, label }) {
  return (
    <Link href={href} aria-label={label} className={actionCls('blue')}>
      <Icon name={icon} />
      <Tip label={label} />
    </Link>
  );
}
