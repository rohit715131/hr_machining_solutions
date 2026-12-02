import { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPost, getPosts, getServices, getSettings, getSlugs } from '@/lib/data';
import { Breadcrumbs, Img, JsonLd, Prose, absUrl, getToc, readingMinutes, siteUrl, telLink, waLink } from '@/components/site/ui';
import ShareButtons from '@/components/site/ShareButtons';

export async function generateStaticParams() {
  const docs = await getSlugs('posts');
  return docs.length ? docs.map((d) => ({ slug: d.slug })) : [{ slug: '__none__' }];
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = await getPost(slug);
  if (!p) return { title: 'Article not found', robots: { index: false } };
  const title = p.seo?.title || p.title;
  const description = p.seo?.description || p.excerpt;
  return {
    title,
    description,
    alternates: { canonical: `/blog/${p.slug}` },
    openGraph: {
      type: 'article',
      title,
      description,
      publishedTime: p.publishedAt || p.createdAt,
      ...(p.coverImage?.url ? { images: [{ url: p.coverImage.url }] } : {}),
    },
  };
}

export default function PostPage({ params }) {
  return (
    <Suspense fallback={<div className="bg-machined bg-banner h-80" />}>
      <PostContent params={params} />
    </Suspense>
  );
}

const longDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
const shortDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

