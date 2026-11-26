// Emergency admin password reset, for the developer (needs database access).
//   npm run reset-password -- --email admin@hrmachining.in --password "NewPass123"
//   add --atlas to use the database in .env.atlas instead of .env.local
// Creates the admin user if it doesn't exist. Clears any recovery-code lock.
import dns from 'node:dns';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { readFileSync, existsSync } from 'node:fs';

const args = process.argv.slice(2);
const arg = (name) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const email = String(arg('email') || '').toLowerCase().trim();
const password = arg('password') || '';
const useAtlas = args.includes('--atlas');

if (!email || password.length < 8) {
  console.error('Usage: npm run reset-password -- --email you@example.com --password "at least 8 chars" [--atlas]');
  process.exit(1);
}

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

const User = mongoose.models.User || mongoose.model('User', new mongoose.Schema({}, { strict: false, timestamps: true }));

await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 15000 });
const passwordHash = await bcrypt.hash(password, 12);
const res = await User.updateOne(
  { email },
  { $set: { email, passwordHash, recoveryFails: 0 }, $unset: { recoveryLockedUntil: '' }, $setOnInsert: { name: 'Admin' } },
  { upsert: true },
);
console.log(res.upsertedCount ? `Created admin ${email}` : `Password updated for ${email}`, useAtlas ? '(Atlas)' : '(local)');
await mongoose.disconnect();
