import { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCategories, getCategory, getFaqs, getMachines, getProducts, getServices, getSettings, getSlugs } from '@/lib/data';
import { PageHero, ProductCard, siteUrl } from '@/components/site/ui';
import { ChecklistAndMaterials, ContactCard, FaqBlock, HowToOrder, ProcessLinks, WhyUs } from '@/components/site/DetailInfo';

export async function generateStaticParams() {
  const docs = await getSlugs('categories');
  return docs.length ? docs.map((d) => ({ slug: d.slug })) : [{ slug: '__none__' }];
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const c = await getCategory(slug);
  if (!c) return { title: 'Category not found', robots: { index: false } };
  return {
    title: c.seo?.title || c.name,
    description: c.seo?.description || c.description || `${c.name} – precision machined components.`,
    alternates: { canonical: `/category/${c.slug}` },
  };
}

export default function CategoryPage({ params }) {
  return (
    <Suspense fallback={<div className="bg-machined bg-banner h-64" />}>
      <CategoryContent params={params} />
    </Suspense>
  );
}

async function CategoryContent({ params }) {
  const { slug } = await params;
  const c = await getCategory(slug);
  if (!c) notFound();
  const [products, categories, s, machines, services, faqs] = await Promise.all([
    getProducts({ category: c._id }),
    getCategories(),
    getSettings(),
    getMachines(),
    getServices(),
    getFaqs(),
  ]);
  return (
    <>
      <PageHero title={c.name} intro={c.description} crumbs={[{ name: 'Products', href: '/products' }, { name: c.name }]} siteUrl={siteUrl()} />
      <section className="mx-auto max-w-6xl px-4 py-12">
        <nav aria-label="Categories" className="mb-8 flex flex-wrap gap-2">
          <Link href="/products" className="rounded-full border border-zinc-300 px-4 py-1.5 text-sm hover:border-gold">
            All
          </Link>
          {categories.map((x) => (
            <Link
              key={x._id}
              href={`/category/${x.slug}`}
              className={`rounded-full px-4 py-1.5 text-sm ${x.slug === c.slug ? 'bg-ink font-medium text-white' : 'border border-zinc-300 hover:border-gold'}`}
            >
              {x.name}
            </Link>
          ))}
        </nav>
        {products.length === 0 ? (
          <p className="py-16 text-center text-zinc-500">No products in this category yet.</p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        )}
      </section>

      <section className="bg-zinc-50 py-14">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 lg:grid-cols-[1fr_320px]">
          <div className="min-w-0 space-y-12">
            <WhyUs settings={s} machines={machines} what={c.name.toLowerCase()} />
            <HowToOrder settings={s} />
            <ChecklistAndMaterials settings={s} />
            <ProcessLinks services={services} />
            <FaqBlock faqs={faqs} />
          </div>
          <aside className="space-y-5 self-start lg:sticky lg:top-24">
            <div className="rounded-xl border border-zinc-200 bg-white p-5">
              <p className="font-bold">Need {c.name.toLowerCase()} made to size?</p>
              <p className="mt-1 text-sm text-body">Send the drawing or a sample photo and get a price.</p>
              <Link href="/get-quote" className="mt-4 block rounded-md bg-gold py-2.5 text-center text-sm font-semibold text-on-gold transition hover:bg-gold-light">
                Get a quote
              </Link>
            </div>
            <ContactCard settings={s} message={`Hi, I need ${c.name}.`} />
          </aside>
        </div>
      </section>
    </>
  );
}
