import Link from 'next/link';
import { cacheLife } from 'next/cache';
import Logo from './Logo';
import { NAV } from './Header';
import { SecondaryPhone, telLink, waLink } from './ui';

export default function Footer({ settings, services }) {
  const social = [
    ['Facebook', settings.facebook],
    ['Instagram', settings.instagram],
    ['LinkedIn', settings.linkedin],
    ['YouTube', settings.youtube],
    ['IndiaMART', settings.indiamart],
  ].filter(([, url]) => url);

  return (
    <footer className="bg-machined text-zinc-400">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-4">
        <div className="md:col-span-1">
          <Logo settings={settings} variant="full" />
          <p className="mt-4 text-sm leading-relaxed">{settings.aboutShort}</p>
          {social.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-3 text-sm">
              {social.map(([name, url]) => (
                <a key={name} href={url} target="_blank" rel="noopener" className="hover:text-gold-light">
                  {name}
                </a>
              ))}
            </div>
          )}
        </div>
        <div>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-white">Services</h2>
          <ul className="space-y-2 text-sm">
            {services.slice(0, 6).map((s) => (
              <li key={s._id}>
                <Link href={`/services/${s.slug}`} className="hover:text-gold-light">
                  {s.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-white">Company</h2>
          <ul className="space-y-2 text-sm">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="hover:text-gold-light">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-white">Contact</h2>
          <address className="space-y-2 text-sm not-italic">
            <p>
              {settings.address}, {settings.city}, {settings.state} {settings.pincode}
            </p>
            <p>
              <a href={telLink(settings)} className="text-white hover:text-gold-light">
                {settings.phone}
              </a>
              <SecondaryPhone settings={settings} className="block text-white hover:text-gold-light" />
            </p>
            {settings.email && (
              <p>
                <a href={`mailto:${settings.email}`} className="hover:text-gold-light">
                  {settings.email}
                </a>
              </p>
            )}
            <p>{settings.hours}</p>
            {settings.gstin && <p>GSTIN: {settings.gstin}</p>}
            <p className="flex gap-3 pt-1">
              <a href={waLink(settings)} target="_blank" rel="noopener" className="text-gold-light hover:underline">
                WhatsApp
              </a>
              {settings.mapLink && (
                <a href={settings.mapLink} target="_blank" rel="noopener" className="text-gold-light hover:underline">
                  Google Maps
                </a>
              )}
            </p>
          </address>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-5 text-xs">
          <p>
            © <Year /> {settings.siteName}. All rights reserved.
          </p>
          <Link href="/privacy-policy" className="hover:text-gold-light">
            Privacy Policy
          </Link>
        </div>
      </div>
    </footer>
  );
}

async function Year() {
  'use cache';
  cacheLife('days');
  return new Date().getFullYear();
}
