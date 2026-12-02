'use client';

import { useEffect, useRef, useState } from 'react';
import { marked } from 'marked';
import { api, uploadImages } from './api';
import { toast } from '@/components/Toaster';
import { STATUS_OPTIONS, getResource } from '@/lib/resources';
import { THEME_PRESETS, contrast, contrastWithWhite, resolveTheme } from '@/lib/theme';

export const inputCls =
  'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-[inset_0_1px_2px_rgba(15,23,42,0.04)] outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 disabled:bg-slate-50 disabled:text-slate-500';

export function Label({ field, htmlFor }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-semibold text-slate-700">
      {field.label || field.name}
      {field.required && <span className="text-red-600"> *</span>}
    </label>
  );
}

export function Help({ text }) {
  return text ? <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{text}</p> : null;
}

function Dropzone({ multiple, onFiles, busy, compact }) {
  const ref = useRef(null);
  const [over, setOver] = useState(false);
  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        if (e.dataTransfer.files?.length) onFiles([...e.dataTransfer.files]);
      }}
      onClick={() => ref.current?.click()}
      className={`group flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed text-center text-sm transition ${
        compact ? 'h-[9.5rem] w-40 p-2' : 'p-8'
      } ${over ? 'border-blue-500 bg-blue-50' : 'border-blue-200 bg-gradient-to-br from-blue-50/60 to-indigo-50/40 hover:border-blue-400 hover:from-blue-50 hover:to-indigo-50'}`}
    >
      <input
        ref={ref}
        type="file"
        accept="image/*"
        multiple={multiple}
        hidden
        onChange={(e) => {
          if (e.target.files?.length) onFiles([...e.target.files]);
          e.target.value = '';
        }}
      />
      {busy ? (
        <span className="flex flex-col items-center gap-2 text-blue-600">
          <span className="h-6 w-6 animate-spin rounded-full border-2 border-blue-200 border-t-blue-600" />
          Uploading…
        </span>
      ) : (
        <>
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm ring-1 ring-blue-100 transition group-hover:scale-105">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />
            </svg>
          </span>
          <span className="mt-2.5 font-medium text-slate-700">{compact ? 'Add images' : multiple ? 'Click or drop images here' : 'Click or drop an image'}</span>
          <span className="mt-0.5 text-xs text-slate-500">{compact ? 'or drag & drop' : 'JPG, PNG, WebP · auto-compressed'}</span>
        </>
      )}
    </div>
  );
}

