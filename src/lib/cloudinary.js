import 'server-only';
import crypto from 'node:crypto';

// Minimal Cloudinary client (no SDK): signed uploads + private download links.
// Enabled when CLOUDINARY_CLOUD_NAME / _API_KEY / _API_SECRET are set.

const cfg = () => ({
  cloud: process.env.CLOUDINARY_CLOUD_NAME,
  key: process.env.CLOUDINARY_API_KEY,
  secret: process.env.CLOUDINARY_API_SECRET,
});

export const cloudinaryEnabled = () => {
  const c = cfg();
  return Boolean(c.cloud && c.key && c.secret);
};

/** Cloudinary signature: sha1 of "a=1&b=2" (sorted, no file/api_key) + secret. */
function sign(params, secret) {
  const str = Object.keys(params)
    .filter((k) => params[k] !== undefined && params[k] !== '')
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join('&');
  return crypto.createHash('sha1').update(str + secret).digest('hex');
}

/**
 * Upload a buffer. resourceType: 'image' | 'raw'. type: 'upload' (public) | 'authenticated' (private).
 * Returns Cloudinary's JSON (secure_url, public_id, bytes, …).
 */
export async function cloudinaryUpload(buffer, { publicId, folder, resourceType = 'image', type = 'upload', filename = 'file', mime = 'application/octet-stream' }) {
  const { cloud, key, secret } = cfg();
  const params = { folder, public_id: publicId, timestamp: Math.floor(Date.now() / 1000), type: type === 'upload' ? undefined : type };
  const form = new FormData();
  form.append('file', new Blob([buffer], { type: mime }), filename);
  for (const [k, v] of Object.entries(params)) if (v !== undefined) form.append(k, String(v));
  form.append('api_key', key);
  form.append('signature', sign(params, secret));

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/${resourceType}/upload`, { method: 'POST', body: form });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json?.error?.message || `Cloudinary upload failed (${res.status})`);
  return json;
}

/** Short-lived signed link to download a private (authenticated) file. */
export function cloudinaryPrivateDownloadUrl(publicId, { resourceType = 'raw', expiresIn = 300 } = {}) {
  const { cloud, key, secret } = cfg();
  const timestamp = Math.floor(Date.now() / 1000);
  const params = { public_id: publicId, type: 'authenticated', attachment: 'true', expires_at: timestamp + expiresIn, timestamp };
  const qs = new URLSearchParams({ ...Object.fromEntries(Object.entries(params).map(([k, v]) => [k, String(v)])), api_key: key, signature: sign(params, secret) });
  return `https://api.cloudinary.com/v1_1/${cloud}/${resourceType}/download?${qs}`;
}
