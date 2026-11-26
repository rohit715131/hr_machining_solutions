import Link from 'next/link';
import { pageHeading, pageMeta } from '@/lib/seo';
import { getGallery, getSettings } from '@/lib/data';
import { PageHero, siteUrl, waLink } from '@/components/site/ui';
import GalleryGrid from '@/components/site/GalleryGrid';

export async function generateMetadata() {
  'use cache';
  const s = await getSettings();
  return pageMeta(s, 'seoGallery', {
    title: 'Work Gallery',
    description: `Photos of machined components, job work and our workshop at ${s.siteName}, ${s.city}.`,
    path: '/gallery',
  });
}

export default async function GalleryPage() {
  const [items, s] = await Promise.all([getGallery(), getSettings()]);
  const categories = new Set(items.map((i) => i.category).filter(Boolean));

  return (
    <>
      <PageHero title={pageHeading(s, 'seoGallery', 'Work Gallery')} intro={s.galleryIntro} crumbs={[{ name: 'Gallery' }]} siteUrl={siteUrl()} />

      {items.length > 0 && (
        <div className="border-b border-zinc-200 bg-white">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 gap-y-2 px-4 py-4 text-sm text-zinc-500">
            <span>
              <strong className="text-zinc-900">{items.length}</strong> photos
            </span>
            {categories.size > 0 && (
              <span>
                <strong className="text-zinc-900">{categories.size}</strong> categories
              </span>
            )}
            <span className="hidden md:inline">Click any photo to see it full size. Use ← → keys to browse.</span>
          </div>
        </div>
      )}

      <section className="mx-auto max-w-6xl px-4 py-12">
        {items.length === 0 ? <p className="py-16 text-center text-zinc-500">Photos coming soon.</p> : <GalleryGrid items={items} />}
      </section>

      <section className="mx-auto mb-16 max-w-6xl px-4">
        <div className="bg-machined flex flex-col items-start justify-between gap-6 rounded-2xl px-6 py-10 text-white md:flex-row md:items-center md:px-10">
          <div>
            <p className="text-2xl font-extrabold">{s.galleryCtaTitle}</p>
            <p className="mt-1 text-zinc-400">{s.galleryCtaText}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/get-quote" className="rounded-md bg-gold px-6 py-3 font-semibold text-on-gold transition hover:bg-gold-light">
              Get a quote
            </Link>
            <a href={waLink(s, 'Hi, I saw your gallery and need a similar part.')} target="_blank" rel="noopener" className="rounded-md border border-white/20 px-6 py-3 font-semibold transition hover:border-[#3fd17a] hover:text-[#3fd17a]">
              WhatsApp a photo
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
