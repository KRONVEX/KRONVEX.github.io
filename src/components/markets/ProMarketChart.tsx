import { useId, useMemo, useRef, useState } from 'react';
import { Activity, BarChart2, GitCompare, LineChart, TrendingUp, X } from 'lucide-react';
import type { ChartRange, ChartType, MarketAsset } from '../../types/markets';
import {
  computeBollingerBands,
  computeEMA,
  computeMACD,
  computeRSI,
  computeSMA,
  formatCompact,
  formatPercent,
  formatPrice,
  sliceBarsByRange,
} from '../../utils/marketIndicators';

interface ProMarketChartProps {
  asset: MarketAsset;
  allAssets: MarketAsset[];
  compareSymbol: string | null;
  onSelectCompare: (sym: string | null) => void;
}

const RANGES: ChartRange[] = ['5D', '1M', '3M', '6M', 'YTD', '1Y'];
const CHART_TYPES: { id: ChartType; label: string }[] = [
  { id: 'area', label: 'Area' },
  { id: 'line', label: 'Line' },
  { id: 'candle', label: 'Candles' },
  { id: 'baseline', label: 'Baseline' },
];

export function ProMarketChart({
  asset,
  allAssets,
  compareSymbol,
  onSelectCompare,
}: ProMarketChartProps) {
  const gradId = useId();
  const svgRef = useRef<SVGSVGElement>(null);

  const [range, setRange] = useState<ChartRange>('3M');
  const [chartType, setChartType] = useState<ChartType>('area');
  const [showSma20, setShowSma20] = useState(false);
  const [showSma50, setShowSma50] = useState(false);
  const [showEma20, setShowEma20] = useState(false);
  const [showBollinger, setShowBollinger] = useState(false);
  const [showVolume, setShowVolume] = useState(true);
  const [showRsi, setShowRsi] = useState(false);
  const [showMacd, setShowMacd] = useState(false);
  const [comparePickerOpen, setComparePickerOpen] = useState(false);
  const [compareSearch, setCompareSearch] = useState('');
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const compareAsset = useMemo(
    () => (compareSymbol ? allAssets.find((a) => a.symbol === compareSymbol) || null : null),
    [allAssets, compareSymbol]
  );

  // Full-series indicators computed on 1Y history so moving averages don't lag at range start
  const fullIndicators = useMemo(() => {
    const closes = asset.bars.map((b) => b[4]);
    return {
      sma20: computeSMA(closes, 20),
      sma50: computeSMA(closes, 50),
      ema20: computeEMA(closes, 20),
      bb: computeBollingerBands(closes, 20, 2),
      rsi: computeRSI(closes, 14),
      macd: computeMACD(closes, 12, 26, 9),
    };
  }, [asset.bars]);

  const sliced = useMemo(() => {
    const bars = sliceBarsByRange(asset.bars, range);
    const offset = Math.max(0, asset.bars.length - bars.length);
    return { bars, offset };
  }, [asset.bars, range]);

  const bars = sliced.bars;
  const offset = sliced.offset;

  // Align compare asset by nearest timestamp
  const compareSeriesPct = useMemo(() => {
    if (!compareAsset || bars.length < 2 || compareAsset.bars.length < 2) return null;
    const cBars = compareAsset.bars;
    const aligned: number[] = [];
    let j = 0;
    for (let i = 0; i < bars.length; i++) {
      const ts = bars[i][0];
      while (j + 1 < cBars.length && cBars[j + 1][0] <= ts) j++;
      aligned.push(cBars[j][4]);
    }
    const base = aligned[0] || 1;
    return aligned.map((v) => ((v - base) / base) * 100);
  }, [compareAsset, bars]);

  const mainSeriesPct = useMemo(() => {
    if (bars.length < 2) return [];
    const base = bars[0][4] || 1;
    return bars.map((b) => ((b[4] - base) / base) * 100);
  }, [bars]);

  const isCompare = Boolean(compareSeriesPct && compareAsset);

  const periodFirst = bars.length > 0 ? bars[0][4] : asset.prevClose;
  const periodLast = bars.length > 0 ? bars[bars.length - 1][4] : asset.price;
  const periodChangePct = periodFirst > 0 ? ((periodLast - periodFirst) / periodFirst) * 100 : asset.changePct;
  const isUp = periodChangePct >= 0;

  // Geometry
  const W = 920;
  const H = 310;
  const PAD_L = 12;
  const PAD_R = 68;
  const PAD_T = 18;
  const PAD_B = 28;
  const plotW = W - PAD_L - PAD_R;
  const plotH = H - PAD_T - PAD_B;

  const { minVal, maxVal, maxVol } = useMemo(() => {
    if (bars.length === 0) return { minVal: 0, maxVal: 1, maxVol: 1 };
    let lo = Infinity;
    let hi = -Infinity;
    let mv = 0;

    if (isCompare && compareSeriesPct) {
      for (const v of mainSeriesPct) {
        if (v < lo) lo = v;
        if (v > hi) hi = v;
      }
      for (const v of compareSeriesPct) {
        if (v < lo) lo = v;
        if (v > hi) hi = v;
      }
      lo = Math.min(lo, 0);
      hi = Math.max(hi, 0);
    } else {
      for (let i = 0; i < bars.length; i++) {
        const [, , h, l, , v] = bars[i];
        if (l < lo) lo = l;
        if (h > hi) hi = h;
        if (v > mv) mv = v;
        if (showBollinger) {
          const u = fullIndicators.bb.upper[offset + i];
          const d = fullIndicators.bb.lower[offset + i];
          if (u !== null && u > hi) hi = u;
          if (d !== null && d < lo) lo = d;
        }
      }
    }

    const pad = (hi - lo || 1) * 0.08;
    return { minVal: lo - pad, maxVal: hi + pad, maxVol: mv || 1 };
  }, [bars, isCompare, compareSeriesPct, mainSeriesPct, showBollinger, fullIndicators, offset]);

  const xOf = (i: number) =>
    bars.length <= 1 ? PAD_L : PAD_L + (i / (bars.length - 1)) * plotW;
  const yOf = (val: number) =>
    PAD_T + (1 - (val - minVal) / (maxVal - minVal || 1)) * plotH;

  const buildPath = (vals: (number | null)[]) => {
    let d = '';
    let started = false;
    for (let i = 0; i < vals.length; i++) {
      const v = vals[i];
      if (v === null || !Number.isFinite(v)) {
        started = false;
        continue;
      }
      d += `${started ? 'L' : 'M'}${xOf(i).toFixed(1)},${yOf(v).toFixed(1)} `;
      started = true;
    }
    return d;
  };

  const mainLineVals = isCompare ? mainSeriesPct : bars.map((b) => b[4]);
  const mainPath = buildPath(mainLineVals);
  const mainAreaPath =
    bars.length >= 2
      ? `${mainPath} L${xOf(bars.length - 1).toFixed(1)},${(PAD_T + plotH).toFixed(1)} L${xOf(0).toFixed(1)},${(PAD_T + plotH).toFixed(1)} Z`
      : '';

  const strokeColor = isUp ? '#10B981' : '#F43F5E';
  const compareStroke = '#38BDF8';
  const baselineVal = isCompare ? 0 : periodFirst;
  const baselineY = yOf(baselineVal);

  const yTicks = useMemo(() => {
    const count = 5;
    const out: number[] = [];
    for (let i = 0; i <= count; i++) {
      out.push(minVal + ((maxVal - minVal) * i) / count);
    }
    return out;
  }, [minVal, maxVal]);

  const xTicks = useMemo(() => {
    if (bars.length < 2) return [];
    const count = Math.min(5, bars.length - 1);
    const idxs: number[] = [];
    for (let i = 0; i <= count; i++) {
      idxs.push(Math.round((i / count) * (bars.length - 1)));
    }
    return Array.from(new Set(idxs));
  }, [bars]);

  const handlePointerMove = (clientX: number) => {
    if (!svgRef.current || bars.length < 2) return;
    const rect = svgRef.current.getBoundingClientRect();
    const relX = ((clientX - rect.left) / rect.width) * W;
    const frac = Math.max(0, Math.min(1, (relX - PAD_L) / plotW));
    setHoverIdx(Math.round(frac * (bars.length - 1)));
  };

  const activeIdx = hoverIdx !== null && hoverIdx < bars.length ? hoverIdx : bars.length - 1;
  const activeBar = bars[activeIdx];
  const activeDateStr = activeBar
    ? new Date(activeBar[0] * 1000).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : '';

  const compareCandidates = useMemo(() => {
    const q = compareSearch.trim().toLowerCase();
    return allAssets
      .filter((a) => a.symbol !== asset.symbol)
      .filter((a) => !q || a.display.toLowerCase().includes(q) || a.name.toLowerCase().includes(q) || a.symbol.toLowerCase().includes(q))
      .slice(0, 8);
  }, [allAssets, asset.symbol, compareSearch]);

  const candleW = Math.max(2, Math.min(10, (plotW / Math.max(1, bars.length)) * 0.65));

  return (
    <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/80 dark:bg-[#080D1A]/85 p-4 sm:p-5 space-y-4">
      {/* Top Controls Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Timeframe Pills */}
        <div className="flex flex-wrap items-center gap-1" role="tablist" aria-label="Chart timeframe">
          {RANGES.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition ${
                range === r
                  ? 'bg-sky-500 text-slate-950'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800'
              }`}
            >
              {r}
            </button>
          ))}
        </div>

        {/* Chart Type & Compare */}
        <div className="flex flex-wrap items-center gap-2">
          {!isCompare && (
            <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700/80 p-0.5 bg-slate-100/80 dark:bg-slate-900/80">
              {CHART_TYPES.map((ct) => (
                <button
                  key={ct.id}
                  type="button"
                  onClick={() => setChartType(ct.id)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-mono font-semibold transition ${
                    chartType === ct.id
                      ? 'bg-white dark:bg-slate-800 text-black dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-black dark:hover:text-white'
                  }`}
                >
                  {ct.label}
                </button>
              ))}
            </div>
          )}

          {/* Compare Asset Trigger */}
          <div className="relative">
            {compareAsset ? (
              <button
                type="button"
                onClick={() => onSelectCompare(null)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-bold bg-sky-500/15 text-sky-800 dark:text-sky-300 border border-sky-500/40 hover:bg-sky-500/25 transition"
              >
                <GitCompare className="w-3.5 h-3.5" />
                vs {compareAsset.display}
                <X className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setComparePickerOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-sky-500 transition"
              >
                <GitCompare className="w-3.5 h-3.5 text-sky-500" />
                Compare
              </button>
            )}

            {comparePickerOpen && !compareAsset && (
              <div className="absolute end-0 mt-2 w-64 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] shadow-xl p-2.5 z-30 space-y-2">
                <input
                  type="search"
                  value={compareSearch}
                  onChange={(e) => setCompareSearch(e.target.value)}
                  placeholder="Compare ticker (S&P, BTC, AAPL...)"
                  className="w-full px-2.5 py-1.5 rounded-lg text-xs font-mono bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-black dark:text-white focus:outline-none focus:border-sky-500"
                />
                <div className="max-h-48 overflow-y-auto divide-y divide-slate-200/70 dark:divide-slate-800">
                  {compareCandidates.map((cand) => (
                    <button
                      key={cand.symbol}
                      type="button"
                      onClick={() => {
                        onSelectCompare(cand.symbol);
                        setComparePickerOpen(false);
                        setCompareSearch('');
                      }}
                      className="w-full flex items-center justify-between px-2 py-1.5 text-start text-xs hover:bg-slate-100 dark:hover:bg-slate-800/80 rounded transition"
                    >
                      <span className="font-mono font-bold text-black dark:text-white">{cand.display}</span>
                      <span className="text-[11px] text-slate-600 dark:text-slate-400 truncate ms-2">{cand.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Indicator Pills */}
      {!isCompare && (
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono">
          <span className="text-slate-500 dark:text-slate-400 inline-flex items-center gap-1 me-1">
            <Activity className="w-3.5 h-3.5" /> Indicators:
          </span>
          {[
            { label: 'SMA 20', active: showSma20, toggle: () => setShowSma20((v) => !v), color: 'text-amber-600 dark:text-amber-400 border-amber-500/40 bg-amber-500/10' },
            { label: 'SMA 50', active: showSma50, toggle: () => setShowSma50((v) => !v), color: 'text-violet-600 dark:text-violet-400 border-violet-500/40 bg-violet-500/10' },
            { label: 'EMA 20', active: showEma20, toggle: () => setShowEma20((v) => !v), color: 'text-sky-700 dark:text-sky-300 border-sky-500/40 bg-sky-500/10' },
            { label: 'Bollinger (20)', active: showBollinger, toggle: () => setShowBollinger((v) => !v), color: 'text-indigo-700 dark:text-indigo-300 border-indigo-500/40 bg-indigo-500/10' },
            { label: 'Volume', active: showVolume, toggle: () => setShowVolume((v) => !v), color: 'text-emerald-700 dark:text-emerald-300 border-emerald-500/40 bg-emerald-500/10' },
            { label: 'RSI (14)', active: showRsi, toggle: () => setShowRsi((v) => !v), color: 'text-fuchsia-700 dark:text-fuchsia-300 border-fuchsia-500/40 bg-fuchsia-500/10' },
            { label: 'MACD', active: showMacd, toggle: () => setShowMacd((v) => !v), color: 'text-cyan-700 dark:text-cyan-300 border-cyan-500/40 bg-cyan-500/10' },
          ].map((ind) => (
            <button
              key={ind.label}
              type="button"
              onClick={ind.toggle}
              className={`px-2 py-0.5 rounded-md border transition ${
                ind.active
                  ? `${ind.color} font-bold`
                  : 'border-slate-300/80 dark:border-slate-700/80 text-slate-600 dark:text-slate-400 hover:text-black dark:hover:text-white'
              }`}
            >
              {ind.label}
            </button>
          ))}
        </div>
      )}

      {/* Live Crosshair OHLCV Telemetry Bar */}
      {activeBar && (
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs font-mono px-3 py-2 rounded-xl bg-slate-100/80 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800/80">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-bold text-black dark:text-white">{activeDateStr}</span>
            {isCompare && compareSeriesPct && compareAsset ? (
              <>
                <span className="text-emerald-700 dark:text-emerald-400 font-bold">
                  {asset.display}: {formatPercent(mainSeriesPct[activeIdx])}
                </span>
                <span className="text-sky-700 dark:text-sky-400 font-bold">
                  {compareAsset.display}: {formatPercent(compareSeriesPct[activeIdx])}
                </span>
              </>
            ) : (
              <>
                <span className="text-slate-600 dark:text-slate-400">
                  O <strong className="text-black dark:text-white">{formatPrice(activeBar[1], asset.assetClass, asset.currency)}</strong>
                </span>
                <span className="text-slate-600 dark:text-slate-400">
                  H <strong className="text-emerald-700 dark:text-emerald-400">{formatPrice(activeBar[2], asset.assetClass, asset.currency)}</strong>
                </span>
                <span className="text-slate-600 dark:text-slate-400">
                  L <strong className="text-rose-700 dark:text-rose-400">{formatPrice(activeBar[3], asset.assetClass, asset.currency)}</strong>
                </span>
                <span className="text-slate-600 dark:text-slate-400">
                  C <strong className="text-black dark:text-white">{formatPrice(activeBar[4], asset.assetClass, asset.currency)}</strong>
                </span>
                {activeBar[5] > 0 && (
                  <span className="text-slate-600 dark:text-slate-400">
                    Vol <strong className="text-black dark:text-white">{formatCompact(activeBar[5])}</strong>
                  </span>
                )}
              </>
            )}
          </div>
          <span className={`font-bold ${isUp ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>
            {range} {formatPercent(periodChangePct)}
          </span>
        </div>
      )}

      {/* Main Pure-SVG Interactive Chart */}
      <div className="relative select-none">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-[250px] sm:h-[310px] cursor-crosshair touch-none"
          role="img"
          aria-label={`Interactive price chart for ${asset.name}`}
          onMouseMove={(e) => handlePointerMove(e.clientX)}
          onMouseLeave={() => setHoverIdx(null)}
          onTouchMove={(e) => {
            if (e.touches[0]) handlePointerMove(e.touches[0].clientX);
          }}
          onTouchEnd={() => setHoverIdx(null)}
        >
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={strokeColor} stopOpacity="0.28" />
              <stop offset="100%" stopColor={strokeColor} stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {/* Horizontal Grid + Right Price Labels */}
          {yTicks.map((val, i) => {
            const y = yOf(val);
            return (
              <g key={i}>
                <line
                  x1={PAD_L}
                  x2={W - PAD_R}
                  y1={y}
                  y2={y}
                  stroke="currentColor"
                  className="text-slate-300/60 dark:text-slate-800"
                  strokeDasharray="3 4"
                />
                <text
                  x={W - PAD_R + 6}
                  y={y + 3.5}
                  fontSize="10"
                  fontFamily="ui-monospace, monospace"
                  fill="currentColor"
                  className="text-slate-600 dark:text-slate-400"
                >
                  {isCompare ? `${val >= 0 ? '+' : ''}${val.toFixed(1)}%` : formatPrice(val, asset.assetClass, asset.currency)}
                </text>
              </g>
            );
          })}

          {/* Baseline / Period Start Dotted Line */}
          <line
            x1={PAD_L}
            x2={W - PAD_R}
            y1={baselineY}
            y2={baselineY}
            stroke="currentColor"
            className="text-slate-500/70 dark:text-slate-500"
            strokeDasharray="4 4"
            strokeWidth="1"
          />

          {/* Volume Histogram */}
          {!isCompare && showVolume && maxVol > 1 && (
            <g opacity="0.24">
              {bars.map((b, i) => {
                if (b[5] <= 0) return null;
                const vh = (b[5] / maxVol) * (plotH * 0.22);
                const x = xOf(i);
                const bull = b[4] >= b[1];
                return (
                  <rect
                    key={i}
                    x={x - candleW / 2}
                    y={PAD_T + plotH - vh}
                    width={candleW}
                    height={Math.max(1, vh)}
                    fill={bull ? '#10B981' : '#F43F5E'}
                  />
                );
              })}
            </g>
          )}

          {/* Bollinger Bands */}
          {!isCompare && showBollinger && (
            <g>
              <path
                d={buildPath(fullIndicators.bb.upper.slice(offset))}
                fill="none"
                stroke="#818CF8"
                strokeWidth="1.1"
                strokeDasharray="3 3"
                opacity="0.85"
              />
              <path
                d={buildPath(fullIndicators.bb.lower.slice(offset))}
                fill="none"
                stroke="#818CF8"
                strokeWidth="1.1"
                strokeDasharray="3 3"
                opacity="0.85"
              />
            </g>
          )}

          {/* Primary Price Geometry */}
          {!isCompare && chartType === 'candle' ? (
            <g>
              {bars.map((b, i) => {
                const [, o, h, l, c] = b;
                const x = xOf(i);
                const yH = yOf(h);
                const yL = yOf(l);
                const yO = yOf(o);
                const yC = yOf(c);
                const bull = c >= o;
                const color = bull ? '#10B981' : '#F43F5E';
                return (
                  <g key={i}>
                    <line x1={x} x2={x} y1={yH} y2={yL} stroke={color} strokeWidth="1.1" />
                    <rect
                      x={x - candleW / 2}
                      y={Math.min(yO, yC)}
                      width={candleW}
                      height={Math.max(1.5, Math.abs(yC - yO))}
                      fill={color}
                      rx="0.5"
                    />
                  </g>
                );
              })}
            </g>
          ) : (
            <g>
              {(chartType === 'area' || chartType === 'baseline') && !isCompare && (
                <path d={mainAreaPath} fill={`url(#${gradId})`} />
              )}
              <path
                d={mainPath}
                fill="none"
                stroke={isCompare ? '#10B981' : strokeColor}
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          )}

          {/* Compare Asset Overlay Line */}
          {isCompare && compareSeriesPct && (
            <path
              d={buildPath(compareSeriesPct)}
              fill="none"
              stroke={compareStroke}
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Moving Average Overlays */}
          {!isCompare && showSma20 && (
            <path d={buildPath(fullIndicators.sma20.slice(offset))} fill="none" stroke="#F59E0B" strokeWidth="1.4" />
          )}
          {!isCompare && showSma50 && (
            <path d={buildPath(fullIndicators.sma50.slice(offset))} fill="none" stroke="#A855F7" strokeWidth="1.4" />
          )}
          {!isCompare && showEma20 && (
            <path d={buildPath(fullIndicators.ema20.slice(offset))} fill="none" stroke="#38BDF8" strokeWidth="1.4" />
          )}

          {/* X-Axis Dates */}
          {xTicks.map((idx) => {
            const b = bars[idx];
            if (!b) return null;
            const lbl = new Date(b[0] * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            return (
              <text
                key={idx}
                x={xOf(idx)}
                y={H - 6}
                textAnchor="middle"
                fontSize="10"
                fontFamily="ui-monospace, monospace"
                fill="currentColor"
                className="text-slate-600 dark:text-slate-400"
              >
                {lbl}
              </text>
            );
          })}

          {/* Interactive Crosshair */}
          {hoverIdx !== null && bars[hoverIdx] && (
            <g>
              <line
                x1={xOf(hoverIdx)}
                x2={xOf(hoverIdx)}
                y1={PAD_T}
                y2={PAD_T + plotH}
                stroke="#38BDF8"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              <circle
                cx={xOf(hoverIdx)}
                cy={yOf(mainLineVals[hoverIdx])}
                r="4.2"
                fill={isCompare ? '#10B981' : strokeColor}
                stroke="#FFFFFF"
                strokeWidth="1.8"
              />
              {isCompare && compareSeriesPct && (
                <circle
                  cx={xOf(hoverIdx)}
                  cy={yOf(compareSeriesPct[hoverIdx])}
                  r="4.2"
                  fill={compareStroke}
                  stroke="#FFFFFF"
                  strokeWidth="1.8"
                />
              )}
            </g>
          )}
        </svg>

        {/* Optional RSI(14) Sub-Pane */}
        {!isCompare && showRsi && (
          <div className="mt-2 pt-2 border-t border-slate-200/80 dark:border-slate-800/80">
            <div className="flex items-center justify-between text-[10px] font-mono text-slate-600 dark:text-slate-400 mb-1">
              <span className="inline-flex items-center gap-1">
                <TrendingUp className="w-3 h-3 text-fuchsia-500" /> RSI (14) — Overbought 70 / Oversold 30
              </span>
              <span className="font-bold text-fuchsia-700 dark:text-fuchsia-300">
                {fullIndicators.rsi[offset + activeIdx]?.toFixed(1) ?? '—'}
              </span>
            </div>
            <svg viewBox={`0 0 ${W} 70`} className="w-full h-[64px]" aria-label="RSI 14 chart">
              <rect x={PAD_L} y={70 * 0.3} width={plotW} height={70 * 0.4} fill="#A855F7" opacity="0.08" />
              <line x1={PAD_L} x2={W - PAD_R} y1={70 * 0.3} y2={70 * 0.3} stroke="#F43F5E" strokeDasharray="3 3" opacity="0.5" />
              <line x1={PAD_L} x2={W - PAD_R} y1={70 * 0.7} y2={70 * 0.7} stroke="#10B981" strokeDasharray="3 3" opacity="0.5" />
              <path
                d={(() => {
                  const vals = fullIndicators.rsi.slice(offset);
                  let d = '';
                  let s = false;
                  vals.forEach((v, i) => {
                    if (v === null) {
                      s = false;
                      return;
                    }
                    const y = 6 + (1 - v / 100) * 58;
                    d += `${s ? 'L' : 'M'}${xOf(i).toFixed(1)},${y.toFixed(1)} `;
                    s = true;
                  });
                  return d;
                })()}
                fill="none"
                stroke="#D946EF"
                strokeWidth="1.6"
              />
              <text x={W - PAD_R + 6} y={24} fontSize="9" fontFamily="ui-monospace" fill="currentColor" className="text-slate-500">70</text>
              <text x={W - PAD_R + 6} y={52} fontSize="9" fontFamily="ui-monospace" fill="currentColor" className="text-slate-500">30</text>
            </svg>
          </div>
        )}

        {/* Optional MACD(12,26,9) Sub-Pane */}
        {!isCompare && showMacd && (
          <div className="mt-2 pt-2 border-t border-slate-200/80 dark:border-slate-800/80">
            <div className="flex items-center justify-between text-[10px] font-mono text-slate-600 dark:text-slate-400 mb-1">
              <span className="inline-flex items-center gap-1">
                <BarChart2 className="w-3 h-3 text-cyan-500" /> MACD (12, 26, 9)
              </span>
              <span className="font-bold text-cyan-700 dark:text-cyan-300">
                Hist: {fullIndicators.macd.hist[offset + activeIdx]?.toFixed(2) ?? '—'}
              </span>
            </div>
            <svg viewBox={`0 0 ${W} 76`} className="w-full h-[70px]" aria-label="MACD indicator chart">
              {(() => {
                const mSlice = fullIndicators.macd.macd.slice(offset);
                const sSlice = fullIndicators.macd.signal.slice(offset);
                const hSlice = fullIndicators.macd.hist.slice(offset);
                const allV = [...mSlice, ...sSlice, ...hSlice].filter((v): v is number => v !== null);
                const absMax = Math.max(0.01, ...allV.map((v) => Math.abs(v)));
                const yM = (v: number) => 38 - (v / absMax) * 30;
                const lineOf = (arr: (number | null)[]) => {
                  let d = '';
                  let s = false;
                  arr.forEach((v, i) => {
                    if (v === null) {
                      s = false;
                      return;
                    }
                    d += `${s ? 'L' : 'M'}${xOf(i).toFixed(1)},${yM(v).toFixed(1)} `;
                    s = true;
                  });
                  return d;
                };
                return (
                  <g>
                    <line x1={PAD_L} x2={W - PAD_R} y1={38} y2={38} stroke="currentColor" className="text-slate-400/50" />
                    {hSlice.map((v, i) => {
                      if (v === null) return null;
                      const y = yM(v);
                      return (
                        <rect
                          key={i}
                          x={xOf(i) - candleW / 2}
                          y={Math.min(38, y)}
                          width={candleW}
                          height={Math.max(1, Math.abs(y - 38))}
                          fill={v >= 0 ? '#10B981' : '#F43F5E'}
                          opacity="0.55"
                        />
                      );
                    })}
                    <path d={lineOf(mSlice)} fill="none" stroke="#06B6D4" strokeWidth="1.5" />
                    <path d={lineOf(sSlice)} fill="none" stroke="#F59E0B" strokeWidth="1.3" />
                  </g>
                );
              })()}
            </svg>
          </div>
        )}
      </div>

      {/* Legend Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-600 dark:text-slate-400">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <LineChart className="w-3.5 h-3.5 text-sky-500" />
            Pure SVG 60fps Engine · {bars.length} sessions
          </span>
          {asset.isLiveStream && (
            <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              LIVE STREAM
            </span>
          )}
        </div>
        <span>Hover or touch chart to inspect exact OHLCV levels</span>
      </div>
    </div>
  );
}