export function ImageField({ field, value, onChange }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  async function handle(files) {
    setBusy(true);
    setErr('');
    try {
      const [img] = await uploadImages(files.slice(0, 1));
      onChange({ ...img, alt: value?.alt || '' });
      toast.success('Image uploaded. Click Save / Update to keep it.');
    } catch (e) {
      setErr(e.message);
      toast.error(`Upload failed: ${e.message}`);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div>
      <Label field={field} />
      {value?.url ? (
        <div className="flex items-start gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value.thumb || value.url} alt="" className="h-28 w-28 rounded-2xl object-cover ring-1 ring-slate-200" />
          <div className="flex-1 space-y-2">
            <input
              className={inputCls}
              placeholder="Image alt text (describe the image for Google)"
              value={value.alt || ''}
              onChange={(e) => onChange({ ...value, alt: e.target.value })}
            />
            <div className="flex gap-2">
              <label className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700">
                Replace
                <input type="file" accept="image/*" hidden onChange={(e) => e.target.files?.length && handle([...e.target.files])} />
              </label>
              <button type="button" onClick={() => onChange(null)} className="rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-50">
                Remove
              </button>
            </div>
          </div>
        </div>
      ) : (
        <Dropzone onFiles={handle} busy={busy} />
      )}
      {err && <p className="mt-1 text-xs text-red-600">{err}</p>}
      <Help text={field.help} />
    </div>
  );
}

export function ImagesField({ field, value, onChange }) {
  const images = Array.isArray(value) ? value : [];
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  async function handle(files) {
    setBusy(true);
    setErr('');
    try {
      const uploaded = await uploadImages(files);
      onChange([...images, ...uploaded]);
      toast.success(`${uploaded.length} image${uploaded.length === 1 ? '' : 's'} uploaded. Click Save / Update to keep ${uploaded.length === 1 ? 'it' : 'them'}.`);
    } catch (e) {
      setErr(e.message);
      toast.error(`Upload failed: ${e.message}`);
    } finally {
      setBusy(false);
    }
  }
  const move = (i, d) => {
    const next = [...images];
    const j = i + d;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  const update = (i, patch) => onChange(images.map((img, k) => (k === i ? { ...img, ...patch } : img)));
  return (
    <div>
      <Label field={field} />
      <div className="flex flex-wrap gap-3">
        {images.map((img, i) => (
          <div key={img.url} className="w-40 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm transition hover:shadow-md">
            <div className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.thumb || img.url} alt="" className="h-28 w-full rounded-xl object-cover" />
              {i === 0 && (
                <span className="absolute left-1 top-1 rounded-md bg-gradient-to-r from-blue-600 to-indigo-500 px-1.5 py-0.5 text-[10px] font-semibold text-white shadow">MAIN</span>
              )}
            </div>
            <input
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-2 py-1 text-xs outline-none focus:border-blue-500"
              placeholder="Alt text"
              value={img.alt || ''}
              onChange={(e) => update(i, { alt: e.target.value })}
            />
            <div className="mt-1 flex justify-between text-xs">
              <div className="flex gap-1">
                <button type="button" title="Move left" onClick={() => move(i, -1)} className="rounded-md border border-slate-200 px-1.5 text-slate-600 hover:bg-blue-50 hover:text-blue-700">
                  ←
                </button>
                <button type="button" title="Move right" onClick={() => move(i, 1)} className="rounded-md border border-slate-200 px-1.5 text-slate-600 hover:bg-blue-50 hover:text-blue-700">
                  →
                </button>
              </div>
              <button type="button" onClick={() => onChange(images.filter((_, k) => k !== i))} className="font-medium text-rose-500 hover:underline">
                Remove
              </button>
            </div>
          </div>
        ))}
        <Dropzone multiple compact onFiles={handle} busy={busy} />
      </div>
      {err && <p className="mt-1 text-xs text-red-600">{err}</p>}
      <Help text={field.help} />
    </div>
  );
}

const TOOLS = [
  { label: 'B', title: 'Bold', wrap: ['**', '**'] },
  { label: 'I', title: 'Italic', wrap: ['_', '_'] },
  { label: 'H2', title: 'Heading', line: '## ' },
  { label: 'H3', title: 'Sub-heading', line: '### ' },
  { label: '• List', title: 'Bullet list', line: '- ' },
  { label: '1. List', title: 'Numbered list', line: '1. ' },
  { label: 'Link', title: 'Link', wrap: ['[', '](https://)'] },
  { label: 'Table', title: 'Table', insert: '\n| Feature | Value |\n| --- | --- |\n| Material | SS 304 |\n' },
];

export function MarkdownField({ field, value, onChange }) {
  const ref = useRef(null);
  const [tab, setTab] = useState('write');
  const text = value || '';
  function apply(tool) {
    const el = ref.current;
    if (!el) return;
    const { selectionStart: s, selectionEnd: e } = el;
    let next;
    let cursor;
    if (tool.wrap) {
      const sel = text.slice(s, e) || 'text';
      next = text.slice(0, s) + tool.wrap[0] + sel + tool.wrap[1] + text.slice(e);
      cursor = s + tool.wrap[0].length + sel.length;
    } else if (tool.line) {
      const lineStart = text.lastIndexOf('\n', s - 1) + 1;
      next = text.slice(0, lineStart) + tool.line + text.slice(lineStart);
      cursor = e + tool.line.length;
    } else {
      next = text.slice(0, s) + tool.insert + text.slice(e);
      cursor = s + tool.insert.length;
    }
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(cursor, cursor);
    });
  }
  return (
    <div>
      <Label field={field} />
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white transition focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/10">
        <div className="flex flex-wrap items-center gap-1 border-b border-slate-200 bg-gradient-to-r from-slate-50 to-blue-50/50 px-2 py-1.5">
          {TOOLS.map((t) => (
            <button
              key={t.label}
              type="button"
              title={t.title}
              disabled={tab !== 'write'}
              onClick={() => apply(t)}
              className="rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-600 transition hover:bg-white hover:text-blue-700 hover:shadow-sm disabled:opacity-40"
            >
              {t.label}
            </button>
          ))}
          <div className="ml-auto flex rounded-lg bg-slate-200/70 p-0.5 text-xs">
            {['write', 'preview'].map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setTab(k)}
                className={`rounded-md px-2.5 py-1 font-medium capitalize transition ${tab === k ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-700'}`}
              >
                {k}
              </button>
            ))}
          </div>
        </div>
        {tab === 'write' ? (
          <textarea
            ref={ref}
            rows={12}
            value={text}
            onChange={(e) => onChange(e.target.value)}
            className="block w-full resize-y px-4 py-3 font-mono text-sm leading-relaxed text-slate-800 outline-none placeholder:text-slate-400"
            placeholder="Write the description here. Use the toolbar for headings, bold text and lists."
          />
        ) : (
          <div className="prose-cms min-h-48 px-4 py-3 text-sm" dangerouslySetInnerHTML={{ __html: marked.parse(text.replace(/</g, '&lt;')) }} />
        )}
      </div>
      <Help text={field.help || 'Formatting: **bold**, ## Heading, - bullet point'} />
    </div>
  );
}

