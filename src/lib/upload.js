import 'server-only';
import path from 'node:path';
import { mkdir, writeFile } from 'node:fs/promises';
import crypto from 'node:crypto';
import sharp from 'sharp';
import { slugify } from './resources';

export const UPLOAD_ROOT = path.resolve(/*turbopackIgnore: true*/ process.cwd(), process.env.UPLOAD_DIR || 'uploads');
export const PUBLIC_DIR = path.join(UPLOAD_ROOT, 'public');
export const PRIVATE_DIR = path.join(UPLOAD_ROOT, 'private');

const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const MAX_FILE_BYTES = 10 * 1024 * 1024;
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif'];
const ATTACHMENT_EXT = ['.pdf', '.jpg', '.jpeg', '.png', '.webp', '.dxf', '.dwg', '.step', '.stp', '.igs', '.iges', '.zip'];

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
 * to WebP, plus a 600px thumbnail. Returns the image object stored in MongoDB.
 */
export async function saveImage(file) {
  if (!file || typeof file.arrayBuffer !== 'function') throw new Error('No file received');
  if (!IMAGE_TYPES.includes(file.type)) throw new Error('Only JPG, PNG, WebP, AVIF or GIF images are allowed');
  if (file.size > MAX_IMAGE_BYTES) throw new Error('Image is larger than 8 MB');

  const input = Buffer.from(await file.arrayBuffer());
  const folder = datedFolder();
  const base = uniqueBase(file.name);
  const dir = path.join(PUBLIC_DIR, folder);
  await mkdir(dir, { recursive: true });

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

/** Saves an enquiry attachment (drawing) into the private folder. */
export async function saveAttachment(file) {
  if (!file || !file.size) return null;
  const ext = path.extname(file.name || '').toLowerCase();
  if (!ATTACHMENT_EXT.includes(ext)) throw new Error('File type not allowed');
  if (file.size > MAX_FILE_BYTES) throw new Error('File is larger than 10 MB');
  const folder = `leads/${datedFolder()}`;
  const dir = path.join(PRIVATE_DIR, folder);
  await mkdir(dir, { recursive: true });
  const name = `${uniqueBase(file.name)}${ext}`;
  await writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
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
