'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

/** Filterable masonry gallery with a lightbox: buttons, arrow keys and touch/mouse swipe. */
export default function GalleryGrid({ items }) {
  const categories = useMemo(() => {
    const counts = new Map();
    for (const it of items) if (it.category) counts.set(it.category, (counts.get(it.category) || 0) + 1);
    return [...counts.entries()];
  }, [items]);
  const [filter, setFilter] = useState('All');
  const [open, setOpen] = useState(-1);
  const list = filter === 'All' ? items : items.filter((it) => it.category === filter);

  const close = useCallback(() => setOpen(-1), []);
  const step = useCallback((d) => setOpen((i) => (i < 0 ? i : (i + d + list.length) % list.length)), [list.length]);

  useEffect(() => {
    if (open < 0) return;
    const onKey = (e) => {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, close, step]);

  // Swipe (touch, pen or mouse drag) to move between photos.
  const [dragX, setDragX] = useState(0);
  const drag = useRef(null);
  const swiped = useRef(false);
  const onPointerDown = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    drag.current = { x: e.clientX, y: e.clientY, moved: false };
  };
  const onPointerMove = (e) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!d.moved && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) d.moved = true;
    if (d.moved) setDragX(dx);
  };
  const onPointerUp = (e) => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    if (d.moved) {
      swiped.current = true; // don't treat the end of a swipe as a backdrop click
      const dx = e.clientX - d.x;
      if (Math.abs(dx) > 60 && list.length > 1) step(dx < 0 ? 1 : -1);
    }
    setDragX(0);
  };
  const onBackdropClick = () => {
    if (swiped.current) {
      swiped.current = false;
      return;
    }
    close();
  };

  const current = open >= 0 ? list[open] : null;

  return (
    <div>
      {categories.length > 1 && (
        <div role="tablist" aria-label="Filter photos" className="-mx-4 mb-8 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
          {[['All', items.length], ...categories].map(([name, count]) => (
            <button
              key={name}
              role="tab"
              type="button"
              aria-selected={filter === name}
              onClick={() => setFilter(name)}
              className={`shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition ${
                filter === name ? 'bg-ink text-white shadow' : 'border border-zinc-300 text-body-strong hover:border-gold hover:text-heading'
              }`}
            >
              {name} <span className={filter === name ? 'text-gold-light' : 'text-zinc-400'}>{count}</span>
            </button>
          ))}
        </div>
      )}

      <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
        {list.map((g, i) => (
          <figure key={g._id} className="gal-item group relative mb-4 break-inside-avoid overflow-hidden rounded-xl bg-zinc-100">
            <button type="button" onClick={() => setOpen(i)} className="block w-full text-left" aria-label={`Open photo: ${g.title}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={g.image?.thumb || g.image?.url}
                srcSet={g.image?.thumb && g.image?.url && g.image.thumb !== g.image.url ? `${g.image.thumb} 600w, ${g.image.url} ${g.image.width || 1200}w` : undefined}
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                width={g.image?.width || undefined}
                height={g.image?.height || undefined}
                alt={g.image?.alt || g.title}
                loading="lazy"
                decoding="async"
                className="w-full transition duration-500 group-hover:scale-[1.04]"
              />
              <figcaption className="pointer-events-none absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/80 via-black/10 to-transparent p-4 opacity-100 transition duration-300 md:opacity-0 md:group-hover:opacity-100">
                {g.category && <span className="mb-1 w-max rounded-full bg-gold px-2 py-0.5 text-[11px] font-bold text-on-gold">{g.category}</span>}
                <span className="font-semibold text-white">{g.title}</span>
                {g.caption && <span className="line-clamp-2 text-xs text-zinc-300">{g.caption}</span>}
              </figcaption>
              <span aria-hidden className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/50 text-white opacity-0 backdrop-blur transition group-hover:opacity-100">
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
                </svg>
              </span>
            </button>
          </figure>
        ))}
      </div>

      {current && (
        <div role="dialog" aria-modal="true" aria-label={current.title} className="fixed inset-0 z-[60] flex touch-none select-none items-center justify-center bg-black/90 p-4"
          onClick={onBackdropClick}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <button type="button" onClick={close} aria-label="Close" className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-2xl text-white hover:bg-white/20">
            ×
          </button>
          {list.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous photo"
                onClick={(e) => {
                  e.stopPropagation();
                  step(-1);
                }}
                className="absolute left-2 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-2xl text-white hover:bg-white/20 md:left-6"
              >
                ‹
              </button>
              <button
                type="button"
                aria-label="Next photo"
                onClick={(e) => {
                  e.stopPropagation();
                  step(1);
                }}
                className="absolute right-2 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-2xl text-white hover:bg-white/20 md:right-6"
              >
                ›
              </button>
            </>
          )}
          <figure
            key={current._id}
            className="gal-zoom flex max-h-full max-w-5xl flex-col items-center"
            style={{ transform: dragX ? `translateX(${dragX}px) rotate(${dragX / 60}deg)` : undefined, transition: dragX ? 'none' : 'transform .25s ease' }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={current.image?.url} alt={current.image?.alt || current.title} draggable={false} className="pointer-events-none max-h-[70vh] w-auto rounded-lg object-contain shadow-2xl md:max-h-[78vh]" />
            <figcaption className="mt-4 text-center text-white">
              <p className="font-semibold">{current.title}</p>
              {current.caption && <p className="mt-1 text-sm text-zinc-400">{current.caption}</p>}
              <p className="mt-2 text-xs text-zinc-500">
                {open + 1} / {list.length}
                {list.length > 1 && <span className="md:hidden"> · Swipe for more</span>}
              </p>
            </figcaption>
          </figure>
        </div>
      )}
    </div>
  );
}
