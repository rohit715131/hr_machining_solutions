// Seeds starter content so the website isn't empty on day one.
// Usage:  npm run seed          (only fills empty collections)
//         npm run seed -- --force   (wipes demo collections first)
import mongoose from 'mongoose';
import { readFileSync, existsSync } from 'node:fs';

if (existsSync('.env.local')) {
  for (const line of readFileSync('.env.local', 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
  }
}

const force = process.argv.includes('--force');
const loose = () => new mongoose.Schema({}, { strict: false, timestamps: true });
const M = (name) => mongoose.models[name] || mongoose.model(name, loose());

const services = [
  {
    title: 'Lathe Machine Job Work',
    slug: 'lathe-machine-job-work-ghaziabad',
    shortDescription: 'Precision turning of shafts, bushes, pins and round components as per drawing.',
    highlights: ['Turning, facing, threading & boring', 'MS, SS, aluminium & brass', 'One-off parts to batch production', 'Quick turnaround in Ghaziabad'],
    content: `## Lathe job work in Ghaziabad

HR Machining Solutions provides reliable **lathe machine job work** for industrial components. Share your drawing and we will machine the part to your required size and finish.

### What we turn
- Shafts and spindles
- Bushes and sleeves
- Pins, studs and spacers
- Threaded components

### Why choose us
- Accurate work as per drawing
- Fair job-work rates
- On-time delivery across Delhi NCR`,
    order: 1,
  },
  {
    title: 'Milling Machine Job Work',
    slug: 'milling-machine-job-work-ghaziabad',
    shortDescription: 'Slotting, keyways, pockets, flat surfaces and component milling for industrial parts.',
    highlights: ['Keyways & slots', 'Face and side milling', 'Pockets & profiles', 'Fixtures and plates'],
    content: `## Milling job work & component machining

We provide **milling job work** for industrial components – keyways, slots, flats, steps and pockets.

Send us your drawing or sample and we will advise the best way to machine it.`,
    order: 2,
  },
  {
    title: 'Surface Grinding Job Work',
    slug: 'surface-grinding-job-work-ghaziabad',
    shortDescription: 'Flat, parallel and fine-finish grinding for plates, blocks and machined parts.',
    highlights: ['Fine surface finish', 'Close flatness & parallelism', 'Plates, blocks & dies'],
    content: `## Surface grinding

Our **surface grinding** service gives your components an accurate, flat and smooth finish – ideal for plates, die parts and precision blocks.`,
    order: 3,
  },
  {
    title: 'Custom Component Manufacturing',
    slug: 'custom-engineering-components-ghaziabad',
    shortDescription: 'Complete manufacturing of custom engineering components from your drawing or sample.',
    highlights: ['Drawing or sample based', 'Prototype & production', 'Machining subcontracting'],
    content: `## Custom engineering components

From a single prototype to regular production, we manufacture **custom engineering components** to your specification. We also take up **machining subcontracting** work for manufacturers and OEMs.`,
    order: 4,
  },
].map((s) => ({ ...s, status: 'published', seo: { title: `${s.title} in Ghaziabad`, description: s.shortDescription } }));

const categories = [
  { name: 'Shafts', slug: 'shafts', description: 'Turned and machined shafts for machines and assemblies.', order: 1 },
  { name: 'Bushes & Sleeves', slug: 'bushes-sleeves', description: 'MS, SS and brass bushes made to size.', order: 2 },
  { name: 'Machined Components', slug: 'machined-components', description: 'Custom milled and turned components.', order: 3 },
];

const productsFor = (cat) => [
  {
    name: 'Stainless Steel Bush',
    slug: 'stainless-steel-bush',
    category: cat['bushes-sleeves'],
    shortDescription: 'Precision turned SS bushes made to your drawing.',
    description: `## Stainless steel bush\n\nWe manufacture **SS bushes** in a range of sizes as per customer drawing.\n\n- Material: SS 304 / SS 316 or as required\n- Turned, bored and finished\n- Small and bulk quantities`,
    specs: [
      { label: 'Material', value: 'SS 304 / SS 316' },
      { label: 'Process', value: 'Lathe turning' },
      { label: 'Size', value: 'As per drawing' },
    ],
    featured: true,
    order: 1,
  },
  {
    name: 'Machined Shaft',
    slug: 'machined-shaft',
    category: cat.shafts,
    shortDescription: 'Turned shafts with keyways and threads for industrial machines.',
    description: `## Machined shaft\n\nCustom shafts turned and milled as per your drawing, including **keyways, steps and threads**.`,
    specs: [
      { label: 'Material', value: 'MS / EN8 / SS' },
      { label: 'Process', value: 'Turning + milling' },
    ],
    featured: true,
    order: 2,
  },
  {
    name: 'Milled Mounting Plate',
    slug: 'milled-mounting-plate',
    category: cat['machined-components'],
    shortDescription: 'Flat milled plates with holes and slots for fixtures and machines.',
    description: `## Milled mounting plate\n\nMounting plates milled flat and drilled as per drawing. Surface grinding available for a fine finish.`,
    specs: [
      { label: 'Material', value: 'MS / Aluminium' },
      { label: 'Process', value: 'Milling + drilling' },
    ],
    featured: true,
    order: 3,
  },
].map((p) => ({ ...p, images: [], status: 'published', seo: {} }));

const machines = [
  { name: 'Lathe Machine', description: 'For turning, facing, threading and boring operations.', specs: [], order: 1 },
  { name: 'Milling Machine', description: 'For keyways, slots, flats and pockets.', specs: [], order: 2 },
  { name: 'Surface Grinder', description: 'For flat, fine-finish surfaces.', specs: [], order: 3 },
].map((m) => ({ ...m, status: 'published' }));

const industries = ['Automobile', 'Pumps & Valves', 'Packaging Machinery', 'Textile Machinery', 'Fabrication', 'General Engineering'].map(
  (name, i) => ({ name, order: i + 1 }),
);

const faqs = [
  { q: 'Do you take small quantity job work?', a: 'Yes. We machine single prototypes as well as batch quantities.' },
  { q: 'What do I need to send for a quote?', a: 'A drawing (PDF, DXF, DWG or STEP) or a clear photo of the sample, with material and quantity.' },
  { q: 'Which materials do you machine?', a: 'Mild steel, EN-series steels, stainless steel, aluminium, brass and more.' },
  { q: 'Which areas do you serve?', a: 'We are in Ghaziabad and serve customers across Noida, Sahibabad, Delhi and the NCR.' },
].map((f, i) => ({ question: f.q, answer: f.a, order: i + 1 }));

const posts = [
  {
    title: 'Lathe Job Work in Ghaziabad: What to Send for a Fast Quote',
    slug: 'lathe-job-work-ghaziabad-fast-quote',
    excerpt: 'A short checklist of the details that help us quote your turning job quickly and accurately.',
    content: `Getting a quick and accurate price for lathe job work is easy when we have the right details.\n\n## Send these details\n\n1. **Drawing** – PDF, DXF or STEP (a clear photo with dimensions also works)\n2. **Material** – MS, EN8, SS 304, brass, aluminium…\n3. **Quantity** – prototype or batch\n4. **Tolerance & finish** – if critical\n\n## How to send\n\nUse the [quote form](/get-quote) or WhatsApp us your drawing.`,
    publishedAt: new Date('2026-09-10'),
    status: 'published',
    seo: {},
  },
];

const settings = {
  key: 'site',
  serviceAreas: ['Ghaziabad', 'Noida', 'Sahibabad', 'Delhi NCR'],
  aboutContent: `**HR Machining Solutions** provides machining job work, subcontracting services and custom engineering component manufacturing in Ghaziabad, Uttar Pradesh.

We specialise in **lathe machine job work**, **milling machine job work** and **surface grinding**, supplying accurate parts to manufacturers across Delhi NCR.

Most jobs start with a drawing or a sample part. We look at the material, quantity and tolerance, give a clear price and delivery date, and machine the job in our own workshop.`,
};

async function seedCollection(name, docs) {
  const Model = M(name);
  if (force) await Model.deleteMany({});
  if (await Model.estimatedDocumentCount()) {
    console.log(`- ${name}: already has data, skipped`);
    return null;
  }
  const res = await Model.insertMany(docs);
  console.log(`+ ${name}: ${res.length} added`);
  return res;
}

await mongoose.connect(process.env.MONGODB_URI);
await seedCollection('Service', services);
const cats = (await seedCollection('Category', categories)) || (await M('Category').find().lean());
const catMap = Object.fromEntries(cats.map((c) => [c.slug, c._id]));
await seedCollection('Product', productsFor(catMap));
await seedCollection('Machine', machines);
await seedCollection('Industry', industries);
await seedCollection('Faq', faqs);
await seedCollection('Post', posts);
const Settings = M('Settings');
if (!(await Settings.exists({ key: 'site' }))) {
  await Settings.create(settings);
  console.log('+ settings: created');
}
await mongoose.disconnect();
console.log('Done. Restart the dev server if it was running.');
