import 'server-only';
import mongoose, { Schema } from 'mongoose';
import { resources, settingsFields } from './resources';

const MODEL_NAMES = {
  products: 'Product',
  categories: 'Category',
  services: 'Service',
  machines: 'Machine',
  industries: 'Industry',
  posts: 'Post',
  gallery: 'GalleryItem',
  testimonials: 'Testimonial',
  faqs: 'Faq',
  leads: 'Lead',
};

const imageShape = { url: String, thumb: String, alt: String, width: Number, height: Number };
const pairShape = [{ _id: false, label: String, value: String }];

function fieldToSchema(field) {
  switch (field.type) {
    case 'number':
    case 'angle':
      return { type: Number };
    case 'boolean':
      return { type: Boolean, default: false };
    case 'date':
      return { type: Date };
    case 'image':
      return { type: new Schema(imageShape, { _id: false }) };
    case 'images':
      return { type: [new Schema(imageShape, { _id: false })], default: [] };
    case 'specs':
      return { type: pairShape, default: [] };
    case 'list':
      return { type: [String], default: [] };
    case 'items':
      return { type: [Schema.Types.Mixed], default: undefined };
    case 'pageSeo':
      return { type: Schema.Types.Mixed };
    case 'ref':
      return { type: Schema.Types.ObjectId, ref: MODEL_NAMES[field.ref] };
    case 'seo':
      return { type: new Schema({ title: String, description: String }, { _id: false }), default: {} };
    case 'file':
      return { type: new Schema({ path: String, name: String, size: Number }, { _id: false }) };
    case 'status':
      return { type: String, enum: ['published', 'draft'], default: 'draft', index: true };
    case 'slug':
      return { type: String, index: { unique: true, sparse: true } };
    default:
      return { type: String, trim: true };
  }
}

function buildSchema(fields) {
  const def = {};
  for (const f of fields) if (f.type !== 'heading') def[f.name] = fieldToSchema(f);
  return new Schema(def, { timestamps: true });
}

function model(name, schemaFactory) {
  return mongoose.models[name] || mongoose.model(name, schemaFactory());
}

export function getModel(resourceKey) {
  const name = MODEL_NAMES[resourceKey];
  if (!name) return null;
  // Register referenced models first so .populate() works in a fresh process
  // (e.g. products → categories), not only when another page loaded them earlier.
  for (const f of resources[resourceKey].fields) {
    if (f.type === 'ref' && f.ref !== resourceKey) getModel(f.ref);
  }
  return model(name, () => {
    const schema = buildSchema(resources[resourceKey].fields);
    if (resourceKey === 'leads') {
      schema.path('leadStatus').default('new');
    }
    return schema;
  });
}

export const Settings = () =>
  model('Settings', () => {
    const s = buildSchema(settingsFields);
    s.add({ key: { type: String, unique: true, default: 'site' } });
    return s;
  });

export const User = () =>
  model(
    'User',
    () =>
      new Schema(
        {
          email: { type: String, unique: true, lowercase: true, trim: true },
          passwordHash: String,
          name: String,
          // One-time recovery code (bcrypt hash) for "Forgot password".
          recoveryHash: String,
          recoveryCreatedAt: Date,
          recoveryFails: { type: Number, default: 0 },
          recoveryLockedUntil: Date,
        },
        { timestamps: true },
      ),
  );
