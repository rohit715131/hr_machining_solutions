import Link from 'next/link';
import { getCategories, getProducts, getSettings } from '@/lib/data';
import { PageHero, ProductCard, siteUrl } from '@/components/site/ui';

export async function generateMetadata() {
  'use cache';
  const s = await getSettings();
  return {
    title: 'Products – CNC & Machined Components',
    description: `Machined components, shafts, bushes and custom engineering parts manufactured by ${s.siteName} in ${s.city}.`,
    alternates: { canonical: '/products' },
  };
}

export default async function ProductsPage() {
  const [products, categories] = await Promise.all([getProducts(), getCategories()]);
  return (
    <>
      <PageHero title="Our Products" intro="Precision machined components made to your drawing and specification." crumbs={[{ name: 'Products' }]} siteUrl={siteUrl()} />
      <section className="mx-auto max-w-6xl px-4 py-12">
        {categories.length > 0 && (
          <nav aria-label="Categories" className="mb-8 flex flex-wrap gap-2">
            <span className="rounded-full bg-ink px-4 py-1.5 text-sm font-medium text-white">All</span>
            {categories.map((c) => (
              <Link key={c._id} href={`/category/${c.slug}`} className="rounded-full border border-zinc-300 px-4 py-1.5 text-sm hover:border-gold hover:text-gold-dark">
                {c.name}
              </Link>
            ))}
          </nav>
        )}
        {products.length === 0 ? (
          <p className="py-16 text-center text-zinc-500">Products will appear here soon.</p>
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
