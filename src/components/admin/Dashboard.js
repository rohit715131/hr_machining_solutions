'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from './api';
import { toast } from '@/components/Toaster';

/* ---------- small helpers ---------- */

const ICONS = {
  inbox: 'M3 13h5l1.5 3h5L16 13h5M5 5h14l2 8v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-6l2-8z',
  chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  box: 'M21 8l-9-5-9 5 9 5 9-5zM3 8v8l9 5 9-5V8M12 13v8',
  pen: 'M4 20h4L19 9l-4-4L4 16v4zM14 6l4 4',
  plus: 'M12 5v14M5 12h14',
  image: 'M4 5h16v14H4zM4 15l4-4 4 4 3-3 5 5M15 9.5a1 1 0 1 0 0-.01',
  settings: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
  globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18',
  phone: 'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z',
  chat: 'M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l2.1-5.4A8.4 8.4 0 1 1 21 11.5z',
  clip: 'M21 11l-8.5 8.5a5 5 0 0 1-7-7L14 4a3.5 3.5 0 0 1 5 5l-8.5 8.5a2 2 0 0 1-3-3L15 7',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  wrench: 'M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4 2.5-2.5z',
  tag: 'M3 12V4h8l10 10-8 8L3 12zM7.5 7.5h.01',
  cog: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1',
  factory: 'M3 21V10l6 4V10l6 4V6l6 4v11H3zM7 17h2M12 17h2M17 17h2',
  quote: 'M7 7h4v6H5V9a2 2 0 0 1 2-2zM15 7h4v6h-6V9a2 2 0 0 1 2-2zM5 13c0 2.5 1 4 3 4M13 13c0 2.5 1 4 3 4',
  help: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.7M12 17h.01',
  shield: 'M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6l8-3z',
};

function Icon({ name, className = 'h-5 w-5', strokeWidth = 1.8 }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={ICONS[name]} />
    </svg>
  );
}

const STATUS = [
  { key: 'new', label: 'New', bar: 'bg-blue-600', pill: 'bg-blue-100 text-blue-800' },
  { key: 'contacted', label: 'Contacted', bar: 'bg-cyan-500', pill: 'bg-cyan-100 text-cyan-800' },
  { key: 'quoted', label: 'Quoted', bar: 'bg-violet-500', pill: 'bg-violet-100 text-violet-800' },
  { key: 'won', label: 'Won', bar: 'bg-emerald-500', pill: 'bg-emerald-100 text-emerald-800' },
  { key: 'lost', label: 'Lost', bar: 'bg-slate-400', pill: 'bg-slate-200 text-slate-600' },
];
const statusOf = (k) => STATUS.find((s) => s.key === k) || STATUS[0];

