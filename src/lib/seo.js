// Page SEO from Admin → Settings → Page SEO, falling back to the built-in text.
// Settings key per page (e.g. 'seoAbout') holds { heading, title, description, image }.

export function pageMeta(s, key, defaults) {
  const p = s?.[key] || {};
  const title = p.title || defaults.title;
  const description = p.description || defaults.description;
  const image = p.image?.url;
  return {
    title,
    description,
    alternates: { canonical: defaults.path },
    openGraph: { title, description, url: defaults.path, ...(image ? { images: [{ url: image }] } : {}) },
    ...(image ? { twitter: { card: 'summary_large_image', images: [image] } } : {}),
  };
}

export function pageHeading(s, key, fallback) {
  return s?.[key]?.heading || fallback;
}
