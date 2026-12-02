import { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getFaqs, getMachines, getProduct, getProducts, getServices, getSettings, getSlugs } from '@/lib/data';
import { Breadcrumbs, Img, JsonLd, ProductCard, Prose, absUrl, siteUrl, telLink, waLink } from '@/components/site/ui';
import QuoteForm from '@/components/site/QuoteForm';
import { ChecklistAndMaterials, ContactCard, FaqBlock, HowToOrder, ProcessLinks, WhyUs } from '@/components/site/DetailInfo';

export async function generateStaticParams() {
  const docs = await getSlugs('products');
  return docs.length ? docs.map((d) => ({ slug: d.slug })) : [{ slug: '__none__' }];
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = await getProduct(slug);
  if (!p) return { title: 'Product not found', robots: { index: false } };
  const title = p.seo?.title || p.name;
  const description = p.seo?.description || p.shortDescription || `${p.name} – manufactured to drawing. Request a quote.`;
  return {
    title,
    description,
    alternates: { canonical: `/products/${p.slug}` },
    openGraph: { title, description, type: 'website', ...(p.images?.[0] ? { images: [{ url: p.images[0].url }] } : {}) },
  };
}

export default function ProductPage({ params }) {
  return (
    <Suspense fallback={<div className="bg-machined bg-banner h-64" />}>
      <ProductDetail params={params} />
    </Suspense>
  );
}

async function ProductDetail({ params }) {
  const { slug } = await params;
  const [p, s, machines, services, faqs] = await Promise.all([getProduct(slug), getSettings(), getMachines(), getServices(), getFaqs()]);
  if (!p) notFound();
  const related = await getProducts({ category: p.category?._id, exclude: p._id, limit: 4 });
  const url = siteUrl();
  const [main, ...rest] = p.images || [];
  const crumbs = [{ name: 'Products', href: '/products' }];
  if (p.category) crumbs.push({ name: p.category.name, href: `/category/${p.category.slug}` });
  crumbs.push({ name: p.name });

  return (
    <>
      <section className="bg-machined bg-banner text-white">
        <div className="mx-auto max-w-6xl px-4 pt-8">
          <Breadcrumbs items={crumbs} siteUrl={url} />
        </div>
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-10 md:grid-cols-2">
          <div>
            {main ? (
              <a href={main.url} target="_blank" rel="noopener">
                <Img img={main} alt={main.alt || p.name} priority sizes="(max-width: 768px) 100vw, 50vw" className="aspect-[4/3] w-full rounded-xl bg-white object-contain" />
              </a>
            ) : (
              <div className="flex aspect-[4/3] items-center justify-center rounded-xl bg-white/5 text-6xl text-body">⚙</div>
            )}
            {rest.length > 0 && (
              <div className="mt-3 grid grid-cols-4 gap-3">
                {rest.map((img) => (
                  <a key={img.url} href={img.url} target="_blank" rel="noopener">
                    <Img img={{ ...img, url: img.thumb || img.url, width: undefined }} alt={img.alt || p.name} className="aspect-square w-full rounded-lg bg-white object-cover" />
                  </a>
                ))}
              </div>
            )}
          </div>
          <div>
            {p.category && (
              <Link href={`/category/${p.category.slug}`} className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-light">
                {p.category.name}
              </Link>
            )}
            <h1 className="steel-text mt-2 text-3xl font-extrabold tracking-tight md:text-4xl">{p.name}</h1>
            {p.shortDescription && <p className="mt-4 text-lg text-zinc-300">{p.shortDescription}</p>}
            {p.specs?.length > 0 && (
              <table className="mt-6 w-full text-sm">
                <tbody>
                  {p.specs.map((sp, i) => (
                    <tr key={i} className="border-b border-white/10">
                      <th scope="row" className="py-2.5 pr-4 text-left font-medium text-zinc-400">
                        {sp.label}
                      </th>
                      <td className="py-2.5 text-white">{sp.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#quote" className="rounded-md bg-gold px-6 py-3 font-semibold text-on-gold hover:bg-gold-light">
                Get a quote
              </a>
              <a href={waLink(s, `Hi, I'm interested in: ${p.name}`)} target="_blank" rel="noopener" className="rounded-md border border-white/20 px-6 py-3 font-semibold hover:border-[#3fd17a]">
                WhatsApp
              </a>
              <a href={telLink(s)} className="px-2 py-3 font-semibold text-zinc-300 hover:text-white">
                {s.phone}
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-12 px-4 py-14 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-12">
          <section>
            <h2 className="mb-4 text-xl font-extrabold tracking-tight md:text-2xl">About this product</h2>
            {p.description ? <Prose md={p.description} /> : <p className="text-body-strong">{p.shortDescription}</p>}
          </section>
          <WhyUs settings={s} machines={machines} what="this part" />
          <HowToOrder settings={s} />
          <ChecklistAndMaterials settings={s} />
          <ProcessLinks services={services} />
          <FaqBlock faqs={faqs} />
        </div>
        <aside className="space-y-5 self-start lg:sticky lg:top-24">
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-6">
            <h2 className="text-lg font-bold">Enquire about this product</h2>
            <p className="mb-4 mt-1 text-sm text-body">Share quantity and drawing, we&apos;ll send a quote.</p>
            <QuoteForm page={`/products/${p.slug}`} defaultService={p.name} />
          </div>
          <ContactCard settings={s} message={`Hi, I'm interested in: ${p.name}`} />
        </aside>
      </section>

      {related.length > 0 && (
        <section className="bg-zinc-50 py-14">
          <div className="mx-auto max-w-6xl px-4">
            <h2 className="mb-6 text-2xl font-extrabold">Related products</h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((r) => (
                <ProductCard key={r._id} product={r} />
              ))}
            </div>
          </div>
        </section>
      )}

      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: p.name,
          description: p.seo?.description || p.shortDescription || p.name,
          url: `${url}/products/${p.slug}`,
          ...(p.images?.length ? { image: p.images.map((i) => absUrl(i.url)) } : {}),
          ...(p.category ? { category: p.category.name } : {}),
          brand: { '@type': 'Brand', name: s.siteName },
          manufacturer: { '@id': `${url}/#business` },
          ...(p.specs?.length ? { additionalProperty: p.specs.map((x) => ({ '@type': 'PropertyValue', name: x.label, value: x.value })) } : {}),
        }}
      />
    </>
  );
}
