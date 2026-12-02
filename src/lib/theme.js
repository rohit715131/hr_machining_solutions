// Theme colours chosen in Admin → Settings → Theme.
// Turns the hex colours into the CSS variables the site uses (Tailwind v4
// reads them as --color-gold, --color-ink, --color-heading, …), so every utility follows.

export const THEME_DEFAULTS = {
  themeAccent: '#c9a23a',
  themeDark: '#0e0f11',
  themeBanner: '', // empty = same as the dark colour
  themeHeading: '#18181b',
  themeText: '#52525b',
  themeButton: '', // empty = same as the accent colour
  themeButtonText: '', // empty = automatic (black or white, whichever reads better on the button)
  themeBannerGradient: '', // '' = solid, or to-bottom / to-right / diagonal / custom
  themeBanner2: '', // second gradient colour; empty = a lighter shade of the banner colour
  themeBannerAngle: 135, // used when the gradient is "custom"
  themeBannerHeading: '', // empty = the default steel-grey heading
  themeBannerText: '', // empty = the default light grey text
};

export const GRADIENT_OPTIONS = [
  { value: '', label: 'No gradient (solid colour)' },
  { value: 'to-bottom', label: 'Top to bottom ↓' },
  { value: 'to-right', label: 'Left to right →' },
  { value: 'diagonal', label: 'Diagonal ↘' },
  { value: 'custom', label: 'Custom angle' },
];
const GRADIENT_ANGLE = { 'to-bottom': 180, 'to-right': 90, diagonal: 135 };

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

// Page banners (top of every page). A bit lighter than the dark colour so icons show up.
export const BANNER_PRESETS = [
  { name: 'Charcoal', value: '#0e0f11' },
  { name: 'Graphite', value: '#2a2d33' },
  { name: 'Steel grey', value: '#3a4350' },
  { name: 'Navy', value: '#15294a' },
  { name: 'Royal blue', value: '#1e3a8a' },
  { name: 'Deep teal', value: '#134e4a' },
];

export const HEADING_PRESETS = [
  { name: 'Near black (default)', value: '#18181b' },
  { name: 'Charcoal', value: '#27272a' },
  { name: 'Navy', value: '#0f1e33' },
  { name: 'Dark blue', value: '#1e3a8a' },
  { name: 'Dark brown', value: '#3b2a17' },
];

export const TEXT_PRESETS = [
  { name: 'Grey (default)', value: '#52525b' },
  { name: 'Dark grey', value: '#3f3f46' },
  { name: 'Slate', value: '#475569' },
  { name: 'Near black', value: '#27272a' },
];

export const BUTTON_PRESETS = [
  { name: 'Gold', value: '#c9a23a' },
  { name: 'Steel blue', value: '#3b82c4' },
  { name: 'Orange', value: '#e8772e' },
  { name: 'Red', value: '#d64541' },
  { name: 'Green', value: '#2f9e6b' },
  { name: 'Charcoal', value: '#1f2933' },
];

export const BANNER2_PRESETS = [
  { name: 'Black', value: '#050506' },
  { name: 'Navy', value: '#0f1e33' },
  { name: 'Royal blue', value: '#1e3a8a' },
  { name: 'Teal', value: '#0f766e' },
  { name: 'Bronze', value: '#5b4515' },
  { name: 'Maroon', value: '#4a1520' },
];

export const BANNER_TEXT_PRESETS = [
  { name: 'White', value: '#ffffff' },
  { name: 'Light grey', value: '#d4d4d8' },
  { name: 'Gold', value: '#e2c063' },
  { name: 'Sky blue', value: '#bae6fd' },
];

export const BUTTON_TEXT_PRESETS = [
  { name: 'Black', value: '#000000' },
  { name: 'White', value: '#ffffff' },
  { name: 'Dark grey', value: '#18181b' },
];