async function PostContent({ params }) {
  const { slug } = await params;
  const [p, s, all, services] = await Promise.all([getPost(slug), getSettings(), getPosts(), getServices()]);
  if (!p) notFound();

  const url = siteUrl();
  const pageUrl = `${url}/blog/${p.slug}`;
  const date = p.publishedAt || p.createdAt;
  const minutes = readingMinutes(p.content);
  const toc = getToc(p.content);
  const idx = all.findIndex((x) => x.slug === p.slug);
  const newer = idx > 0 ? all[idx - 1] : null;
  const older = idx >= 0 && idx < all.length - 1 ? all[idx + 1] : null;
  const more = all.filter((x) => x.slug !== p.slug).slice(0, 3);

  return (
    <>
      {/* reading progress (CSS scroll-driven, no JS) */}
      <div aria-hidden className="read-progress fixed inset-x-0 top-0 z-50 h-1 origin-left bg-gold" />

      {/* HERO */}
      <header className="bg-machined bg-banner relative overflow-hidden text-white">
        <div aria-hidden className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-gold/10 blur-3xl" />
        <div className={`relative mx-auto max-w-4xl px-4 pt-10 ${p.coverImage?.url ? 'pb-40 md:pb-52' : 'pb-14 md:pb-16'}`}>
          <Breadcrumbs items={[{ name: 'Blog', href: '/blog' }, { name: p.title }]} siteUrl={url} />
          <p className="mt-8 inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-gold-light">
            Guide · {minutes} min read
          </p>
          <h1 className="steel-text mt-4 text-3xl font-extrabold leading-tight tracking-tight md:text-5xl">{p.title}</h1>
          {p.excerpt && <p className="mt-5 max-w-2xl text-lg text-zinc-300 md:text-xl">{p.excerpt}</p>}
          <div className="mt-8 flex flex-wrap items-center gap-4 text-sm">
            <span className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/brand/hr-mark.webp" alt="" width={191} height={160} className="h-6 w-auto" />
              </span>
              <span>
                <span className="block font-semibold text-white">{s.siteName}</span>
                <span className="text-zinc-400">
                  <time dateTime={date}>{longDate(date)}</time>
                </span>
              </span>
            </span>
          </div>
        </div>
      </header>

      {p.coverImage?.url && (
        <div className="relative mx-auto -mt-32 max-w-5xl px-4 md:-mt-44">
          <Img img={p.coverImage} alt={p.coverImage.alt || p.title} priority sizes="(max-width: 1024px) 100vw, 1024px" className="aspect-[16/8] w-full rounded-2xl object-cover shadow-2xl ring-1 ring-black/10" />
        </div>
      )}

      {/* BODY */}
      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-12 md:py-16 lg:grid-cols-[1fr_300px]">
        <article className="min-w-0">
          {toc.length > 1 && (
            <details className="mb-8 rounded-xl border border-zinc-200 bg-zinc-50 lg:hidden">
              <summary className="cursor-pointer px-5 py-3 text-sm font-semibold">On this page ({toc.length})</summary>
              <TocList toc={toc} />
            </details>
          )}

          <Prose md={p.content} className="prose-article text-[17px]" />

          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-y border-zinc-200 py-5">
            <p className="text-sm text-zinc-500">
              Published <time dateTime={date}>{longDate(date)}</time>
              {p.updatedAt && shortDate(p.updatedAt) !== shortDate(date) && <> · Updated {shortDate(p.updatedAt)}</>}
            </p>
            <ShareButtons url={pageUrl} title={p.title} />
          </div>

          {/* author box */}
          <div className="mt-8 flex flex-col gap-5 rounded-2xl border border-zinc-200 p-6 sm:flex-row sm:items-center">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-ink">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/hr-mark.webp" alt="" width={191} height={160} className="h-9 w-auto" />
            </span>
            <div className="flex-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Written by</p>
              <p className="text-lg font-bold">The team at {s.siteName}</p>
              <p className="mt-1 text-sm text-body">{s.aboutShort}</p>
            </div>
            <Link href="/about" className="shrink-0 text-sm font-semibold text-gold-dark hover:underline">
              About us
            </Link>
          </div>

          {/* prev / next */}
          {(newer || older) && (
            <nav aria-label="More articles" className="mt-8 grid gap-4 sm:grid-cols-2">
              {older ? (
                <Link href={`/blog/${older.slug}`} className="group rounded-xl border border-zinc-200 p-5 transition hover:border-gold/60 hover:shadow-lg">
                  <span className="text-xs text-zinc-500">← Previous</span>
                  <span className="mt-1 block font-semibold group-hover:text-gold-dark">{older.title}</span>
                </Link>
              ) : (
                <span />
              )}
              {newer && (
                <Link href={`/blog/${newer.slug}`} className="group rounded-xl border border-zinc-200 p-5 text-right transition hover:border-gold/60 hover:shadow-lg">
                  <span className="text-xs text-zinc-500">Next →</span>
                  <span className="mt-1 block font-semibold group-hover:text-gold-dark">{newer.title}</span>
                </Link>
              )}
            </nav>
          )}
        </article>

        {/* SIDEBAR */}
        <aside className="hidden space-y-5 lg:block">
          <div className="sticky top-24 space-y-5">
            {toc.length > 1 && (
              <nav aria-label="On this page" className="rounded-xl border border-zinc-200 p-5">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">On this page</p>
                <TocList toc={toc} />
              </nav>
            )}
            <div className="rounded-xl bg-ink p-5 text-white">
              <p className="font-bold">Have a drawing ready?</p>
              <p className="mt-1 text-sm text-zinc-400">Send it now and get a price for your part.</p>
              <Link href="/get-quote" className="mt-4 block rounded-md bg-gold py-2.5 text-center text-sm font-semibold text-on-gold transition hover:bg-gold-light">
                Send your drawing
              </Link>
              <a href={telLink(s)} className="mt-2 block rounded-md border border-white/20 py-2.5 text-center text-sm font-semibold transition hover:border-gold">
                Call {s.phone}
              </a>
            </div>
            <div className="rounded-xl border border-zinc-200 p-5">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">Share this article</p>
              <ShareButtons url={pageUrl} title={p.title} compact />
            </div>
          </div>
        </aside>
      </div>

      {/* MORE ARTICLES */}
      {more.length > 0 && (
        <section className="bg-zinc-50 py-14">
          <div className="mx-auto max-w-6xl px-4">
            <div className="mb-6 flex items-end justify-between gap-4">
              <h2 className="text-2xl font-extrabold">Keep reading</h2>
              <Link href="/blog" className="text-sm font-semibold text-gold-dark hover:underline">
                All articles
              </Link>
            </div>
            <div className="grid gap-5 md:grid-cols-3">
              {more.map((m) => (
                <Link key={m._id} href={`/blog/${m.slug}`} className="group overflow-hidden rounded-xl border border-zinc-200 bg-white transition hover:-translate-y-1 hover:border-gold/60 hover:shadow-xl">
                  <div className="relative aspect-[16/9] overflow-hidden bg-machined">
                    {m.coverImage?.url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={m.coverImage.thumb || m.coverImage.url} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                    ) : (
                      <span className="absolute inset-0 flex items-center justify-center px-5 text-center font-bold text-white/80">{m.title}</span>
                    )}
                  </div>
                  <div className="p-5">
                    <p className="text-xs text-zinc-500">
                      {shortDate(m.publishedAt || m.createdAt)} · {m.readingMinutes} min read
                    </p>
                    <p className="mt-1 font-bold group-hover:text-gold-dark">{m.title}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="bg-machined text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-14 md:grid-cols-[1.2fr_1fr]">
          <div>
            <h2 className="text-3xl font-extrabold">Got a part to machine?</h2>
            <p className="mt-3 text-zinc-300">Send us the drawing or a photo. We&apos;ll tell you the price and how long it will take.</p>
            {services.length > 0 && (
              <ul className="mt-6 flex flex-wrap gap-2">
                {services.slice(0, 5).map((sv) => (
                  <li key={sv._id}>
                    <Link href={`/services/${sv.slug}`} className="block rounded-full border border-white/15 px-3 py-1.5 text-sm text-zinc-200 transition hover:border-gold hover:text-gold-light">
                      {sv.title}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="flex flex-wrap gap-3 md:justify-end">
            <Link href="/get-quote" className="rounded-md bg-gold px-6 py-3 font-semibold text-on-gold transition hover:bg-gold-light">
              Send your drawing
            </Link>
            <a href={waLink(s, `Hi, I read "${p.title}" and have a question.`)} target="_blank" rel="noopener" className="rounded-md border border-white/20 px-6 py-3 font-semibold transition hover:border-[#3fd17a] hover:text-[#3fd17a]">
              WhatsApp us
            </a>
          </div>
        </div>
      </section>

      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: p.title,
          description: p.seo?.description || p.excerpt,
          datePublished: date,
          dateModified: p.updatedAt,
          wordCount: p.content ? p.content.split(/\s+/).filter(Boolean).length : undefined,
          timeRequired: `PT${minutes}M`,
          mainEntityOfPage: pageUrl,
          ...(p.coverImage?.url ? { image: absUrl(p.coverImage.url) } : {}),
          author: { '@type': 'Organization', name: s.siteName },
          publisher: { '@id': `${url}/#business` },
        }}
      />
    </>
  );
}

function TocList({ toc }) {
  return (
    <ol className="space-y-1 px-5 pb-4 text-sm lg:px-0 lg:pb-0">
      {toc.map((t) => (
        <li key={t.id} className={t.depth === 3 ? 'pl-4' : ''}>
          <a href={`#${t.id}`} className="block border-l-2 border-zinc-200 py-1 pl-3 text-body transition hover:border-gold hover:text-heading">
            {t.text}
          </a>
        </li>
      ))}
    </ol>
  );
}
