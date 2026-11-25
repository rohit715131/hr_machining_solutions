import { getGallery, getSettings } from '@/lib/data';
import { Img, PageHero, siteUrl } from '@/components/site/ui';

export async function generateMetadata() {
  'use cache';
  const s = await getSettings();
  return {
    title: 'Work Gallery',
    description: `Photos of machined components, job work and our workshop at ${s.siteName}, ${s.city}.`,
    alternates: { canonical: '/gallery' },
  };
}

export default async function GalleryPage() {
  const items = await getGallery();
  return (
    <>
      <PageHero title="Work Gallery" intro="A look at parts we have machined and our workshop." crumbs={[{ name: 'Gallery' }]} siteUrl={siteUrl()} />
      <section className="mx-auto max-w-6xl px-4 py-12">
        {items.length === 0 ? (
          <p className="py-16 text-center text-zinc-500">Photos coming soon.</p>
        ) : (
          <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
            {items.map((g) => (
              <figure key={g._id} className="mb-4 break-inside-avoid overflow-hidden rounded-xl border border-zinc-200">
                <a href={g.image?.url} target="_blank" rel="noopener">
                  <Img img={g.image} alt={g.image?.alt || g.title} sizes="(max-width: 640px) 100vw, 33vw" className="w-full" />
                </a>
                <figcaption className="p-3">
                  <p className="text-sm font-semibold">{g.title}</p>
                  {g.caption && <p className="text-xs text-zinc-500">{g.caption}</p>}
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
