'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api, formatDate } from './api';

export default function Dashboard() {
  const [s, setS] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    api('/api/admin/stats').then(setS).catch((e) => setError(e.message));
  }, []);
  if (error) return <p className="text-red-600">{error}</p>;
  if (!s) return <p className="text-sm text-zinc-500">Loading…</p>;

  const cards = [
    { label: 'New enquiries', value: s.newLeads, href: '/admin/leads', accent: true },
    { label: 'Total enquiries', value: s.leads, href: '/admin/leads' },
    { label: 'Products live', value: `${s.published} / ${s.products}`, href: '/admin/products' },
    { label: 'Services', value: s.services, href: '/admin/services' },
    { label: 'Blog posts', value: s.posts, href: '/admin/posts' },
  ];
  return (
    <div>
      <h1 className="mb-5 text-xl font-semibold">Dashboard</h1>
      {!s.hasRecoveryCode && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm">
          <span>
            <strong>Set up a recovery code.</strong> Without it you can&apos;t reset the admin password yourself if you forget it.
          </span>
          <Link href="/admin/settings?tab=password" className="rounded-md bg-amber-500 px-3 py-1.5 font-semibold text-black hover:bg-amber-400">
            Set it up
          </Link>
        </div>
      )}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className={`rounded-lg border p-4 hover:shadow-sm ${c.accent ? 'border-amber-300 bg-amber-50' : 'bg-white'}`}>
            <p className="text-xs text-zinc-500">{c.label}</p>
            <p className="mt-1 text-2xl font-semibold">{c.value}</p>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_320px]">
        <div className="rounded-lg border bg-white">
          <div className="flex items-center justify-between border-b px-4 py-3">
            <h2 className="font-semibold">Latest enquiries</h2>
            <Link href="/admin/leads" className="text-xs text-amber-700 hover:underline">
              View all
            </Link>
          </div>
          {s.recentLeads.length === 0 && <p className="px-4 py-6 text-sm text-zinc-500">No enquiries yet. They will appear here when someone fills the quote form.</p>}
          <ul>
            {s.recentLeads.map((l) => (
              <li key={l._id} className="border-b last:border-0">
                <Link href={`/admin/leads/${l._id}`} className="flex items-center gap-3 px-4 py-3 text-sm hover:bg-zinc-50">
                  <span className="flex-1">
                    <span className="font-medium">{l.name}</span> <span className="text-zinc-500">· {l.phone}</span>
                    <span className="block truncate text-xs text-zinc-500">{l.service || l.message}</span>
                  </span>
                  {l.attachment?.path && <span title="Has drawing">📎</span>}
                  <span className="text-xs text-zinc-500">{formatDate(l.createdAt)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="space-y-2 rounded-lg border bg-white p-4 text-sm">
          <h2 className="mb-2 font-semibold">Quick actions</h2>
          <Link className="block rounded-md bg-amber-500 px-3 py-2 text-center font-semibold text-black hover:bg-amber-400" href="/admin/products/new">
            + Add product
          </Link>
          <Link className="block rounded-md border px-3 py-2 text-center hover:bg-zinc-50" href="/admin/posts/new">
            + Write blog post
          </Link>
          <Link className="block rounded-md border px-3 py-2 text-center hover:bg-zinc-50" href="/admin/gallery/new">
            + Add gallery photo
          </Link>
          <Link className="block rounded-md border px-3 py-2 text-center hover:bg-zinc-50" href="/admin/settings">
            Edit contact & homepage
          </Link>
          <a className="block rounded-md border px-3 py-2 text-center hover:bg-zinc-50" href="/" target="_blank">
            Open website ↗
          </a>
        </div>
      </div>
    </div>
  );
}
