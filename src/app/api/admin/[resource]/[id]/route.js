import mongoose from 'mongoose';
import { connectDB, plain } from '@/lib/db';
import { getModel } from '@/lib/models';
import { getResource } from '@/lib/resources';
import { requireAdmin } from '@/lib/auth';
import { sanitize, validate, ensureSlug, refreshSite } from '@/lib/crud';

async function setup(params) {
  const { error } = await requireAdmin();
  if (error) return { error };
  const { resource, id } = await params;
  const config = getResource(resource);
  if (!config || !mongoose.isValidObjectId(id)) {
    return { error: Response.json({ error: 'Not found' }, { status: 404 }) };
  }
  await connectDB();
  return { config, id, resource, Model: getModel(resource) };
}

export async function GET(_request, { params }) {
  const { error, Model, id } = await setup(params);
  if (error) return error;
  const item = await Model.findById(id).lean();
  if (!item) return Response.json({ error: 'Not found' }, { status: 404 });
  return Response.json({ item: plain(item) });
}

export async function PUT(request, { params }) {
  const { error, Model, id, config } = await setup(params);
  if (error) return error;
  const body = await request.json().catch(() => ({}));
  const data = sanitize(config.fields, body);
  const invalid = validate(config.fields, data, { partial: true });
  if (invalid) return Response.json({ error: invalid }, { status: 400 });
  await ensureSlug(Model, config.fields, data, id);
  const item = await Model.findByIdAndUpdate(id, { $set: data }, { returnDocument: 'after', runValidators: true }).lean();
  if (!item) return Response.json({ error: 'Not found' }, { status: 404 });
  refreshSite();
  return Response.json({ item: plain(item) });
}

export async function DELETE(_request, { params }) {
  const { error, Model, id } = await setup(params);
  if (error) return error;
  await Model.findByIdAndDelete(id);
  refreshSite();
  return Response.json({ ok: true });
}