export function SpecsField({ field, value, onChange }) {
  const rows = Array.isArray(value) ? value : [];
  const set = (i, patch) => onChange(rows.map((r, k) => (k === i ? { ...r, ...patch } : r)));
  return (
    <div>
      <Label field={field} />
      <div className="space-y-2">
        {rows.map((r, i) => (
          <div key={i} className="flex gap-2">
            <input className={inputCls} placeholder="Label" value={r.label || ''} onChange={(e) => set(i, { label: e.target.value })} />
            <input className={inputCls} placeholder="Value" value={r.value || ''} onChange={(e) => set(i, { value: e.target.value })} />
            <button type="button" onClick={() => onChange(rows.filter((_, k) => k !== i))} className="rounded-xl border border-rose-200 px-3 text-rose-500 transition hover:bg-rose-50">
              ×
            </button>
          </div>
        ))}
        <button type="button" onClick={() => onChange([...rows, { label: '', value: '' }])} className="inline-flex items-center gap-1 rounded-xl border border-dashed border-blue-300 bg-blue-50/40 px-3.5 py-2 text-xs font-semibold text-blue-700 transition hover:border-blue-400 hover:bg-blue-50">
          + Add row
        </button>
      </div>
      <Help text={field.help} />
    </div>
  );
}

export function SeoField({ field, value, onChange, fallbackTitle }) {
  const v = value || {};
  const title = v.title || fallbackTitle || '';
  return (
    <fieldset className="rounded-2xl border border-blue-100 bg-gradient-to-br from-white to-blue-50/30 p-5">
      <legend className="px-1 text-sm font-medium text-slate-800">{field.label}</legend>
      <div className="space-y-3">
        <div>
          <label className="mb-1 block text-xs text-slate-600">Meta title ({(v.title || '').length}/60)</label>
          <input className={inputCls} value={v.title || ''} placeholder={fallbackTitle} onChange={(e) => onChange({ ...v, title: e.target.value })} />
        </div>
        <div>
          <label className="mb-1 block text-xs text-slate-600">Meta description ({(v.description || '').length}/160)</label>
          <textarea rows={3} className={inputCls} value={v.description || ''} onChange={(e) => onChange({ ...v, description: e.target.value })} />
        </div>
        <div className="rounded-xl border border-slate-100 bg-white p-3.5 shadow-sm">
          <p className="text-xs text-slate-600">Google preview</p>
          <p className="truncate text-[15px] text-blue-800">{title || 'Page title'}</p>
          <p className="line-clamp-2 text-xs text-slate-600">{v.description || 'Add a description of about 150 characters so it shows nicely on Google.'}</p>
        </div>
      </div>
    </fieldset>
  );
}

