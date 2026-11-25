import { connectDB, plain } from '@/lib/db';
import { Settings } from '@/lib/models';
import { settingsFields } from '@/lib/resources';
import { requireAdmin } from '@/lib/auth';
import { sanitize, refreshSite } from '@/lib/crud';

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;
  await connectDB();
  const item = await Settings().findOne({ key: 'site' }).lean();
  return Response.json({ item: plain(item) || {} });
}

export async function PUT(request) {
  const { error } = await requireAdmin();
  if (error) return error;
  const body = await request.json().catch(() => ({}));
  const data = sanitize(settingsFields, body);
  await connectDB();
  const item = await Settings()
    .findOneAndUpdate({ key: 'site' }, { $set: data }, { upsert: true, new: true, setDefaultsOnInsert: true })
    .lean();
  refreshSite();
  return Response.json({ item: plain(item) });
}
