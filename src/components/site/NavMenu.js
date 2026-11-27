'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

/** Is `href` the current section? Category pages count as Products. */
export function isActive(pathname, href) {
  if (!pathname) return false;
  if (href === '/') return pathname === '/';
  if (href === '/products' && pathname.startsWith('/category/')) return true;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function DesktopNav({ items }) {
  const pathname = usePathname();
  return <DesktopLinks items={items} pathname={pathname} />;
}

/** Also used as the static fallback (no active state) while the URL is unknown. */
export function DesktopLinks({ items, pathname = '' }) {
  return (
    <nav aria-label="Main" className="ml-auto hidden items-center gap-6 text-sm text-zinc-300 lg:flex">
      {[{ href: '/', label: 'Home' }, ...items].map((n) => {
        const active = isActive(pathname, n.href);
        return (
          <Link
            key={n.href}
            href={n.href}
            aria-current={active ? 'page' : undefined}
            className={`relative py-2 transition hover:text-gold-light ${active ? 'font-semibold text-gold-light' : ''}`}
          >
            {n.label}
            <span
              aria-hidden
              className={`absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-gold transition-transform duration-300 ${active ? 'scale-x-100' : 'scale-x-0'}`}
            />
          </Link>
        );
      })}
    </nav>
  );
}

export function MobileMenu({ items }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // Close after navigating to another page.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Close on outside click or Escape.
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const all = [{ href: '/', label: 'Home' }, ...items];

  return (
    <div ref={ref} className="relative ml-auto sm:ml-0 lg:hidden">
      <button
        type="button"
        aria-label={open ? 'Close menu' : 'Open menu'}
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen((o) => !o)}
        className="flex h-10 w-10 items-center justify-center rounded-md border border-white/15 text-lg"
      >
        {open ? '✕' : '☰'}
      </button>
      {open && (
        <nav id="mobile-menu" aria-label="Mobile" className="absolute right-0 top-12 w-64 rounded-lg border border-white/10 bg-ink-2 p-2 shadow-2xl">
          {all.map((n) => {
            const active = isActive(pathname, n.href);
            return (
              <Link
                key={n.href}
                href={n.href}
                onClick={() => setOpen(false)}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center justify-between rounded border-l-2 px-3 py-2.5 ${
                  active ? 'border-gold bg-white/[0.06] font-semibold text-gold-light' : 'border-transparent hover:bg-white/5'
                }`}
              >
                {n.label}
                {active && <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden />}
              </Link>
            );
          })}
          <Link href="/get-quote" onClick={() => setOpen(false)} className="mt-2 block rounded bg-gold px-3 py-2.5 text-center font-semibold text-on-gold">
            Get a Quote
          </Link>
        </nav>
      )}
    </div>
  );
}

export function MobileMenuFallback() {
  return (
    <div className="ml-auto sm:ml-0 lg:hidden">
      <span className="flex h-10 w-10 items-center justify-center rounded-md border border-white/15 text-lg">☰</span>
    </div>
  );
}
