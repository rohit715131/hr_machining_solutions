import Link from 'next/link';
import { pageHeading, pageMeta } from '@/lib/seo';
import { getSettings } from '@/lib/data';
import { PageHero, Prose, SecondaryPhone, phoneNumbers, siteUrl, telLink } from '@/components/site/ui';

export async function generateMetadata() {
  'use cache';
  const s = await getSettings();
  return pageMeta(s, 'seoPrivacy', {
    title: 'Privacy Policy',
    description: `How ${s.siteName} collects, uses and protects the information you share through this website.`,
    path: '/privacy-policy',
  });
}

/** Replace {{tokens}} in the policy with values from Settings. */
function fill(md, s) {
  const address = [s.address, [s.city, s.state, s.pincode].filter(Boolean).join(', ')].filter(Boolean).join(', ');
  const values = {
    siteName: s.siteName,
    address,
    phone: phoneNumbers(s).join(' / '),
    email: s.email ? `Email: ${s.email}` : '',
  };
  const lines = md
    .replace(/\{\{(\w+)\}\}/g, (m, key) => (key in values ? values[key] : m))
    .split('\n');
  // Plain lines written one under another (like the contact block) should stay on
  // separate lines, so add a markdown line break between them. Lists/headings are left alone.
  const isBlock = (l) => /^\s*(#|[-*]\s|\d+\.\s|>|\|)/.test(l);
  const out = lines.map((l, i) => {
    const next = lines[i + 1];
    return l.trim() && next?.trim() && !isBlock(l) && !isBlock(next) ? `${l}  ` : l;
  });
  return out.join('\n').replace(/\n{3,}/g, '\n\n');
}

export default async function PrivacyPage() {
  const s = await getSettings();
  return (
    <>
      <PageHero title={pageHeading(s, 'seoPrivacy', 'Privacy Policy')} intro={s.privacyUpdated ? `Last updated: ${s.privacyUpdated}` : undefined} crumbs={[{ name: 'Privacy Policy' }]} siteUrl={siteUrl()} />
      <section className="mx-auto grid max-w-6xl gap-12 px-4 py-12 md:py-16 lg:grid-cols-[1fr_300px]">
        <article className="min-w-0 max-w-3xl">
          <Prose md={fill(s.privacyContent || '', s)} className="prose-article text-[16px]" />
        </article>
        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-xl border border-zinc-200 p-5 text-sm">
            <p className="font-bold">Questions about your data?</p>
            <p className="mt-1 text-zinc-600">Ask us to see, correct or delete what we hold about you.</p>
            <a href={telLink(s)} className="mt-3 block font-semibold text-gold-dark hover:underline">
              {s.phone}
            </a>
            <SecondaryPhone settings={s} className="mt-1 block font-semibold text-gold-dark hover:underline" />
            {s.email && (
              <a href={`mailto:${s.email}`} className="mt-1 block break-words text-gold-dark hover:underline">
                {s.email}
              </a>
            )}
            <Link href="/contact" className="mt-4 block rounded-md bg-ink py-2.5 text-center font-semibold text-white">
              Contact us
            </Link>
          </div>
        </aside>
      </section>
    </>
  );
}
