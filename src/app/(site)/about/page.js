import Link from 'next/link';
import { pageMeta } from '@/lib/seo';
import { getIndustries, getMachines, getServices, getSettings } from '@/lib/data';
import { Breadcrumbs, Img, Prose, SecondaryPhone, siteUrl, telLink, waLink } from '@/components/site/ui';

export async function generateMetadata() {
  'use cache';
  const s = await getSettings();
  return pageMeta(s, 'seoAbout', {
    title: 'About Us',
    description: s.aboutIntro || s.aboutShort,
    path: '/about',
  });
}

const VALUE_ICONS = [
  'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 13h6M9 17h4',
  'M7 5h10M7 9h10M7 5c4 0 6 1.5 6 4s-2 4-6 4l7 7',
  'M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z',
  'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z',
  'M12 2l3 6 6 .9-4.5 4.3 1 6.3L12 16.6 6.5 19.5l1-6.3L3 8.9 9 8z',
];

/** Drop a leading "## <story title>" from the markdown so the heading isn't shown twice. */
function storyBody(md = '', title = '') {
  const lines = md.trim().split('\n');
  if (lines[0]?.replace(/^#+\s*/, '').trim().toLowerCase() === title.trim().toLowerCase()) return lines.slice(1).join('\n').trim();
  return md;
}

export default async function AboutPage() {
  const [s, services, machines, industries] = await Promise.all([getSettings(), getServices(), getMachines(), getIndustries()]);
  const url = siteUrl();
  const values = (s.aboutValues || []).filter((v) => v.title);
  const facts = [
    { value: services.length, label: 'Machining processes' },
    { value: machines.length, label: 'Machine types in-house' },
    { value: industries.length, label: 'Industries served' },
    { value: s.serviceAreas?.length || 0, label: 'Areas we deliver to' },
  ].filter((f) => f.value > 0);
  const mapOk = s.mapEmbedUrl && /^https:\/\/(www\.)?google\.[a-z.]+\/maps\/embed/.test(s.mapEmbedUrl);

  return (
    <>
      {/* HERO */}
      <section className="bg-machined bg-banner relative overflow-hidden text-white">
        <div aria-hidden className="absolute -left-32 bottom-0 h-96 w-96 rounded-full bg-gold/10 blur-3xl" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 md:grid-cols-[1.2fr_1fr] md:py-20">
          <div>
            <Breadcrumbs items={[{ name: 'About' }]} siteUrl={url} />
            <h1 className="steel-text mt-6 text-4xl font-extrabold leading-[1.05] tracking-tight md:text-5xl">{s.aboutHeading}</h1>
            <p className="mt-5 max-w-xl text-lg text-zinc-300">{s.aboutIntro}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/get-quote" className="rounded-md bg-gold px-6 py-3 font-semibold text-on-gold transition hover:bg-gold-light">
                Work with us
              </Link>
              <Link href="/machines" className="rounded-md border border-white/20 px-6 py-3 font-semibold transition hover:border-gold hover:text-gold-light">
                See our capabilities
              </Link>
            </div>
          </div>
          <div className="relative">
            <div aria-hidden className="absolute -inset-4 rounded-3xl bg-gold/10 blur-2xl" />
            {s.aboutImage?.url ? (
              <Img img={s.aboutImage} alt={s.aboutImage.alt || s.siteName} priority sizes="(max-width: 768px) 100vw, 45vw" className="relative aspect-[4/3] w-full rounded-2xl object-cover shadow-2xl ring-1 ring-white/10" />
            ) : (
              <div className="relative flex aspect-[4/3] items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] shadow-2xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/brand/hr-logo.webp" alt={s.siteName} width={400} height={384} className="h-auto w-1/2" />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* FACTS */}
      {facts.length > 0 && (
        <section className="border-b border-zinc-200 bg-white">
          <dl className="mx-auto grid max-w-6xl grid-cols-2 px-4 md:grid-cols-4 md:divide-x md:divide-zinc-200">
            {facts.map((f) => (
              <div key={f.label} className="py-7 text-center">
                <dd className="text-4xl font-extrabold text-heading">{f.value}</dd>
                <dt className="mt-1 text-sm text-zinc-500">{f.label}</dt>
              </div>
            ))}
          </dl>
        </section>
      )}

      {/* STORY */}
      <section className="mx-auto grid max-w-6xl gap-12 px-4 py-16 md:grid-cols-[1.3fr_1fr] md:py-20">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight md:text-4xl">{s.aboutStoryTitle}</h2>
          <div className="mt-2 h-1 w-16 rounded-full bg-gold" />
          <div className="mt-6">{s.aboutContent ? <Prose md={storyBody(s.aboutContent, s.aboutStoryTitle)} className="prose-article text-[17px]" /> : <p className="text-lg text-body-strong">{s.aboutShort}</p>}</div>
        </div>
        <aside className="space-y-4 self-start md:sticky md:top-24">
          <div className="rounded-2xl border border-zinc-200 p-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">At a glance</p>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between gap-4 border-b border-zinc-100 pb-3">
                <dt className="text-zinc-500">Business</dt>
                <dd className="text-right font-semibold">{s.siteName}</dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-zinc-100 pb-3">
                <dt className="text-zinc-500">Location</dt>
                <dd className="text-right font-semibold">
                  {s.city}, {s.state}
                </dd>
              </div>
              {services.length > 0 && (
                <div className="flex justify-between gap-4 border-b border-zinc-100 pb-3">
                  <dt className="text-zinc-500">Work</dt>
                  <dd className="text-right font-semibold">{services.slice(0, 3).map((x) => x.title.replace(/ job work| manufacturing/i, '')).join(', ')}</dd>
                </div>
              )}
              <div className="flex justify-between gap-4 border-b border-zinc-100 pb-3">
                <dt className="text-zinc-500">Timings</dt>
                <dd className="text-right font-semibold">{s.hours}</dd>
              </div>
              {s.gstin && (
                <div className="flex justify-between gap-4">
                  <dt className="text-zinc-500">GSTIN</dt>
                  <dd className="text-right font-mono text-xs font-semibold">{s.gstin}</dd>
                </div>
              )}
            </dl>
          </div>
          <div className="rounded-2xl bg-ink p-6 text-white">
            <p className="text-sm text-zinc-400">Talk to us</p>
            <a href={telLink(s)} className="mt-1 block text-2xl font-bold hover:text-gold-light">
              {s.phone}
            </a>
            <SecondaryPhone settings={s} prefix="Also: " className="mt-1 block text-sm font-semibold text-zinc-300 hover:text-gold-light" />
            <a href={waLink(s)} target="_blank" rel="noopener" className="mt-4 block rounded-md bg-[#1fa855] py-2.5 text-center text-sm font-semibold">
              Chat on WhatsApp
            </a>
          </div>
        </aside>
      </section>

      {/* VALUES */}
      {values.length > 0 && (
        <section className="bg-zinc-50 py-16 md:py-20">
          <div className="mx-auto max-w-6xl px-4">
            <h2 className="text-2xl font-extrabold tracking-tight md:text-4xl">{s.aboutValuesTitle}</h2>
            <div className={`mt-10 grid gap-5 sm:grid-cols-2 ${values.length >= 4 ? 'lg:grid-cols-4' : values.length === 3 ? 'lg:grid-cols-3' : ''}`}>
              {values.map((v, i) => (
                <div key={v.title} className="group relative overflow-hidden rounded-2xl border border-zinc-200 bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-gold/60 hover:shadow-xl">
                  <span aria-hidden className="absolute -right-3 -top-4 text-7xl font-black text-zinc-100 transition group-hover:text-gold/15">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-ink text-gold-light transition group-hover:bg-gold group-hover:text-on-gold">
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <path d={VALUE_ICONS[i % VALUE_ICONS.length]} />
                    </svg>
                  </span>
                  <h3 className="relative mt-5 text-lg font-bold">{v.title}</h3>
                  <p className="relative mt-2 text-sm leading-relaxed text-body">{v.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* WHAT WE DO + SHOP */}
      {(services.length > 0 || machines.length > 0) && (
        <section className="mx-auto grid max-w-6xl gap-12 px-4 py-16 md:grid-cols-2 md:py-20">
          {services.length > 0 && (
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight">What we do</h2>
              <ul className="mt-6 divide-y divide-zinc-200 border-y border-zinc-200">
                {services.map((sv) => (
                  <li key={sv._id}>
                    <Link href={`/services/${sv.slug}`} className="group flex items-center justify-between gap-4 py-4">
                      <span>
                        <span className="block font-semibold group-hover:text-gold-dark">{sv.title}</span>
                        {sv.shortDescription && <span className="mt-0.5 block text-sm text-zinc-500">{sv.shortDescription}</span>}
                      </span>
                      <span className="text-gold transition group-hover:translate-x-1">→</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="space-y-8">
            {machines.length > 0 && (
              <div>
                <h2 className="text-2xl font-extrabold tracking-tight">Inside our shop</h2>
                <ul className="mt-6 flex flex-wrap gap-2">
                  {machines.map((m) => (
                    <li key={m._id} className="rounded-full bg-ink px-4 py-2 text-sm font-medium text-white">
                      {m.name}
                      {m.quantity ? <span className="ml-1 text-gold-light">× {m.quantity}</span> : null}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {industries.length > 0 && (
              <div>
                <h3 className="font-bold">Industries we work for</h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {industries.map((ind) => (
                    <li key={ind._id} className="rounded-full border border-zinc-300 px-3 py-1.5 text-sm text-body-strong">
                      {ind.name}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <Link href="/machines" className="inline-block text-sm font-semibold text-gold-dark hover:underline">
              Full capabilities →
            </Link>
          </div>
        </section>
      )}

      {/* VISIT */}
      <section className="bg-zinc-50 py-16">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 md:grid-cols-[1fr_1.4fr]">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight">Visit the workshop</h2>
            <p className="mt-3 text-body">Bring a sample or your drawing and we can talk through the job in person.</p>
            <address className="mt-6 space-y-3 text-sm not-italic">
              <p>
                <span className="block text-zinc-500">Address</span>
                <span className="font-semibold">
                  {s.address}, {s.city}, {s.state} {s.pincode}
                </span>
              </p>
              <p>
                <span className="block text-zinc-500">Timings</span>
                <span className="font-semibold">{s.hours}</span>
              </p>
              <p>
                <span className="block text-zinc-500">Phone</span>
                <a href={telLink(s)} className="font-semibold hover:text-gold-dark">
                  {s.phone}
                </a>
                <SecondaryPhone settings={s} className="block font-semibold hover:text-gold-dark" />
              </p>
            </address>
            {s.mapLink && (
              <a href={s.mapLink} target="_blank" rel="noopener" className="mt-6 inline-block rounded-md border border-zinc-300 px-5 py-2.5 text-sm font-semibold transition hover:border-gold">
                Open in Google Maps
              </a>
            )}
          </div>
          {mapOk ? (
            <iframe title={`${s.siteName} on Google Maps`} src={s.mapEmbedUrl} className="h-80 w-full rounded-2xl border-0 shadow-lg md:h-full" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          ) : (
            <div className="bg-machined flex min-h-64 flex-col items-center justify-center rounded-2xl p-8 text-center text-white">
              <svg viewBox="0 0 24 24" className="h-10 w-10 text-gold" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
                <path d="M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11z" />
                <circle cx="12" cy="10" r="2.5" />
              </svg>
              <p className="mt-3 font-semibold">
                {s.city}, {s.state}
              </p>
              <p className="mt-1 max-w-xs text-sm text-zinc-400">{s.address}</p>
              <a
                href={s.mapLink || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${s.siteName}, ${s.address}, ${s.city}`)}`}
                target="_blank"
                rel="noopener"
                className="mt-5 rounded-md bg-gold px-5 py-2.5 text-sm font-semibold text-on-gold transition hover:bg-gold-light"
              >
                Get directions
              </a>
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-machined text-white">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 py-14 md:flex-row md:items-center">
          <div className="max-w-xl">
            <h2 className="text-3xl font-extrabold">{s.aboutCtaTitle}</h2>
            <p className="mt-3 text-zinc-300">{s.aboutCtaText}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/get-quote" className="rounded-md bg-gold px-6 py-3 font-semibold text-on-gold transition hover:bg-gold-light">
              Send your drawing
            </Link>
            <a href={waLink(s, 'Hi, I would like to discuss a machining job.')} target="_blank" rel="noopener" className="rounded-md border border-white/20 px-6 py-3 font-semibold transition hover:border-[#3fd17a] hover:text-[#3fd17a]">
              WhatsApp us
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
