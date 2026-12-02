import { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getFaqs, getMachines, getService, getServices, getSettings, getSlugs } from '@/lib/data';
import { Img, JsonLd, PageHero, Prose, SecondaryPhone, siteUrl, telLink, waLink } from '@/components/site/ui';
import QuoteForm from '@/components/site/QuoteForm';
import { ChecklistAndMaterials, FaqBlock, HowToOrder, WhyUs } from '@/components/site/DetailInfo';

export async function generateStaticParams() {
  const docs = await getSlugs('services');
  return docs.length ? docs.map((d) => ({ slug: d.slug })) : [{ slug: '__none__' }];
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const sv = await getService(slug);
  if (!sv) return { title: 'Service not found', robots: { index: false } };
  const title = sv.seo?.title || sv.title;
  const description = sv.seo?.description || sv.shortDescription;
  return {
    title,
    description,
    alternates: { canonical: `/services/${sv.slug}` },
    openGraph: { title, description, ...(sv.image?.url ? { images: [{ url: sv.image.url }] } : {}) },
  };
}

export default function ServicePage({ params }) {
  return (
    <Suspense fallback={<div className="bg-machined bg-banner h-64" />}>
      <ServiceContent params={params} />
    </Suspense>
  );
}

async function ServiceContent({ params }) {
  const { slug } = await params;
  const [sv, s, all, machines, faqs] = await Promise.all([getService(slug), getSettings(), getServices(), getMachines(), getFaqs()]);
  if (!sv) notFound();
  const url = siteUrl();
  return (
    <>
      <PageHero title={sv.title} intro={sv.shortDescription} crumbs={[{ name: 'Services', href: '/services' }, { name: sv.title }]} siteUrl={url} />
      <section className="mx-auto grid max-w-6xl gap-12 px-4 py-14 lg:grid-cols-[1fr_340px]">
        <article>
          {sv.image?.url && <Img img={sv.image} alt={sv.image.alt || sv.title} priority sizes="(max-width: 1024px) 100vw, 65vw" className="mb-8 aspect-[16/9] w-full rounded-xl object-cover" />}
          {sv.highlights?.length > 0 && (
            <ul className="mb-8 grid gap-3 sm:grid-cols-2">
              {sv.highlights.map((h) => (
                <li key={h} className="flex gap-3 rounded-lg border border-zinc-200 p-4 text-sm">
                  <span className="text-gold">◆</span>
                  {h}
                </li>
              ))}
            </ul>
          )}
          <Prose md={sv.content} />
          <div className="mt-12 space-y-12">
            <WhyUs settings={s} machines={machines} what={sv.title.toLowerCase()} />
            <HowToOrder settings={s} />
            <ChecklistAndMaterials settings={s} />
            <FaqBlock faqs={faqs} />
          </div>
          <div id="quote-box" className="mt-12 rounded-xl bg-zinc-50 p-6">
            <h2 className="text-xl font-bold">Request a quote for {sv.title.toLowerCase()}</h2>
            <p className="mb-5 mt-1 text-sm text-body">Upload your drawing and we&apos;ll get back to you quickly.</p>
            <QuoteForm page={`/services/${sv.slug}`} defaultService={sv.title} />
          </div>
        </article>
        <aside className="space-y-5 self-start lg:sticky lg:top-24">
          <div className="bg-machined rounded-xl p-6 text-white">
            <p className="text-sm text-zinc-300">Talk to us directly</p>
            <a href={telLink(s)} className="mt-1 block text-2xl font-bold hover:text-gold-light">
              {s.phone}
            </a>
            <SecondaryPhone settings={s} prefix="Also: " className="mt-1 block text-sm font-semibold text-zinc-300 hover:text-gold-light" />
            <p className="mt-1 text-xs text-zinc-400">{s.hours}</p>
            <a href={waLink(s, `Hi, I need ${sv.title}.`)} target="_blank" rel="noopener" className="mt-4 block rounded-md bg-[#1fa855] py-2.5 text-center font-semibold">
              Chat on WhatsApp
            </a>
          </div>
          {all.length > 1 && (
            <nav aria-label="Other services" className="rounded-xl border border-zinc-200 p-6">
              <h2 className="mb-3 font-bold">Other services</h2>
              <ul className="space-y-2 text-sm">
                {all
                  .filter((x) => x.slug !== sv.slug)
                  .map((x) => (
                    <li key={x._id}>
                      <Link href={`/services/${x.slug}`} className="text-body-strong hover:text-gold-dark">
                        → {x.title}
                      </Link>
                    </li>
                  ))}
              </ul>
            </nav>
          )}
        </aside>
      </section>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: sv.title,
          description: sv.seo?.description || sv.shortDescription,
          url: `${url}/services/${sv.slug}`,
          provider: { '@id': `${url}/#business` },
          areaServed: s.serviceAreas,
        }}
      />
    </>
  );
}
