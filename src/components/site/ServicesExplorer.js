'use client';

import { useState } from 'react';
import Link from 'next/link';

/** Tabbed "Explore by process" panel for the Capabilities page. */
export default function ServicesExplorer({ services }) {
  const [active, setActive] = useState(0);
  if (!services.length) return null;
  const sv = services[active];
  const img = sv.image;

  return (
    <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
      <div role="tablist" aria-label="Processes" className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
        {services.map((s, i) => (
          <button
            key={s._id}
            role="tab"
            type="button"
            aria-selected={i === active}
            aria-controls="process-panel"
            onClick={() => setActive(i)}
            className={`flex shrink-0 items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left text-sm font-semibold transition lg:w-full ${
              i === active ? 'border-gold bg-ink text-white shadow-lg' : 'border-zinc-200 bg-white text-zinc-700 hover:border-gold/60 hover:text-zinc-900'
            }`}
          >
            <span className="flex items-center gap-3">
              <span className={`flex h-7 w-7 items-center justify-center rounded-full text-xs ${i === active ? 'bg-gold text-on-gold' : 'bg-zinc-100 text-zinc-600'}`}>
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className="whitespace-nowrap lg:whitespace-normal">{s.title}</span>
            </span>
            <span aria-hidden className={`hidden transition lg:inline ${i === active ? 'translate-x-0 text-gold' : '-translate-x-1 text-transparent'}`}>
              →
            </span>
          </button>
        ))}
      </div>

      <div id="process-panel" role="tabpanel" key={sv._id} className="se-panel overflow-hidden rounded-2xl border border-zinc-200 bg-white">
        <div className="grid md:grid-cols-[1.1fr_1fr]">
          <div className="p-6 md:p-8">
            <h3 className="text-2xl font-extrabold">{sv.title}</h3>
            {sv.shortDescription && <p className="mt-3 text-zinc-600">{sv.shortDescription}</p>}
            {sv.highlights?.length > 0 && (
              <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
                {sv.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2 text-sm text-zinc-700">
                    <svg viewBox="0 0 20 20" className="mt-0.5 h-4 w-4 shrink-0 text-gold" fill="currentColor" aria-hidden>
                      <path d="M8 13.2 4.8 10l-1.1 1.1L8 15.4l8.3-8.3-1.1-1.1z" />
                    </svg>
                    {h}
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={`/services/${sv.slug}`} className="rounded-md bg-gold px-5 py-2.5 text-sm font-semibold text-on-gold transition hover:bg-gold-light">
                More about {sv.title.toLowerCase()}
              </Link>
              <Link href="/get-quote" className="rounded-md border border-zinc-300 px-5 py-2.5 text-sm font-semibold transition hover:border-gold">
                Get a quote
              </Link>
            </div>
          </div>
          <div className="relative min-h-56 bg-machined">
            {img?.url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={img.url} alt={img.alt || sv.title} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center">
                <svg viewBox="0 0 24 24" className="se-gear h-28 w-28 text-gold/40" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden>
                  <circle cx="12" cy="12" r="3.2" />
                  <path d="M12 1.8v3M12 19.2v3M4.8 4.8l2.1 2.1M17.1 17.1l2.1 2.1M1.8 12h3M19.2 12h3M4.8 19.2l2.1-2.1M17.1 6.9l2.1-2.1" />
                  <circle cx="12" cy="12" r="7" />
                </svg>
              </div>
            )}
            <span className="absolute bottom-4 left-4 rounded-full bg-black/60 px-3 py-1 text-xs font-medium text-white backdrop-blur">
              Process {active + 1} of {services.length}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
