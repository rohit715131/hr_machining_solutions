import Link from 'next/link';
import Logo from './Logo';
import { telLink } from './ui';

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
        <nav aria-label="Main" className="ml-auto hidden items-center gap-6 text-sm text-zinc-300 lg:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="transition hover:text-gold-light">
              {n.label}
            </Link>
          ))}
        </nav>
        <a href={telLink(settings)} className="ml-auto hidden text-sm text-zinc-300 hover:text-white md:block lg:ml-0">
          {settings.phone}
        </a>
        <Link href="/get-quote" className="hidden rounded-md bg-gold px-4 py-2 text-sm font-semibold text-black transition hover:bg-gold-light sm:block">
          Get a Quote
        </Link>
        {/* No-JS mobile menu */}
        <details className="relative ml-auto sm:ml-0 lg:hidden">
          <summary aria-label="Open menu" className="cursor-pointer rounded-md border border-white/15 px-3 py-2 text-sm">
            ☰
          </summary>
          <nav className="absolute right-0 top-12 w-60 rounded-lg border border-white/10 bg-ink-2 p-2 shadow-2xl">
            <Link href="/" className="block rounded px-3 py-2.5 hover:bg-white/5">
              Home
            </Link>
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className="block rounded px-3 py-2.5 hover:bg-white/5">
                {n.label}
              </Link>
            ))}
            <Link href="/get-quote" className="mt-2 block rounded bg-gold px-3 py-2.5 text-center font-semibold text-black">
              Get a Quote
            </Link>
          </nav>
        </details>
      </div>
    </header>
  );
}
