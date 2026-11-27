'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { getResource, LEAD_STATUS_OPTIONS, STATUS_OPTIONS } from '@/lib/resources';
import { api, formatDate } from './api';
import { toast } from '@/components/Toaster';

const BADGE = {
  published: 'bg-green-100 text-green-800',
  draft: 'bg-zinc-200 text-zinc-700',
  new: 'bg-amber-100 text-amber-800',
  contacted: 'bg-blue-100 text-blue-800',
  quoted: 'bg-indigo-100 text-indigo-800',
  won: 'bg-green-100 text-green-800',
  lost: 'bg-zinc-200 text-zinc-600',
};

function Cell({ name, item, config }) {
  const v = item[name];
  const field = config.fields.find((f) => f.name === name);
  if (name === 'createdAt' || field?.type === 'date') return <span className="text-zinc-600">{formatDate(v)}</span>;
  if (field?.type === 'status' || name === 'leadStatus') {
    return <span className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${BADGE[v] || 'bg-zinc-100'}`}>{v || '—'}</span>;
  }
  if (field?.type === 'boolean') return v ? <span className="text-amber-600">★ Yes</span> : <span className="text-zinc-400">—</span>;
  if (field?.type === 'ref') return <span>{v ? v[getResource(field.ref).titleField] : '—'}</span>;
  return <span>{v ?? '—'}</span>;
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
      .then(setData)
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

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <h1 className="flex-1 text-xl font-semibold">
          {config.label} {data && <span className="text-sm font-normal text-zinc-500">({data.total})</span>}
        </h1>
        {!config.noCreate && (
          <Link href={`/admin/${resource}/new`} className="rounded-md bg-amber-500 px-4 py-2 text-sm font-semibold text-black hover:bg-amber-400">
            + Add {config.singular.toLowerCase()}
          </Link>
        )}
      </div>

      <div className="mb-3 flex flex-wrap gap-2">
        <input
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(1);
          }}
          placeholder="Search…"
          className="w-64 rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-amber-500"
        />
        {statusOptions && (
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm"
          >
            <option value="">All</option>
            {statusOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        )}
      </div>

      {error && <p className="mb-3 rounded-md bg-red-50 px-4 py-2 text-sm text-red-700">{error}</p>}

      <div className="overflow-x-auto rounded-lg border bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-zinc-50 text-xs uppercase text-zinc-500">
            <tr>
              <th className="px-4 py-3">{config.fields.find((f) => f.name === config.titleField)?.label || 'Title'}</th>
              {config.columns.map((c) => (
                <th key={c} className="px-4 py-3">
                  {c === 'createdAt' ? 'Received' : config.fields.find((f) => f.name === c)?.label || c}
                </th>
              ))}
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {!data && (
              <tr>
                <td colSpan={9} className="px-4 py-8 text-center text-zinc-500">
                  Loading…
                </td>
              </tr>
            )}
            {data?.items.length === 0 && (
              <tr>
                <td colSpan={9} className="px-4 py-10 text-center text-zinc-500">
                  Nothing here yet.{' '}
                  {!config.noCreate && (
                    <Link className="text-amber-700 underline" href={`/admin/${resource}/new`}>
                      Add the first one
                    </Link>
                  )}
                </td>
              </tr>
            )}
            {data?.items.map((item) => (
              <tr key={item._id} className="border-b last:border-0 hover:bg-zinc-50/60">
                <td className="px-4 py-2.5">
                  <Link href={`/admin/${resource}/${item._id}`} className="flex items-center gap-3 font-medium hover:text-amber-700">
                    {config.imageField &&
                      (imgOf(item) ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={imgOf(item)} alt="" className="h-10 w-10 rounded object-cover" />
                      ) : (
                        <span className="h-10 w-10 rounded bg-zinc-100" />
                      ))}
                    <span>{item[config.titleField] || '(untitled)'}</span>
                  </Link>
                </td>
                {config.columns.map((c) => (
                  <td key={c} className="px-4 py-2.5">
                    <Cell name={c} item={item} config={config} />
                  </td>
                ))}
                <td className="whitespace-nowrap px-4 py-2.5 text-right text-xs">
                  {item.status && (
                    <button onClick={() => quickToggle(item)} className="mr-3 text-zinc-600 hover:text-zinc-900">
                      {item.status === 'published' ? 'Unpublish' : 'Publish'}
                    </button>
                  )}
                  <Link href={`/admin/${resource}/${item._id}`} className="mr-3 text-amber-700 hover:underline">
                    {resource === 'leads' ? 'Open' : 'Edit'}
                  </Link>
                  <button onClick={() => remove(item)} className="text-red-600 hover:underline">
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pages > 1 && (
        <div className="mt-4 flex items-center justify-end gap-2 text-sm">
          <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="rounded border bg-white px-3 py-1 disabled:opacity-40">
            Prev
          </button>
          <span>
            {page} / {pages}
          </span>
          <button disabled={page >= pages} onClick={() => setPage(page + 1)} className="rounded border bg-white px-3 py-1 disabled:opacity-40">
            Next
          </button>
        </div>
      )}
    </div>
  );
}
