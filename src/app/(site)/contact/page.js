import { getFaqs, getServices, getSettings } from '@/lib/data';
import { pageMeta } from '@/lib/seo';
import { Breadcrumbs, JsonLd, siteUrl, telLink, waLink } from '@/components/site/ui';
import QuoteForm from '@/components/site/QuoteForm';

export async function generateMetadata() {
  'use cache';
  const s = await getSettings();
  return pageMeta(s, 'seoContact', {
    title: 'Contact Us',
    description: `Contact ${s.siteName}, ${s.address}, ${s.city}. Call ${s.phone} or send your drawing for a quote.`,
    path: '/contact',
  });
}

const I = {
  phone:
    'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z',
  chat: 'M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l2.1-5.4A8.4 8.4 0 1 1 21 11.5z',
  mail: 'M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM3 7l9 6 9-6',
  pin: 'M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  clock: 'M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z',
};

function Icon({ d, className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  );
}

export default async function ContactPage() {
  const [s, services, faqs] = await Promise.all([getSettings(), getServices(), getFaqs()]);
  const url = siteUrl();
  const directions = s.mapLink || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${s.siteName}, ${s.address}, ${s.city}`)}`;
  const mapOk = s.mapEmbedUrl && /^https:\/\/(www\.)?google\.[a-z.]+\/maps\/embed/.test(s.mapEmbedUrl);
  const steps = (s.contactSteps || []).filter((x) => x.title);

  const cards = [
    { icon: I.phone, label: 'Call us', value: s.phone, href: telLink(s), note: s.hours },
    s.phone2 && { icon: I.phone, label: 'Call (alternate)', value: s.phone2, href: telLink(s, s.phone2), note: 'If the main line is busy' },
    { icon: I.chat, label: 'WhatsApp', value: 'Send a message or photo', href: waLink(s, 'Hi, I have a machining enquiry.'), external: true, note: 'Quickest way to share a drawing', green: true },
    s.email && { icon: I.mail, label: 'Email', value: s.email, href: `mailto:${s.email}`, note: 'For drawings and documents' },
    { icon: I.pin, label: 'Visit the workshop', value: `${s.city}, ${s.state}`, href: directions, external: true, note: 'Get directions' },
  ].filter(Boolean);

  return (
    <>
      {/* HERO */}
      <section className="bg-machined relative overflow-hidden text-white">
        <div aria-hidden className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-gold/10 blur-3xl" />
        <div className="relative mx-auto max-w-6xl px-4 pb-28 pt-10 md:pb-32">
          <Breadcrumbs items={[{ name: 'Contact' }]} siteUrl={url} />
          <h1 className="steel-text mt-6 text-4xl font-extrabold tracking-tight md:text-6xl">{s.contactHeading}</h1>
          <p className="mt-4 max-w-xl text-lg text-zinc-300">{s.contactIntro}</p>
        </div>
      </section>

      {/* QUICK ACTIONS */}
      <section className="relative mx-auto -mt-20 max-w-6xl px-4">
        <div className={`grid gap-4 sm:grid-cols-2 ${cards.length >= 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}>
          {cards.map((c) => (
            <a
              key={c.label}
              href={c.href}
              {...(c.external ? { target: '_blank', rel: 'noopener' } : {})}
              className="group flex items-start gap-4 rounded-2xl border border-zinc-200 bg-white p-4 shadow-lg sm:block sm:p-5 shadow-black/5 transition duration-300 hover:-translate-y-1 hover:border-gold/60 hover:shadow-xl"
            >
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition ${
                  c.green ? 'bg-[#1fa855] text-white' : 'bg-ink text-gold-light group-hover:bg-gold group-hover:text-on-gold'
                }`}
              >
                <Icon d={c.icon} />
              </span>
              <span className="block min-w-0">
                <span className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 sm:mt-4">{c.label}</span>
                <span className="mt-1 block break-words font-bold text-zinc-900 group-hover:text-gold-dark">{c.value}</span>
                <span className="mt-1 flex items-center gap-1 text-sm text-zinc-500">
                  {c.note} <span className="transition group-hover:translate-x-0.5">→</span>
                </span>
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* FORM + INFO */}
      <section className="mx-auto grid max-w-6xl gap-8 px-4 py-14 lg:grid-cols-[1.45fr_1fr] md:py-20">
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm md:p-8">
          <h2 className="text-2xl font-extrabold tracking-tight">{s.contactFormTitle}</h2>
          <p className="mb-6 mt-1 text-zinc-600">{s.contactFormIntro}</p>
          <QuoteForm services={services} page="/contact" />
        </div>

        <aside className="space-y-5">
          {steps.length > 0 && (
            <div className="rounded-2xl bg-ink p-6 text-white">
              <h2 className="text-lg font-bold">{s.contactStepsTitle}</h2>
              <ol className="mt-5 space-y-5">
                {steps.map((st, i) => (
                  <li key={st.title} className="relative flex gap-4">
                    {i < steps.length - 1 && <span aria-hidden className="absolute left-[15px] top-9 h-[calc(100%-12px)] w-px bg-white/15" />}
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold text-sm font-bold text-on-gold">{i + 1}</span>
                    <span>
                      <span className="block font-semibold">{st.title}</span>
                      <span className="mt-0.5 block text-sm text-zinc-400">{st.text}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          <div className="rounded-2xl border border-zinc-200 p-6">
            <div className="flex items-start gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-zinc-100 text-gold-dark">
                <Icon d={I.clock} />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Working hours</p>
                <p className="mt-1 font-semibold">{s.hours}</p>
              </div>
            </div>
            <div className="mt-5 flex items-start gap-4 border-t border-zinc-100 pt-5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-zinc-100 text-gold-dark">
                <Icon d={I.pin} />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Workshop</p>
                <address className="mt-1 text-sm not-italic leading-relaxed text-zinc-700">
                  <span className="font-semibold text-zinc-900">{s.siteName}</span>
                  <br />
                  {s.address}
                  <br />
                  {s.city}, {s.state} {s.pincode}
                </address>
                <a href={directions} target="_blank" rel="noopener" className="mt-3 inline-block text-sm font-semibold text-gold-dark hover:underline">
                  Get directions →
                </a>
              </div>
            </div>
            {s.gstin && <p className="mt-5 border-t border-zinc-100 pt-4 text-xs text-zinc-500">GSTIN: {s.gstin}</p>}
          </div>
        </aside>
      </section>

      {/* FAQ */}
      {faqs.length > 0 && (
        <section className="bg-zinc-50 py-14 md:py-16">
          <div className="mx-auto grid max-w-6xl gap-8 px-4 md:grid-cols-[1fr_1.6fr]">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight md:text-3xl">{s.homeFaqTitle}</h2>
              <p className="mt-3 text-zinc-600">Can&apos;t find your answer? Call or WhatsApp us, we&apos;re happy to help.</p>
            </div>
            <div className="divide-y divide-zinc-200 rounded-2xl border border-zinc-200 bg-white">
              {faqs.slice(0, 6).map((f) => (
                <details key={f._id} name="faq" className="group px-5 py-4">
                  <summary className="flex cursor-pointer items-center justify-between gap-4 font-semibold">
                    {f.question}
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-gold-dark transition group-open:rotate-45 group-open:bg-gold group-open:text-on-gold">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 text-zinc-600">{f.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* MAP */}
      {mapOk ? (
        <iframe title={`${s.siteName} location on Google Maps`} src={s.mapEmbedUrl} className="h-[420px] w-full border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
      ) : (
        <section className="bg-machined text-white">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 py-12 md:flex-row md:items-center">
            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gold text-on-gold">
                <Icon d={I.pin} className="h-6 w-6" />
              </span>
              <div>
                <p className="text-xl font-bold">Find us in {s.city}</p>
                <p className="mt-1 max-w-xl text-sm text-zinc-400">{s.address}</p>
              </div>
            </div>
            <a href={directions} target="_blank" rel="noopener" className="rounded-md bg-gold px-6 py-3 font-semibold text-on-gold transition hover:bg-gold-light">
              Open in Google Maps
            </a>
          </div>
        </section>
      )}

      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'ContactPage',
          url: `${url}/contact`,
          about: { '@id': `${url}/#business` },
        }}
      />
    </>
  );
}
