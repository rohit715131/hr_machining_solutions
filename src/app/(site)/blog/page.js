import Link from 'next/link';
import { getPosts, getSettings } from '@/lib/data';
import { Img, PageHero, siteUrl } from '@/components/site/ui';

export async function generateMetadata() {
  'use cache';
  const s = await getSettings();
  return {
    title: 'Blog – Machining Tips & Updates',
    description: `News, machining guides and updates from ${s.siteName}.`,
    alternates: { canonical: '/blog' },
  };
}

const fmt = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : '');

export default async function BlogPage() {
  const posts = await getPosts();
  return (
    <>
      <PageHero title="Blog" intro="Machining guides, project stories and company updates." crumbs={[{ name: 'Blog' }]} siteUrl={siteUrl()} />
      <section className="mx-auto max-w-6xl px-4 py-12">
        {posts.length === 0 ? (
          <p className="py-16 text-center text-zinc-500">Articles coming soon.</p>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => (
              <article key={p._id} className="group overflow-hidden rounded-xl border border-zinc-200 hover:border-gold">
                <Link href={`/blog/${p.slug}`}>
                  {p.coverImage?.url ? (
                    <Img img={{ ...p.coverImage, url: p.coverImage.thumb || p.coverImage.url, width: undefined }} alt={p.coverImage.alt || p.title} className="aspect-[16/9] w-full object-cover" />
                  ) : (
                    <div className="bg-machined aspect-[16/9]" />
                  )}
                  <div className="p-5">
                    <time className="text-xs text-zinc-500" dateTime={p.publishedAt || p.createdAt}>
                      {fmt(p.publishedAt || p.createdAt)}
                    </time>
                    <h2 className="mt-1 text-lg font-bold group-hover:text-gold-dark">{p.title}</h2>
                    {p.excerpt && <p className="mt-2 line-clamp-3 text-sm text-zinc-600">{p.excerpt}</p>}
                  </div>
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