export function RefField({ field, value, onChange }) {
  const [options, setOptions] = useState([]);
  const target = getResource(field.ref);
  useEffect(() => {
    api(`/api/admin/${field.ref}?limit=200`)
      .then((d) => setOptions(d.items))
      .catch(() => {});
  }, [field.ref]);
  const id = typeof value === 'object' && value ? value._id : value || '';
  return (
    <div>
      <Label field={field} />
      <div className="flex gap-2">
        <select className={inputCls} value={id} onChange={(e) => onChange(e.target.value || null)}>
          <option value="">— None —</option>
          {options.map((o) => (
            <option key={o._id} value={o._id}>
              {o[target.titleField]}
            </option>
          ))}
        </select>
        <a href={`/admin/${field.ref}/new`} target="_blank" className="flex items-center whitespace-nowrap rounded-xl border border-blue-100 bg-white px-3 text-xs font-semibold text-blue-700 transition hover:bg-blue-50">
          + New
        </a>
      </div>
      <Help text={field.help} />
    </div>
  );
}

export function FileView({ field, value }) {
  return (
    <div>
      <Label field={field} />
      {value?.path ? (
        <a href={`/api/admin/lead-file/${value.path}`} target="_blank" className="inline-flex items-center gap-2 rounded-xl border border-blue-100 bg-white px-3.5 py-2.5 text-sm font-medium text-blue-700 shadow-sm transition hover:bg-blue-50">
          📎 {value.name} <span className="text-xs text-slate-600">({Math.round((value.size || 0) / 1024)} KB)</span>
        </a>
      ) : (
        <p className="text-sm text-slate-600">No attachment</p>
      )}
    </div>
  );
}

const AUTO_LABEL = {
  themeBanner: 'Same as dark colour',
  themeButton: 'Same as accent',
  themeButtonText: 'Automatic',
  themeBanner2: 'Lighter banner shade',
  themeBannerHeading: 'Steel grey (default)',
  themeBannerText: 'Light grey (default)',
};

