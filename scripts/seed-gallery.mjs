// Adds the sample gallery items (only if the gallery is empty) and tidies the
// demo About story so it doesn't repeat the "How we work" cards.
//   npm run seed:gallery            → database in .env.local
//   npm run seed:gallery -- --atlas → database in .env.atlas
import dns from 'node:dns';
import mongoose from 'mongoose';
import { readFileSync, existsSync } from 'node:fs';

const useAtlas = process.argv.includes('--atlas');
const envFile = useAtlas ? '.env.atlas' : '.env.local';
if (existsSync(envFile)) {
  for (const line of readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const m = line.replace(/^﻿/, '').match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/);
    if (m) process.env[m[1]] = m[2];
  }
}
if (useAtlas || process.env.MONGODB_DNS_SERVERS) {
  const servers = (process.env.MONGODB_DNS_SERVERS || '8.8.8.8,1.1.1.1').split(',');
  dns.setServers(servers);
  dns.promises.setServers(servers);
}

const samples = JSON.parse(readFileSync('public/samples/gallery/samples.json', 'utf8'));
const loose = () => new mongoose.Schema({}, { strict: false, timestamps: true });
const M = (name) => mongoose.models[name] || mongoose.model(name, loose());

const STORY = `**HR Machining Solutions** provides machining job work, subcontracting services and custom engineering component manufacturing in Ghaziabad, Uttar Pradesh.

We specialise in **lathe machine job work**, **milling machine job work** and **surface grinding**, supplying accurate parts to manufacturers across Delhi NCR.

Most jobs start with a drawing or a sample part. We look at the material, quantity and tolerance, give a clear price and delivery date, and machine the job in our own workshop.`;

await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 15000 });
console.log('Database:', mongoose.connection.db.databaseName, useAtlas ? '(Atlas)' : '(local)');

const Gallery = M('GalleryItem');
if (await Gallery.estimatedDocumentCount()) {
  console.log('- gallery: already has items, skipped');
} else {
  await Gallery.insertMany(samples.map((s, i) => ({ ...s, order: i + 1 })));
  console.log(`+ gallery: ${samples.length} sample items added`);
}

const Settings = M('Settings');
const site = await Settings.findOne({ key: 'site' }).lean();
if (site?.aboutContent && site.aboutContent.includes('## Our approach')) {
  await Settings.updateOne({ key: 'site' }, { $set: { aboutContent: STORY } });
  console.log('~ about story: demo text tidied');
} else {
  console.log('- about story: custom text kept');
}

await mongoose.disconnect();
console.log('Done.');