function greeting() {
  const h = Number(new Date().toLocaleString('en-IN', { hour: 'numeric', hour12: false, timeZone: 'Asia/Kolkata' }));
  return h < 5 ? 'Hello' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

function timeAgo(v) {
  const s = Math.max(0, (Date.now() - new Date(v).getTime()) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} hr ago`;
  if (s < 7 * 86400) return `${Math.floor(s / 86400)} day${s < 2 * 86400 ? '' : 's'} ago`;
  return new Date(v).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
}

const initials = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('') || '?';

const AVATAR = ['bg-indigo-100 text-indigo-800', 'bg-sky-100 text-sky-800', 'bg-emerald-100 text-emerald-800', 'bg-rose-100 text-rose-800', 'bg-violet-100 text-violet-800'];
const avatarColor = (name = '') => AVATAR[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % AVATAR.length];

const digits = (p = '') => String(p).replace(/[^\d+]/g, '');
const waNumber = (p = '') => {
  const d = String(p).replace(/\D/g, '');
  return d.length === 10 ? `91${d}` : d;
};

const card = 'rounded-2xl border border-blue-100/80 bg-white/90 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-12px_rgba(37,99,235,0.12)] backdrop-blur';

/* ---------- page ---------- */

export default function Dashboard() {
  const [s, setS] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    api('/api/admin/stats')
      .then(setS)
      .catch((e) => {
        setError(e.message);
        toast.error(e.message);
      });
  }, []);

  if (error) return <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>;
  if (!s) return <DashboardSkeleton />;

  const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' });
  const diff = s.leadsWeek - s.leadsPrevWeek;
  const livePct = s.products ? Math.round((s.published / s.products) * 100) : 0;
  const won = s.status?.won || 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-slate-600">{today}</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">{greeting()} 👋</h1>
          <p className="mt-1 text-sm text-slate-600">Here&apos;s what&apos;s happening on your website.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href="/" target="_blank" className="inline-flex items-center gap-2 rounded-xl border border-blue-100 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition hover:border-blue-200 hover:text-blue-700">
            <Icon name="globe" className="h-4 w-4" /> View website
          </a>
          <Link href="/admin/products/new" className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-500 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-600/25 transition hover:brightness-110">
            <Icon name="plus" className="h-4 w-4" strokeWidth={2.4} /> Add product
          </Link>
        </div>
      </div>

      {/* Recovery code reminder */}
      {!s.hasRecoveryCode && (
        <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-blue-200 bg-gradient-to-r from-blue-50 via-indigo-50 to-white px-5 py-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600/10 text-blue-700">
            <Icon name="shield" />
          </span>
          <div className="min-w-0 flex-1 text-sm">
            <p className="font-semibold text-slate-900">Set up a recovery code</p>
            <p className="text-slate-600">Without it you can&apos;t reset the admin password yourself if you forget it.</p>
          </div>
          <Link href="/admin/settings?tab=password" className="rounded-xl bg-gradient-to-r from-blue-600 to-indigo-500 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition hover:brightness-110">
            Set it up
          </Link>
        </div>
      )}

      {/* KPI cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Link
          href="/admin/leads"
          className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600 via-blue-600 to-indigo-600 p-5 text-white shadow-lg shadow-blue-600/25 transition hover:-translate-y-0.5"
        >
          <span aria-hidden className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-white/20 blur-2xl" />
          <div className="relative flex items-start justify-between">
            <p className="text-sm text-blue-100">New enquiries</p>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20 text-white ring-1 ring-white/30">
              <Icon name="inbox" className="h-[18px] w-[18px]" />
            </span>
          </div>
          <p className="relative mt-3 text-4xl font-bold tracking-tight">{s.newLeads}</p>
          <p className="relative mt-2 flex items-center gap-1 text-xs text-blue-100">
            {s.newLeads ? 'Waiting for your reply' : 'All caught up'}
            <Icon name="arrow" className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
          </p>
        </Link>

        <Kpi href="/admin/leads" label="Enquiries this week" value={s.leadsWeek} icon="chart" tint="bg-cyan-50 text-cyan-600">
          <Trend diff={diff} />
          <span className="text-slate-500">vs last week · {s.leads} total</span>
        </Kpi>

        <Kpi href="/admin/products" label="Products live" value={`${s.published}/${s.products}`} icon="box" tint="bg-emerald-50 text-emerald-600">
          <span className="flex w-full items-center gap-2">
            <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-emerald-50">
              <span className="block h-full rounded-full bg-emerald-500" style={{ width: `${livePct}%` }} />
            </span>
            <span className="text-slate-600">{livePct}%</span>
          </span>
        </Kpi>

        <Kpi href="/admin/posts" label="Blog posts" value={s.posts} icon="pen" tint="bg-violet-50 text-violet-600">
          <span className="text-slate-600">{s.drafts ? `${s.drafts} draft${s.drafts === 1 ? '' : 's'} waiting to publish` : 'No drafts pending'}</span>
        </Kpi>
      </div>

      {/* Chart + pipeline */}
      <div className="grid gap-4 lg:grid-cols-3">
        <section className={`${card} p-5 lg:col-span-2`}>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="font-semibold text-slate-900">Enquiries</h2>
              <p className="text-xs text-slate-600">Last 14 days</p>
            </div>
            <p className="text-right">
              <span className="text-2xl font-bold tracking-tight text-slate-900">{s.trend.reduce((a, d) => a + d.n, 0)}</span>
              <span className="ml-1 text-xs text-slate-600">received</span>
            </p>
          </div>
          <TrendChart data={s.trend} />
        </section>

        <section className={`${card} p-5`}>
          <div className="flex items-start justify-between">
            <div>
              <h2 className="font-semibold text-slate-900">Enquiry pipeline</h2>
              <p className="text-xs text-slate-600">{won ? `${won} won so far` : 'Update status from each enquiry'}</p>
            </div>
            <Link href="/admin/leads" className="text-xs font-medium text-blue-700 hover:underline">
              Manage
            </Link>
          </div>
          <ul className="mt-5 space-y-4">
            {STATUS.map((st) => {
              const n = s.status?.[st.key] || 0;
              const pct = s.leads ? (n / s.leads) * 100 : 0;
              return (
                <li key={st.key}>
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 text-slate-700">
                      <span className={`h-2 w-2 rounded-full ${st.bar}`} />
                      {st.label}
                    </span>
                    <span className="font-semibold text-slate-900">{n}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-blue-50">
                    <div className={`h-full rounded-full ${st.bar} transition-all duration-700`} style={{ width: `${Math.max(pct, n ? 4 : 0)}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      {/* Latest enquiries + side */}
      <div className="grid gap-4 lg:grid-cols-3">
        <section className={`${card} overflow-hidden lg:col-span-2`}>
          <div className="flex items-center justify-between px-5 py-4">
            <div>
              <h2 className="font-semibold text-slate-900">Latest enquiries</h2>
              <p className="text-xs text-slate-600">Call or WhatsApp straight from here</p>
            </div>
            <Link href="/admin/leads" className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-blue-700 hover:bg-blue-50">
              View all <Icon name="arrow" className="h-3.5 w-3.5" />
            </Link>
          </div>
          {s.recentLeads.length === 0 ? (
            <div className="border-t border-slate-100 px-5 py-12 text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-400">
                <Icon name="inbox" />
              </span>
              <p className="mt-3 text-sm font-medium text-slate-700">No enquiries yet</p>
              <p className="text-xs text-slate-600">They will appear here when someone fills the quote form.</p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100 border-t border-slate-100">
              {s.recentLeads.map((l) => {
                const st = statusOf(l.leadStatus);
                return (
                  <li key={l._id} className="group flex items-center gap-3 px-5 py-3.5 transition hover:bg-blue-50/50">
                    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold ${avatarColor(l.name)}`}>{initials(l.name)}</span>
                    <Link href={`/admin/leads/${l._id}`} className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-slate-900 group-hover:text-blue-700">{l.name}</span>
                        <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${st.pill}`}>{st.label}</span>
                        {l.attachment?.path && (
                          <span title="Drawing attached" className="inline-flex items-center gap-0.5 text-[11px] text-slate-600">
                            <Icon name="clip" className="h-3.5 w-3.5" /> Drawing
                          </span>
                        )}
                      </span>
                      <span className="mt-0.5 block truncate text-xs text-slate-600">
                        {l.service || l.message || 'General enquiry'} · {l.phone}
                      </span>
                    </Link>
                    <span className="hidden shrink-0 text-xs text-slate-500 sm:block">{timeAgo(l.createdAt)}</span>
                    <span className="flex shrink-0 gap-1">
                      <a href={`tel:${digits(l.phone)}`} title={`Call ${l.name}`} className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-slate-300 hover:bg-white hover:text-slate-900">
                        <Icon name="phone" className="h-4 w-4" />
                      </a>
                      <a
                        href={`https://wa.me/${waNumber(l.phone)}`}
                        target="_blank"
                        rel="noopener"
                        title={`WhatsApp ${l.name}`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 transition hover:bg-emerald-100"
                      >
                        <Icon name="chat" className="h-4 w-4" />
                      </a>
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <div className="space-y-4">
          <section className={`${card} p-5`}>
            <h2 className="font-semibold text-slate-900">Quick actions</h2>
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <Action href="/admin/products/new" icon="box" label="Add product" tint="bg-blue-50 text-blue-700" />
              <Action href="/admin/posts/new" icon="pen" label="Write blog" tint="bg-violet-50 text-violet-700" />
              <Action href="/admin/gallery/new" icon="image" label="Add photo" tint="bg-sky-50 text-sky-700" />
              <Action href="/admin/settings" icon="settings" label="Settings" tint="bg-slate-100 text-slate-700" />
            </div>
          </section>

          <Checklist items={s.checklist} />
        </div>
      </div>

      {/* Content overview */}
      <section className={`${card} p-5`}>
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-slate-900">Website content</h2>
          <p className="text-xs text-slate-600">Click to manage</p>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {[
            ['Services', s.services, '/admin/services', 'wrench'],
            ['Categories', s.content.categories, '/admin/categories', 'tag'],
            ['Machines', s.content.machines, '/admin/machines', 'cog'],
            ['Industries', s.content.industries, '/admin/industries', 'factory'],
            ['Gallery', s.content.gallery, '/admin/gallery', 'image'],
            ['Testimonials', s.content.testimonials, '/admin/testimonials', 'quote'],
            ['FAQs', s.content.faqs, '/admin/faqs', 'help'],
          ].map(([label, n, href, icon]) => (
            <Link key={label} href={href} className="group rounded-xl border border-blue-100/70 bg-blue-50/30 p-3.5 transition hover:-translate-y-0.5 hover:border-blue-200 hover:bg-white hover:shadow-md hover:shadow-blue-600/5">
              <span className="flex items-center justify-between text-blue-400 group-hover:text-blue-600">
                <Icon name={icon} className="h-[18px] w-[18px]" />
                <Icon name="arrow" className="h-3.5 w-3.5 opacity-0 transition group-hover:opacity-100" />
              </span>
              <span className="mt-3 block text-2xl font-bold tracking-tight text-slate-900">{n}</span>
              <span className="text-xs text-slate-600">{label}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

/* ---------- pieces ---------- */

function Kpi({ href, label, value, icon, tint, children }) {
  return (
    <Link href={href} className={`${card} group p-5 transition hover:-translate-y-0.5 hover:shadow-md`}>
      <div className="flex items-start justify-between">
        <p className="text-sm text-slate-600">{label}</p>
        <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${tint}`}>
          <Icon name={icon} className="h-[18px] w-[18px]" />
        </span>
      </div>
      <p className="mt-3 text-4xl font-bold tracking-tight text-slate-900">{value}</p>
      <p className="mt-2 flex items-center gap-1.5 text-xs">{children}</p>
    </Link>
  );
}

function Trend({ diff }) {
  if (diff === 0) return <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-semibold text-slate-600">±0</span>;
  const up = diff > 0;
  return (
    <span className={`rounded-md px-1.5 py-0.5 font-semibold ${up ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
      {up ? '↑' : '↓'} {Math.abs(diff)}
    </span>
  );
}

function TrendChart({ data }) {
  const max = Math.max(1, ...data.map((d) => d.n));
  const label = (day, opts) => new Date(`${day}T12:00:00`).toLocaleDateString('en-IN', opts);
  return (
    <div className="mt-6">
      <div className="relative flex h-44 items-end gap-1.5 sm:gap-2">
        {/* guide lines */}
        <div aria-hidden className="pointer-events-none absolute inset-0 flex flex-col justify-between">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className="border-t border-dashed border-blue-100/70" />
          ))}
        </div>
        {data.map((d, i) => {
          const isToday = i === data.length - 1;
          return (
            <div key={d.day} className="group relative flex h-full flex-1 flex-col justify-end">
              <span className="pointer-events-none absolute -top-1 left-1/2 z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg bg-slate-900 px-2 py-1 text-[11px] font-medium text-white opacity-0 shadow-lg transition group-hover:opacity-100">
                {d.n} · {label(d.day, { day: 'numeric', month: 'short' })}
              </span>
              <div
                className={`w-full rounded-t-md transition-all duration-500 group-hover:opacity-80 ${
                  d.n ? (isToday ? 'bg-gradient-to-t from-indigo-600 to-violet-400' : 'bg-gradient-to-t from-blue-600 to-sky-400') : 'bg-blue-50'
                }`}
                style={{ height: d.n ? `${(d.n / max) * 100}%` : '4px' }}
              />
            </div>
          );
        })}
      </div>
      <div className="mt-2 flex gap-1.5 text-center text-[10px] text-slate-500 sm:gap-2">
        {data.map((d, i) => (
          <span key={d.day} className={`flex-1 ${i % 2 && i !== data.length - 1 ? 'invisible sm:visible' : ''} ${i === data.length - 1 ? 'font-semibold text-indigo-600' : ''}`}>
            {i === data.length - 1 ? 'Today' : label(d.day, { day: 'numeric' })}
          </span>
        ))}
      </div>
    </div>
  );
}

function Action({ href, icon, label, tint }) {
  return (
    <Link href={href} className="group flex flex-col items-start gap-2.5 rounded-xl border border-blue-100/70 bg-blue-50/30 p-3 text-sm font-medium text-slate-800 transition hover:-translate-y-0.5 hover:border-blue-200 hover:bg-white hover:shadow-md hover:shadow-blue-600/5">
      <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${tint}`}>
        <Icon name={icon} className="h-[18px] w-[18px]" />
      </span>
      {label}
    </Link>
  );
}

function Checklist({ items = [] }) {
  const done = items.filter((i) => i.done).length;
  const pct = items.length ? Math.round((done / items.length) * 100) : 100;
  const r = 22;
  const c = 2 * Math.PI * r;
  return (
    <section className={`${card} p-5`}>
      <div className="flex items-center gap-4">
        <svg viewBox="0 0 56 56" className="h-14 w-14 shrink-0 -rotate-90">
          <defs>
            <linearGradient id="ck-grad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#2563eb" />
              <stop offset="100%" stopColor="#6366f1" />
            </linearGradient>
          </defs>
          <circle cx="28" cy="28" r={r} fill="none" stroke="#eff6ff" strokeWidth="6" />
          <circle cx="28" cy="28" r={r} fill="none" stroke={pct === 100 ? '#10b981' : 'url(#ck-grad)'} strokeWidth="6" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c - (pct / 100) * c} className="transition-all duration-700" />
          <text x="28" y="28" textAnchor="middle" dominantBaseline="central" transform="rotate(90 28 28)" className="fill-slate-900 text-[12px] font-bold">
            {pct}%
          </text>
        </svg>
        <div>
          <h2 className="font-semibold text-slate-900">Website setup</h2>
          <p className="text-xs text-slate-600">
            {done} of {items.length} done{pct === 100 ? ' · all set!' : ''}
          </p>
        </div>
      </div>
      <ul className="mt-4 space-y-1">
        {items.map((i) => (
          <li key={i.label}>
            <Link href={i.href} className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm transition hover:bg-blue-50/60">
              <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${i.done ? 'bg-emerald-500 text-white' : 'border-2 border-blue-200'}`}>
                {i.done && <Icon name="check" className="h-3 w-3" strokeWidth={3} />}
              </span>
              <span className={`flex-1 ${i.done ? 'text-slate-500 line-through' : 'text-slate-700'}`}>{i.label}</span>
              {!i.done && <span className="text-xs font-medium text-blue-700">Add →</span>}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function DashboardSkeleton() {
  const block = 'animate-pulse rounded-2xl bg-blue-100/60';
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading dashboard">
      <div className="space-y-2">
        <div className="h-4 w-40 animate-pulse rounded bg-blue-100/60" />
        <div className="h-8 w-64 animate-pulse rounded bg-blue-100/60" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className={`${block} h-36`} />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <div className={`${block} h-72 lg:col-span-2`} />
        <div className={`${block} h-72`} />
      </div>
    </div>
  );
}
