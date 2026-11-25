import Link from 'next/link';
import { getFaqs, getIndustries, getMachines, getProducts, getServices, getSettings, getTestimonials } from '@/lib/data';
import { Img, JsonLd, ProductCard, SectionHeading, ServiceCard, telLink, waLink } from '@/components/site/ui';
import QuoteForm from '@/components/site/QuoteForm';
import HeroProcess from '@/components/site/HeroProcess';

export const metadata = { alternates: { canonical: '/' } };

const STEPS = [
  { t: 'Send us the drawing', d: 'PDF, DXF, STEP or just a clear photo with sizes. WhatsApp is fine too.' },
  { t: 'We call you with a price', d: 'After checking material, quantity and tolerance, we tell you the rate and how many days it will take.' },
  { t: 'The job goes on the machine', d: 'Turning, milling or grinding, done here in our own shop.' },
  { t: 'Checked, packed, sent', d: 'Sizes are checked before packing. We send it across Delhi NCR, or you can pick it up.' },
];

export default async function HomePage() {
  const [s, services, featured, latest, machines, industries, testimonials, faqs] = await Promise.all([
    getSettings(),
    getServices(),
    getProducts({ featured: true, limit: 8 }),
    getProducts({ limit: 8 }),
    getMachines(),
    getIndustries(),
    getTestimonials(),
    getFaqs(),
  ]);
  const products = featured.length ? featured : latest;
  const stats = s.stats || [];

  return (
    <>
      {/* HERO */}
      <section className="bg-machined relative isolate overflow-hidden text-white">
        {/* background layers */}
        {s.heroImage?.url && (
          <Img img={s.heroImage} priority alt="" sizes="100vw" className="absolute inset-0 -z-20 h-full w-full object-cover opacity-[0.12]" />
        )}
        <div
          aria-hidden
          className="absolute inset-0 -z-10 opacity-60 [background-image:linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] [background-size:44px_44px] [mask-image:radial-gradient(ellipse_at_30%_40%,black_20%,transparent_70%)]"
        />
        <svg aria-hidden viewBox="0 0 200 200" className="hx-gear absolute -right-24 -top-24 -z-10 h-[420px] w-[420px] text-gold/10">
          <path
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            d="M100 20l9 0 3 16 12 4 13-10 12 9-6 15 8 10 16-1 4 12-14 8 1 13 15 6-3 12-16 0-6 11 9 14-9 9-14-9-11 6 0 16-12 3-6-15-13-1-8 14-12-4 1-16-10-8-15 6-9-12 10-13-4-12-16-3 0-9 16-3 4-12-10-13 9-12 15 6 10-8-1-16 12-4 8 14 13-1z"
          />
          <circle cx="100" cy="100" r="34" fill="none" stroke="currentColor" strokeWidth="3" />
        </svg>
        <div aria-hidden className="absolute -bottom-40 -left-32 -z-10 h-96 w-96 rounded-full bg-gold/10 blur-3xl" />

        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 md:py-20 lg:grid-cols-[1fr_1.05fr]">
          <div>
            <p className="hx-rise text-sm text-zinc-400">
              Machine shop · {s.city}, {s.state}
            </p>
            <h1 className="steel-text mt-5 text-4xl font-extrabold leading-[1.05] tracking-tight md:text-6xl">{s.heroTitle}</h1>
            <p className="mt-5 max-w-xl text-lg text-zinc-300">{s.heroSubtitle}</p>
            <div className="hx-rise hx-rise-3 mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/get-quote"
                className="rounded-md bg-gold px-6 py-3 font-semibold text-black transition hover:bg-gold-light"
              >
                Send us your drawing
              </Link>
              <a href={telLink(s)} className="rounded-md border border-white/20 px-6 py-3 font-semibold transition hover:border-gold hover:text-gold-light">
                Call {s.phone}
              </a>
              <a href={waLink(s, 'Hi, I need a quote for machining job work.')} target="_blank" rel="noopener" className="rounded-md px-2 py-3 font-semibold text-[#3fd17a] hover:underline">
                or WhatsApp us
              </a>
            </div>
            <p className="hx-rise hx-rise-4 mt-8 text-sm text-zinc-400">
              Open {s.hours.replace(' · ', ', ')}
            </p>
            {stats.length > 0 && (
            <dl className="hx-rise hx-rise-4 mt-8 grid max-w-lg grid-cols-3 gap-4 border-t border-white/10 pt-6">
              {stats.slice(0, 3).map((st) => (
                <div key={st.label}>
                  <dt className="text-xs text-zinc-400">{st.label}</dt>
                  <dd className="mt-1 text-lg font-bold text-white md:text-xl">{st.value}</dd>
                </div>
              ))}
            </dl>
            )}
          </div>
          <div className="hx-rise hx-rise-3">
            <HeroProcess />
            <p className="mt-4 text-center text-xs text-zinc-500">This is roughly how a job moves through our shop.</p>
          </div>
        </div>
      </section>

      {/* SERVICES */}
      {services.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-16 md:py-20">
          <SectionHeading title="What we do" intro="Turning, milling and grinding to your drawing. One piece or a full batch, same care either way." />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((sv) => (
              <ServiceCard key={sv._id} service={sv} />
            ))}
          </div>
        </section>
      )}

      {/* PRODUCTS */}
      {products.length > 0 && (
        <section className="bg-zinc-50 py-16 md:py-20">
          <div className="mx-auto max-w-6xl px-4">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <SectionHeading title="Some parts we make" />
              <Link href="/products" className="mb-10 text-sm font-semibold text-gold-dark hover:underline">
                See all products
              </Link>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {products.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* PROCESS */}
      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-[0.8fr_1.2fr] md:py-20">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight md:text-4xl">How a job works with us</h2>
          <p className="mt-3 text-zinc-600">No long forms, no waiting for a sales team. You talk directly to the people running the machines.</p>
        </div>
        <ol className="divide-y divide-zinc-200 border-y border-zinc-200">
          {STEPS.map((st, i) => (
            <li key={st.t} className="flex gap-5 py-5">
              <span className="w-6 shrink-0 pt-0.5 font-mono text-sm text-gold-dark">{i + 1}.</span>
              <div>
                <h3 className="font-bold">{st.t}</h3>
                <p className="mt-1 text-zinc-600">{st.d}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* MACHINES + INDUSTRIES */}
      {(machines.length > 0 || industries.length > 0) && (
        <section className="bg-machined py-16 text-white md:py-20">
          <div className="mx-auto grid max-w-6xl gap-12 px-4 md:grid-cols-2">
            {machines.length > 0 && (
              <div>
                <h2 className="text-2xl font-extrabold md:text-3xl">Machines in our shop</h2>
                <ul className="mt-6 divide-y divide-white/10 border-y border-white/10">
                  {machines.slice(0, 6).map((m) => (
                    <li key={m._id} className="flex items-center justify-between py-3">
                      <span>{m.name}</span>
                      {m.quantity ? <span className="text-sm text-gold-light">× {m.quantity}</span> : null}
                    </li>
                  ))}
                </ul>
                <Link href="/machines" className="mt-5 inline-block text-sm font-semibold text-gold-light hover:underline">
                  More about our machines
                </Link>
              </div>
            )}
            {industries.length > 0 && (
              <div>
                <h2 className="text-2xl font-extrabold md:text-3xl">Who we usually work for</h2>
                <ul className="mt-6 flex flex-wrap gap-2">
                  {industries.map((ind) => (
                    <li key={ind._id} className="rounded-full border border-white/15 px-4 py-2 text-sm text-zinc-200">
                      {ind.name}
                    </li>
                  ))}
                </ul>
                {s.serviceAreas?.length > 0 && <p className="mt-6 text-sm text-zinc-400">We deliver around {s.serviceAreas.join(', ')}.</p>}
              </div>
            )}
          </div>
        </section>
      )}

      {/* TESTIMONIALS */}
      {testimonials.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-16 md:py-20">
          <SectionHeading title="What customers say" />
          <div className="grid gap-5 md:grid-cols-3">
            {testimonials.slice(0, 6).map((t) => (
              <figure key={t._id} className="rounded-xl border border-zinc-200 p-6">
                <p className="text-gold" aria-label={`${t.rating || 5} out of 5 stars`}>
                  {'★'.repeat(Math.min(5, Math.max(1, t.rating || 5)))}
                </p>
                <blockquote className="mt-3 text-zinc-700">“{t.text}”</blockquote>
                <figcaption className="mt-4 text-sm font-semibold">
                  {t.name}
                  {t.company && <span className="font-normal text-zinc-500"> · {t.company}</span>}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* FAQ */}
      {faqs.length > 0 && (
        <section className="bg-zinc-50 py-16 md:py-20">
          <div className="mx-auto max-w-3xl px-4">
            <SectionHeading title="Questions people usually ask" />
            <div className="divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-white">
              {faqs.map((f) => (
                <details key={f._id} className="group px-5 py-4">
                  <summary className="flex cursor-pointer items-center justify-between gap-4 font-semibold">
                    {f.question}
                    <span className="text-gold transition group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-3 text-zinc-600">{f.answer}</p>
                </details>
              ))}
            </div>
          </div>
          <JsonLd
            data={{
              '@context': 'https://schema.org',
              '@type': 'FAQPage',
              mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
            }}
          />
        </section>
      )}

      {/* QUOTE */}
      <section className="bg-machined py-16 text-white md:py-20">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 md:grid-cols-[1fr_1.4fr]">
          <div>
            <h2 className="text-3xl font-extrabold">Got a drawing? Send it over.</h2>
            <p className="mt-4 text-zinc-300">Fill this in, or just send the drawing on WhatsApp. We&apos;ll get back to you with a price.</p>
            <dl className="mt-8 space-y-4 text-sm">
              <div>
                <dt className="text-zinc-500">Workshop</dt>
                <dd className="mt-0.5 text-zinc-200">{s.address}, {s.city}</dd>
              </div>
              <div>
                <dt className="text-zinc-500">Phone</dt>
                <dd className="mt-0.5">
                  <a href={telLink(s)} className="text-white hover:text-gold-light">
                    {s.phone}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-zinc-500">Timings</dt>
                <dd className="mt-0.5 text-zinc-200">{s.hours}</dd>
              </div>
            </dl>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-6">
            <QuoteForm services={services} page="/" dark />
          </div>
        </div>
      </section>
    </>
  );
}