export function ColorField({ field, value, onChange, doc }) {
  const theme = resolveTheme({ ...doc, [field.name]: value });
  const valid = /^#[0-9a-f]{6}$/i.test(value || '');
  // Optional colours (empty default) show what is used right now when left blank.
  const shown = {
    themeBanner: theme.banner,
    themeButton: theme.button,
    themeButtonText: theme.buttonText,
    themeBanner2: theme.banner2,
    themeBannerHeading: '#e4e4e7',
    themeBannerText: '#d4d4d8',
  }[field.name];
  const current = valid ? value.toLowerCase() : shown || field.default;
  const presets = THEME_PRESETS[field.name] || [];
  const optional = !field.default;

  let warning = '';
  if ((field.name === 'themeDark' && contrastWithWhite(current) < 7) || (field.name === 'themeBanner' && contrastWithWhite(current) < 4.5)) {
    warning = 'This colour is quite light. White text on it may be hard to read. Pick a darker shade.';
  } else if ((field.name === 'themeHeading' || field.name === 'themeText') && contrastWithWhite(current) < 4.5) {
    warning = 'This colour is too light to read on a white background. Pick a darker shade.';
  } else if (field.name === 'themeButtonText' && contrast(current, theme.button) < 3) {
    warning = 'This text colour is hard to read on the button colour. Try black or white.';
  } else if ((field.name === 'themeBannerHeading' || field.name === 'themeBannerText') && contrast(current, theme.banner) < 3) {
    warning = 'This colour is hard to read on the banner background. Pick a lighter shade.';
  }

  return (
    <div>
      <Label field={field} />
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="color"
          value={current}
          onChange={(e) => onChange(e.target.value)}
          className="h-11 w-14 cursor-pointer rounded-xl border border-slate-200 bg-white p-1"
          aria-label={`${field.label} picker`}
        />
        <input
          className={`${inputCls.replace('w-full', 'w-32')} font-mono uppercase`}
          value={value || ''}
          placeholder={field.default || 'Auto'}
          maxLength={7}
          onChange={(e) => onChange(e.target.value.trim())}
        />
        {optional && !value && (
          <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-200">{AUTO_LABEL[field.name] || 'Default'}</span>
        )}
        {value && value !== field.default && (
          <button type="button" onClick={() => onChange(field.default)} className="text-xs text-slate-600 underline hover:text-slate-800">
            {optional ? `Use ${(AUTO_LABEL[field.name] || 'default').toLowerCase()}` : 'Reset to default'}
          </button>
        )}
      </div>
      {presets.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {presets.map((p) => (
            <button
              key={p.name}
              type="button"
              title={`${p.name} ${p.value}`}
              onClick={() => onChange(p.value)}
              className={`flex items-center gap-2 rounded-full border px-2.5 py-1 text-xs ${valid && current === p.value ? 'border-blue-500 bg-blue-50 text-blue-700 ring-2 ring-blue-500/15' : 'border-slate-200 bg-white hover:border-blue-300'}`}
            >
              <span className="h-4 w-4 rounded-full border border-black/10" style={{ background: p.value }} />
              {p.name}
            </button>
          ))}
        </div>
      )}
      {warning && <p className="mt-2 rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-800">{warning}</p>}
      <Help text={field.help} />
      {field.name === 'themeText' && <SitePreview theme={theme} />}
    </div>
  );
}

/** Gradient angle: a slider, a number box and a little swatch showing the direction. */
function AngleField({ field, value, onChange, doc, id }) {
  const n = Number(value);
  const angle = value === '' || value == null || !Number.isFinite(n) ? field.default : n;
  const t = resolveTheme({ ...doc, themeBannerAngle: angle });
  return (
    <div>
      <Label field={field} htmlFor={id} />
      <div className="flex flex-wrap items-center gap-4">
        <span aria-hidden className="h-11 w-20 shrink-0 rounded-xl ring-1 ring-slate-200" style={{ background: `linear-gradient(${angle}deg, ${t.banner}, ${t.banner2})` }} />
        <input
          type="range"
          min={0}
          max={360}
          step={5}
          value={angle}
          onChange={(e) => onChange(Number(e.target.value))}
          className="h-2 w-48 cursor-pointer accent-blue-600"
          aria-label={`${field.label} slider`}
        />
        <div className="flex items-center gap-1.5">
          <input id={id} type="number" min={0} max={360} value={angle} onChange={(e) => onChange(e.target.value === '' ? '' : Number(e.target.value))} className={`${inputCls.replace('w-full', 'w-24')}`} />
          <span className="text-sm text-slate-600">°</span>
        </div>
      </div>
      <Help text={field.help} />
    </div>
  );
}

