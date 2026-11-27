import Link from 'next/link';
import { marked } from 'marked';

/** Responsive image using the 600px thumb + full-size WebP generated on upload. */
export function Img({ img, className = '', sizes = '(max-width: 768px) 100vw, 50vw', priority = false, alt }) {
  if (!img?.url) return null;
  const srcSet = img.thumb && img.thumb !== img.url && img.width > 600 ? `${img.thumb} 600w, ${img.url} ${img.width}w` : undefined;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={img.url}
      srcSet={srcSet}
      sizes={srcSet ? sizes : undefined}
      width={img.width || undefined}
      height={img.height || undefined}
      alt={alt ?? img.alt ?? ''}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      decoding="async"
      className={className}
    />
  );
}

const renderer = new marked.Renderer();
renderer.html = ({ text }) => text.replace(/</g, '&lt;').replace(/>/g, '&gt;');
renderer.link = function ({ href, title, tokens }) {
  const text = this.parser.parseInline(tokens);
  const safe = /^(https?:|mailto:|tel:|\/|#)/i.test(href || '') ? href : '#';
  const external = /^https?:/i.test(safe);
  return `<a href="${safe}"${title ? ` title="${title}"` : ''}${external ? ' target="_blank" rel="noopener"' : ''}>${text}</a>`;
};

// h2/h3 get an id + hover "#" link so the table of contents can jump to them.
const headingId = (text) =>
  String(text)
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
renderer.heading = function ({ tokens, depth, text }) {
  const inner = this.parser.parseInline(tokens);
  if (depth !== 2 && depth !== 3) return `<h${depth}>${inner}</h${depth}>`;
  const id = headingId(text);
  return `<h${depth} id="${id}">${inner}<a class="h-anchor" href="#${id}" aria-label="Link to this section">#</a></h${depth}>`;
};

/** Table of contents (h2/h3) for a markdown article. */
export function getToc(md) {
  if (!md) return [];
  return marked
    .lexer(md)
    .filter((t) => t.type === 'heading' && (t.depth === 2 || t.depth === 3))
    .map((t) => ({ id: headingId(t.text), text: t.text.replace(/[*_`]/g, ''), depth: t.depth }));
}

export function readingMinutes(md = '') {
  return Math.max(1, Math.round(md.split(/\s+/).filter(Boolean).length / 200));
}

export function Prose({ md, className = '' }) {
  if (!md) return null;
  const html = marked.parse(md, { renderer, async: false });
  return <div className={`prose-cms ${className}`} dangerouslySetInnerHTML={{ __html: html }} />;
}

export function JsonLd({ data }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}

export function Breadcrumbs({ items, siteUrl }) {
  const all = [{ name: 'Home', href: '/' }, ...items];
  return (
    <>
      <nav aria-label="Breadcrumb" className="text-sm text-zinc-400">
        <ol className="flex flex-wrap items-center gap-1.5">
          {all.map((it, i) => (
            <li key={it.href || it.name} className="flex items-center gap-1.5">
              {i > 0 && <span aria-hidden>/</span>}
              {it.href && i < all.length - 1 ? (
                <Link href={it.href} className="hover:text-gold-light">
                  {it.name}
                </Link>
              ) : (
                <span className="text-zinc-300">{it.name}</span>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: all.map((it, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: it.name,
            ...(it.href ? { item: `${siteUrl}${it.href}` } : {}),
          })),
        }}
      />
    </>
  );
}

export function PageHero({ title, intro, crumbs, siteUrl }) {
  return (
    <section className="bg-machined text-white">
      <div className="mx-auto max-w-6xl px-4 py-12 md:py-16">
        <Breadcrumbs items={crumbs} siteUrl={siteUrl} />
        <h1 className="steel-text mt-4 text-3xl font-extrabold tracking-tight md:text-5xl">{title}</h1>
        {intro && <p className="mt-4 max-w-2xl text-zinc-300 md:text-lg">{intro}</p>}
        <div className="mt-6 h-px w-24 bg-gradient-to-r from-gold to-transparent" />
      </div>
    </section>
  );
}

export function SectionHeading({ eyebrow, title, intro, center }) {
  return (
    <div className={`mb-10 ${center ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}`}>
      {eyebrow && <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-dark">{eyebrow}</p>}
      <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-zinc-900 md:text-4xl">{title}</h2>
      {intro && <p className="mt-3 text-zinc-600">{intro}</p>}
    </div>
  );
}

export function ProductCard({ product }) {
  const img = product.images?.[0];
  return (
    <Link href={`/products/${product.slug}`} className="group flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white transition hover:-translate-y-0.5 hover:border-gold hover:shadow-lg">
      <div className="aspect-[4/3] overflow-hidden bg-zinc-100">
        {img ? (
          <Img img={{ ...img, url: img.thumb || img.url, width: undefined }} alt={img.alt || product.name} className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
        ) : (
          <div className="flex h-full items-center justify-center text-4xl text-zinc-300">⚙</div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        {product.category?.name && <p className="text-xs font-medium uppercase tracking-wider text-gold-dark">{product.category.name}</p>}
        <h3 className="mt-1 font-bold text-zinc-900 group-hover:text-gold-dark">{product.name}</h3>
        {product.shortDescription && <p className="mt-1 line-clamp-2 text-sm text-zinc-600">{product.shortDescription}</p>}
        <span className="mt-auto pt-3 text-sm font-semibold text-zinc-900">View details</span>
      </div>
    </Link>
  );
}

export function ServiceCard({ service }) {
  return (
    <Link href={`/services/${service.slug}`} className="group relative overflow-hidden rounded-xl border border-zinc-200 bg-white p-6 transition hover:border-gold hover:shadow-lg">
      <span className="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-gold transition group-hover:scale-x-100" />
      {service.image?.url ? (
        <Img img={{ ...service.image, url: service.image.thumb || service.image.url, width: undefined }} alt={service.image.alt || service.title} className="mb-4 aspect-[16/9] w-full rounded-lg object-cover" />
      ) : (
        <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg bg-ink text-xl text-gold-light">⚙</span>
      )}
      <h3 className="text-lg font-bold text-zinc-900">{service.title}</h3>
      {service.shortDescription && <p className="mt-2 text-sm text-zinc-600">{service.shortDescription}</p>}
      <span className="mt-4 inline-block text-sm font-semibold text-gold-dark">Read more</span>
    </Link>
  );
}

export function waLink(settings, text = '') {
  const num = String(settings.whatsapp || settings.phone || '').replace(/\D/g, '');
  return `https://wa.me/${num}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
}

export function telLink(settings, number) {
  return `tel:${String(number ?? settings.phone ?? '').replace(/[^\d+]/g, '')}`;
}

/** Main + secondary phone numbers that are filled in. */
export function phoneNumbers(settings) {
  return [settings.phone, settings.phone2].map((p) => String(p || '').trim()).filter(Boolean);
}

/** Secondary phone as a call link (renders nothing when it isn't set). */
export function SecondaryPhone({ settings, className = '', prefix = '' }) {
  const n = String(settings.phone2 || '').trim();
  if (!n) return null;
  return (
    <a href={telLink(settings, n)} className={className}>
      {prefix}
      {n}
    </a>
  );
}

/** Absolute URL for an image/link: Cloudinary URLs are already absolute, local ones get the site origin. */
export function absUrl(u = '') {
  return /^https?:\/\//i.test(u) ? u : `${siteUrl()}${u}`;
}

export function siteUrl() {
  return (process.env.SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
}
