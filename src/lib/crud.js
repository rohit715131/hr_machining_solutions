import 'server-only';
import mongoose from 'mongoose';
import { revalidateTag } from 'next/cache';
import { slugify } from './resources';

export const CMS_TAG = 'cms';

/** Expire every cached public page so published changes show immediately. */
export function refreshSite() {
  revalidateTag(CMS_TAG, { expire: 0 });
}

const str = (v) => (v == null ? '' : String(v).trim());

function cleanImage(v) {
  if (!v || typeof v !== 'object' || !v.url) return null;
  return {
    url: str(v.url),
    thumb: str(v.thumb || v.url),
    alt: str(v.alt),
    width: Number(v.width) || undefined,
    height: Number(v.height) || undefined,
  };
}

function cleanPairs(v) {
  if (!Array.isArray(v)) return [];
  return v
    .map((p) => ({ label: str(p?.label), value: str(p?.value) }))
    .filter((p) => p.label || p.value);
}

/** Whitelist + normalise a request body against a resource's field list. */
export function sanitize(fields, body) {
  const out = {};
  for (const f of fields) {
    if (f.type === 'heading' || f.readOnly || !(f.name in body)) continue;
    const v = body[f.name];
    switch (f.type) {
      case 'number':
      case 'angle':
        out[f.name] = v === '' || v == null ? null : Number(v);
        break;
      case 'boolean':
        out[f.name] = Boolean(v);
        break;
      case 'date':
        out[f.name] = v ? new Date(v) : null;
        break;
      case 'image':
        out[f.name] = cleanImage(v);
        break;
      case 'images':
        out[f.name] = Array.isArray(v) ? v.map(cleanImage).filter(Boolean) : [];
        break;
      case 'specs':
        out[f.name] = cleanPairs(v);
        break;
      case 'list':
        out[f.name] = (Array.isArray(v) ? v : String(v || '').split('\n')).map(str).filter(Boolean);
        break;
      case 'ref':
        out[f.name] = v && mongoose.isValidObjectId(v) ? v : null;
        break;
      case 'seo':
        out[f.name] = { title: str(v?.title), description: str(v?.description) };
        break;
      case 'status':
        out[f.name] = v === 'published' ? 'published' : 'draft';
        break;
      case 'select':
        out[f.name] = f.options?.some((o) => o.value === v) ? v : undefined;
        break;
      case 'slug':
        out[f.name] = slugify(v);
        break;
      case 'pageSeo':
        out[f.name] = {
          title: str(v?.title).slice(0, 120),
          description: str(v?.description).slice(0, 320),
          heading: f.withHeading ? str(v?.heading).slice(0, 120) : '',
          image: cleanImage(v?.image),
        };
        break;
      case 'items':
        out[f.name] = Array.isArray(v)
          ? v
              .map((row) => Object.fromEntries((f.itemFields || []).map((sf) => [sf.name, str(row?.[sf.name]).slice(0, 500)])))
              .filter((row) => Object.values(row).some(Boolean))
              .slice(0, 30)
          : [];
        break;
      case 'color':
        out[f.name] = /^#[0-9a-f]{6}$/i.test(str(v)) ? str(v).toLowerCase() : '';
        break;
      default:
        out[f.name] = str(v);
    }
  }
  return out;
}

export function validate(fields, data, { partial = false } = {}) {
  for (const f of fields) {
    if (!f.required || f.readOnly) continue;
    if (partial && !(f.name in data)) continue;
    const v = data[f.name];
    const empty = v == null || v === '' || (f.type === 'image' && !v?.url);
    if (empty) return `${f.label || f.name} is required`;
  }
  return null;
}

/** Make sure a slug exists and is unique within the collection. */
export async function ensureSlug(Model, fields, data, id) {
  const slugField = fields.find((f) => f.type === 'slug');
  if (!slugField) return;
  let base = data.slug || slugify(data[slugField.from]);
  if (!base) {
    if (!id) return;
    const existing = await Model.findById(id).select(slugField.from).lean();
    base = slugify(existing?.[slugField.from]);
  }
  if (!base) return;
  let candidate = base;
  for (let i = 2; i < 200; i++) {
    const clash = await Model.exists({ slug: candidate, ...(id ? { _id: { $ne: id } } : {}) });
    if (!clash) break;
    candidate = `${base}-${i}`;
  }
  data.slug = candidate;
}
