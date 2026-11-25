import Link from 'next/link';
import { waLink } from './ui';

// "How a job works with us" — 4-step timeline. Pure CSS: the connector line
// fills as the section scrolls into view (where the browser supports it),
// cards lift and icons light up on hover.

const icon = 'h-7 w-7';
const ICONS = {
  drawing: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={icon}>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5" />
      <path d="M8.5 14h7M8.5 17h4M8.5 11h2" />
    </svg>
  ),
  quote: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={icon}>
      <path d="M7 5h10M7 9h10M7 5c4 0 6 1.5 6 4s-2 4-6 4l7 7" />
    </svg>
  ),
  machine: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={`${icon} ps-gear`}>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1" />
    </svg>
  ),
  delivery: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={icon}>
      <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7" />
      <circle cx="7" cy="18" r="1.8" />
      <circle cx="17" cy="18" r="1.8" />
    </svg>
  ),
};

const ICON_ORDER = ['drawing', 'quote', 'machine', 'delivery'];

export default function ProcessSteps({ settings }) {
  const steps = (settings.processSteps || []).filter((st) => st.title);
  if (!steps.length) return null;
  const cols = { 1: 'md:grid-cols-1', 2: 'md:grid-cols-2', 3: 'md:grid-cols-3', 4: 'md:grid-cols-4', 5: 'md:grid-cols-5' }[Math.min(steps.length, 5)];
  return (
    <section className="ps relative overflow-hidden bg-white py-16 md:py-24">
      <div aria-hidden className="pointer-events-none absolute -right-40 top-10 h-80 w-80 rounded-full bg-gold/10 blur-3xl" />
      <div className="relative mx-auto max-w-6xl px-4">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="text-2xl font-extrabold tracking-tight md:text-4xl">{settings.processTitle}</h2>
            <p className="mt-3 text-zinc-600">{settings.processIntro}</p>
          </div>
          <p className="text-sm text-zinc-500">
            {steps.length} steps · <span className="font-semibold text-zinc-800">one point of contact</span>
          </p>
        </div>

        <ol className={`relative mt-12 grid gap-6 md:gap-5 ${cols}`}>
          {/* connector line (desktop: horizontal, mobile: vertical) */}
          <span aria-hidden className="absolute left-[27px] top-2 bottom-2 w-0.5 bg-zinc-200 md:left-[12%] md:right-[12%] md:top-[27px] md:bottom-auto md:h-0.5 md:w-auto">
            <span className="ps-line block h-full w-full origin-top bg-gold md:origin-left" />
          </span>

          {steps.map((st, i) => (
            <li key={st.title} className="ps-step group relative flex gap-5 md:flex-col md:items-center md:gap-0 md:text-center">
              <div className="relative z-10 shrink-0">
                <span className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-gold/40 bg-white text-gold-dark shadow-sm transition duration-300 group-hover:scale-110 group-hover:border-gold group-hover:bg-gold group-hover:text-on-gold">
                  {ICONS[ICON_ORDER[i % ICON_ORDER.length]]}
                </span>
                <span className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-ink text-[11px] font-bold text-white ring-2 ring-white">
                  {i + 1}
                </span>
              </div>
              <div className="flex-1 rounded-xl border border-zinc-200 bg-white p-5 transition duration-300 group-hover:-translate-y-1 group-hover:border-gold/60 group-hover:shadow-xl md:mt-6 md:w-full">
                <h3 className="font-bold text-zinc-900">{st.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-600">{st.text}</p>
                {st.tag && (
                  <p className="mt-4 inline-block rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-700 transition group-hover:bg-gold/15 group-hover:text-gold-dark">
                    {st.tag}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 rounded-2xl bg-ink px-6 py-6 text-white sm:flex-row md:px-8">
          <p className="text-center text-lg font-semibold sm:text-left">{settings.processCta}</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/get-quote" className="rounded-md bg-gold px-5 py-2.5 font-semibold text-on-gold transition hover:bg-gold-light">
              Send your drawing
            </Link>
            <a
              href={waLink(settings, 'Hi, sharing a drawing for a quote.')}
              target="_blank"
              rel="noopener"
              className="rounded-md border border-white/20 px-5 py-2.5 font-semibold transition hover:border-[#3fd17a] hover:text-[#3fd17a]"
            >
              WhatsApp it
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
