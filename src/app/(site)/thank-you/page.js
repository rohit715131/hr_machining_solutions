import Link from 'next/link';
import { getSettings } from '@/lib/data';
import { phoneNumbers, telLink, waLink } from '@/components/site/ui';

export const metadata = { title: 'Thank you', robots: { index: false } };

export default async function ThankYouPage() {
  const s = await getSettings();
  return (
    <section className="bg-machined bg-banner text-white">
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <p className="text-5xl text-gold">✓</p>
        <h1 className="steel-text mt-4 text-4xl font-extrabold">Thank you!</h1>
        <p className="mt-4 text-lg text-zinc-300">We have received your enquiry. Our team will contact you shortly.</p>
        <p className="mt-2 text-zinc-400">Urgent? Call us on {phoneNumbers(s).join(' or ')}.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a href={telLink(s)} className="rounded-md bg-gold px-6 py-3 font-semibold text-on-gold">
            Call now
          </a>
          <a href={waLink(s)} target="_blank" rel="noopener" className="rounded-md border border-white/20 px-6 py-3 font-semibold">
            WhatsApp
          </a>
          <Link href="/" className="px-6 py-3 font-semibold text-zinc-300 hover:text-white">
            Back to home
          </Link>
        </div>
      </div>
    </section>
  );
}
