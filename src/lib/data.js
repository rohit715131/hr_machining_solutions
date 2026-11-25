import 'server-only';
import { cacheLife, cacheTag } from 'next/cache';
import { connectDB, plain } from './db';
import { getModel, Settings } from './models';
import { DEFAULT_SETTINGS } from './content';

// All public reads are cached and tagged 'cms'. Any save in the admin panel
// expires the tag, so the website updates on the next visit.

export { DEFAULT_SETTINGS } from './content';

function prep(tag) {
  cacheLife('max');
  cacheTag('cms', tag);
}

const published = { status: 'published' };
const byOrder = { order: 1, createdAt: -1 };

export async function getSettings() {
  'use cache';
  prep('settings');
  await connectDB();
  const doc = plain(await Settings().findOne({ key: 'site' }).lean()) || {};
  const merged = { ...DEFAULT_SETTINGS };
  for (const [k, v] of Object.entries(doc)) {
    const empty = v == null || v === '' || (Array.isArray(v) && v.length === 0);
    if (!empty) merged[k] = v;
  }
  return merged;
}

export async function getCategories() {
  'use cache';
  prep('categories');
  await connectDB();
  return plain(await getModel('categories').find().sort(byOrder).lean());
}

export async function getCategory(slug) {
  'use cache';
  prep('categories');
  await connectDB();
  return plain(await getModel('categories').findOne({ slug }).lean());
}

export async function getProducts({ category, featured, limit = 0, exclude } = {}) {
  'use cache';
  prep('products');
  await connectDB();
  const filter = { ...published };
  if (category) filter.category = category;
  if (featured) filter.featured = true;
  if (exclude) filter._id = { $ne: exclude };
  let q = getModel('products')
    .find(filter)
    .select('name slug images shortDescription category featured')
    .populate('category', 'name slug')
    .sort(byOrder);
  if (limit) q = q.limit(limit);
  return plain(await q.lean());
}

export async function getProduct(slug) {
  'use cache';
  prep('products');
  await connectDB();
  getModel('categories');
  return plain(await getModel('products').findOne({ slug, ...published }).populate('category', 'name slug').lean());
}

export async function getServices() {
  'use cache';
  prep('services');
  await connectDB();
  return plain(await getModel('services').find(published).select('-content').sort(byOrder).lean());
}

export async function getService(slug) {
  'use cache';
  prep('services');
  await connectDB();
  return plain(await getModel('services').findOne({ slug, ...published }).lean());
}

export async function getMachines() {
  'use cache';
  prep('machines');
  await connectDB();
  return plain(await getModel('machines').find(published).sort(byOrder).lean());
}

export async function getIndustries() {
  'use cache';
  prep('industries');
  await connectDB();
  return plain(await getModel('industries').find().sort(byOrder).lean());
}

export async function getPosts({ limit = 0 } = {}) {
  'use cache';
  prep('posts');
  await connectDB();
  let q = getModel('posts').find(published).sort({ publishedAt: -1, createdAt: -1 });
  if (limit) q = q.limit(limit);
  const posts = plain(await q.lean());
  // Send a reading-time estimate instead of the full article body.
  return posts.map(({ content = '', ...rest }) => ({
    ...rest,
    readingMinutes: Math.max(1, Math.round(content.split(/\s+/).filter(Boolean).length / 200)),
  }));
}

export async function getPost(slug) {
  'use cache';
  prep('posts');
  await connectDB();
  return plain(await getModel('posts').findOne({ slug, ...published }).lean());
}

export async function getGallery() {
  'use cache';
  prep('gallery');
  await connectDB();
  return plain(await getModel('gallery').find().sort(byOrder).lean());
}

export async function getTestimonials() {
  'use cache';
  prep('testimonials');
  await connectDB();
  return plain(await getModel('testimonials').find(published).sort(byOrder).lean());
}

export async function getFaqs() {
  'use cache';
  prep('faqs');
  await connectDB();
  return plain(await getModel('faqs').find().sort(byOrder).lean());
}

/** Slugs for generateStaticParams. Cache Components needs at least one entry. */
export async function getSlugs(resource) {
  'use cache';
  prep(resource);
  await connectDB();
  const filter = resource === 'categories' ? {} : published;
  const docs = await getModel(resource).find(filter).select('slug updatedAt').lean();
  return plain(docs.filter((d) => d.slug));
}
