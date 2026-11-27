'use client';

import { useEffect, useState } from 'react';

/**
 * Tiny toast system (no library). Call from any client component:
 *   toast.success('Saved'), toast.error('…'), toast.warning('…'), toast.info('…')
 * toast.flash(type, text) shows the toast on the NEXT page load instead
 * (for full-page redirects such as login → dashboard or form → thank-you).
 */
const listeners = new Set();
const FLASH_KEY = 'hr-toast';
let nextId = 1;

function emit(type, text, ms) {
  if (!text) return;
  const t = { id: nextId++, type, text: String(text).slice(0, 300), ms: ms ?? (type === 'error' ? 7000 : 4500) };
  listeners.forEach((fn) => fn(t));
}

export const toast = {
  success: (text, ms) => emit('success', text, ms),
  error: (text, ms) => emit('error', text, ms),
  warning: (text, ms) => emit('warning', text, ms),
  info: (text, ms) => emit('info', text, ms),
  flash(type, text) {
    try {
      sessionStorage.setItem(FLASH_KEY, JSON.stringify({ type, text }));
    } catch {
      /* storage blocked: skip */
    }
  },
};

const STYLE = {
  success: { bar: 'bg-green-500', icon: 'bg-green-100 text-green-700', path: 'M5 12.5l4.5 4.5L19 7.5', title: 'Success' },
  error: { bar: 'bg-red-500', icon: 'bg-red-100 text-red-700', path: 'M7 7l10 10M17 7L7 17', title: 'Error' },
  warning: { bar: 'bg-amber-500', icon: 'bg-amber-100 text-amber-700', path: 'M12 7v6M12 16.5v.5', title: 'Warning' },
  info: { bar: 'bg-sky-500', icon: 'bg-sky-100 text-sky-700', path: 'M12 11v6M12 7.5v.5', title: 'Info' },
};

export default function Toaster() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    const add = (t) => {
      setItems((list) => [...list.filter((x) => x.text !== t.text), t].slice(-4));
      setTimeout(() => setItems((list) => list.filter((x) => x.id !== t.id)), t.ms);
    };
    listeners.add(add);
    try {
      const saved = sessionStorage.getItem(FLASH_KEY);
      if (saved) {
        sessionStorage.removeItem(FLASH_KEY);
        const { type, text } = JSON.parse(saved);
        emit(STYLE[type] ? type : 'info', text);
      }
    } catch {
      /* ignore */
    }
    return () => listeners.delete(add);
  }, []);

  const close = (id) => setItems((list) => list.filter((x) => x.id !== id));

  return (
    <div aria-live="polite" className="pointer-events-none fixed right-3 top-3 z-[100] flex w-[calc(100%-1.5rem)] max-w-sm flex-col gap-2 sm:right-5 sm:top-5">
      {items.map((t) => {
        const s = STYLE[t.type] || STYLE.info;
        return (
          <div
            key={t.id}
            role={t.type === 'error' ? 'alert' : 'status'}
            className="toast-in pointer-events-auto relative flex items-start gap-3 overflow-hidden rounded-xl border border-zinc-200 bg-white py-3 pl-4 pr-9 text-sm text-zinc-800 shadow-xl shadow-black/10"
          >
            <span aria-hidden className={`absolute inset-y-0 left-0 w-1 ${s.bar}`} />
            <span aria-hidden className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${s.icon}`}>
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <path d={s.path} />
              </svg>
            </span>
            <span className="min-w-0">
              <span className="block font-semibold text-zinc-900">{s.title}</span>
              <span className="mt-0.5 block break-words text-zinc-600">{t.text}</span>
            </span>
            <button type="button" onClick={() => close(t.id)} aria-label="Close" className="absolute right-2 top-2 rounded p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                <path d="M7 7l10 10M17 7L7 17" />
              </svg>
            </button>
            <span aria-hidden className={`toast-timer absolute bottom-0 left-0 h-0.5 w-full origin-left opacity-40 ${s.bar}`} style={{ animationDuration: `${t.ms}ms` }} />
          </div>
        );
      })}
    </div>
  );
}
