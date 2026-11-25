import { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCategories, getCategory, getProducts, getSlugs } from '@/lib/data';
import { PageHero, ProductCard, siteUrl } from '@/components/site/ui';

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
    <Suspense fallback={<div className="bg-machined h-64" />}>
      <CategoryContent params={params} />
    </Suspense>
  );
}

async function CategoryContent({ params }) {
  const { slug } = await params;
  const c = await getCategory(slug);
  if (!c) notFound();
  const [products, categories] = await Promise.all([getProducts({ category: c._id }), getCategories()]);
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
    </>
  );
}
