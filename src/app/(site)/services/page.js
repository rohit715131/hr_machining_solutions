import { getServices, getSettings } from '@/lib/data';
import { PageHero, ServiceCard, siteUrl } from '@/components/site/ui';

export async function generateMetadata() {
  'use cache';
  const s = await getSettings();
  return {
    title: `Machining Services in ${s.city}`,
    description: `Lathe job work, milling job work, surface grinding and custom component manufacturing in ${s.city}. ${s.siteName}.`,
    alternates: { canonical: '/services' },
  };
}

export default async function ServicesPage() {
  const [services, s] = await Promise.all([getServices(), getSettings()]);
  return (
    <>
      <PageHero title="Our Services" intro={`Machining job work and subcontracting for industries across ${s.serviceAreas?.join(', ') || s.city}.`} crumbs={[{ name: 'Services' }]} siteUrl={siteUrl()} />
      <section className="mx-auto max-w-6xl px-4 py-12">
        {services.length === 0 ? (
          <p className="py-16 text-center text-zinc-500">Services will appear here soon.</p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((sv) => (
              <ServiceCard key={sv._id} service={sv} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
