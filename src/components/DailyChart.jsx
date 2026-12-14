import { useEffect, useMemo, useRef, useState } from 'react';
import { fmt, longDate, shortDate, weekday } from '../lib/utils';

const H = 280, PAD = { t: 28, r: 8, b: 30, l: 40 };

function niceScale(v) {
  const raw = Math.max(1, v) / 5;
  const p = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = Math.max(1, [1, 2, 5, 10].map((m) => m * p).find((m) => m >= raw));
  return { max: Math.ceil(v / step) * step || step, step };
}

export default function DailyChart({ days }) {
  const wrap = useRef(null);
  const [w, setW] = useState(800);
  const [hover, setHover] = useState(null);
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    ro.observe(wrap.current);
    return () => ro.disconnect();
  }, []);

  const { max, step } = niceScale(Math.max(1, ...days.map((d) => d.value || 0)));
  const iw = w - PAD.l - PAD.r, ih = H - PAD.t - PAD.b;
  const band = iw / Math.max(1, days.length);
  const bw = Math.max(2, Math.min(28, band - 2)); // ≥2px surface gap between bars
  const y = (v) => PAD.t + ih - (v / max) * ih;
  const ticks = Array.from({ length: Math.round(max / step) + 1 }, (_, i) => i * step);
  const peak = useMemo(() => days.reduce((b, d) => ((d.value ?? -1) > (b?.value ?? -1) ? d : b), null), [days]);
  const labelEvery = band < 14 ? (band < 7 ? 7 : 3) : 1;
  const r = Math.min(4, bw / 2);

  const barPath = (x, top, bottom) => {
    const h = bottom - top;
    if (h <= 0) return '';
    const rr = Math.min(r, h);
    return `M${x},${bottom}V${top + rr}Q${x},${top} ${x + rr},${top}H${x + bw - rr}Q${x + bw},${top} ${x + bw},${top + rr}V${bottom}Z`;
  };

  const hd = hover != null ? days[hover] : null;
  const prev = hover ? days[hover - 1] : null;

  return (
    <div ref={wrap} className="relative w-full select-none" onMouseLeave={() => setHover(null)}>
      <svg width={w} height={H} role="img" aria-label="Daily Ooredoo Oman accesses">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={PAD.l} x2={w - PAD.r} y1={y(t)} y2={y(t)} stroke="rgba(0,0,0,.06)" strokeDasharray={t ? '2 4' : undefined} />
            <text x={PAD.l - 10} y={y(t) + 4} textAnchor="end" className="fill-lg font-mono text-[10px]">{fmt(Math.round(t))}</text>
          </g>
        ))}
        {days.map((d, i) => {
          const x = PAD.l + i * band + (band - bw) / 2;
          const active = hover === i;
          return (
            <g key={d.date}>
              {d.value == null ? (
                <circle cx={x + bw / 2} cy={y(0) - 3} r={1.6} fill="#cfcfcf" />
              ) : d.value === 0 ? (
                <rect x={x} y={y(0) - 1.5} width={bw} height={1.5} rx={0.75} fill="#d8d8d8" />
              ) : (
                <path d={barPath(x, y(d.value), y(0))} fill={active ? '#6d0550' : '#d20820'} opacity={hover == null || active ? 1 : 0.55} className="transition-opacity" />
              )}
              {(i % labelEvery === 0 || d === peak) && (
                <text x={x + bw / 2} y={H - 10} textAnchor="middle" className={`font-mono text-[10px] ${active ? 'fill-soot' : 'fill-lg'}`}>
                  {Number(d.date.slice(8))}
                </text>
              )}
              {/* hit target bigger than the mark */}
              <rect x={PAD.l + i * band} y={PAD.t} width={band} height={ih + 18} fill="transparent" onMouseEnter={() => setHover(i)} onTouchStart={() => setHover(i)} />
            </g>
          );
        })}
        {peak && peak.value > 0 && hover == null && (
          <text x={PAD.l + days.indexOf(peak) * band + band / 2} y={y(peak.value) - 8} textAnchor="middle" className="fill-soot font-display text-[12px] font-semibold">
            {fmt(peak.value)}
          </text>
        )}
      </svg>
      {hd && (
        <div
          className="pointer-events-none absolute z-10 min-w-36 -translate-x-1/2 -translate-y-full rounded-md border border-hair bg-white px-3 py-2 shadow-lg"
          style={{ left: Math.min(Math.max(PAD.l + hover * band + band / 2, 80), w - 80), top: (hd.value ? y(hd.value) : y(0)) - 10 }}
        >
          <div className="eyebrow !text-[9px] text-lg">{weekday(hd.date)} · {longDate(hd.date)}</div>
          <div className="mt-0.5 font-display text-xl font-semibold text-soot">
            {hd.value == null ? <span className="text-base text-lg">Awaiting data</span> : fmt(hd.value)}
            {hd.value != null && <span className="ml-1 text-xs font-normal text-lg">accesses</span>}
          </div>
          {hd.value != null && prev?.value != null && (
            <div className="text-[11px] text-mg">{hd.value - prev.value >= 0 ? '+' : ''}{fmt(hd.value - prev.value)} vs {shortDate(prev.date)}</div>
          )}
        </div>
      )}
    </div>
  );
}
