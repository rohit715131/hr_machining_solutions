import { getSlugs } from '@/lib/data';
import { siteUrl } from '@/components/site/ui';

export default async function sitemap() {
  'use cache';
  const url = siteUrl();
  const staticPages = ['', '/products', '/services', '/machines', '/gallery', '/blog', '/about', '/contact', '/get-quote', '/privacy-policy'].map((p) => ({
    url: `${url}${p}`,
    changeFrequency: 'weekly',
    priority: p === '' ? 1 : 0.8,
  }));
  const [products, categories, services, posts] = await Promise.all([
    getSlugs('products'),
    getSlugs('categories'),
    getSlugs('services'),
    getSlugs('posts'),
  ]);
  const entry = (prefix, priority) => (d) => ({ url: `${url}${prefix}/${d.slug}`, lastModified: d.updatedAt, priority });
  return [
    ...staticPages,
    ...services.map(entry('/services', 0.9)),
    ...products.map(entry('/products', 0.8)),
    ...categories.map(entry('/category', 0.7)),
    ...posts.map(entry('/blog', 0.6)),
  ];
}
