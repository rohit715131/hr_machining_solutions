'use client';

import { useState } from 'react';

/** WhatsApp / LinkedIn / Facebook share links + copy-link button. */
export default function ShareButtons({ url, title, compact = false }) {
  const [copied, setCopied] = useState(false);
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const links = [
    { name: 'WhatsApp', href: `https://wa.me/?text=${t}%20${u}`, color: 'hover:bg-[#1fa855] hover:border-[#1fa855]', icon: 'M12 3a9 9 0 0 0-7.7 13.6L3 21l4.5-1.2A9 9 0 1 0 12 3z' },
    { name: 'LinkedIn', href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`, color: 'hover:bg-[#0a66c2] hover:border-[#0a66c2]', icon: 'M5 9h3v10H5zM6.5 4.5a1.7 1.7 0 1 1 0 3.4 1.7 1.7 0 0 1 0-3.4zM10 9h3v1.5c.6-1 1.8-1.7 3.3-1.7 2.6 0 3.7 1.6 3.7 4.4V19h-3v-5.2c0-1.4-.5-2.2-1.7-2.2-1.3 0-2.3.9-2.3 2.4V19h-3z' },
    { name: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${u}`, color: 'hover:bg-[#1877f2] hover:border-[#1877f2]', icon: 'M14 8h2.5V4.5H14c-2.5 0-4 1.6-4 4.2V11H8v3.5h2V21h3.5v-6.5H16l.5-3.5h-3V9c0-.6.4-1 1-1z' },
  ];

  function legacyCopy() {
    const ta = document.createElement('textarea');
    ta.value = url;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    ta.remove();
    return ok;
  }

  async function copy() {
    let ok = false;
    try {
      await navigator.clipboard.writeText(url);
      ok = true;
    } catch {
      ok = legacyCopy();
    }
    if (!ok) {
      window.prompt('Copy this link:', url);
      return;
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {!compact && <span className="mr-1 text-sm font-semibold text-zinc-700">Share</span>}
      {links.map((l) => (
        <a
          key={l.name}
          href={l.href}
          target="_blank"
          rel="noopener"
          aria-label={`Share on ${l.name}`}
          title={`Share on ${l.name}`}
          className={`flex h-9 w-9 items-center justify-center rounded-full border border-zinc-300 text-zinc-600 transition hover:text-white ${l.color}`}
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill={l.name === 'WhatsApp' ? 'none' : 'currentColor'} stroke={l.name === 'WhatsApp' ? 'currentColor' : 'none'} strokeWidth="1.8" aria-hidden>
            <path d={l.icon} />
          </svg>
        </a>
      ))}
      <button
        type="button"
        onClick={copy}
        className="flex h-9 items-center gap-1.5 rounded-full border border-zinc-300 px-3 text-xs font-semibold text-zinc-600 transition hover:border-zinc-900 hover:text-zinc-900"
      >
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
        </svg>
        <span aria-live="polite">{copied ? 'Copied!' : 'Copy link'}</span>
      </button>
    </div>
  );
}
