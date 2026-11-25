// Builds website logo assets from brand/logo-original.png
//   public/brand/hr-mark.webp   – HR emblem only, transparent (header)
//   public/brand/hr-logo.webp   – full logo, transparent (footer, login)
//   src/app/icon.png, src/app/apple-icon.png – favicon on dark square
import sharp from 'sharp';

const SRC = 'brand/logo-original.png';
const { data, info } = await sharp(SRC).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height;

// Dark background -> transparent (soft key on brightness)
const rgba = Buffer.alloc(W * H * 4);
for (let i = 0, j = 0; i < data.length; i += 3, j += 4) {
  const r = data[i], g = data[i + 1], b = data[i + 2];
  const lum = Math.max(r, g, b);
  const a = Math.max(0, Math.min(1, (lum - 24) / 46));
  rgba[j] = r; rgba[j + 1] = g; rgba[j + 2] = b; rgba[j + 3] = Math.round(a * 255);
}
const keyed = () => sharp(rgba, { raw: { width: W, height: H, channels: 4 } });

function bbox(y0, y1) {
  let minX = W, maxX = 0, minY = H, maxY = 0;
  for (let y = y0; y < y1; y++) for (let x = 0; x < W; x++) {
    if (rgba[(y * W + x) * 4 + 3] > 40) { minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y); }
  }
  return { left: minX, top: minY, width: maxX - minX + 1, height: maxY - minY + 1 };
}

const mark = bbox(0, 630);   // emblem sits above the gap (~610–650)
const full = bbox(0, H);
console.log('mark', mark, 'full', full);

await keyed().extract(mark).resize({ height: 160 }).webp({ quality: 90, alphaQuality: 90 }).toFile('public/brand/hr-mark.webp');
await keyed().extract(full).resize({ width: 400 }).webp({ quality: 90, alphaQuality: 90 }).toFile('public/brand/hr-logo.webp');

// Favicon: emblem centred on the dark brand square
const side = Math.max(mark.width, mark.height) + 40;
const sq = await sharp(SRC)
  .extract({
    left: Math.max(0, mark.left - (side - mark.width) / 2) | 0,
    top: Math.max(0, mark.top - (side - mark.height) / 2) | 0,
    width: Math.min(side, W),
    height: Math.min(side, H),
  })
  .toBuffer();
await sharp(sq).resize(96, 96).png({ compressionLevel: 9 }).toFile('src/app/icon.png');
await sharp(sq).resize(180, 180).png().toFile('src/app/apple-icon.png');
console.log('done');