/** Small mock of the website so theme changes are visible before saving. */
function SitePreview({ theme }) {
  const { accent, dark, banner, bannerGradient, bannerHeading, bannerText, heading, text, button, buttonText } = theme;
  return (
    <div className="mt-5">
      <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-600">Live preview (before saving)</p>
      <div className="overflow-hidden rounded-lg border border-slate-200 shadow-sm">
        {/* header */}
        <div className="flex items-center gap-3 px-4 py-2.5" style={{ background: dark }}>
          <span className="text-sm font-black text-white">
            H<span style={{ color: accent }}>|</span>R
          </span>
          <span className="ml-auto hidden gap-3 text-[11px] text-slate-300 sm:flex">
            <span style={{ color: accent }}>Products</span>
            <span>Services</span>
            <span>Gallery</span>
            <span>Contact</span>
          </span>
          <span className="rounded px-2 py-1 text-[11px] font-semibold" style={{ background: button, color: buttonText }}>
            Get a Quote
          </span>
        </div>
        {/* banner */}
        <div className="relative overflow-hidden px-4 py-5" style={{ background: bannerGradient || banner, borderTop: '1px solid rgba(255,255,255,0.08)' }}>
          <svg aria-hidden viewBox="0 0 24 24" className="absolute -right-3 -top-3 h-20 w-20 opacity-20" fill="none" stroke={accent} strokeWidth="1.5">
            <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1" />
          </svg>
          <p className="text-[11px]" style={{ color: bannerText || '#a1a1aa' }}>Machine shop · Ghaziabad</p>
          <p className="mt-1 text-lg font-extrabold leading-tight" style={{ color: bannerHeading || '#e4e4e7' }}>Lathe &amp; milling job work</p>
          <p className="mt-1 text-[11px]" style={{ color: bannerText || '#d4d4d8' }}>Send us a drawing and we&apos;ll tell you the price.</p>
          <span className="mt-3 inline-block rounded px-3 py-1.5 text-[11px] font-semibold" style={{ background: button, color: buttonText }}>
            Send us your drawing
          </span>
        </div>
        {/* light content */}
        <div className="bg-white px-4 py-4">
          <p className="text-sm font-extrabold" style={{ color: heading }}>What we do</p>
          <p className="mt-1 text-[11px]" style={{ color: text }}>Turning, milling and grinding to your drawing.</p>
          <div className="mt-3 flex gap-2">
            {['Lathe', 'Milling', 'Grinding'].map((t) => (
              <div key={t} className="flex-1 rounded border border-slate-200 p-2">
                <div className="h-1 w-6 rounded" style={{ background: accent }} />
                <p className="mt-1.5 text-[11px] font-semibold" style={{ color: heading }}>{t}</p>
              </div>
            ))}
          </div>
        </div>
        {/* footer */}
        <div className="flex items-center justify-between px-4 py-3 text-[11px] text-slate-400" style={{ background: dark }}>
          <span>© HR Machining Solutions</span>
          <span style={{ color: accent }}>Privacy Policy</span>
        </div>
      </div>
      <p className="mt-2 text-xs text-slate-600">Click “Save settings” to apply these colours to the website.</p>
    </div>
  );
}

