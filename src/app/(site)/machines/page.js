import Link from 'next/link';
import { getIndustries, getMachines, getSettings } from '@/lib/data';
import { Img, PageHero, SectionHeading, siteUrl } from '@/components/site/ui';

export async function generateMetadata() {
  'use cache';
  const s = await getSettings();
  return {
    title: 'Machines & Capabilities',
    description: `In-house lathe, milling and grinding machines at ${s.siteName}, ${s.city}. See our machining capacity and the industries we serve.`,
    alternates: { canonical: '/machines' },
  };
}

export default async function MachinesPage() {
  const [machines, industries] = await Promise.all([getMachines(), getIndustries()]);
  return (
    <>
      <PageHero title="Machines & Capabilities" intro="Our in-house machine shop and the industries we support." crumbs={[{ name: 'Capabilities' }]} siteUrl={siteUrl()} />
      <section className="mx-auto max-w-6xl px-4 py-14">
        {machines.length === 0 ? (
          <p className="py-10 text-center text-zinc-500">Machine list coming soon.</p>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {machines.map((m) => (
              <article key={m._id} className="flex gap-5 rounded-xl border border-zinc-200 p-5">
                {m.image?.url && <Img img={{ ...m.image, url: m.image.thumb || m.image.url, width: undefined }} alt={m.image.alt || m.name} className="h-32 w-32 shrink-0 rounded-lg object-cover" />}
                <div className="min-w-0 flex-1">
                  <h2 className="text-lg font-bold">
                    {m.name} {m.quantity ? <span className="text-sm font-medium text-gold-dark">× {m.quantity}</span> : null}
                  </h2>
                  {m.description && <p className="mt-1 text-sm text-zinc-600">{m.description}</p>}
                  {m.specs?.length > 0 && (
                    <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                      {m.specs.map((sp, i) => (
                        <div key={i} className="contents">
                          <dt className="text-zinc-500">{sp.label}</dt>
                          <dd className="font-medium">{sp.value}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
      {industries.length > 0 && (
        <section className="bg-zinc-50 py-14">
          <div className="mx-auto max-w-6xl px-4">
            <SectionHeading eyebrow="Industries" title="Industries we serve" />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {industries.map((ind) => (
                <div key={ind._id} className="rounded-xl border border-zinc-200 bg-white p-5">
                  {ind.image?.url && <Img img={{ ...ind.image, url: ind.image.thumb || ind.image.url, width: undefined }} alt={ind.name} className="mb-3 aspect-[16/10] w-full rounded-lg object-cover" />}
                  <h3 className="font-bold">{ind.name}</h3>
                  {ind.description && <p className="mt-1 text-sm text-zinc-600">{ind.description}</p>}
                </div>
              ))}
            </div>
            <Link href="/get-quote" className="mt-10 inline-block rounded-md bg-gold px-6 py-3 font-semibold text-black hover:bg-gold-light">
              Discuss your requirement →
            </Link>
          </div>
        </section>
      )}
    </>
  );
}
