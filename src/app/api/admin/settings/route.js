import { connectDB, plain } from '@/lib/db';
import { Settings } from '@/lib/models';
import { settingsFields } from '@/lib/resources';
import { requireAdmin } from '@/lib/auth';
import { sanitize, refreshSite } from '@/lib/crud';
import { DEFAULT_SETTINGS } from '@/lib/content';

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;
  await connectDB();
  const doc = plain(await Settings().findOne({ key: 'site' }).lean()) || {};
  // Show the text the website is actually using, so empty fields aren't confusing.
  const item = { ...doc };
  for (const [k, v] of Object.entries(DEFAULT_SETTINGS)) {
    const cur = item[k];
    if (cur == null || cur === '' || (Array.isArray(cur) && cur.length === 0)) item[k] = v;
  }
  return Response.json({ item });
}

export async function PUT(request) {
  const { error } = await requireAdmin();
  if (error) return error;
  const body = await request.json().catch(() => ({}));
  const data = sanitize(settingsFields, body);
  await connectDB();
  const item = await Settings()
    .findOneAndUpdate({ key: 'site' }, { $set: data }, { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true })
    .lean();
  refreshSite();
  return Response.json({ item: plain(item) });
}