/** Presets shown under each colour field in the admin. */
export const THEME_PRESETS = {
  themeAccent: ACCENT_PRESETS,
  themeDark: DARK_PRESETS,
  themeBanner: BANNER_PRESETS,
  themeHeading: HEADING_PRESETS,
  themeText: TEXT_PRESETS,
  themeButton: BUTTON_PRESETS,
  themeButtonText: BUTTON_TEXT_PRESETS,
  themeBanner2: BANNER2_PRESETS,
  themeBannerHeading: BANNER_TEXT_PRESETS,
  themeBannerText: BANNER_TEXT_PRESETS,
};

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

/** WCAG contrast ratio between two colours (4.5+ is comfortable for text). */
export function contrast(a, b) {
  if (!isHex(a) || !isHex(b)) return 21;
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
export const contrastWithWhite = (hex) => contrast(hex, '#ffffff');

/** Black or white, whichever reads better on the given background. */
export const autoTextOn = (hex) => (luminance(hex) > 0.35 ? '#000000' : '#ffffff');

/** All theme colours, with blanks/invalid values filled in. */
export function resolveTheme(settings = {}) {
  const pick = (key) => (isHex(settings[key]) ? settings[key].toLowerCase() : THEME_DEFAULTS[key]);
  const accent = pick('themeAccent');
  const dark = pick('themeDark');
  const banner = pick('themeBanner') || dark;
  const button = pick('themeButton') || accent;
  const mode = GRADIENT_OPTIONS.some((o) => o.value === settings.themeBannerGradient) ? settings.themeBannerGradient || '' : '';
  const n = Number(settings.themeBannerAngle);
  const angle = mode === 'custom' ? (Number.isFinite(n) && settings.themeBannerAngle !== '' && settings.themeBannerAngle != null ? ((Math.round(n) % 360) + 360) % 360 : 135) : GRADIENT_ANGLE[mode];
  const banner2 = pick('themeBanner2') || mix(banner, '#ffffff', 0.18);
  return {
    accent,
    dark,
    banner,
    banner2,
    bannerGradient: mode ? `linear-gradient(${angle}deg, ${banner}, ${banner2})` : '',
    bannerHeading: pick('themeBannerHeading'),
    bannerText: pick('themeBannerText'),
    heading: pick('themeHeading'),
    text: pick('themeText'),
    button,
    buttonText: pick('themeButtonText') || autoTextOn(button),
  };
}

/** Returns the CSS for the chosen theme, or '' when the defaults are in use. */
export function themeCss(settings = {}) {
  const t = resolveTheme(settings);
  const d = resolveTheme({});
  if (Object.keys(t).every((k) => t[k] === d[k])) return '';
  let css = `:root{--color-gold:${t.accent};--color-gold-light:${mix(t.accent, '#ffffff', 0.3)};--color-gold-dark:${mix(
    t.accent,
    '#000000',
    0.25,
  )};--color-on-gold:${autoTextOn(t.accent)};--color-btn:${t.button};--color-btn-hover:${mix(t.button, '#ffffff', 0.2)};--color-on-btn:${
    t.buttonText
  };--color-ink:${t.dark};--color-ink-2:${mix(t.dark, '#ffffff', 0.05)};--color-banner:${t.banner};--banner-gradient:${
    t.bannerGradient || 'none'
  };--color-heading:${t.heading};--color-body:${t.text};--color-body-strong:${mix(t.text, '#000000', 0.2)}}`;
  // Page banner text (only when chosen; otherwise the steel-grey heading and grey text stay).
  if (t.bannerHeading) {
    css += `.bg-banner :is(h1,h2,.steel-text):not(.hx *){background:none;color:${t.bannerHeading};-webkit-text-fill-color:${t.bannerHeading}}`;
  }
  if (t.bannerText) {
    css += `.bg-banner :is(.text-zinc-300,.text-zinc-200):not(.hx *){color:${t.bannerText}}.bg-banner :is(.text-zinc-400,.text-zinc-500):not(.hx *){color:color-mix(in srgb,${t.bannerText} 75%,transparent)}`;
  }
  return css;
}
