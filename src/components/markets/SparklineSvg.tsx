import { useId } from 'react';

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
