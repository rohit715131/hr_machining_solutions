'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';

const fmt = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '');

/** Search + sort over the article list (all articles are already in the HTML for Google). */
export default function BlogBrowser({ posts, featuredId }) {
  const [q, setQ] = useState('');
  const [sort, setSort] = useState('new');

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    const filtered = term
      ? posts.filter((p) => `${p.title} ${p.excerpt || ''}`.toLowerCase().includes(term)) // search everything, incl. the featured one
      : posts.filter((p) => p._id !== featuredId);
    const time = (p) => new Date(p.publishedAt || p.createdAt).getTime();
    return [...filtered].sort((a, b) => (sort === 'new' ? time(b) - time(a) : time(a) - time(b)));
  }, [posts, featuredId, q, sort]);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <label className="relative min-w-64 flex-1">
          <span className="sr-only">Search articles</span>
          <svg viewBox="0 0 20 20" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <circle cx="9" cy="9" r="6" />
            <path d="m14 14 4 4" />
          </svg>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search articles…"
            className="w-full rounded-lg border border-zinc-300 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-gold focus:ring-2 focus:ring-gold/20"
          />
        </label>
        <div role="group" aria-label="Sort" className="flex rounded-lg border border-zinc-300 p-0.5 text-sm">
          {[
            ['new', 'Newest'],
            ['old', 'Oldest'],
          ].map(([k, label]) => (
            <button
              key={k}
              type="button"
              aria-pressed={sort === k}
              onClick={() => setSort(k)}
              className={`rounded-md px-3 py-1.5 ${sort === k ? 'bg-ink font-semibold text-white' : 'text-zinc-600 hover:text-zinc-900'}`}
            >
              {label}
            </button>
          ))}
        </div>
        <p className="w-full text-xs text-zinc-500" aria-live="polite">
          {list.length} {list.length === 1 ? 'article' : 'articles'}
          {q && ` for “${q}”`}
        </p>
      </div>

      {list.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 py-14 text-center">
          <p className="font-semibold">No articles match “{q}”.</p>
          <button type="button" onClick={() => setQ('')} className="mt-2 text-sm text-gold-dark underline">
            Clear search
          </button>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {list.map((p) => (
            <article key={p._id} className="group relative overflow-hidden rounded-xl border border-zinc-200 bg-white transition duration-300 hover:-translate-y-1 hover:border-gold/60 hover:shadow-xl">
              <div className="relative aspect-[16/9] overflow-hidden bg-machined">
                {p.coverImage?.url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={p.coverImage.thumb || p.coverImage.url}
                    alt={p.coverImage.alt || p.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                ) : (
                  <span className="absolute inset-0 flex items-center justify-center px-6 text-center text-lg font-bold text-white/80">{p.title}</span>
                )}
                <span className="absolute left-3 top-3 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur">
                  {p.readingMinutes} min read
                </span>
              </div>
              <div className="p-5">
                <time className="text-xs text-zinc-500" dateTime={p.publishedAt || p.createdAt}>
                  {fmt(p.publishedAt || p.createdAt)}
                </time>
                <h3 className="mt-1 text-lg font-bold leading-snug group-hover:text-gold-dark">
                  <Link href={`/blog/${p.slug}`} className="after:absolute after:inset-0">
                    {p.title}
                  </Link>
                </h3>
                {p.excerpt && <p className="mt-2 line-clamp-2 text-sm text-zinc-600">{p.excerpt}</p>}
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-zinc-900">
                  Read article <span className="transition group-hover:translate-x-1">→</span>
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
