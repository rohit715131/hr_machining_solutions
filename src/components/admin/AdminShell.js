'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV = [
  { href: '/admin', label: 'Dashboard', icon: '▦' },
  { href: '/admin/leads', label: 'Enquiries', icon: '✉' },
  { group: 'Catalogue' },
  { href: '/admin/products', label: 'Products', icon: '⚙' },
  { href: '/admin/categories', label: 'Categories', icon: '▤' },
  { group: 'Content' },
  { href: '/admin/services', label: 'Services', icon: '⚒' },
  { href: '/admin/machines', label: 'Machines', icon: '⛭' },
  { href: '/admin/industries', label: 'Industries', icon: '⌂' },
  { href: '/admin/gallery', label: 'Gallery', icon: '▣' },
  { href: '/admin/posts', label: 'Blog', icon: '✎' },
  { href: '/admin/testimonials', label: 'Testimonials', icon: '❝' },
  { href: '/admin/faqs', label: 'FAQs', icon: '?' },
  { group: 'Site' },
  { href: '/admin/settings', label: 'Settings', icon: '☰' },
];

export default function AdminShell({ children }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const active = (href) => (href === '/admin' ? pathname === '/admin' : pathname.startsWith(href));

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    window.location.href = '/admin/login';
  }

  return (
    <div className="min-h-screen bg-zinc-100 text-zinc-900">
      <aside
        className={`fixed inset-y-0 left-0 z-30 w-60 transform bg-[#111214] text-zinc-300 transition-transform lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center gap-2 border-b border-white/10 px-5">
          <span className="text-lg font-black tracking-tight text-zinc-100">
            H<span className="text-amber-400">|</span>R
          </span>
          <span className="text-xs uppercase tracking-[0.2em] text-zinc-400">Admin</span>
        </div>
        <nav className="h-[calc(100vh-8rem)] overflow-y-auto px-3 py-4 text-sm">
          {NAV.map((n, i) =>
            n.group ? (
              <p key={i} className="mb-1 mt-4 px-3 text-[11px] uppercase tracking-wider text-zinc-500">
                {n.group}
              </p>
            ) : (
              <Link
                key={n.href}
                href={n.href}
                onClick={() => setOpen(false)}
                className={`mb-0.5 flex items-center gap-3 rounded-md px-3 py-2 ${
                  active(n.href) ? 'bg-amber-500 font-semibold text-black' : 'hover:bg-white/5 hover:text-white'
                }`}
              >
                <span className="w-4 text-center">{n.icon}</span>
                {n.label}
              </Link>
            ),
          )}
        </nav>
        <div className="absolute inset-x-0 bottom-0 flex gap-2 border-t border-white/10 p-3 text-xs">
          <a href="/" target="_blank" className="flex-1 rounded-md px-3 py-2 text-center hover:bg-white/5">
            View site ↗
          </a>
          <button onClick={logout} className="flex-1 rounded-md px-3 py-2 hover:bg-white/5">
            Log out
          </button>
        </div>
      </aside>
      {open && <div className="fixed inset-0 z-20 bg-black/40 lg:hidden" onClick={() => setOpen(false)} />}
      <div className="lg:pl-60">
        <header className="sticky top-0 z-10 flex h-14 items-center border-b bg-white px-4 lg:hidden">
          <button onClick={() => setOpen(true)} className="rounded-md border px-3 py-1.5 text-sm">
            ☰ Menu
          </button>
          <span className="ml-3 font-semibold">HR Machining · Admin</span>
        </header>
        <main className="mx-auto max-w-6xl p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
