import { connectDB, plain } from '@/lib/db';
import { getModel } from '@/lib/models';
import { getResource } from '@/lib/resources';
import { requireAdmin } from '@/lib/auth';
import { sanitize, validate, ensureSlug, refreshSite } from '@/lib/crud';

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export async function GET(request, { params }) {
  const { error } = await requireAdmin();
  if (error) return error;
  const { resource } = await params;
  const config = getResource(resource);
  if (!config) return Response.json({ error: 'Not found' }, { status: 404 });

  const sp = new URL(request.url).searchParams;
  const q = (sp.get('q') || '').trim();
  const status = sp.get('status');
  const page = Math.max(1, parseInt(sp.get('page') || '1', 10));
  const limit = Math.min(200, Math.max(1, parseInt(sp.get('limit') || '50', 10)));

  const filter = {};
  if (q) filter[config.titleField] = { $regex: escapeRegex(q), $options: 'i' };
  if (status && config.fields.some((f) => f.type === 'status')) filter.status = status;
  if (status && resource === 'leads') filter.leadStatus = status;

  await connectDB();
  const Model = getModel(resource);
  const hasOrder = config.fields.some((f) => f.name === 'order');
  const sort = hasOrder ? { order: 1, createdAt: -1 } : { createdAt: -1 };

  let query = Model.find(filter).sort(sort).skip((page - 1) * limit).limit(limit);
  for (const f of config.fields.filter((f) => f.type === 'ref')) {
    query = query.populate(f.name, getResource(f.ref).titleField);
  }
  const [items, total] = await Promise.all([query.lean(), Model.countDocuments(filter)]);
  return Response.json({ items: plain(items), total, page, limit });
}

export async function POST(request, { params }) {
  const { error } = await requireAdmin();
  if (error) return error;
  const { resource } = await params;
  const config = getResource(resource);
  if (!config || config.noCreate) return Response.json({ error: 'Not allowed' }, { status: 404 });

  const body = await request.json().catch(() => ({}));
  const data = sanitize(config.fields, body);
  const invalid = validate(config.fields, data);
  if (invalid) return Response.json({ error: invalid }, { status: 400 });

  await connectDB();
  const Model = getModel(resource);
  await ensureSlug(Model, config.fields, data);
  const doc = await Model.create(data);
  refreshSite();
  return Response.json({ item: plain(doc.toObject()) }, { status: 201 });
}
