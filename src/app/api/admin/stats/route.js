import { connectDB, plain } from '@/lib/db';
import { getModel, Settings, User } from '@/lib/models';
import { requireAdmin } from '@/lib/auth';

const DAY = 24 * 60 * 60 * 1000;
const TREND_DAYS = 14;

/** YYYY-MM-DD in Indian time, so "today" matches the shop's day. */
const dayKey = (d) => new Date(d).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });

export async function GET() {
  const { error, admin } = await requireAdmin();
  if (error) return error;
  await connectDB();

  const now = Date.now();
  const since = new Date(now - (TREND_DAYS - 1) * DAY - DAY); // a little extra; trimmed by day key below
  const Leads = getModel('leads');
  const count = (name, q = {}) => getModel(name).countDocuments(q);

  const [
    products, published, productDrafts, categories, services, machines, industries,
    gallery, posts, postDrafts, testimonials, faqs,
    leads, newLeads, leadsWeek, leadsPrevWeek, byStatus, trendRaw, recentLeads, me, site,
  ] = await Promise.all([
    count('products'),
    count('products', { status: 'published' }),
    count('products', { status: 'draft' }),
    count('categories'),
    count('services'),
    count('machines'),
    count('industries'),
    count('gallery'),
    count('posts'),
    count('posts', { status: 'draft' }),
    count('testimonials'),
    count('faqs'),
    Leads.countDocuments(),
    Leads.countDocuments({ leadStatus: 'new' }),
    Leads.countDocuments({ createdAt: { $gte: new Date(now - 7 * DAY) } }),
    Leads.countDocuments({ createdAt: { $gte: new Date(now - 14 * DAY), $lt: new Date(now - 7 * DAY) } }),
    Leads.aggregate([{ $group: { _id: '$leadStatus', n: { $sum: 1 } } }]),
    Leads.find({ createdAt: { $gte: since } }).select('createdAt').lean(),
    Leads.find().sort({ createdAt: -1 }).limit(6).lean(),
    User().findById(admin.sub).select('recoveryHash').lean(),
    Settings().findOne({ key: 'site' }).lean(),
  ]);

  // Enquiries per day for the last 14 days (oldest → newest, empty days = 0).
  const perDay = {};
  for (const l of trendRaw) {
    const k = dayKey(l.createdAt);
    perDay[k] = (perDay[k] || 0) + 1;
  }
  const trend = Array.from({ length: TREND_DAYS }, (_, i) => {
    const k = dayKey(now - (TREND_DAYS - 1 - i) * DAY);
    return { day: k, n: perDay[k] || 0 };
  });

  const status = Object.fromEntries(byStatus.map((s) => [s._id || 'new', s.n]));
  const s = site || {};
  const checklist = [
    { label: 'Business email added', done: Boolean(s.email), href: '/admin/settings?tab=contact' },
    { label: 'Google Maps link added', done: Boolean(s.mapLink || s.mapEmbedUrl), href: '/admin/settings?tab=contact' },
    { label: 'GSTIN added', done: Boolean(s.gstin), href: '/admin/settings?tab=contact' },
    { label: 'Social media links', done: Boolean(s.facebook || s.instagram || s.linkedin || s.youtube || s.indiamart), href: '/admin/settings?tab=contact' },
    { label: 'Google Search Console connected', done: Boolean(s.googleVerification), href: '/admin/settings?tab=seo%20%26%20social' },
    { label: 'Recovery code set', done: Boolean(me?.recoveryHash), href: '/admin/settings?tab=password' },
  ];

  return Response.json({
    products,
    published,
    services,
    posts,
    leads,
    newLeads,
    leadsWeek,
    leadsPrevWeek,
    status,
    trend,
    drafts: productDrafts + postDrafts,
    content: { categories, machines, industries, gallery, testimonials, faqs },
    checklist,
    recentLeads: plain(recentLeads),
    hasRecoveryCode: Boolean(me?.recoveryHash),
  });
}
