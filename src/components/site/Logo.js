import { Img } from './ui';

// Company logo. Built from brand/logo-original.png by scripts/make-logo.mjs:
//   /brand/hr-mark.webp – HR emblem (header)
//   /brand/hr-logo.webp – full logo with "Machining Solutions" (footer)
// A logo uploaded in Admin → Settings overrides both.

export default function Logo({ settings, variant = 'mark' }) {
  if (settings.logo?.url) {
    return <Img img={settings.logo} alt={settings.siteName} priority className={variant === 'full' ? 'h-auto w-44' : 'h-11 w-auto'} />;
  }

  if (variant === 'full') {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src="/brand/hr-logo.webp" width={400} height={384} alt={settings.siteName} loading="lazy" decoding="async" className="h-auto w-44" />
    );
  }

  return (
    <span className="flex items-center gap-2.5">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/hr-mark.webp" width={191} height={160} alt={settings.siteName} fetchPriority="high" decoding="async" className="h-11 w-auto md:h-12" />
      <span className="flex flex-col border-l border-gold/40 pl-2.5 leading-none" aria-hidden>
        <span className="steel-text text-[11px] font-bold uppercase tracking-[0.3em]">Machining</span>
        <span className="steel-text mt-1 text-[11px] font-bold uppercase tracking-[0.3em]">Solutions</span>
      </span>
    </span>
  );
}
