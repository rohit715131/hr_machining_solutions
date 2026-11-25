// Generates placeholder gallery illustrations (no stock photos needed).
// Output: public/samples/gallery/<name>.webp (1200px) and <name>-600.webp
// Replace them with real workshop photos from Admin → Gallery.
import sharp from 'sharp';
import { mkdir, writeFile } from 'node:fs/promises';

const OUT = 'public/samples/gallery';
const W = 1200;
const H = 900;

const defs = `
<defs>
  <radialGradient id="bgDark" cx="50%" cy="20%" r="85%"><stop offset="0" stop-color="#2c2e33"/><stop offset="1" stop-color="#0b0c0e"/></radialGradient>
  <radialGradient id="bgLight" cx="50%" cy="25%" r="85%"><stop offset="0" stop-color="#f4f4f5"/><stop offset="1" stop-color="#b9bbbf"/></radialGradient>
  <linearGradient id="steelH" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5d6168"/><stop offset=".28" stop-color="#eef0f2"/><stop offset=".55" stop-color="#a9aeb5"/><stop offset="1" stop-color="#3f4248"/></linearGradient>
  <linearGradient id="steelV" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4a4e55"/><stop offset=".35" stop-color="#eceef0"/><stop offset=".6" stop-color="#a3a8af"/><stop offset="1" stop-color="#3b3e44"/></linearGradient>
  <linearGradient id="steelTop" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f5f6"/><stop offset="1" stop-color="#9ea3aa"/></linearGradient>
  <linearGradient id="brassV" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6b4e10"/><stop offset=".35" stop-color="#f3d98a"/><stop offset=".6" stop-color="#c9a23a"/><stop offset="1" stop-color="#5a420e"/></linearGradient>
  <linearGradient id="brassTop" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7e3a3"/><stop offset="1" stop-color="#b38b2a"/></linearGradient>
  <radialGradient id="gearFace" cx="45%" cy="40%" r="70%"><stop offset="0" stop-color="#f1f2f4"/><stop offset=".6" stop-color="#a6abb2"/><stop offset="1" stop-color="#5a5e65"/></radialGradient>
  <radialGradient id="warm" cx="80%" cy="0%" r="70%"><stop offset="0" stop-color="#c9a23a" stop-opacity=".35"/><stop offset="1" stop-color="#c9a23a" stop-opacity="0"/></radialGradient>
  <filter id="blur" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="18"/></filter>
</defs>`;

const frame = (bg, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${defs}
  <rect width="${W}" height="${H}" fill="url(#${bg})"/>
  ${bg === 'bgDark' ? `<rect width="${W}" height="${H}" fill="url(#warm)"/>` : ''}
  ${body}</svg>`;

const shadow = (cx, cy, rx, ry, o = 0.55) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#000" opacity="${o}" filter="url(#blur)"/>`;

// Vertical cylinder (standing) with optional bore
function vCyl(x, y, w, h, fill = 'steelV', top = 'steelTop', bore = 0) {
  const rx = w / 2;
  const ry = w * 0.18;
  return `
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${fill})"/>
    <ellipse cx="${x + rx}" cy="${y + h}" rx="${rx}" ry="${ry}" fill="url(#${fill})"/>
    <ellipse cx="${x + rx}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${top})"/>
    ${bore ? `<ellipse cx="${x + rx}" cy="${y}" rx="${rx * bore}" ry="${ry * bore}" fill="#1a1b1e"/>` : ''}`;
}

function gearPath(cx, cy, teeth, rOut, rRoot) {
  const pts = [];
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    const p = [
      [rRoot, a],
      [rOut, a + step * 0.18],
      [rOut, a + step * 0.5],
      [rRoot, a + step * 0.68],
    ];
    for (const [r, t] of p) pts.push(`${(cx + r * Math.cos(t)).toFixed(1)},${(cy + r * Math.sin(t)).toFixed(1)}`);
  }
  return `M${pts.join('L')}Z`;
}

