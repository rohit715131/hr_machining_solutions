import Link from 'next/link';
import { getSettings } from '@/lib/data';
import { Img, PageHero, Prose, siteUrl } from '@/components/site/ui';

export async function generateMetadata() {
  'use cache';
  const s = await getSettings();
  return {
    title: 'About Us',
    description: s.aboutShort,
    alternates: { canonical: '/about' },
  };
}

export default async function AboutPage() {
  const s = await getSettings();
  return (
    <>
      <PageHero title={`About ${s.siteName}`} intro={s.tagline} crumbs={[{ name: 'About' }]} siteUrl={siteUrl()} />
      <section className="mx-auto grid max-w-6xl gap-12 px-4 py-14 md:grid-cols-[1.3fr_1fr]">
        <div>{s.aboutContent ? <Prose md={s.aboutContent} /> : <p className="text-lg text-zinc-700">{s.aboutShort}</p>}</div>
        <div className="space-y-5">
          {s.aboutImage?.url && <Img img={s.aboutImage} alt={s.aboutImage.alt || s.siteName} className="w-full rounded-xl" />}
          <div className="bg-machined rounded-xl p-6 text-white">
            <p className="font-bold">Work with us</p>
            <p className="mt-1 text-sm text-zinc-300">{s.address}, {s.city}</p>
            <Link href="/get-quote" className="mt-4 inline-block rounded-md bg-gold px-5 py-2.5 font-semibold text-black">
              Get a quote
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
