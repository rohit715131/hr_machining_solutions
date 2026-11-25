import { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPost, getSettings, getSlugs } from '@/lib/data';
import { Img, JsonLd, PageHero, Prose, siteUrl } from '@/components/site/ui';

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
    <Suspense fallback={<div className="bg-machined h-64" />}>
      <PostContent params={params} />
    </Suspense>
  );
}

async function PostContent({ params }) {
  const { slug } = await params;
  const [p, s] = await Promise.all([getPost(slug), getSettings()]);
  if (!p) notFound();
  const url = siteUrl();
  const date = p.publishedAt || p.createdAt;
  return (
    <>
      <PageHero title={p.title} intro={p.excerpt} crumbs={[{ name: 'Blog', href: '/blog' }, { name: p.title }]} siteUrl={url} />
      <article className="mx-auto max-w-3xl px-4 py-12">
        <time className="text-sm text-zinc-500" dateTime={date}>
          {new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
        </time>
        {p.coverImage?.url && <Img img={p.coverImage} alt={p.coverImage.alt || p.title} priority sizes="(max-width: 768px) 100vw, 768px" className="mt-4 w-full rounded-xl" />}
        <Prose md={p.content} className="mt-8 text-[17px]" />
        <div className="bg-machined mt-12 rounded-xl p-6 text-white">
          <p className="text-lg font-bold">Need machining job work?</p>
          <p className="mt-1 text-sm text-zinc-300">Send your drawing to {s.siteName} for a quick quote.</p>
          <Link href="/get-quote" className="mt-4 inline-block rounded-md bg-gold px-5 py-2.5 font-semibold text-black">
            Get a quote
          </Link>
        </div>
      </article>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: p.title,
          description: p.seo?.description || p.excerpt,
          datePublished: date,
          dateModified: p.updatedAt,
          mainEntityOfPage: `${url}/blog/${p.slug}`,
          ...(p.coverImage?.url ? { image: `${url}${p.coverImage.url}` } : {}),
          author: { '@type': 'Organization', name: s.siteName },
          publisher: { '@id': `${url}/#business` },
        }}
      />
    </>
  );
}