/** Repeatable list of small records, e.g. steps (title + text) or materials (name + note). */
export function ItemsField({ field, value, onChange }) {
  const rows = Array.isArray(value) ? value : [];
  const sub = field.itemFields || [];
  const blank = Object.fromEntries(sub.map((s) => [s.name, '']));
  const set = (i, key, v) => onChange(rows.map((r, k) => (k === i ? { ...r, [key]: v } : r)));
  const move = (i, d) => {
    const j = i + d;
    if (j < 0 || j >= rows.length) return;
    const next = [...rows];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  return (
    <div>
      <Label field={field} />
      <div className="space-y-3">
        {rows.map((r, i) => (
          <div key={i} className="rounded-2xl border border-blue-100 bg-gradient-to-br from-white to-blue-50/40 p-4">
            <div className="mb-2 flex items-center justify-between text-xs text-slate-600">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-indigo-500 text-[11px] font-bold text-white">{i + 1}</span>
              <span className="flex gap-1">
                <button type="button" onClick={() => move(i, -1)} className="rounded-md border border-slate-200 bg-white px-1.5 text-slate-600 hover:bg-blue-50 hover:text-blue-700" title="Move up">
                  ↑
                </button>
                <button type="button" onClick={() => move(i, 1)} className="rounded-md border border-slate-200 bg-white px-1.5 text-slate-600 hover:bg-blue-50 hover:text-blue-700" title="Move down">
                  ↓
                </button>
                <button type="button" onClick={() => onChange(rows.filter((_, k) => k !== i))} className="rounded-md border border-rose-200 bg-white px-1.5 text-rose-500 hover:bg-rose-50" title="Remove">
                  ×
                </button>
              </span>
            </div>
            <div className={`grid gap-2 ${sub.length > 2 ? 'sm:grid-cols-[1fr_2fr_1fr]' : sub.length > 1 ? 'sm:grid-cols-[1fr_2fr]' : ''}`}>
              {sub.map((sf) =>
                sf.type === 'textarea' ? (
                  <textarea key={sf.name} rows={2} className={inputCls} placeholder={sf.label} value={r?.[sf.name] || ''} onChange={(e) => set(i, sf.name, e.target.value)} />
                ) : (
                  <input key={sf.name} className={inputCls} placeholder={sf.label} value={r?.[sf.name] || ''} onChange={(e) => set(i, sf.name, e.target.value)} />
                ),
              )}
            </div>
          </div>
        ))}
        <button type="button" onClick={() => onChange([...rows, blank])} className="inline-flex items-center gap-1 rounded-xl border border-dashed border-blue-300 bg-blue-50/40 px-3.5 py-2 text-xs font-semibold text-blue-700 transition hover:border-blue-400 hover:bg-blue-50">
          + Add {field.itemLabel || 'item'}
        </button>
      </div>
      <Help text={field.help} />
    </div>
  );
}

/** SEO card for one fixed page: optional H1, meta title, description, share image + Google preview. */
export function PageSeoField({ field, value, onChange, doc }) {
  const v = value || {};
  const set = (patch) => onChange({ ...v, ...patch });
  const brand = doc?.siteName || 'HR Machining Solutions';
  const shownTitle = `${v.title || field.defaultTitle} | ${brand}`;
  const shownDesc = v.description || field.defaultDescription;
  const titleLen = (v.title || '').length;
  const descLen = (v.description || '').length;
  return (
    <fieldset className="rounded-2xl border border-blue-100 bg-gradient-to-br from-white to-blue-50/30 p-5">
      <legend className="px-1 text-sm font-semibold text-slate-800">
        {field.label} <span className="font-mono text-xs font-normal text-slate-500">{field.path}</span>
      </legend>
      <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
        <div className="space-y-3">
          {field.withHeading && (
            <div>
              <label className="mb-1 block text-xs text-slate-600">Page heading (H1, big title on the page)</label>
              <input className={inputCls} value={v.heading || ''} placeholder={field.defaultHeading} onChange={(e) => set({ heading: e.target.value })} />
            </div>
          )}
          <div>
            <label className="mb-1 flex justify-between text-xs text-slate-600">
              <span>Meta title (blue link on Google)</span>
              <span className={titleLen > 60 ? 'text-red-600' : ''}>{titleLen}/60</span>
            </label>
            <input className={inputCls} value={v.title || ''} placeholder={field.defaultTitle} onChange={(e) => set({ title: e.target.value })} />
          </div>
          <div>
            <label className="mb-1 flex justify-between text-xs text-slate-600">
              <span>Meta description (2 lines under the link)</span>
              <span className={descLen > 160 ? 'text-red-600' : ''}>{descLen}/160</span>
            </label>
            <textarea rows={2} className={inputCls} value={v.description || ''} placeholder={field.defaultDescription} onChange={(e) => set({ description: e.target.value })} />
          </div>
          <div className="rounded-xl border border-slate-100 bg-white p-3.5 shadow-sm">
            <p className="text-[11px] text-slate-600">Google preview</p>
            <p className="truncate text-xs text-emerald-800">
              {typeof window !== 'undefined' ? window.location.host : ''}
              {field.path}
            </p>
            <p className="truncate text-[15px] text-blue-800">{shownTitle}</p>
            <p className="line-clamp-2 text-xs text-slate-600">{shownDesc}</p>
          </div>
        </div>
        <ImageField
          field={{ name: `${field.name}-image`, label: 'Share image (optional)', help: 'Shown when the link is shared on WhatsApp / Facebook. 1200×630 works best.' }}
          value={v.image}
          onChange={(img) => set({ image: img })}
        />
      </div>
    </fieldset>
  );
}

/** Renders the right input for a field definition. */
export function Field({ field, value, onChange, doc }) {
  const id = `f-${field.name}`;
  const common = { id, disabled: field.readOnly, className: inputCls };
  // Fields that only matter for another field's choice (e.g. gradient angle → "Custom angle").
  if (field.showIf && !field.showIf(doc || {})) return null;
  switch (field.type) {
    case 'angle':
      return <AngleField field={field} value={value} onChange={onChange} doc={doc} id={id} />;
    case 'heading':
      return (
        <div className="flex items-start gap-3 border-b border-blue-100 pb-2 pt-5 first:pt-0">
          <span aria-hidden className="mt-1 h-4 w-1 rounded-full bg-gradient-to-b from-blue-600 to-indigo-500" />
          <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700">{field.label}</h3>
          {field.help && <p className="mt-0.5 text-xs text-slate-500">{field.help}</p>}
          </div>
        </div>
      );
    case 'items':
      return <ItemsField field={field} value={value} onChange={onChange} />;
    case 'pageSeo':
      return <PageSeoField field={field} value={value} onChange={onChange} doc={doc} />;
    case 'color':
      return <ColorField field={field} value={value} onChange={onChange} doc={doc} />
    case 'image':
      return <ImageField field={field} value={value} onChange={onChange} />;
    case 'images':
      return <ImagesField field={field} value={value} onChange={onChange} />;
    case 'markdown':
      return <MarkdownField field={field} value={value} onChange={onChange} />;
    case 'specs':
      return <SpecsField field={field} value={value} onChange={onChange} />;
    case 'seo':
      return <SeoField field={field} value={value} onChange={onChange} fallbackTitle={doc?.name || doc?.title} />;
    case 'ref':
      return <RefField field={field} value={value} onChange={onChange} />;
    case 'file':
      return <FileView field={field} value={value} />;
    case 'boolean':
      return (
        <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm font-medium text-slate-700 transition hover:border-blue-200">
          <span>
            {field.label}
            {field.help && <span className="mt-0.5 block text-xs font-normal text-slate-600">{field.help}</span>}
          </span>
          <input type="checkbox" className="peer sr-only" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} />
          <span
            aria-hidden
            className="relative h-6 w-11 shrink-0 rounded-full bg-slate-200 transition peer-checked:bg-gradient-to-r peer-checked:from-blue-600 peer-checked:to-indigo-500 peer-focus-visible:ring-4 peer-focus-visible:ring-blue-500/20 after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5"
          />
        </label>
      );
    case 'status':
    case 'select':
      return (
        <div>
          <Label field={field} htmlFor={id} />
          <select {...common} value={value || ''} onChange={(e) => onChange(e.target.value)}>
            {(field.options || STATUS_OPTIONS).map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <Help text={field.help} />
        </div>
      );
    case 'textarea':
    case 'list':
      return (
        <div>
          <Label field={field} htmlFor={id} />
          <textarea
            {...common}
            rows={field.type === 'list' ? 5 : 4}
            value={field.type === 'list' ? (Array.isArray(value) ? value.join('\n') : value || '') : value || ''}
            onChange={(e) => onChange(field.type === 'list' ? e.target.value.split('\n') : e.target.value)}
          />
          <Help text={field.help} />
        </div>
      );
    case 'number':
      return (
        <div>
          <Label field={field} htmlFor={id} />
          <input {...common} type="number" value={value ?? ''} onChange={(e) => onChange(e.target.value)} />
          <Help text={field.help} />
        </div>
      );
    case 'date':
      return (
        <div>
          <Label field={field} htmlFor={id} />
          <input {...common} type="date" value={value ? String(value).slice(0, 10) : ''} onChange={(e) => onChange(e.target.value)} />
          <Help text={field.help} />
        </div>
      );
    default:
      return (
        <div>
          <Label field={field} htmlFor={id} />
          <input {...common} type="text" value={value || ''} required={field.required} onChange={(e) => onChange(e.target.value)} />
          <Help text={field.help} />
        </div>
      );
  }
}
