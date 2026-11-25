import { getServices, getSettings } from '@/lib/data';
import { PageHero, siteUrl, telLink, waLink } from '@/components/site/ui';
import QuoteForm from '@/components/site/QuoteForm';

export async function generateMetadata() {
  'use cache';
  const s = await getSettings();
  return {
    title: 'Get a Quote – Send Your Drawing',
    description: `Upload your drawing and get a quote for machining job work from ${s.siteName}, ${s.city}.`,
    alternates: { canonical: '/get-quote' },
  };
}

export default async function QuotePage() {
  const [s, services] = await Promise.all([getSettings(), getServices()]);
  return (
    <>
      <PageHero title="Get a Quote" intro="Tell us what you need and attach your drawing. We reply quickly on working days." crumbs={[{ name: 'Get a Quote' }]} siteUrl={siteUrl()} />
      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-14 lg:grid-cols-[1.5fr_1fr]">
        <div className="rounded-xl border border-zinc-200 p-6 md:p-8">
          <QuoteForm services={services} page="/get-quote" />
        </div>
        <aside className="space-y-4 text-sm text-zinc-700">
          <div className="rounded-xl bg-zinc-50 p-6">
            <h2 className="font-bold text-zinc-900">Faster on WhatsApp?</h2>
            <p className="mt-1">Send a photo of your drawing or sample directly.</p>
            <a href={waLink(s, 'Hi, I want a quote. Sharing my drawing.')} target="_blank" rel="noopener" className="mt-4 block rounded-md bg-[#1fa855] py-2.5 text-center font-semibold text-white">
              Open WhatsApp
            </a>
            <a href={telLink(s)} className="mt-2 block rounded-md border border-zinc-300 py-2.5 text-center font-semibold">
              Call {s.phone}
            </a>
          </div>
          <ul className="space-y-2 rounded-xl border border-zinc-200 p-6">
            <li>✔ One-off parts, prototypes & batch work</li>
            <li>✔ MS, SS, aluminium, brass & more</li>
            <li>✔ Drawings in PDF, DXF, DWG or STEP</li>
            <li>✔ Your drawings stay confidential</li>
          </ul>
        </aside>
      </section>
    </>
  );
}
