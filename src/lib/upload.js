import 'server-only';
import path from 'node:path';
import { mkdir, writeFile } from 'node:fs/promises';
import crypto from 'node:crypto';
import sharp from 'sharp';
import { slugify } from './resources';
import { cloudinaryEnabled, cloudinaryUpload } from './cloudinary';
import { ATTACHMENT_MAX_MB, IMAGE_MAX_MB } from './limits';

export const UPLOAD_ROOT = path.resolve(/*turbopackIgnore: true*/ process.cwd(), process.env.UPLOAD_DIR || 'uploads');
export const PUBLIC_DIR = path.join(UPLOAD_ROOT, 'public');
export const PRIVATE_DIR = path.join(UPLOAD_ROOT, 'private');

const MAX_IMAGE_BYTES = IMAGE_MAX_MB * 1024 * 1024;
const MAX_FILE_BYTES = ATTACHMENT_MAX_MB * 1024 * 1024;
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif'];
const ATTACHMENT_EXT = ['.pdf', '.jpg', '.jpeg', '.png', '.webp', '.dxf', '.dwg', '.step', '.stp', '.igs', '.iges', '.zip'];
const CLD_ROOT = 'hr-machining';

function datedFolder() {
  const d = new Date();
  return `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function uniqueBase(originalName) {
  const base = slugify(path.parse(originalName || 'image').name) || 'file';
  return `${base.slice(0, 50)}-${crypto.randomBytes(4).toString('hex')}`;
}

/**
 * Optimises an uploaded image: auto-rotates, resizes (max 1600px) and converts
 * to WebP, plus a 600px thumbnail. Stored on Cloudinary when it is configured
 * (hosted sites like Vercel), otherwise on local disk. Returns the image object
 * stored in MongoDB.
 */
export async function saveImage(file) {
  if (!file || typeof file.arrayBuffer !== 'function') throw new Error('No file received');
  if (!IMAGE_TYPES.includes(file.type)) throw new Error('Only JPG, PNG, WebP, AVIF or GIF images are allowed');
  if (file.size > MAX_IMAGE_BYTES) throw new Error(`Image is larger than ${IMAGE_MAX_MB} MB`);

  const input = Buffer.from(await file.arrayBuffer());
  const folder = datedFolder();
  const base = uniqueBase(file.name);

  const main = await sharp(input)
    .rotate()
    .resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 80 })
    .toBuffer({ resolveWithObject: true });
  const thumb = await sharp(input)
    .rotate()
    .resize({ width: 600, height: 600, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 75 })
    .toBuffer();

  if (cloudinaryEnabled()) {
    const cldFolder = `${CLD_ROOT}/images/${folder}`;
    const [m, t] = await Promise.all([
      cloudinaryUpload(main.data, { folder: cldFolder, publicId: base, filename: `${base}.webp`, mime: 'image/webp' }),
      cloudinaryUpload(thumb, { folder: cldFolder, publicId: `${base}-600`, filename: `${base}-600.webp`, mime: 'image/webp' }),
    ]);
    return { url: m.secure_url, thumb: t.secure_url, width: main.info.width, height: main.info.height, alt: '' };
  }

  const dir = path.join(PUBLIC_DIR, folder);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, `${base}.webp`), main.data);
  await writeFile(path.join(dir, `${base}-600.webp`), thumb);

  return {
    url: `/media/${folder}/${base}.webp`,
    thumb: `/media/${folder}/${base}-600.webp`,
    width: main.info.width,
    height: main.info.height,
    alt: '',
  };
}

/**
 * Saves an enquiry attachment (drawing). Drawings are private: on Cloudinary
 * they are 'authenticated' raw files that only admins can open via a signed link.
 */
export async function saveAttachment(file) {
  if (!file || !file.size) return null;
  const ext = path.extname(file.name || '').toLowerCase();
  if (!ATTACHMENT_EXT.includes(ext)) throw new Error('File type not allowed');
  if (file.size > MAX_FILE_BYTES) throw new Error(`File is larger than ${ATTACHMENT_MAX_MB} MB. Please send bigger drawings on WhatsApp.`);
  const folder = `leads/${datedFolder()}`;
  const name = `${uniqueBase(file.name)}${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  if (cloudinaryEnabled()) {
    const r = await cloudinaryUpload(buffer, {
      folder: `${CLD_ROOT}/${folder}`,
      publicId: name,
      resourceType: 'raw',
      type: 'authenticated',
      filename: name,
    });
    return { path: `cld:${r.public_id}`, name: file.name.slice(0, 120), size: file.size };
  }

  const dir = path.join(PRIVATE_DIR, folder);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, name), buffer);
  return { path: `${folder}/${name}`, name: file.name.slice(0, 120), size: file.size };
}

/** Resolve a user-supplied relative path safely inside a base directory. */
export function safeJoin(base, segments) {
  const target = path.resolve(base, ...segments);
  if (target !== base && !target.startsWith(base + path.sep)) return null;
  return target;
}

export const MIME = {
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
  '.svg': 'image/svg+xml',
  '.pdf': 'application/pdf',
};
