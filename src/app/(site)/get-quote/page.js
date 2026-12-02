import { getFaqs, getServices, getSettings } from '@/lib/data';
import { pageMeta } from '@/lib/seo';
import { Breadcrumbs, siteUrl, telLink, waLink } from '@/components/site/ui';
import QuoteForm from '@/components/site/QuoteForm';
import { ATTACHMENT_MAX_MB } from '@/lib/limits';
import { FaqBlock, HowToOrder, MaterialsCard } from '@/components/site/DetailInfo';

export async function generateMetadata() {
  'use cache';
  const s = await getSettings();
  return pageMeta(s, 'seoQuote', {
    title: 'Get a Quote – Send Your Drawing',
    description: `Upload your drawing and get a quote for machining job work from ${s.siteName}, ${s.city}.`,
    path: '/get-quote',
  });
}

const FORMATS = ['PDF', 'DXF', 'DWG', 'STEP', 'IGES', 'JPG / PNG', 'ZIP'];
const FORM_STEPS = ['Your details', 'Your requirement', 'Drawing (optional)'];

const Tick = ({ className = 'h-4 w-4' }) => (
  <svg viewBox="0 0 20 20" className={`${className} shrink-0`} fill="currentColor" aria-hidden>
    <path d="M8 13.2 4.8 10l-1.1 1.1L8 15.4l8.3-8.3-1.1-1.1z" />
  </svg>
);

