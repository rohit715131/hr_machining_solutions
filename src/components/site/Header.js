import { Suspense } from 'react';
import Link from 'next/link';
import Logo from './Logo';
import { DesktopLinks, DesktopNav, MobileMenu, MobileMenuFallback } from './NavMenu';

export const NAV = [
  { href: '/products', label: 'Products' },
  { href: '/services', label: 'Services' },
  { href: '/machines', label: 'Capabilities' },
  { href: '/gallery', label: 'Gallery' },
  { href: '/blog', label: 'Blog' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];

export default function Header({ settings }) {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-ink/95 text-white backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4 md:h-[72px]">
        <Link href="/" aria-label={`${settings.siteName} – Home`} className="shrink-0">
          <Logo settings={settings} />
        </Link>
        <Suspense fallback={<DesktopLinks items={NAV} />}>
          <DesktopNav items={NAV} />
        </Suspense>
        <Link href="/get-quote" className="ml-auto hidden rounded-md bg-gold px-4 py-2 text-sm font-semibold text-on-gold transition hover:bg-gold-light sm:block lg:ml-0">
          Get a Quote
        </Link>
        <Suspense fallback={<MobileMenuFallback />}>
          <MobileMenu items={NAV} />
        </Suspense>
      </div>
    </header>
  );
}
