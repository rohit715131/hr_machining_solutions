import Header from '@/components/site/Header';
import Footer from '@/components/site/Footer';
import { JsonLd, absUrl, phoneNumbers, siteUrl, telLink, waLink } from '@/components/site/ui';
import { getServices, getSettings } from '@/lib/data';
import { themeCss } from '@/lib/theme';

export async function generateMetadata() {
  'use cache';
  const s = await getSettings();
  const og = s.ogImage?.url || s.heroImage?.url;
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: s.seoTitle, template: `%s | ${s.siteName}` },
    description: s.seoDescription,
    applicationName: s.siteName,
    alternates: { canonical: '/' },
    openGraph: {
      type: 'website',
      siteName: s.siteName,
      locale: 'en_IN',
      title: s.seoTitle,
      description: s.seoDescription,
      ...(og ? { images: [{ url: og }] } : {}),
    },
    twitter: { card: 'summary_large_image' },
    ...(s.googleVerification ? { verification: { google: s.googleVerification } } : {}),
    ...(process.env.SITE_NOINDEX === '1' ? { robots: { index: false, follow: false } } : {}),
    ...(s.logo?.url ? { icons: { icon: s.logo.thumb || s.logo.url } } : {}),
  };
}

export default async function SiteLayout({ children }) {
  const [settings, services] = await Promise.all([getSettings(), getServices()]);
  const url = siteUrl();
  const sameAs = [settings.facebook, settings.instagram, settings.linkedin, settings.youtube, settings.indiamart, settings.mapLink].filter(Boolean);
  const theme = themeCss(settings);

  return (
    <>
      {/* Theme colours from Admin → Settings → Theme (only when changed from the defaults) */}
      {theme && <style dangerouslySetInnerHTML={{ __html: theme }} />}
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-gold focus:px-4 focus:py-2">
        Skip to content
      </a>
      <Header settings={settings} />
      <main id="main">{children}</main>
      <Footer settings={settings} services={services} />

      {/* Sticky call / WhatsApp bar on mobile */}
      <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 border-t border-white/10 bg-ink text-sm font-semibold text-white md:hidden">
        <a href={telLink(settings)} className="py-3.5 text-center">
          📞 Call now
        </a>
        <a href={waLink(settings, 'Hi, I need a quote for machining job work.')} target="_blank" rel="noopener" className="bg-[#1fa855] py-3.5 text-center">
          WhatsApp
        </a>
      </div>
      <div className="h-12 md:hidden" />

      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'LocalBusiness',
          '@id': `${url}/#business`,
          additionalType: 'https://en.wikipedia.org/wiki/Machine_shop',
          name: settings.siteName,
          description: settings.seoDescription,
          url,
          telephone: settings.phone,
          ...(settings.phone2 ? { contactPoint: phoneNumbers(settings).map((t) => ({ '@type': 'ContactPoint', telephone: t, contactType: 'sales', areaServed: 'IN' })) } : {}),
          ...(settings.email ? { email: settings.email } : {}),
          logo: absUrl(settings.logo?.url || '/brand/hr-logo.webp'),
          image: absUrl(settings.logo?.url || '/brand/hr-logo.webp'),
          address: {
            '@type': 'PostalAddress',
            streetAddress: settings.address,
            addressLocality: settings.city,
            addressRegion: settings.state,
            postalCode: settings.pincode,
            addressCountry: 'IN',
          },
          areaServed: settings.serviceAreas,
          ...(sameAs.length ? { sameAs } : {}),
          makesOffer: services.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.title, url: `${url}/services/${s.slug}` } })),
        }}
      />
    </>
  );
}