const SAMPLES = [
  {
    file: 'stepped-shaft',
    title: 'Stepped shaft with keyway',
    category: 'Shafts',
    caption: 'Turned and milled shaft, three diameters with a keyway.',
    svg: frame(
      'bgDark',
      `${shadow(600, 600, 430, 26)}
      <rect x="170" y="350" width="260" height="200" rx="10" fill="url(#steelH)"/>
      <rect x="425" y="375" width="340" height="150" fill="url(#steelH)"/>
      <rect x="760" y="395" width="270" height="110" rx="8" fill="url(#steelH)"/>
      <rect x="500" y="378" width="180" height="22" rx="11" fill="#2a2c30" opacity=".85"/>
      <ellipse cx="1030" cy="450" rx="16" ry="55" fill="url(#steelTop)"/>
      <path d="M430 375v150M765 395v110" stroke="#2b2d31" stroke-width="3" opacity=".6"/>`,
    ),
  },
  {
    file: 'ss-bush-set',
    title: 'Stainless steel bush set',
    category: 'Bushes',
    caption: 'SS 304 bushes turned and bored to size.',
    svg: frame(
      'bgLight',
      `${shadow(600, 690, 420, 28, 0.35)}
      ${vCyl(250, 380, 200, 300, 'steelV', 'steelTop', 0.55)}
      ${vCyl(500, 300, 240, 380, 'steelV', 'steelTop', 0.6)}
      ${vCyl(790, 450, 160, 230, 'steelV', 'steelTop', 0.5)}`,
    ),
  },
  {
    file: 'flange',
    title: 'Machined flange',
    category: 'Milled parts',
    caption: 'Faced flange with a bolt circle and centre bore.',
    svg: (() => {
      const holes = Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return `<ellipse cx="${(600 + 255 * Math.cos(a)).toFixed(1)}" cy="${(440 + 100 * Math.sin(a)).toFixed(1)}" rx="26" ry="11" fill="#17181b"/>`;
      }).join('');
      return frame(
        'bgDark',
        `${shadow(600, 600, 380, 40)}
        <ellipse cx="600" cy="490" rx="340" ry="140" fill="#3e4248"/>
        <rect x="260" y="440" width="680" height="50" fill="url(#steelH)"/>
        <ellipse cx="600" cy="440" rx="340" ry="140" fill="url(#steelTop)"/>
        <ellipse cx="600" cy="440" rx="300" ry="122" fill="none" stroke="#8d939b" stroke-width="2" opacity=".6"/>
        ${holes}
        <ellipse cx="600" cy="420" rx="130" ry="54" fill="#9fa4ab"/>
        <rect x="470" y="380" width="260" height="40" fill="url(#steelH)"/>
        <ellipse cx="600" cy="380" rx="130" ry="54" fill="url(#steelTop)"/>
        <ellipse cx="600" cy="380" rx="66" ry="27" fill="#141517"/>`,
      );
    })(),
  },
  {
    file: 'threaded-stud',
    title: 'Threaded stud with nut',
    category: 'Shafts',
    caption: 'Turned stud with a cut thread and a hex nut.',
    svg: (() => {
      const threads = Array.from({ length: 42 }, (_, i) => `<path d="M${330 + i * 14} 395 l-14 110" stroke="#33363b" stroke-width="3" opacity=".45"/>`).join('');
      return frame(
        'bgLight',
        `${shadow(600, 600, 430, 24, 0.3)}
        <rect x="190" y="395" width="820" height="110" rx="12" fill="url(#steelH)"/>
        ${threads}
        <polygon points="840,330 930,330 965,450 930,570 840,570 805,450" fill="url(#steelV)"/>
        <path d="M805 450h160M840 330v240M930 330v240" stroke="#4b4f56" stroke-width="2" opacity=".5"/>`,
      );
    })(),
  },
  {
    file: 'milled-plate',
    title: 'Milled mounting plate',
    category: 'Milled parts',
    caption: 'Plate milled flat with pockets and drilled holes.',
    svg: frame(
      'bgDark',
      `${shadow(600, 640, 420, 40)}
      <polygon points="200,470 640,300 1000,420 560,590" fill="url(#steelTop)"/>
      <polygon points="200,470 560,590 560,640 200,520" fill="#6c7178"/>
      <polygon points="560,590 1000,420 1000,470 560,640" fill="#4b4f55"/>
      <polygon points="430,450 600,385 720,425 550,490" fill="#5c6067"/>
      <polygon points="440,455 600,393 708,428 552,486" fill="#8a8f96"/>
      ${[
        [330, 470],
        [720, 330],
        [860, 420],
        [520, 560],
      ]
        .map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="26" ry="13" fill="#141517"/>`)
        .join('')}`,
    ),
  },
  {
    file: 'brass-inserts',
    title: 'Brass threaded inserts',
    category: 'Bushes',
    caption: 'Knurled brass inserts, turned in batches.',
    svg: (() => {
      const pos = [
        [260, 330],
        [470, 300],
        [680, 330],
        [890, 300],
        [360, 520],
        [580, 500],
        [800, 520],
      ];
      const one = ([x, y]) => {
        const knurl = Array.from({ length: 9 }, (_, i) => `<path d="M${x + 12 + i * 12} ${y + 10}v110" stroke="#5a420e" stroke-width="2" opacity=".5"/>`).join('');
        return `${vCyl(x, y, 120, 130, 'brassV', 'brassTop', 0.45)}${knurl}`;
      };
      return frame('bgLight', `${shadow(600, 700, 430, 26, 0.3)}${pos.map(one).join('')}`);
    })(),
  },
  {
    file: 'spur-gear',
    title: 'Spur gear blank',
    category: 'Milled parts',
    caption: 'Steel gear with bore, keyway and lightening holes.',
    svg: (() => {
      const holes = Array.from({ length: 6 }, (_, i) => {
        const a = (i / 6) * Math.PI * 2 + 0.3;
        return `<circle cx="${(600 + 175 * Math.cos(a)).toFixed(1)}" cy="${(450 + 175 * Math.sin(a)).toFixed(1)}" r="42" fill="#121315"/>`;
      }).join('');
      return frame(
        'bgDark',
        `${shadow(615, 470, 330, 330, 0.6)}
        <path d="${gearPath(600, 450, 28, 320, 285)}" fill="url(#gearFace)"/>
        <circle cx="600" cy="450" r="262" fill="none" stroke="#6e737a" stroke-width="3" opacity=".7"/>
        ${holes}
        <circle cx="600" cy="450" r="85" fill="#8f949b"/>
        <circle cx="600" cy="450" r="58" fill="#121315"/>
        <rect x="588" y="378" width="24" height="26" fill="#121315"/>`,
      );
    })(),
  },
  {
    file: 'workshop-lathe',
    title: 'Lathe in our workshop',
    category: 'Workshop',
    caption: 'Turning a shaft on the lathe.',
    svg: frame(
      'bgDark',
      `${shadow(600, 760, 520, 30)}
      <rect x="80" y="620" width="1040" height="60" rx="8" fill="#2a2c31"/>
      <rect x="120" y="680" width="70" height="90" fill="#1d1e22"/><rect x="1010" y="680" width="70" height="90" fill="#1d1e22"/>
      <rect x="80" y="260" width="200" height="360" rx="14" fill="#33363c"/>
      <rect x="110" y="300" width="140" height="60" rx="6" fill="#0d0e10"/>
      <text x="180" y="340" text-anchor="middle" font-family="monospace" font-size="26" font-weight="700" fill="#e2c063">900 RPM</text>
      <circle cx="140" cy="420" r="14" fill="#1fa855"/><circle cx="190" cy="420" r="14" fill="#55585e"/>
      <rect x="280" y="330" width="60" height="230" rx="8" fill="#484b51"/>
      <rect x="340" y="370" width="540" height="150" fill="url(#steelH)"/>
      <rect x="610" y="345" width="270" height="35" fill="url(#steelH)" opacity=".9"/>
      <rect x="610" y="510" width="270" height="35" fill="url(#steelH)" opacity=".9"/>
      <rect x="900" y="360" width="150" height="260" rx="12" fill="#33363c"/>
      <path d="M900 420 l-20 25 20 25z" fill="#6a6e75"/>
      <rect x="560" y="560" width="160" height="60" rx="6" fill="#484b51"/>
      <rect x="590" y="530" width="90" height="36" rx="4" fill="#5b5f66"/>
      <path d="M605 530 l20 -26 28 26z" fill="#e2c063"/>
      ${Array.from({ length: 10 }, (_, i) => `<circle cx="${625 + (i % 5) * 16}" cy="${500 - Math.floor(i / 5) * 18 - (i % 3) * 6}" r="${3 + (i % 3)}" fill="#ffcf5a" opacity="${0.9 - i * 0.06}"/>`).join('')}`,
    ),
  },
];

await mkdir(OUT, { recursive: true });
const meta = [];
for (const s of SAMPLES) {
  const buf = Buffer.from(s.svg);
  await sharp(buf).webp({ quality: 82 }).toFile(`${OUT}/${s.file}.webp`);
  await sharp(buf).resize({ width: 600 }).webp({ quality: 78 }).toFile(`${OUT}/${s.file}-600.webp`);
  meta.push({
    title: s.title,
    category: s.category,
    caption: s.caption,
    image: { url: `/samples/gallery/${s.file}.webp`, thumb: `/samples/gallery/${s.file}-600.webp`, width: W, height: H, alt: s.title },
  });
}
await writeFile(`${OUT}/samples.json`, JSON.stringify(meta, null, 2));
console.log(`Generated ${meta.length} sample images in ${OUT}`);
