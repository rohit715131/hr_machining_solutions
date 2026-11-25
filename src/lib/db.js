import dns from 'node:dns';
import mongoose from 'mongoose';

// Some Windows/ISP routers refuse the SRV lookups that mongodb+srv:// needs.
// Optional fix for local machines: MONGODB_DNS_SERVERS=8.8.8.8,1.1.1.1
if (process.env.MONGODB_DNS_SERVERS) {
  const servers = process.env.MONGODB_DNS_SERVERS.split(',').map((s) => s.trim()).filter(Boolean);
  dns.setServers(servers);
  dns.promises.setServers(servers); // the MongoDB driver resolves SRV via dns.promises
}

const cached = globalThis.__mongoose || (globalThis.__mongoose = { conn: null, promise: null });

export async function connectDB() {
  if (cached.conn) return cached.conn;
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is not set. Add it to .env.local');
  if (!cached.promise) {
    cached.promise = mongoose
      .connect(uri, { bufferCommands: false, serverSelectionTimeoutMS: 8000 })
      .then((m) => m)
      .catch((err) => {
        cached.promise = null;
        throw err;
      });
  }
  cached.conn = await cached.promise;
  return cached.conn;
}

/** Convert lean Mongoose docs (ObjectId, Date) to plain JSON-safe objects. */
export function plain(value) {
  return value == null ? value : JSON.parse(JSON.stringify(value));
}
