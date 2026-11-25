// Animated "project journey" for the homepage banner.
// Pure SVG + CSS (no JavaScript): 4 stages loop every 12s —
// drawing received → quotation → lathe machining → QC & dispatch.
// Styles live in globals.css under "Hero process animation".

const STEPS = ['Drawing', 'Quote', 'Machining', 'Delivery'];

const LABELS = ['Drawing', 'Quotation', 'Machining', 'QC & Dispatch'];

/** HTML badges (auto-sized to their text) layered over the SVG, one per stage. */
function StageLabels() {
  return (
    <div className="pointer-events-none absolute left-[4.6%] top-[5%] grid" aria-hidden>
      {LABELS.map((text, i) => (
        <span
          key={text}
          className={`hx-label hx-step-${i + 1} col-start-1 row-start-1 inline-flex w-max items-center gap-2 rounded-full border border-gold/45 bg-gold/10 px-3 py-1 text-[10px] font-bold uppercase leading-none tracking-[0.14em] text-gold-light sm:text-[11px]`}
        >
          <span className="hx-blink h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
          Step 0{i + 1} · {text}
        </span>
      ))}
    </div>
  );
}

export default function HeroProcess() {
  return (
    <div className="hx relative">
      <div className="absolute -inset-6 -z-10 rounded-[2rem] bg-gold/10 blur-3xl" aria-hidden />
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#111215]/90 shadow-2xl ring-1 ring-black/40">
        {/* window bar */}
        <div className="flex items-center gap-2 border-b border-white/10 px-4 py-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
          <span className="ml-3 text-[11px] font-medium uppercase tracking-[0.2em] text-zinc-500">HR Machining Solutions · live</span>
        </div>

        <div className="relative">
        <StageLabels />
        <svg viewBox="0 0 520 320" className="block w-full" role="img" aria-label="How a machining project moves from drawing to quotation, machining and dispatch">
          <defs>
            <linearGradient id="hxSteel" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#9ca0a8" />
              <stop offset="0.28" stopColor="#f1f2f4" />
              <stop offset="0.55" stopColor="#b9bdc4" />
              <stop offset="1" stopColor="#5d6168" />
            </linearGradient>
            <linearGradient id="hxGold" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" style={{ stopColor: 'var(--color-gold-light)' }} />
              <stop offset="0.45" style={{ stopColor: 'var(--color-gold)' }} />
              <stop offset="1" style={{ stopColor: 'var(--color-gold-dark)' }} />
            </linearGradient>
            <pattern id="hxGrid" width="16" height="16" patternUnits="userSpaceOnUse">
              <path d="M16 0H0V16" fill="none" stroke="rgba(255,255,255,0.05)" />
            </pattern>
            <clipPath id="hxPartClip">
              <rect x="126" y="110" width="124" height="80" />
              <rect x="250" y="125" width="170" height="50" />
            </clipPath>
          </defs>

          {/* ───── STEP 1 · DRAWING ───── */}
          <g className="hx-stage hx-s1">
            <rect x="24" y="52" width="472" height="236" rx="10" fill="url(#hxGrid)" stroke="rgba(255,255,255,0.08)" />
            <g className="hx-chip">
              <rect x="356" y="64" width="126" height="26" rx="13" fill="#1fa855" />
              <text x="419" y="81" textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff">
                ⬆ drawing.pdf
              </text>
            </g>
            <path d="M80 170 H440" stroke="#71717a" strokeDasharray="14 4 3 4" className="hx-fade-1" />
            <path d="M110 130 H250 V145 H400 V195 H250 V210 H110 Z" fill="none" style={{ stroke: 'var(--color-gold-light)' }} strokeWidth="2.5" strokeLinejoin="round" className="hx-draw" />
            <path d="M250 145 V195" fill="none" style={{ stroke: 'var(--color-gold-light)' }} strokeWidth="1.5" className="hx-draw" />
            <g className="hx-fade-2" stroke="#a1a1aa" fill="#d4d4d8" fontSize="12" fontWeight="600">
              <path d="M110 236 V244 M400 236 V244 M110 240 H400" />
              <text x="255" y="258" textAnchor="middle" stroke="none">
                120 mm
              </text>
              <path d="M84 130 V210 M80 130 H88 M80 210 H88" />
              <text x="66" y="175" textAnchor="middle" stroke="none" transform="rotate(-90 66 172)">
                Ø40
              </text>
              <path d="M422 145 V195 M418 145 H426 M418 195 H426" />
              <text x="446" y="175" textAnchor="middle" stroke="none">
                Ø25
              </text>
            </g>
            <g className="hx-fade-3">
              <rect x="34" y="262" width="150" height="18" rx="3" fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.12)" />
              <text x="42" y="275" fontSize="10" fill="#a1a1aa">
                SHAFT · SS 304 · QTY 500
              </text>
            </g>
          </g>

          {/* ───── STEP 2 · QUOTATION ───── */}
          <g className="hx-stage hx-s2">
            <g className="hx-paper">
              <rect x="120" y="56" width="280" height="232" rx="12" fill="#fafafa" />
              <rect x="120" y="56" width="280" height="6" rx="3" fill="url(#hxGold)" />
              <text x="142" y="86" fontSize="16" fontWeight="800" fill="#18181b" letterSpacing="1">
                QUOTATION
              </text>
              <text x="142" y="101" fontSize="10" fontWeight="700" style={{ fill: 'var(--color-gold-dark)' }} letterSpacing="0.6">
                HR MACHINING SOLUTIONS
              </text>
              <path d="M142 109 H378" stroke="#e4e4e7" />
              {[
                ['Material', 'SS 304'],
                ['Quantity', '500 pcs'],
                ['Process', 'CNC Turning'],
                ['Delivery', '5 days'],
              ].map(([k, v], i) => (
                <g key={k} className={`hx-row hx-row-${i + 1}`}>
                  <circle cx="150" cy={128 + i * 30} r="7" style={{ fill: 'var(--color-gold)' }} />
                  <path d={`M146.5 ${128 + i * 30} l2.5 2.5 l4.5 -5`} stroke="#fff" strokeWidth="1.8" fill="none" />
                  <text x="166" y={132 + i * 30} fontSize="13" fill="#52525b">
                    {k}
                  </text>
                  <text x="378" y={132 + i * 30} textAnchor="end" fontSize="13" fontWeight="700" fill="#18181b">
                    {v}
                  </text>
                </g>
              ))}
            </g>
            <g className="hx-stamp">
              <g transform="rotate(-12 330 262)">
                <rect x="268" y="244" width="124" height="36" rx="6" fill="rgba(31,168,85,0.1)" stroke="#1fa855" strokeWidth="2.5" />
                <text x="330" y="268" textAnchor="middle" fontSize="15" fontWeight="900" fill="#1fa855" letterSpacing="2">
                  APPROVED
                </text>
              </g>
            </g>
          </g>

          {/* ───── STEP 3 · MACHINING ───── */}
          <g className="hx-stage hx-s3">
            {/* bed */}
            <rect x="24" y="234" width="472" height="22" rx="4" fill="#232529" />
            <path d="M24 240 H496" stroke="rgba(255,255,255,0.06)" />
            <rect x="40" y="256" width="30" height="30" fill="#1b1c1f" />
            <rect x="450" y="256" width="30" height="30" fill="#1b1c1f" />
            {/* headstock */}
            <rect x="24" y="78" width="76" height="156" rx="8" fill="#2b2d31" />
            <rect x="34" y="92" width="56" height="26" rx="4" fill="#0d0e10" />
            <text x="62" y="109" textAnchor="middle" fontSize="10" fontWeight="700" style={{ fill: 'var(--color-gold-light)' }} fontFamily="ui-monospace, monospace">
              1200 RPM
            </text>
            <circle cx="46" cy="140" r="6" fill="#1fa855" className="hx-blink" />
            <circle cx="66" cy="140" r="6" fill="#3f3f46" />
            {/* chuck */}
            <rect x="100" y="98" width="28" height="104" rx="4" fill="#3a3d42" />
            <svg x="100" y="98" width="28" height="104" overflow="hidden">
              <g className="hx-spin-chuck">
                {[-26, 0, 26, 52, 78, 104].map((y) => (
                  <rect key={y} x="4" y={y} width="20" height="10" rx="2" fill="#55585e" />
                ))}
              </g>
            </svg>
            {/* workpiece (finished shape) */}
            <g>
              <rect x="126" y="110" width="124" height="80" fill="url(#hxSteel)" />
              <rect x="250" y="125" width="170" height="50" fill="url(#hxSteel)" />
              <g clipPath="url(#hxPartClip)">
                <g className="hx-spin">
                  {Array.from({ length: 12 }, (_, i) => (
                    <path key={i} d={`M126 ${100 + i * 10} H420`} stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
                  ))}
                </g>
              </g>
              {/* raw material still to be removed */}
              <rect x="250" y="110" width="170" height="15" fill="url(#hxSteel)" opacity="0.9" className="hx-stock" />
              <rect x="250" y="175" width="170" height="15" fill="url(#hxSteel)" opacity="0.9" className="hx-stock" />
            </g>
            {/* tailstock */}
            <rect x="436" y="118" width="60" height="116" rx="6" fill="#2b2d31" />
            <path d="M436 142 L420 150 L436 158 Z" fill="#55585e" />
            {/* tool carriage */}
            <g className="hx-tool">
              <rect x="404" y="206" width="66" height="28" rx="3" fill="#3a3d42" />
              <rect x="414" y="190" width="40" height="18" rx="2" fill="#4a4d53" />
              <path d="M420 190 L428 176 L440 190 Z" fill="url(#hxGold)" />
              <g className="hx-sparks">
                {[
                  [18, -22, 0, 2, '#ffd36b'],
                  [26, -8, 0.12, 1.6, '#ffb02e'],
                  [10, -30, 0.24, 1.8, '#fff1c2'],
                  [30, -18, 0.36, 1.4, '#ffd36b'],
                  [22, 4, 0.18, 1.6, '#ffb02e'],
                  [14, -14, 0.3, 1.2, '#fff1c2'],
                ].map(([dx, dy, delay, r, fill], i) => (
                  <circle
                    key={i}
                    cx="428"
                    cy="178"
                    r={r}
                    fill={fill}
                    className="hx-spark"
                    style={{ '--dx': `${dx}px`, '--dy': `${dy}px`, animationDelay: `${delay}s` }}
                  />
                ))}
              </g>
            </g>
          </g>

          {/* ───── STEP 4 · QC & DISPATCH ───── */}
          <g className="hx-stage hx-s4">
            <g className="hx-part">
              <rect x="130" y="84" width="110" height="70" rx="2" fill="url(#hxSteel)" />
              <rect x="240" y="97" width="140" height="44" rx="2" fill="url(#hxSteel)" />
              <path d="M130 84 H240 V97 H380" style={{ stroke: 'var(--color-gold-light)' }} strokeWidth="1.5" fill="none" opacity="0.8" />
            </g>
            <g className="hx-measure">
              <path d="M396 97 V141 M390 97 H402 M390 141 H402" style={{ stroke: 'var(--color-gold-light)' }} strokeWidth="1.5" />
              <text x="410" y="124" fontSize="12" fontWeight="700" style={{ fill: 'var(--color-gold-light)' }} fontFamily="ui-monospace, monospace">
                Ø25.00
              </text>
            </g>
            <g className="hx-badge">
              <rect x="180" y="166" width="160" height="30" rx="15" fill="#1fa855" />
              <text x="260" y="186" textAnchor="middle" fontSize="12" fontWeight="800" fill="#fff" letterSpacing="1.5">
                ✓ QC PASSED
              </text>
            </g>
            {/* road */}
            <path d="M24 282 H496" stroke="#2b2d31" strokeWidth="2" />
            <g className="hx-road">
              {Array.from({ length: 16 }, (_, i) => (
                <path key={i} d={`M${24 + i * 40} 294 h20`} stroke="#3f3f46" strokeWidth="3" />
              ))}
            </g>
            {/* truck */}
            <g className="hx-truck">
              {/* cargo box in company livery: black body, gold trim, full company logo */}
              <rect x="1" y="216" width="94" height="54" rx="4" fill="#141518" stroke="url(#hxGold)" strokeWidth="1.5" />
              <image href="/brand/hr-logo.webp" x="25" y="218" width="46" height="45" preserveAspectRatio="xMidYMid meet" />
              <rect x="1" y="265" width="94" height="3" fill="url(#hxGold)" />
              {/* cab */}
              <path d="M95 232 H117 L132 249 V270 H95 Z" fill="#e4e4e7" />
              <path d="M100 236 H115 L125 249 H100 Z" fill="#60a5fa" opacity="0.7" />
              <rect x="128" y="259" width="4" height="4" rx="1" fill="#fbbf24" />
              <rect x="0" y="268" width="134" height="5" rx="2" fill="#2b2d31" />
              <circle cx="24" cy="276" r="8" fill="#18181b" stroke="#71717a" strokeWidth="3" />
              <circle cx="112" cy="276" r="8" fill="#18181b" stroke="#71717a" strokeWidth="3" />
            </g>
          </g>
        </svg>
        </div>

        {/* progress stepper */}
        <ol className="grid grid-cols-4 border-t border-white/10">
          {STEPS.map((s, i) => (
            <li key={s} className={`hx-step hx-step-${i + 1} relative px-2 py-3 text-center sm:px-3`}>
              <span className="hx-step-num block text-[10px] font-bold tracking-widest">0{i + 1}</span>
              <span className="hx-step-label block truncate text-[11px] font-semibold sm:text-xs">{s}</span>
              <span className="absolute inset-x-0 bottom-0 h-0.5 bg-white/5">
                <span className="hx-step-bar block h-full origin-left bg-gold" />
              </span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
