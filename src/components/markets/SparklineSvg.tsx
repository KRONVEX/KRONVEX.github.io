import { useEffect, useId, useState } from 'react';

interface SparklineSvgProps {
  values: number[];
  positive: boolean;
  width?: number;
  height?: number;
  className?: string;
}

export function SparklineSvg({
  values,
  positive,
  width = 76,
  height = 26,
  className = '',
}: SparklineSvgProps) {
  const gradId = useId();
  if (!values || values.length < 2) {
    return <div style={{ width, height }} className={className} aria-hidden="true" />;
  }

  let min = Infinity;
  let max = -Infinity;
  for (const v of values) {
    if (v < min) min = v;
    if (v > max) max = v;
  }
  const span = max - min || 1;
  const padY = 2.5;
  const usableH = height - padY * 2;

  const pts = values.map((v, i) => {
    const x = (i / (values.length - 1)) * width;
    const y = padY + (1 - (v - min) / span) * usableH;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const linePath = `M ${pts.join(' L ')}`;
  const areaPath = `${linePath} L ${width},${height} L 0,${height} Z`;
  const stroke = positive ? '#10B981' : '#F43F5E';

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      className={`overflow-visible shrink-0 ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={stroke} stopOpacity="0.28" />
          <stop offset="100%" stopColor={stroke} stopOpacity="0.0" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#${gradId})`} />
      <path d={linePath} fill="none" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

interface RangeSliderBarProps {
  low: number;
  high: number;
  current: number;
  lowLabel: string;
  highLabel: string;
  title?: string;
}

export function RangeSliderBar({ low, high, current, lowLabel, highLabel, title }: RangeSliderBarProps) {
  const span = high - low;
  const pct = span > 0 ? Math.max(2, Math.min(98, ((current - low) / span) * 100)) : 50;

  return (
    <div className="space-y-1.5 w-full">
      {title && (
        <div className="text-[11px] font-mono font-semibold uppercase tracking-wider text-black dark:text-white">
          {title}
        </div>
      )}
      <div className="relative h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-visible">
        <div
          className="absolute inset-y-0 start-0 rounded-full bg-gradient-to-r from-sky-500/70 to-emerald-500/80"
          style={{ width: `${pct}%` }}
        />
        <span
          className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-slate-950 dark:bg-white ring-2 ring-sky-500 shadow-sm"
          style={{ left: `${pct}%` }}
        />
      </div>
      <div className="flex items-center justify-between text-[11px] font-mono font-medium text-black dark:text-white">
        <span>{lowLabel}</span>
        <span>{highLabel}</span>
      </div>
    </div>
  );
}

interface NewsThumbnailProps {
  src?: string | null;
  alt: string;
  source: string;
  ticker?: string;
  className?: string;
}

export function NewsThumbnail({ src, alt, source, ticker, className = 'w-full h-36' }: NewsThumbnailProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (src && !failed) {
    return (
      <div className={`relative overflow-hidden rounded-xl bg-slate-200 dark:bg-slate-900 shrink-0 ${className}`}>
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden rounded-xl bg-gradient-to-br from-slate-900 via-[#0B172A] to-sky-950 border border-slate-300/60 dark:border-slate-700/80 shrink-0 flex flex-col justify-between p-3 ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 220 90" className="absolute inset-0 w-full h-full opacity-30" preserveAspectRatio="none">
        <path
          d="M0,70 L32,62 L64,66 L96,42 L130,48 L164,22 L195,30 L220,12"
          fill="none"
          stroke="#38BDF8"
          strokeWidth="2.2"
        />
        <path
          d="M0,70 L32,62 L64,66 L96,42 L130,48 L164,22 L195,30 L220,12 L220,90 L0,90 Z"
          fill="#0EA5E9"
          opacity="0.18"
        />
      </svg>
      <span className="relative z-10 inline-flex self-start px-2 py-0.5 rounded bg-sky-500/20 border border-sky-400/40 font-mono text-[10px] font-bold text-sky-200">
        {ticker || 'MARKETS'}
      </span>
      <span className="relative z-10 font-mono text-[10px] font-semibold text-white truncate">
        {source}
      </span>
    </div>
  );
}
