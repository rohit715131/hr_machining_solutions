import { getServices, getSettings } from '@/lib/data';
import { PageHero, siteUrl, telLink, waLink } from '@/components/site/ui';
import QuoteForm from '@/components/site/QuoteForm';

export async function generateMetadata() {
  'use cache';
  const s = await getSettings();
  return {
    title: 'Contact Us',
    description: `Contact ${s.siteName}, ${s.address}, ${s.city}. Call ${s.phone} or send your drawing for a quote.`,
    alternates: { canonical: '/contact' },
  };
}

export default async function ContactPage() {
  const [s, services] = await Promise.all([getSettings(), getServices()]);
  return (
    <>
      <PageHero title="Contact Us" intro="Call, WhatsApp or send your drawing using the form." crumbs={[{ name: 'Contact' }]} siteUrl={siteUrl()} />
      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-[1fr_1.4fr]">
        <div className="space-y-6">
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-gold-dark">Address</h2>
            <p className="mt-2 text-zinc-700">
              {s.siteName}
              <br />
              {s.address}
              <br />
              {s.city}, {s.state} {s.pincode}
            </p>
          </div>
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-gold-dark">Phone</h2>
            <a href={telLink(s)} className="mt-2 block text-2xl font-bold hover:text-gold-dark">
              {s.phone}
            </a>
            <a href={waLink(s)} target="_blank" rel="noopener" className="mt-1 inline-block text-sm font-semibold text-[#1a8f48] hover:underline">
              Chat on WhatsApp →
            </a>
          </div>
          {s.email && (
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wider text-gold-dark">Email</h2>
              <a href={`mailto:${s.email}`} className="mt-2 block hover:text-gold-dark">
                {s.email}
              </a>
            </div>
          )}
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-gold-dark">Working hours</h2>
            <p className="mt-2 text-zinc-700">{s.hours}</p>
          </div>
        </div>
        <div className="rounded-xl border border-zinc-200 p-6">
          <h2 className="mb-4 text-xl font-bold">Send an enquiry</h2>
          <QuoteForm services={services} page="/contact" />
        </div>
      </section>
      {s.mapEmbedUrl && /^https:\/\/(www\.)?google\.[a-z.]+\/maps\/embed/.test(s.mapEmbedUrl) && (
        <iframe
          title={`${s.siteName} location on Google Maps`}
          src={s.mapEmbedUrl}
          className="h-96 w-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      )}
    </>
  );
}
