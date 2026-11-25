import Link from 'next/link';
import { getIndustries, getMachines, getServices, getSettings } from '@/lib/data';
import { Img, PageHero, SectionHeading, siteUrl, waLink } from '@/components/site/ui';
import ServicesExplorer from '@/components/site/ServicesExplorer';

export async function generateMetadata() {
  'use cache';
  const s = await getSettings();
  return {
    title: 'Machines & Capabilities',
    description: `In-house lathe, milling and grinding machines at ${s.siteName}, ${s.city}. See our machining capacity, materials and the industries we serve.`,
    alternates: { canonical: '/machines' },
  };
}


export default async function MachinesPage() {
  const [machines, industries, services, s] = await Promise.all([getMachines(), getIndustries(), getServices(), getSettings()]);
  const totalMachines = machines.reduce((n, m) => n + (Number(m.quantity) || 1), 0);
  const glance = [
    { value: services.length, label: 'Processes' },
    { value: machines.length, label: 'Machine types' },
    { value: totalMachines, label: 'Machines on the floor' },
    { value: industries.length, label: 'Industries served' },
  ].filter((g) => g.value > 0);

  return (
    <>
      <PageHero title="Machines & Capabilities" intro={s.capabilitiesIntro} crumbs={[{ name: 'Capabilities' }]} siteUrl={siteUrl()} />

      {/* At a glance */}
      {glance.length > 0 && (
        <section className="border-b border-zinc-200 bg-white">
          <dl className="mx-auto grid max-w-6xl grid-cols-2 divide-zinc-200 px-4 md:grid-cols-4 md:divide-x">
            {glance.map((g) => (
              <div key={g.label} className="py-6 text-center md:py-8">
                <dd className="text-3xl font-extrabold text-zinc-900 md:text-4xl">{g.value}</dd>
                <dt className="mt-1 text-sm text-zinc-500">{g.label}</dt>
              </div>
            ))}
          </dl>
        </section>
      )}

      {/* Explore by process */}
      {services.length > 0 && (
        <section className="bg-zinc-50 py-14 md:py-20">
          <div className="mx-auto max-w-6xl px-4">
            <SectionHeading title="Explore by process" intro="Pick a process to see what it covers." />
            <ServicesExplorer services={services} />
          </div>
        </section>
      )}

      {/* Machines */}
      <section className="mx-auto max-w-6xl px-4 py-14 md:py-20">
        <SectionHeading
          title="Machines in our shop"
          intro={`Everything is machined in-house.${machines.some((m) => m.specs?.length) ? " Open a machine's specs to see its capacity." : ""}`}
        />
        {machines.length === 0 ? (
          <p className="py-10 text-center text-zinc-500">Machine list coming soon.</p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {machines.map((m) => (
              <article key={m._id} className="group flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white transition duration-300 hover:-translate-y-1 hover:border-gold/60 hover:shadow-xl">
                <div className="relative aspect-[16/10] overflow-hidden bg-machined">
                  {m.image?.url ? (
                    <Img img={{ ...m.image, url: m.image.thumb || m.image.url, width: undefined }} alt={m.image.alt || m.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <svg viewBox="0 0 24 24" className="se-gear h-16 w-16 text-gold/50" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden>
                        <circle cx="12" cy="12" r="3.2" />
                        <path d="M12 1.8v3M12 19.2v3M4.8 4.8l2.1 2.1M17.1 17.1l2.1 2.1M1.8 12h3M19.2 12h3M4.8 19.2l2.1-2.1M17.1 6.9l2.1-2.1" />
                        <circle cx="12" cy="12" r="7" />
                      </svg>
                    </div>
                  )}
                  {m.quantity ? (
                    <span className="absolute right-3 top-3 rounded-full bg-gold px-2.5 py-1 text-xs font-bold text-on-gold">× {m.quantity}</span>
                  ) : null}
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h2 className="text-lg font-bold">{m.name}</h2>
                  {m.description && <p className="mt-1 text-sm text-zinc-600">{m.description}</p>}
                  {m.specs?.length > 0 && (
                    <details className="group/specs mt-4 rounded-lg border border-zinc-200 bg-zinc-50">
                      <summary className="flex cursor-pointer items-center justify-between px-3 py-2 text-sm font-semibold">
                        Capacity & specs
                        <span className="text-gold transition group-open/specs:rotate-45">+</span>
                      </summary>
                      <dl className="grid grid-cols-2 gap-x-3 gap-y-1.5 border-t border-zinc-200 px-3 py-3 text-sm">
                        {m.specs.map((sp, i) => (
                          <div key={i} className="contents">
                            <dt className="text-zinc-500">{sp.label}</dt>
                            <dd className="font-medium">{sp.value}</dd>
                          </div>
                        ))}
                      </dl>
                    </details>
                  )}
                  <a
                    href={waLink(s, `Hi, is your ${m.name} free for a job? Sharing details.`)}
                    target="_blank"
                    rel="noopener"
                    className="mt-auto pt-4 text-sm font-semibold text-gold-dark hover:underline"
                  >
                    Ask about this machine
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Materials */}
      <section className="bg-machined py-14 text-white md:py-16">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-2xl font-extrabold md:text-3xl">Materials we work with</h2>
          <p className="mt-2 text-zinc-400">Not sure about your material? Send the drawing and we&apos;ll tell you.</p>
          <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {(s.materials || []).map((mat) => (
              <li key={mat.name} className="group rounded-xl border border-white/10 bg-white/[0.03] p-4 transition hover:-translate-y-0.5 hover:border-gold/60 hover:bg-white/[0.06]">
                <span className="block h-1 w-8 rounded-full bg-gold/40 transition-all group-hover:w-12 group-hover:bg-gold" />
                <p className="mt-3 font-semibold">{mat.name}</p>
                <p className="text-xs text-zinc-400">{mat.note}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Industries */}
      {industries.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-14 md:py-20">
          <SectionHeading title="Industries we serve" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {industries.map((ind, i) => (
              <div key={ind._id} className="group relative overflow-hidden rounded-xl border border-zinc-200 bg-white p-5 transition hover:border-gold/60 hover:shadow-lg">
                <span className="absolute right-4 top-3 text-4xl font-black text-zinc-100 transition group-hover:text-gold/20">{String(i + 1).padStart(2, '0')}</span>
                {ind.image?.url && <Img img={{ ...ind.image, url: ind.image.thumb || ind.image.url, width: undefined }} alt={ind.name} className="mb-3 aspect-[16/10] w-full rounded-lg object-cover" />}
                <h3 className="relative font-bold">{ind.name}</h3>
                <p className="relative mt-1 text-sm text-zinc-600">{ind.description || `Machined parts for ${ind.name.toLowerCase()} customers.`}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="mx-auto mb-16 max-w-6xl px-4">
        <div className="flex flex-col items-center justify-between gap-4 rounded-2xl bg-ink px-6 py-8 text-white md:flex-row md:px-10">
          <div>
            <p className="text-xl font-bold">Have a part that needs machining?</p>
            <p className="mt-1 text-sm text-zinc-400">Send the drawing, we&apos;ll tell you which machine and how long.</p>
          </div>
          <Link href="/get-quote" className="rounded-md bg-gold px-6 py-3 font-semibold text-on-gold transition hover:bg-gold-light">
            Discuss your requirement
          </Link>
        </div>
      </section>
    </>
  );
}
