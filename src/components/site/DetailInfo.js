import Link from 'next/link';
import { SecondaryPhone, telLink, waLink } from './ui';

// Information blocks shown on product, service and category pages.
// Everything here is either fixed process info or comes from the CMS,
// so nothing claims facts the business hasn't entered.

function H2({ children, sub }) {
  return (
    <div className="mb-5">
      <h2 className="text-xl font-extrabold tracking-tight md:text-2xl">{children}</h2>
      {sub && <p className="mt-1 text-sm text-zinc-500">{sub}</p>}
    </div>
  );
}

const Check = () => (
  <svg viewBox="0 0 20 20" className="mt-0.5 h-4 w-4 shrink-0 text-gold" fill="currentColor" aria-hidden>
    <path d="M8 13.2 4.8 10l-1.1 1.1L8 15.4l8.3-8.3-1.1-1.1z" />
  </svg>
);

export function SpecsCard({ specs, title = 'Specifications' }) {
  if (!specs?.length) return null;
  return (
    <section>
      <H2 sub="Need a different size or grade? We make it to your drawing.">{title}</H2>
      <div className="overflow-hidden rounded-xl border border-zinc-200">
        <table className="w-full text-sm">
          <tbody>
            {specs.map((sp, i) => (
              <tr key={i} className="border-b border-zinc-200 last:border-0 odd:bg-zinc-50">
                <th scope="row" className="w-2/5 px-4 py-3 text-left font-medium text-zinc-500">
                  {sp.label}
                </th>
                <td className="px-4 py-3 font-semibold text-zinc-900">{sp.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

/** Facts about working with the shop, built only from CMS data. */
export function WhyUs({ settings, machines = [], what = 'this part' }) {
  const machineNames = machines.map((m) => m.name).slice(0, 3);
  const items = [
    {
      title: 'Made in our own shop',
      text: machineNames.length ? `Machined in-house on our ${machineNames.join(', ').toLowerCase()}.` : 'Machined in-house, not passed on to someone else.',
      icon: 'M4 20h16M6 20V9l6-4 6 4v11M10 20v-5h4v5',
    },
    { title: 'One piece or a batch', text: 'A single prototype or regular quantities, same care either way.', icon: 'M4 7h16M4 12h16M4 17h10' },
    {
      title: 'Made to your drawing',
      text: 'Sizes, material and finish as per your drawing or sample.',
      icon: 'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5',
    },
    {
      title: 'Delivery around you',
      text: settings.serviceAreas?.length ? `We deliver across ${settings.serviceAreas.join(', ')}.` : `Based in ${settings.city}. Pickup or delivery.`,
      icon: 'M3 7h11v9H3zM14 10h4l3 3v3h-7M7 18.5a1.5 1.5 0 1 0 0-.01M17 18.5a1.5 1.5 0 1 0 0-.01',
    },
  ];
  return (
    <section>
      <H2>Why order {what} from us</H2>
      <div className="grid gap-4 sm:grid-cols-2">
        {items.map((it) => (
          <div key={it.title} className="group flex gap-4 rounded-xl border border-zinc-200 p-5 transition hover:border-gold/60 hover:shadow-md">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-ink text-gold-light transition group-hover:bg-gold group-hover:text-on-gold">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d={it.icon} />
              </svg>
            </span>
            <span>
              <span className="block font-bold">{it.title}</span>
              <span className="mt-1 block text-sm text-zinc-600">{it.text}</span>
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

export function HowToOrder({ settings }) {
  const ORDER_STEPS = (settings.orderSteps || []).filter((x) => x.title);
  if (!ORDER_STEPS.length) return null;
  return (
    <section>
      <H2 sub="No long forms. You talk directly to the people running the machines.">How to order</H2>
      <ol className={`grid gap-3 ${ORDER_STEPS.length >= 4 ? 'sm:grid-cols-4' : ORDER_STEPS.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
        {ORDER_STEPS.map((st, i) => (
          <li key={st.title} className="relative rounded-xl border border-zinc-200 bg-white p-4">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gold text-sm font-bold text-on-gold">{i + 1}</span>
            <p className="mt-3 font-bold">{st.title}</p>
            <p className="text-sm text-zinc-500">{st.text}</p>
            {i < ORDER_STEPS.length - 1 && (
              <span aria-hidden className="absolute -right-2.5 top-1/2 z-10 hidden h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full border border-zinc-200 bg-white text-xs text-gold sm:flex">
                →
              </span>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}

export function QuoteChecklist({ settings }) {
  const QUOTE_CHECKLIST = (settings.quoteChecklist || []).filter((x) => x.title);
  if (!QUOTE_CHECKLIST.length) return null;
  return (
    <div className="rounded-xl border border-zinc-200 p-5">
      <h3 className="font-bold">What to send for a quick quote</h3>
      <ul className="mt-4 space-y-3">
        {QUOTE_CHECKLIST.map((c) => (
          <li key={c.title} className="flex gap-3 text-sm">
            <Check />
            <span>
              <span className="font-semibold text-zinc-900">{c.title}.</span> <span className="text-zinc-600">{c.text}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function MaterialsCard({ settings }) {
  const MATERIALS = (settings.materials || []).filter((x) => x.name);
  if (!MATERIALS.length) return null;
  return (
    <div className="rounded-xl border border-zinc-200 p-5">
      <h3 className="font-bold">Materials we work with</h3>
      <ul className="mt-4 grid grid-cols-2 gap-2">
        {MATERIALS.map((m) => (
          <li key={m.name} className="rounded-lg bg-zinc-50 px-3 py-2 transition hover:bg-gold/10">
            <span className="block text-sm font-semibold">{m.name}</span>
            <span className="text-xs text-zinc-500">{m.note}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ChecklistAndMaterials({ settings }) {
  return (
    <section className="grid gap-4 md:grid-cols-2">
      <QuoteChecklist settings={settings} />
      <MaterialsCard settings={settings} />
    </section>
  );
}

export function ProcessLinks({ services, current, title = 'Processes we use' }) {
  const list = services.filter((s) => s.slug !== current);
  if (!list.length) return null;
  return (
    <section>
      <H2>{title}</H2>
      <div className="flex flex-wrap gap-2">
        {list.map((s) => (
          <Link
            key={s._id}
            href={`/services/${s.slug}`}
            className="group inline-flex items-center gap-2 rounded-full border border-zinc-300 px-4 py-2 text-sm font-medium transition hover:border-gold hover:bg-gold/10"
          >
            {s.title}
            <span className="text-gold transition group-hover:translate-x-0.5">→</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function FaqBlock({ faqs, limit = 4 }) {
  if (!faqs?.length) return null;
  return (
    <section>
      <H2>Common questions</H2>
      <div className="divide-y divide-zinc-200 rounded-xl border border-zinc-200">
        {faqs.slice(0, limit).map((f) => (
          <details key={f._id} name="faq" className="group px-5 py-4">
            <summary className="flex cursor-pointer items-center justify-between gap-4 font-semibold">
              {f.question}
              <span className="text-gold transition group-open:rotate-45">+</span>
            </summary>
            <p className="mt-2 text-sm text-zinc-600">{f.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function ContactCard({ settings, message }) {
  return (
    <div className="rounded-xl bg-ink p-5 text-white">
      <p className="text-sm text-zinc-400">Prefer to talk?</p>
      <a href={telLink(settings)} className="mt-1 block text-xl font-bold hover:text-gold-light">
        {settings.phone}
      </a>
      <SecondaryPhone settings={settings} prefix="Also: " className="mt-1 block text-sm font-semibold text-zinc-300 hover:text-gold-light" />
      <p className="mt-1 text-xs text-zinc-400">{settings.hours}</p>
      <a href={waLink(settings, message)} target="_blank" rel="noopener" className="mt-4 block rounded-md bg-[#1fa855] py-2.5 text-center text-sm font-semibold">
        Chat on WhatsApp
      </a>
      <p className="mt-4 border-t border-white/10 pt-3 text-xs leading-relaxed text-zinc-400">
        {settings.address}, {settings.city}
      </p>
    </div>
  );
}