export default async function QuotePage() {
  const [s, services, faqs] = await Promise.all([getSettings(), getServices(), getFaqs()]);
  const points = (s.quotePoints || []).filter((p) => p.title);
  const checklist = (s.quoteChecklist || []).filter((c) => c.title);

  return (
    <>
      {/* HERO */}
      <section className="bg-machined bg-banner relative overflow-hidden text-white">
        <div aria-hidden className="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-gold/10 blur-3xl" />
        <div
          aria-hidden
          className="absolute inset-0 opacity-50 [background-image:linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] [background-size:40px_40px] [mask-image:radial-gradient(ellipse_at_75%_50%,black_10%,transparent_65%)]"
        />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pb-16 pt-10 lg:grid-cols-[1.1fr_1fr] lg:pb-20">
          <div>
            <Breadcrumbs items={[{ name: 'Get a Quote' }]} siteUrl={siteUrl()} />
            <h1 className="steel-text mt-6 text-4xl font-extrabold leading-[1.05] tracking-tight md:text-[3.4rem]">{s.quotePageHeading}</h1>
            <p className="mt-5 max-w-xl text-lg text-zinc-300">{s.getQuoteIntro}</p>
            {points.length > 0 && (
              <ul className="mt-6 space-y-2.5">
                {points.map((p) => (
                  <li key={p.title} className="flex items-center gap-3 text-zinc-200">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gold/15 text-gold">
                      <Tick className="h-4 w-4" />
                    </span>
                    {p.title}
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a href="#quote-form" className="rounded-md bg-gold px-6 py-3 font-semibold text-on-gold shadow-[0_0_30px_-8px] shadow-gold transition hover:bg-gold-light">
                Fill the form ↓
              </a>
              <a
                href={waLink(s, 'Hi, I want a quote. Sharing my drawing.')}
                target="_blank"
                rel="noopener"
                className="flex items-center gap-2 rounded-md bg-[#1fa855] px-5 py-3 font-semibold transition hover:brightness-110"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                  <path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l2.1-5.4A8.4 8.4 0 1 1 21 11.5z" />
                </svg>
                WhatsApp a photo
              </a>
              <a href={telLink(s)} className="rounded-md border border-white/20 px-5 py-3 font-semibold transition hover:border-gold hover:text-gold-light">
                Call {s.phone}
              </a>
            </div>
            <p className="mt-3 text-sm text-zinc-500">{s.hours}</p>
          </div>

          {/* Visual: drawing → quotation */}
          <div aria-hidden className="relative mx-auto hidden h-[420px] w-full max-w-[480px] sm:block">
            {/* blueprint */}
            <div className="absolute left-0 top-6 w-[78%] -rotate-6 rounded-2xl border border-gold/30 bg-[#101318] p-4 shadow-2xl">
              <div className="flex items-center justify-between text-[10px] uppercase tracking-widest text-gold-light/70">
                <span>Drawing · Rev A</span>
                <span>Scale 1:1</span>
              </div>
              <svg viewBox="0 0 320 180" className="mt-2 w-full">
                <defs>
                  <pattern id="gqGrid" width="16" height="16" patternUnits="userSpaceOnUse">
                    <path d="M16 0H0V16" fill="none" stroke="rgba(255,255,255,0.06)" />
                  </pattern>
                </defs>
                <rect width="320" height="180" fill="url(#gqGrid)" />
                <path d="M20 95H300" stroke="#71717a" strokeDasharray="10 4 2 4" />
                <path d="M40 60H150V75H260V115H150V130H40Z" fill="none" style={{ stroke: 'var(--color-gold-light)' }} strokeWidth="2" />
                <path d="M150 75V115" fill="none" style={{ stroke: 'var(--color-gold-light)' }} strokeWidth="1.2" />
                <path d="M40 150V158M260 150V158M40 154H260" stroke="#a1a1aa" />
                <text x="150" y="170" textAnchor="middle" fontSize="11" fill="#d4d4d8">120</text>
                <path d="M22 60V130M18 60H26M18 130H26" stroke="#a1a1aa" />
                <text x="12" y="99" textAnchor="middle" fontSize="11" fill="#d4d4d8" transform="rotate(-90 12 96)">Ø40</text>
                <text x="286" y="99" fontSize="11" fill="#d4d4d8">Ø25</text>
              </svg>
            </div>

            {/* quotation card */}
            <div className="absolute bottom-2 right-0 w-[72%] rotate-2 rounded-2xl bg-white p-5 text-heading shadow-2xl ring-1 ring-black/5">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/brand/hr-mark.webp" alt="" width={191} height={160} className="h-6 w-auto rounded bg-ink p-0.5" />
                  <span className="text-sm font-extrabold tracking-wide">QUOTATION</span>
                </span>
                <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-zinc-500">Sample</span>
              </div>
              <div className="mt-1 h-0.5 w-full rounded bg-gold" />
              <dl className="mt-3 space-y-2 text-sm">
                {[
                  ['Part', 'Stepped shaft'],
                  ['Material', 'SS 304'],
                  ['Quantity', '500 pcs'],
                  ['Delivery', '5 working days'],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between border-b border-dashed border-zinc-200 pb-1.5">
                    <dt className="text-zinc-500">{k}</dt>
                    <dd className="font-semibold">{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-3 flex items-center justify-between rounded-lg bg-zinc-50 px-3 py-2 text-sm">
                <span className="text-zinc-500">Rate</span>
                <span className="font-bold text-gold-dark">Sent after review</span>
              </div>
            </div>

            {/* floating chips */}
            <div className="gq-float absolute -left-2 bottom-24 flex items-center gap-2 rounded-full bg-[#1fa855] px-3.5 py-2 text-xs font-semibold text-white shadow-xl">
              <Tick className="h-4 w-4" /> drawing.pdf uploaded
            </div>
            <div className="gq-float gq-float-2 absolute -top-2 right-2 flex items-center gap-2 rounded-full border border-white/15 bg-ink/90 px-3.5 py-2 text-xs font-semibold text-white shadow-xl backdrop-blur">
              <span className="h-2 w-2 rounded-full bg-gold" /> Price + delivery days
            </div>
          </div>
        </div>
      </section>

      {/* FORM */}
      <section className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:py-16 lg:grid-cols-[1.5fr_1fr]">
        <div id="quote-form" className="scroll-mt-24 overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xl shadow-black/5">
          <ol className="grid grid-cols-3 border-b border-zinc-200 bg-zinc-50 text-center text-xs font-semibold text-body sm:text-sm">
            {FORM_STEPS.map((st, i) => (
              <li key={st} className="flex flex-col items-center gap-1.5 px-2 py-3 sm:flex-row sm:justify-center sm:gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-ink text-[11px] text-white">{i + 1}</span>
                {st}
              </li>
            ))}
          </ol>
          <div className="p-6 md:p-8">
            <h2 className="text-2xl font-extrabold tracking-tight">{s.quoteFormTitle}</h2>
            <p className="mb-6 mt-1 text-sm text-body">{s.quoteFormIntro}</p>
            <QuoteForm services={services} page="/get-quote" />
          </div>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          {checklist.length > 0 && (
            <div className="rounded-2xl bg-ink p-6 text-white">
              <h2 className="text-lg font-bold">What to include</h2>
              <ul className="mt-4 space-y-4">
                {checklist.map((c, i) => (
                  <li key={c.title} className="flex gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gold text-xs font-bold text-on-gold">{i + 1}</span>
                    <span>
                      <span className="block font-semibold">{c.title}</span>
                      <span className="mt-0.5 block text-sm text-zinc-400">{c.text}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="rounded-2xl border border-zinc-200 p-6">
            <h2 className="font-bold">Drawing formats we accept</h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {FORMATS.map((f) => (
                <li key={f} className="rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1 font-mono text-xs font-semibold text-body-strong">
                  {f}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-zinc-500">Up to {ATTACHMENT_MAX_MB} MB (bigger files on WhatsApp). No drawing? A clear photo of the sample with a scale or sizes works too.</p>
          </div>
        </aside>
      </section>

      {/* MORE INFO */}
      <section className="bg-zinc-50 py-14">
        <div className="mx-auto max-w-6xl space-y-12 px-4">
          <HowToOrder settings={s} />
          <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr]">
            <MaterialsCard settings={s} />
            <FaqBlock faqs={faqs} />
          </div>
        </div>
      </section>
    </>
  );
}
