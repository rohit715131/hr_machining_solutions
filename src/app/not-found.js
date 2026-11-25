import Link from 'next/link';

export const metadata = { title: 'Page not found', robots: { index: false } };

export default function NotFound() {
  return (
    <section className="bg-machined flex min-h-[70vh] items-center text-white">
      <div className="mx-auto max-w-xl px-4 text-center">
        <p className="steel-text text-7xl font-black">404</p>
        <h1 className="mt-4 text-2xl font-bold">This page could not be found</h1>
        <p className="mt-2 text-zinc-400">It may have been moved or removed.</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/" className="rounded-md bg-gold px-5 py-2.5 font-semibold text-on-gold">
            Home
          </Link>
          <Link href="/products" className="rounded-md border border-white/20 px-5 py-2.5 font-semibold">
            Products
          </Link>
        </div>
      </div>
    </section>
  );
}
