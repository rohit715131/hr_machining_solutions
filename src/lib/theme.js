// Theme colours chosen in Admin → Settings → Theme.
// Turns two hex colours into the CSS variables the site uses (Tailwind v4
// reads them as --color-gold, --color-ink, …), so every gold/black utility follows.

export const THEME_DEFAULTS = { themeAccent: '#c9a23a', themeDark: '#0e0f11' };

// Accent = buttons, links, highlights.
export const ACCENT_PRESETS = [
  { name: 'Gold (logo)', value: '#c9a23a' },
  { name: 'Steel blue', value: '#3b82c4' },
  { name: 'Industrial orange', value: '#e8772e' },
  { name: 'Signal red', value: '#d64541' },
  { name: 'Machine green', value: '#2f9e6b' },
];

// Dark = header, footer, banners. All dark enough for white text, but visibly different.
export const DARK_PRESETS = [
  { name: 'Charcoal (default)', value: '#0e0f11' },
  { name: 'Navy', value: '#0f1e33' },
  { name: 'Gunmetal', value: '#1f2933' },
  { name: 'Forest green', value: '#0f2a1f' },
  { name: 'Maroon', value: '#2b0f14' },
];

/** WCAG contrast ratio of a colour against white (4.5+ is comfortable for text). */
export function contrastWithWhite(hex) {
  if (!isHex(hex)) return 21;
  return 1.05 / (luminance(hex) + 0.05);
}

const HEX = /^#[0-9a-f]{6}$/i;
export const isHex = (v) => typeof v === 'string' && HEX.test(v);

function toRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function toHex([r, g, b]) {
  return `#${[r, g, b].map((x) => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, '0')).join('')}`;
}
function mix(hex, withHex, amount) {
  const a = toRgb(hex);
  const b = toRgb(withHex);
  return toHex(a.map((v, i) => v + (b[i] - v) * amount));
}
function luminance(hex) {
  const [r, g, b] = toRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Returns a CSS string for :root, or '' when the defaults are in use. */
export function themeCss(settings = {}) {
  const accent = isHex(settings.themeAccent) ? settings.themeAccent.toLowerCase() : THEME_DEFAULTS.themeAccent;
  const dark = isHex(settings.themeDark) ? settings.themeDark.toLowerCase() : THEME_DEFAULTS.themeDark;
  if (accent === THEME_DEFAULTS.themeAccent && dark === THEME_DEFAULTS.themeDark) return '';
  const onAccent = luminance(accent) > 0.35 ? '#000000' : '#ffffff';
  return `:root{--color-gold:${accent};--color-gold-light:${mix(accent, '#ffffff', 0.3)};--color-gold-dark:${mix(
    accent,
    '#000000',
    0.25,
  )};--color-on-gold:${onAccent};--color-ink:${dark};--color-ink-2:${mix(dark, '#ffffff', 0.05)}}`;
}
