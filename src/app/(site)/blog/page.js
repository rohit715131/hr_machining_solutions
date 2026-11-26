import Link from 'next/link';
import { pageHeading, pageMeta } from '@/lib/seo';
import { getPosts, getServices, getSettings } from '@/lib/data';
import { Img, PageHero, siteUrl, waLink } from '@/components/site/ui';
import BlogBrowser from '@/components/site/BlogBrowser';

export async function generateMetadata() {
  'use cache';
  const s = await getSettings();
  return pageMeta(s, 'seoBlog', {
    title: 'Blog – Machining Tips & Updates',
    description: `Machining guides, tips for getting a quick quote, and updates from ${s.siteName}, ${s.city}.`,
    path: '/blog',
  });
}

const fmt = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : '');

export default async function BlogPage() {
  const [posts, services, s] = await Promise.all([getPosts(), getServices(), getSettings()]);
  const [featured, ...rest] = posts;

  return (
    <>
      <PageHero title={pageHeading(s, 'seoBlog', 'Blog')} intro={s.blogIntro} crumbs={[{ name: 'Blog' }]} siteUrl={siteUrl()} />

      {posts.length === 0 ? (
        <p className="py-24 text-center text-zinc-500">Articles coming soon.</p>
      ) : (
        <>
          {/* Featured (latest) article */}
          <section className="mx-auto max-w-6xl px-4 pt-12">
            <article className="group relative grid overflow-hidden rounded-2xl border border-zinc-200 bg-white transition hover:border-gold/60 hover:shadow-xl md:grid-cols-2">
              <div className="relative min-h-56 overflow-hidden bg-machined md:min-h-80">
                {featured.coverImage?.url ? (
                  <Img
                    img={featured.coverImage}
                    alt={featured.coverImage.alt || featured.title}
                    priority
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center p-8">
                    <span className="steel-text text-center text-3xl font-extrabold leading-tight">{featured.title}</span>
                  </div>
                )}
                <span className="absolute left-4 top-4 rounded-full bg-gold px-3 py-1 text-xs font-bold text-on-gold">Latest</span>
              </div>
              <div className="flex flex-col justify-center p-6 md:p-10">
                <p className="text-sm text-zinc-500">
                  <time dateTime={featured.publishedAt || featured.createdAt}>{fmt(featured.publishedAt || featured.createdAt)}</time> · {featured.readingMinutes} min read
                </p>
                <h2 className="mt-2 text-2xl font-extrabold leading-tight md:text-3xl">
                  <Link href={`/blog/${featured.slug}`} className="after:absolute after:inset-0 group-hover:text-gold-dark">
                    {featured.title}
                  </Link>
                </h2>
                {featured.excerpt && <p className="mt-3 text-zinc-600">{featured.excerpt}</p>}
                <span className="mt-6 inline-flex items-center gap-2 font-semibold">
                  Read the article <span className="transition group-hover:translate-x-1">→</span>
                </span>
              </div>
            </article>
          </section>

          <section className="mx-auto grid max-w-6xl gap-10 px-4 py-12 lg:grid-cols-[1fr_300px]">
            <div>
              <h2 className="mb-5 text-xl font-bold">{rest.length ? 'More articles' : 'All articles'}</h2>
              {rest.length ? (
                <BlogBrowser posts={posts} featuredId={featured._id} />
              ) : (
                <p className="rounded-xl border border-dashed border-zinc-300 p-8 text-center text-zinc-500">More articles are on the way.</p>
              )}
            </div>

            <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
              <div className="rounded-xl bg-ink p-6 text-white">
                <p className="text-lg font-bold">Have a drawing?</p>
                <p className="mt-1 text-sm text-zinc-400">Skip the reading, get a price for your part.</p>
                <Link href="/get-quote" className="mt-4 block rounded-md bg-gold py-2.5 text-center font-semibold text-on-gold transition hover:bg-gold-light">
                  Send your drawing
                </Link>
                <a href={waLink(s, 'Hi, I have a question about machining.')} target="_blank" rel="noopener" className="mt-2 block rounded-md border border-white/20 py-2.5 text-center text-sm font-semibold transition hover:border-[#3fd17a]">
                  Ask on WhatsApp
                </a>
              </div>
              {services.length > 0 && (
                <nav aria-label="Services" className="rounded-xl border border-zinc-200 p-6">
                  <p className="mb-3 font-bold">What we do</p>
                  <ul className="space-y-2 text-sm">
                    {services.slice(0, 6).map((sv) => (
                      <li key={sv._id}>
                        <Link href={`/services/${sv.slug}`} className="group/l flex items-center justify-between text-zinc-700 hover:text-gold-dark">
                          {sv.title}
                          <span className="opacity-0 transition group-hover/l:opacity-100">→</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              )}
            </aside>
          </section>
        </>
      )}
    </>
  );
}
