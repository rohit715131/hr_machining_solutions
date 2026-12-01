'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const I = {
  dashboard: 'M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z',
  inbox: 'M3 13h5l1.5 3h5L16 13h5M5 5h14l2 8v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-6l2-8z',
  box: 'M21 8l-9-5-9 5 9 5 9-5zM3 8v8l9 5 9-5V8M12 13v8',
  tag: 'M3 12V4h8l10 10-8 8L3 12zM7.5 7.5h.01',
  wrench: 'M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4 2.5-2.5z',
  cog: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1',
  factory: 'M3 21V10l6 4V10l6 4V6l6 4v11H3zM7 17h2M12 17h2M17 17h2',
  image: 'M4 5h16v14H4zM4 15l4-4 4 4 3-3 5 5M15 9.5a1 1 0 1 0 0-.01',
  pen: 'M4 20h4L19 9l-4-4L4 16v4zM14 6l4 4',
  quote: 'M7 7h4v6H5V9a2 2 0 0 1 2-2zM15 7h4v6h-6V9a2 2 0 0 1 2-2zM5 13c0 2.5 1 4 3 4M13 13c0 2.5 1 4 3 4',
  help: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.7M12 17h.01',
  sliders: 'M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0M14 4v4M8 10v4M16 16v4',
  globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18',
  logout: 'M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 16l-4-4 4-4M6 12h10',
  menu: 'M4 6h16M4 12h16M4 18h16',
};

function Icon({ d, className = 'h-[18px] w-[18px]' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  );
}

const NAV = [
  { href: '/admin', label: 'Dashboard', icon: I.dashboard },
  { href: '/admin/leads', label: 'Enquiries', icon: I.inbox, badge: 'newLeads' },
  { group: 'Catalogue' },
  { href: '/admin/products', label: 'Products', icon: I.box },
  { href: '/admin/categories', label: 'Categories', icon: I.tag },
  { group: 'Content' },
  { href: '/admin/services', label: 'Services', icon: I.wrench },
  { href: '/admin/machines', label: 'Machines', icon: I.cog },
  { href: '/admin/industries', label: 'Industries', icon: I.factory },
  { href: '/admin/gallery', label: 'Gallery', icon: I.image },
  { href: '/admin/posts', label: 'Blog', icon: I.pen },
  { href: '/admin/testimonials', label: 'Testimonials', icon: I.quote },
  { href: '/admin/faqs', label: 'FAQs', icon: I.help },
  { group: 'Site' },
  { href: '/admin/settings', label: 'Settings', icon: I.sliders },
];

/** Show the thin scrollbar while scrolling, hide it ~0.8s after scrolling stops. */
function showScrollbar(e) {
  const el = e.currentTarget;
  el.classList.add('is-scrolling');
  clearTimeout(el._hideBar);
  el._hideBar = setTimeout(() => el.classList.remove('is-scrolling'), 800);
}

export default function AdminShell({ children }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [newLeads, setNewLeads] = useState(0);
  const active = (href) => (href === '/admin' ? pathname === '/admin' : pathname.startsWith(href));

  // Unread-enquiry badge; refreshed when moving between admin pages.
  useEffect(() => {
    fetch('/api/admin/leads?status=new&limit=1', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setNewLeads(d.total || 0))
      .catch(() => {});
  }, [pathname]);

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    window.location.href = '/admin/login';
  }

  const current = NAV.find((n) => n.href && active(n.href));

  return (
    <div className="admin-bg min-h-screen text-slate-800">
      <aside
        className={`fixed inset-y-0 left-0 z-30 flex w-64 transform flex-col overflow-hidden border-r border-blue-300/50 bg-gradient-to-b from-[#d3e1ff] via-[#dadcff] to-[#cfe8f6] text-slate-800 shadow-[4px_0_24px_-12px_rgba(37,99,235,0.2)] transition-transform duration-300 lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <span aria-hidden className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full bg-blue-500/25 blur-3xl" />
        <span aria-hidden className="pointer-events-none absolute -bottom-20 -right-16 h-64 w-64 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="relative flex h-20 shrink-0 items-center gap-3 border-b border-blue-300/50 px-5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/hr-mark.webp" alt="" className="h-10 w-10 rounded-xl bg-gradient-to-br from-slate-800 to-slate-900 object-contain p-1 shadow-md shadow-blue-900/10" />
          <div className="leading-tight">
            <p className="text-sm font-semibold text-slate-900">HR Machining</p>
            <p className="bg-gradient-to-r from-blue-600 to-indigo-500 bg-clip-text text-[11px] font-semibold uppercase tracking-[0.18em] text-transparent">Admin panel</p>
          </div>
        </div>

        <nav onScroll={showScrollbar} className="admin-scroll relative flex-1 overflow-y-auto px-3 pb-4 text-sm">
          {NAV.map((n, i) =>
            n.group ? (
              <p key={i} className="mb-1.5 mt-5 px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-blue-950/70">
                {n.group}
              </p>
            ) : (
              <Link
                key={n.href}
                href={n.href}
                onClick={() => setOpen(false)}
                aria-current={active(n.href) ? 'page' : undefined}
                className={`group mb-0.5 flex items-center gap-3 rounded-xl px-3 py-2 transition ${
                  active(n.href)
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-500 font-medium text-white shadow-md shadow-blue-600/25'
                    : 'hover:bg-white/70 hover:text-blue-700 hover:shadow-sm'
                }`}
              >
                <span className={active(n.href) ? 'text-white' : 'text-slate-600 group-hover:text-blue-600'}>
                  <Icon d={n.icon} />
                </span>
                <span className="flex-1">{n.label}</span>
                {n.badge === 'newLeads' && newLeads > 0 && (
                  <span
                    className={`min-w-5 rounded-full px-1.5 py-0.5 text-center text-[11px] font-bold leading-none ${
                      active(n.href) ? 'bg-white text-blue-700' : 'bg-blue-600 text-white'
                    }`}
                  >
                    {newLeads}
                  </span>
                )}
              </Link>
            ),
          )}
        </nav>

        <div className="relative shrink-0 border-t border-blue-300/50 bg-white/30 p-3 backdrop-blur">
          <div className="flex gap-1.5">
            <a href="/" target="_blank" className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-white/80 px-3 py-2.5 text-xs font-medium text-blue-700 shadow-sm transition hover:bg-white">
              <Icon d={I.globe} className="h-4 w-4" /> View site
            </a>
            <button onClick={logout} className="flex flex-1 items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-medium text-slate-700 transition hover:bg-white/70 hover:text-red-600">
              <Icon d={I.logout} className="h-4 w-4" /> Log out
            </button>
          </div>
        </div>
      </aside>

      {open && <div className="fixed inset-0 z-20 bg-slate-900/30 backdrop-blur-sm lg:hidden" onClick={() => setOpen(false)} />}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-10 flex h-14 items-center gap-3 border-b border-blue-100 bg-white/80 px-4 backdrop-blur-xl lg:hidden">
          <button onClick={() => setOpen(true)} aria-label="Open menu" className="flex h-9 w-9 items-center justify-center rounded-lg border border-blue-100 text-slate-600">
            <Icon d={I.menu} />
          </button>
          <span className="font-semibold text-slate-900">{current?.label || 'Admin'}</span>
          {newLeads > 0 && (
            <Link href="/admin/leads" className="ml-auto rounded-full bg-gradient-to-r from-blue-600 to-indigo-500 px-2.5 py-1 text-xs font-bold text-white">
              {newLeads} new
            </Link>
          )}
        </header>
        <main className="mx-auto max-w-7xl p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
