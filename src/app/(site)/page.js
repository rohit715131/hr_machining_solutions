import Link from 'next/link';
import { getFaqs, getIndustries, getMachines, getProducts, getServices, getSettings, getTestimonials } from '@/lib/data';
import { Img, JsonLd, ProductCard, SecondaryPhone, SectionHeading, ServiceCard, telLink, waLink } from '@/components/site/ui';
import QuoteForm from '@/components/site/QuoteForm';
import HeroProcess from '@/components/site/HeroProcess';
import ProcessSteps from '@/components/site/ProcessSteps';

export const metadata = { alternates: { canonical: '/' } };

const HOME_SERVICES = 6;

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

        {/* Mobile order: intro → animation → buttons. Desktop: text left, animation right. */}
        <div className="mx-auto grid max-w-6xl gap-x-12 gap-y-7 px-4 pb-10 pt-8 md:py-20 lg:grid-cols-[1fr_1.05fr] lg:grid-rows-[auto_auto] lg:gap-y-0">
          <div className="lg:col-start-1 lg:row-start-1 lg:self-end">
            <p className="hx-rise text-sm text-zinc-400">
              Machine shop · {s.city}, {s.state}
            </p>
            <h1 className="steel-text mt-4 text-[2rem] font-extrabold leading-[1.08] tracking-tight sm:text-4xl md:mt-5 md:text-6xl md:leading-[1.05]">{s.heroTitle}</h1>
            <p className="mt-4 max-w-xl text-base text-zinc-300 md:mt-5 md:text-lg">{s.heroSubtitle}</p>
          </div>

          <div className="hx-rise hx-rise-2 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center">
            <HeroProcess />
            <p className="mt-3 text-center text-xs text-zinc-500 md:mt-4">This is roughly how a job moves through our shop.</p>
          </div>

          <div className="lg:col-start-1 lg:row-start-2 lg:self-start">
            <div className="hx-rise hx-rise-3 grid grid-cols-2 items-center gap-3 sm:flex sm:flex-wrap lg:mt-8">
              <Link
                href="/get-quote"
                className="rounded-md bg-gold px-3 py-3 text-center text-[15px] font-semibold text-on-gold transition hover:bg-gold-light sm:px-6 sm:text-base"
              >
                Send us your drawing
              </Link>
              <a href={telLink(s)} className="rounded-md border border-white/20 px-3 py-3 text-center text-[15px] font-semibold transition hover:border-gold hover:text-gold-light sm:px-6 sm:text-base">
                <span className="sm:hidden">Call us</span>
                <span className="hidden sm:inline">Call {s.phone}</span>
              </a>
              <a href={waLink(s, 'Hi, I need a quote for machining job work.')} target="_blank" rel="noopener" className="col-span-2 rounded-md px-2 py-1 text-center font-semibold text-[#3fd17a] hover:underline sm:py-3 sm:text-left">
                or WhatsApp us
              </a>
            </div>
            <p className="hx-rise hx-rise-4 mt-4 text-sm text-zinc-400 md:mt-8">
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
        </div>
      </section>

      {/* SERVICES */}
      {services.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-16 md:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading title={s.homeServicesTitle} intro={s.homeServicesIntro} />
            {services.length > HOME_SERVICES && (
              <Link href="/services" className="mb-10 text-sm font-semibold text-gold-dark hover:underline">
                See all services
              </Link>
            )}
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.slice(0, HOME_SERVICES).map((sv) => (
              <ServiceCard key={sv._id} service={sv} />
            ))}
          </div>
          {services.length > HOME_SERVICES && (
            <div className="mt-8 text-center">
              <Link href="/services" className="inline-block rounded-md border border-zinc-300 px-6 py-3 text-sm font-semibold transition hover:border-gold hover:text-gold-dark">
                View all {services.length} services
              </Link>
            </div>
          )}
        </section>
      )}

      {/* PRODUCTS */}
      {products.length > 0 && (
        <section className="bg-zinc-50 py-16 md:py-20">
          <div className="mx-auto max-w-6xl px-4">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <SectionHeading title={s.homeProductsTitle} />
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
      <ProcessSteps settings={s} />

      {/* MACHINES + INDUSTRIES */}
      {(machines.length > 0 || industries.length > 0) && (
        <section className="bg-machined py-16 text-white md:py-20">
          <div className="mx-auto grid max-w-6xl gap-12 px-4 md:grid-cols-2">
            {machines.length > 0 && (
              <div>
                <h2 className="text-2xl font-extrabold md:text-3xl">{s.homeMachinesTitle}</h2>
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
                <h2 className="text-2xl font-extrabold md:text-3xl">{s.homeIndustriesTitle}</h2>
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
          <SectionHeading title={s.homeTestimonialsTitle} />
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
            <SectionHeading title={s.homeFaqTitle} />
            <div className="divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-white">
              {faqs.map((f) => (
                <details key={f._id} name="faq" className="group px-5 py-4">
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
            <h2 className="text-3xl font-extrabold">{s.quoteTitle}</h2>
            <p className="mt-4 text-zinc-300">{s.quoteIntro}</p>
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
                  <SecondaryPhone settings={s} className="block text-white hover:text-gold-light" />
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
