import { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Download,
  Filter,
  PieChart,
  Plus,
  Search,
  Star,
  Trash2,
  TrendingDown,
  TrendingUp,
  Zap,
} from 'lucide-react';
import type {
  AssetClass,
  FearGreedPayload,
  FxRatesPayload,
  MarketAsset,
  PortfolioHolding,
} from '../../types/markets';
import {
  computeTechnicalSummary,
  formatCompact,
  formatPercent,
  formatPrice,
} from '../../utils/marketIndicators';
import { RangeSliderBar, SparklineSvg } from './SparklineSvg';

/* ── 1. Multi-Facet Market Screener (Never Empty By Default) ───────────────── */
interface ScreenerProps {
  assets: MarketAsset[];
  watchlist: string[];
  onToggleWatchlist: (sym: string) => void;
  onInspectAsset: (sym: string) => void;
}

export function MarketScreenerView({
  assets,
  watchlist,
  onToggleWatchlist,
  onInspectAsset,
}: ScreenerProps) {
  const [query, setQuery] = useState('');
  const [assetFilter, setAssetFilter] = useState<'all' | AssetClass>('all');
  const [sectorFilter, setSectorFilter] = useState<string>('all');
  const [perfFilter, setPerfFilter] = useState<'all' | 'gainers' | 'losers'>('all');
  const [signalFilter, setSignalFilter] = useState<'all' | 'buy' | 'neutral' | 'sell'>('all');
  const [sortBy, setSortBy] = useState<'changePct' | 'volume' | 'return1M' | 'rsi'>('changePct');
  const [sortDir, setSortDir] = useState<'desc' | 'asc'>('desc');

  const sectors = useMemo(
    () => Array.from(new Set(assets.map((a) => a.sector))).sort(),
    [assets]
  );

  const enriched = useMemo(
    () => assets.map((asset) => ({ asset, tech: computeTechnicalSummary(asset) })),
    [assets]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return enriched
      .filter(({ asset, tech }) => {
        if (assetFilter !== 'all' && asset.assetClass !== assetFilter) return false;
        if (sectorFilter !== 'all' && asset.sector !== sectorFilter) return false;
        if (perfFilter === 'gainers' && asset.changePct <= 0) return false;
        if (perfFilter === 'losers' && asset.changePct >= 0) return false;
        if (signalFilter === 'buy' && !tech.rating.includes('Buy')) return false;
        if (signalFilter === 'sell' && !tech.rating.includes('Sell')) return false;
        if (signalFilter === 'neutral' && tech.rating !== 'Neutral') return false;
        if (
          q &&
          !asset.display.toLowerCase().includes(q) &&
          !asset.name.toLowerCase().includes(q) &&
          !asset.sector.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        const mul = sortDir === 'desc' ? -1 : 1;
        if (sortBy === 'changePct') return (a.asset.changePct - b.asset.changePct) * mul;
        if (sortBy === 'volume') return (a.asset.volume - b.asset.volume) * mul;
        if (sortBy === 'return1M') return ((a.tech.return1M ?? -999) - (b.tech.return1M ?? -999)) * mul;
        return ((a.tech.rsi14 ?? 50) - (b.tech.rsi14 ?? 50)) * mul;
      });
  }, [enriched, assetFilter, sectorFilter, perfFilter, signalFilter, query, sortBy, sortDir]);

  const toggleSort = (col: typeof sortBy) => {
    if (sortBy === col) setSortDir((d) => (d === 'desc' ? 'asc' : 'desc'));
    else {
      setSortBy(col);
      setSortDir('desc');
    }
  };

  return (
    <div className="space-y-5">
      {/* Filter Controls */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/80 dark:bg-[#080D1A]/85 p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300">
            <Filter className="w-4 h-4" /> Multi-Asset Quantitative Screener ({filtered.length} / {assets.length})
          </div>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setAssetFilter('all');
              setSectorFilter('all');
              setPerfFilter('all');
              setSignalFilter('all');
            }}
            className="text-xs font-mono text-slate-600 dark:text-slate-400 hover:text-sky-600 dark:hover:text-sky-300 transition"
          >
            Reset filters
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute start-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter ticker, name, sector..."
              className="w-full ps-8 pe-3 py-2 rounded-xl text-xs font-mono bg-slate-100/90 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-black dark:text-white focus:outline-none focus:border-sky-500"
            />
          </div>

          <select
            aria-label="Filter by asset class"
            value={assetFilter}
            onChange={(e) => setAssetFilter(e.target.value as 'all' | AssetClass)}
            className="px-3 py-2 rounded-xl text-xs font-mono bg-slate-100/90 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-black dark:text-white"
          >
            <option value="all">All Asset Classes</option>
            <option value="stock">Stocks</option>
            <option value="index">Indices</option>
            <option value="etf">Sector ETFs</option>
            <option value="crypto">Crypto (Live)</option>
            <option value="fx">Currencies (FX)</option>
            <option value="commodity">Commodities</option>
          </select>

          <select
            aria-label="Filter by sector"
            value={sectorFilter}
            onChange={(e) => setSectorFilter(e.target.value)}
            className="px-3 py-2 rounded-xl text-xs font-mono bg-slate-100/90 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-black dark:text-white"
          >
            <option value="all">All Sectors</option>
            {sectors.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          <select
            aria-label="Filter by daily direction"
            value={perfFilter}
            onChange={(e) => setPerfFilter(e.target.value as typeof perfFilter)}
            className="px-3 py-2 rounded-xl text-xs font-mono bg-slate-100/90 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-black dark:text-white"
          >
            <option value="all">All Movers</option>
            <option value="gainers">Daily Gainers (&gt;0%)</option>
            <option value="losers">Daily Losers (&lt;0%)</option>
          </select>

          <select
            aria-label="Filter by technical signal"
            value={signalFilter}
            onChange={(e) => setSignalFilter(e.target.value as typeof signalFilter)}
            className="px-3 py-2 rounded-xl text-xs font-mono bg-slate-100/90 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-black dark:text-white"
          >
            <option value="all">All Tech Signals</option>
            <option value="buy">Bullish (Buy / Strong Buy)</option>
            <option value="neutral">Neutral</option>
            <option value="sell">Bearish (Sell / Strong Sell)</option>
          </select>
        </div>
      </div>

      {/* Screener Table */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/80 dark:bg-[#080D1A]/85 overflow-x-auto">
        <table className="w-full text-start border-collapse min-w-[820px]">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-mono uppercase tracking-wider text-slate-600 dark:text-slate-400">
              <th className="py-3 px-4 text-start">Asset</th>
              <th className="py-3 px-3 text-end">Price</th>
              <th className="py-3 px-3 text-end">
                <button type="button" onClick={() => toggleSort('changePct')} className="hover:text-sky-500">
                  Day % {sortBy === 'changePct' ? (sortDir === 'desc' ? '↓' : '↑') : ''}
                </button>
              </th>
              <th className="py-3 px-3 text-end">
                <button type="button" onClick={() => toggleSort('return1M')} className="hover:text-sky-500">
                  1M % {sortBy === 'return1M' ? (sortDir === 'desc' ? '↓' : '↑') : ''}
                </button>
              </th>
              <th className="py-3 px-3 text-end">
                <button type="button" onClick={() => toggleSort('rsi')} className="hover:text-sky-500">
                  RSI(14) {sortBy === 'rsi' ? (sortDir === 'desc' ? '↓' : '↑') : ''}
                </button>
              </th>
              <th className="py-3 px-3 text-center">Signal</th>
              <th className="py-3 px-3 text-start w-40">52W Position</th>
              <th className="py-3 px-3 text-end">
                <button type="button" onClick={() => toggleSort('volume')} className="hover:text-sky-500">
                  Volume {sortBy === 'volume' ? (sortDir === 'desc' ? '↓' : '↑') : ''}
                </button>
              </th>
              <th className="py-3 px-4 text-center">Trend</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70 text-xs">
            {filtered.map(({ asset, tech }) => {
              const watched = watchlist.includes(asset.symbol);
              const up = asset.changePct >= 0;
              const signalColor = tech.rating.includes('Buy')
                ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-500/30'
                : tech.rating.includes('Sell')
                  ? 'bg-rose-500/15 text-rose-800 dark:text-rose-300 border-rose-500/30'
                  : 'bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700';

              return (
                <tr
                  key={asset.symbol}
                  onClick={() => onInspectAsset(asset.symbol)}
                  className="hover:bg-sky-500/[0.06] cursor-pointer transition"
                >
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleWatchlist(asset.symbol);
                        }}
                        aria-label={`Toggle ${asset.display} in watchlist`}
                        className="p-1 rounded hover:bg-slate-200/70 dark:hover:bg-slate-800"
                      >
                        <Star className={`w-3.5 h-3.5 ${watched ? 'fill-amber-400 text-amber-400' : 'text-slate-400'}`} />
                      </button>
                      <div>
                        <div className="font-mono font-bold text-black dark:text-white flex items-center gap-1.5">
                          {asset.display}
                          {asset.isLiveStream && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />}
                        </div>
                        <div className="text-[11px] text-slate-600 dark:text-slate-400 truncate max-w-[180px]">
                          {asset.name}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-3 text-end font-mono font-bold text-black dark:text-white">
                    {formatPrice(asset.price, asset.assetClass, asset.currency)}
                  </td>
                  <td className={`py-3 px-3 text-end font-mono font-bold ${up ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>
                    {formatPercent(asset.changePct)}
                  </td>
                  <td className={`py-3 px-3 text-end font-mono ${(tech.return1M ?? 0) >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>
                    {formatPercent(tech.return1M)}
                  </td>
                  <td className="py-3 px-3 text-end font-mono text-slate-800 dark:text-slate-200">
                    {tech.rsi14 !== null ? tech.rsi14.toFixed(1) : '—'}
                  </td>
                  <td className="py-3 px-3 text-center">
                    <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border ${signalColor}`}>
                      {tech.rating}
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    <RangeSliderBar
                      low={asset.low52w}
                      high={asset.high52w}
                      current={asset.price}
                      lowLabel={formatPrice(asset.low52w, asset.assetClass, asset.currency)}
                      highLabel={formatPrice(asset.high52w, asset.assetClass, asset.currency)}
                    />
                  </td>
                  <td className="py-3 px-3 text-end font-mono text-slate-700 dark:text-slate-300">
                    {formatCompact(asset.volume)}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex justify-center">
                      <SparklineSvg values={asset.spark} positive={up} width={64} height={22} />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ── 2. Real-Time Crypto Hub ───────────────────────────────────────────────── */
interface CryptoHubProps {
  assets: MarketAsset[];
  fearGreed: FearGreedPayload | null;
  wsConnected: boolean;
  onInspectAsset: (sym: string) => void;
}

export function CryptoHubView({ assets, fearGreed, wsConnected, onInspectAsset }: CryptoHubProps) {
  const cryptos = useMemo(() => assets.filter((a) => a.assetClass === 'crypto'), [assets]);
  const fngVal = fearGreed?.value ?? 50;
  const fngColor =
    fngVal <= 25 ? '#F43F5E' : fngVal <= 45 ? '#F97316' : fngVal <= 55 ? '#EAB308' : fngVal <= 75 ? '#10B981' : '#059669';

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Live Stream Header Card */}
        <div className="lg:col-span-8 rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/80 dark:bg-[#080D1A]/85 p-5 flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                <Zap className="w-4 h-4" /> 24/7 Digital Assets Live Feed
              </div>
              <h2 className="font-display font-bold text-2xl text-black dark:text-white mt-1">
                Real-Time Spot Crypto Stream
              </h2>
            </div>
            <span
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-mono font-bold border ${
                wsConnected
                  ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-500/30'
                  : 'bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${wsConnected ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
              {wsConnected ? 'WebSocket Live Ticks' : 'Snapshot Active'}
            </span>
          </div>
          <p className="text-sm text-slate-700 dark:text-slate-300">
            Zero-latency browser-direct Binance spot WebSocket ticks paired with 365-day OHLCV technical analytics. Click any coin to launch full Candlestick, RSI, MACD, and Compare charts.
          </p>
        </div>

        {/* Fear & Greed Radial SVG Gauge */}
        <div className="lg:col-span-4 rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/80 dark:bg-[#080D1A]/85 p-5 flex items-center justify-between gap-4">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-wider text-slate-600 dark:text-slate-400">
              Crypto Sentiment Index
            </div>
            <div className="font-display font-bold text-2xl text-black dark:text-white mt-1">
              {fearGreed?.classification || 'Neutral'}
            </div>
            <div className="text-xs font-mono text-slate-600 dark:text-slate-400 mt-1">
              7D Range:{' '}
              {fearGreed?.history?.length
                ? `${Math.min(...fearGreed.history.map((h) => h.value))} – ${Math.max(...fearGreed.history.map((h) => h.value))}`
                : '—'}
            </div>
          </div>
          <svg viewBox="0 0 110 70" width="110" height="70" aria-label={`Fear and Greed ${fngVal}`}>
            <path d="M 12 60 A 43 43 0 0 1 98 60" fill="none" stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeWidth="10" strokeLinecap="round" />
            <path
              d="M 12 60 A 43 43 0 0 1 98 60"
              fill="none"
              stroke={fngColor}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={`${(fngVal / 100) * 135} 140`}
            />
            <text x="55" y="56" textAnchor="middle" fontSize="22" fontWeight="800" fontFamily="ui-monospace, monospace" fill="currentColor" className="text-black dark:text-white">
              {fngVal}
            </text>
          </svg>
        </div>
      </div>

      {/* Crypto Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {cryptos.map((coin) => {
          const up = coin.changePct >= 0;
          const tech = computeTechnicalSummary(coin);
          return (
            <button
              key={coin.symbol}
              type="button"
              onClick={() => onInspectAsset(coin.symbol)}
              className="text-start rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/85 dark:bg-[#080D1A]/85 hover:border-sky-500/60 p-4 space-y-3 transition group"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-mono font-bold text-sm text-black dark:text-white flex items-center gap-1.5">
                    {coin.display}
                    {coin.isLiveStream && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />}
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-400">{coin.name}</div>
                </div>
                <span
                  className={`inline-flex items-center gap-0.5 text-xs font-mono font-bold px-2 py-0.5 rounded-full ${
                    up
                      ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300'
                      : 'bg-rose-500/15 text-rose-800 dark:text-rose-300'
                  }`}
                >
                  {up ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                  {formatPercent(coin.changePct)}
                </span>
              </div>

              <div className="flex items-end justify-between gap-2">
                <div>
                  <div className="font-mono font-bold text-lg text-black dark:text-white">
                    {formatPrice(coin.price, 'crypto', 'USD')}
                  </div>
                  <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    1M: {formatPercent(tech.return1M)}
                  </div>
                </div>
                <SparklineSvg values={coin.spark} positive={up} width={72} height={28} />
              </div>

              <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800/70 flex items-center justify-between text-[11px] font-mono text-slate-600 dark:text-slate-400">
                <span>RSI {tech.rsi14?.toFixed(0) ?? '—'}</span>
                <span className="font-semibold text-sky-700 dark:text-sky-300 group-hover:underline">Open Chart →</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ── 3. Live FX & Currency Converter (USD / EUR / MAD / AED / SAR / BTC) ───── */
interface FxConverterProps {
  fx: FxRatesPayload | null;
  assets: MarketAsset[];
  onInspectAsset: (sym: string) => void;
}

const CURRENCY_LABELS: Record<string, string> = {
  USD: 'US Dollar ($)',
  EUR: 'Euro (€)',
  MAD: 'Moroccan Dirham (MAD)',
  GBP: 'British Pound (£)',
  AED: 'UAE Dirham (AED)',
  SAR: 'Saudi Riyal (SAR)',
  CHF: 'Swiss Franc (CHF)',
  CAD: 'Canadian Dollar (CAD)',
  AUD: 'Australian Dollar (AUD)',
  JPY: 'Japanese Yen (¥)',
  CNY: 'Chinese Yuan (¥)',
  INR: 'Indian Rupee (₹)',
  TRY: 'Turkish Lira (TRY)',
  BTC: 'Bitcoin (BTC)',
  ETH: 'Ethereum (ETH)',
};

export function FxConverterView({ fx, assets, onInspectAsset }: FxConverterProps) {
  const [amount, setAmount] = useState('1000');
  const [fromCurr, setFromCurr] = useState('USD');
  const [toCurr, setToCurr] = useState('MAD');

  const fxPairs = useMemo(() => assets.filter((a) => a.assetClass === 'fx'), [assets]);
  const btcPrice = useMemo(() => assets.find((a) => a.symbol === 'BTC-USD')?.price || 0, [assets]);
  const ethPrice = useMemo(() => assets.find((a) => a.symbol === 'ETH-USD')?.price || 0, [assets]);

  const usdPerUnit = useMemo(() => {
    const map: Record<string, number> = { USD: 1 };
    const rates = fx?.rates || { EUR: 0.92, MAD: 10.0, GBP: 0.79, JPY: 155, AED: 3.6725, SAR: 3.75 };
    for (const [k, perUsd] of Object.entries(rates)) {
      if (perUsd > 0) map[k] = 1 / perUsd;
    }
    if (btcPrice > 0) map.BTC = btcPrice;
    if (ethPrice > 0) map.ETH = ethPrice;
    return map;
  }, [fx, btcPrice, ethPrice]);

  const currencies = Object.keys(CURRENCY_LABELS).filter((c) => usdPerUnit[c]);
  const numAmount = Math.max(0, parseFloat(amount) || 0);
  const unitRate = (usdPerUnit[fromCurr] || 1) / (usdPerUnit[toCurr] || 1);
  const converted = numAmount * unitRate;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Dual Currency Converter */}
      <div className="lg:col-span-5 rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/85 dark:bg-[#080D1A]/85 p-5 space-y-5">
        <div>
          <div className="text-xs font-mono font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300">
            Live Global FX & Crypto Converter
          </div>
          <h2 className="font-display font-bold text-2xl text-black dark:text-white mt-1">
            Instant Currency Exchange
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Zero-fee mid-market rates via Open ER-API + live BTC/ETH spot streams.
          </p>
        </div>

        <div className="space-y-3">
          <div className="space-y-1.5">
            <label className="text-xs font-mono text-slate-600 dark:text-slate-400">Amount</label>
            <input
              type="number"
              min="0"
              step="any"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-4 py-3 rounded-xl font-mono text-lg font-bold bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-black dark:text-white focus:outline-none focus:border-sky-500"
            />
          </div>

          <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-2">
            <div className="space-y-1">
              <label className="text-xs font-mono text-slate-600 dark:text-slate-400">From</label>
              <select
                value={fromCurr}
                onChange={(e) => setFromCurr(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl text-xs font-mono font-bold bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-black dark:text-white"
              >
                {currencies.map((c) => (
                  <option key={c} value={c}>{c} — {CURRENCY_LABELS[c]}</option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => {
                setFromCurr(toCurr);
                setToCurr(fromCurr);
              }}
              aria-label="Swap currencies"
              className="p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 hover:border-sky-500 text-sky-600 dark:text-sky-400 transition"
            >
              <ArrowLeftRight className="w-4 h-4" />
            </button>

            <div className="space-y-1">
              <label className="text-xs font-mono text-slate-600 dark:text-slate-400">To</label>
              <select
                value={toCurr}
                onChange={(e) => setToCurr(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl text-xs font-mono font-bold bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-black dark:text-white"
              >
                {currencies.map((c) => (
                  <option key={c} value={c}>{c} — {CURRENCY_LABELS[c]}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Conversion Result Box */}
        <div className="rounded-xl bg-sky-500/10 border border-sky-500/30 p-4 space-y-1">
          <div className="text-xs font-mono text-slate-700 dark:text-slate-300">
            {numAmount.toLocaleString('en-US')} {fromCurr} =
          </div>
          <div className="font-mono font-bold text-2xl sm:text-3xl text-black dark:text-white break-all">
            {converted.toLocaleString('en-US', {
              minimumFractionDigits: toCurr === 'BTC' || toCurr === 'ETH' ? 6 : 2,
              maximumFractionDigits: toCurr === 'BTC' || toCurr === 'ETH' ? 6 : 4,
            })}{' '}
            <span className="text-sky-700 dark:text-sky-300">{toCurr}</span>
          </div>
          <div className="text-[11px] font-mono text-slate-600 dark:text-slate-400 pt-1">
            1 {fromCurr} = {unitRate.toFixed(unitRate < 0.01 ? 6 : 4)} {toCurr}
          </div>
        </div>

        {/* Quick Preset Chips */}
        <div className="flex flex-wrap gap-2">
          {[
            ['USD', 'MAD'],
            ['EUR', 'MAD'],
            ['EUR', 'USD'],
            ['GBP', 'USD'],
            ['USD', 'AED'],
            ['BTC', 'USD'],
          ].map(([f, t]) => (
            <button
              key={`${f}-${t}`}
              type="button"
              onClick={() => {
                setFromCurr(f);
                setToCurr(t);
              }}
              className="px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-sky-500 hover:text-sky-600 dark:hover:text-sky-300 transition"
            >
              {f}/{t}
            </button>
          ))}
        </div>
      </div>

      {/* Live FX Pairs Matrix */}
      <div className="lg:col-span-7 rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/85 dark:bg-[#080D1A]/85 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-bold text-lg text-black dark:text-white">
            Major Global & MENA FX Pairs
          </h3>
          <span className="text-[11px] font-mono text-slate-600 dark:text-slate-400">
            Click any pair for 1Y chart
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {fxPairs.map((pair) => {
            const up = pair.changePct >= 0;
            return (
              <button
                key={pair.symbol}
                type="button"
                onClick={() => onInspectAsset(pair.symbol)}
                className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200/90 dark:border-slate-800 hover:border-sky-500/60 bg-slate-50/70 dark:bg-slate-900/50 transition text-start"
              >
                <div>
                  <div className="font-mono font-bold text-sm text-black dark:text-white flex items-center gap-1.5">
                    {pair.display}
                    {pair.isLiveStream && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />}
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-400">{pair.name}</div>
                </div>
                <div className="flex items-center gap-3">
                  <SparklineSvg values={pair.spark} positive={up} width={54} height={22} />
                  <div className="text-end font-mono">
                    <div className="font-bold text-sm text-black dark:text-white">
                      {formatPrice(pair.price, 'fx', pair.currency)}
                    </div>
                    <div className={`text-[11px] font-bold ${up ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>
                      {formatPercent(pair.changePct)}
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ── 4. 100% Local-First Private Portfolio Simulator (localStorage) ────────── */
interface PortfolioProps {
  assets: MarketAsset[];
  holdings: PortfolioHolding[];
  onAddHolding: (h: Omit<PortfolioHolding, 'id' | 'addedAt'>) => void;
  onRemoveHolding: (id: string) => void;
  onInspectAsset: (sym: string) => void;
}

const DONUT_COLORS = ['#0EA5E9', '#10B981', '#F59E0B', '#A855F7', '#F43F5E', '#06B6D4', '#84CC16'];

export function PortfolioTrackerView({
  assets,
  holdings,
  onAddHolding,
  onRemoveHolding,
  onInspectAsset,
}: PortfolioProps) {
  const [symbol, setSymbol] = useState('NVDA');
  const [quantity, setQuantity] = useState('10');
  const [avgCost, setAvgCost] = useState('');

  const assetMap = useMemo(() => new Map(assets.map((a) => [a.symbol, a])), [assets]);

  const rows = useMemo(() => {
    return holdings.map((h) => {
      const a = assetMap.get(h.symbol);
      const livePrice = a?.price ?? h.avgCost;
      const costBasis = h.quantity * h.avgCost;
      const value = h.quantity * livePrice;
      const pnl = value - costBasis;
      const pnlPct = costBasis > 0 ? (pnl / costBasis) * 100 : 0;
      return { holding: h, asset: a, livePrice, costBasis, value, pnl, pnlPct };
    });
  }, [holdings, assetMap]);

  const totals = useMemo(() => {
    const totalCost = rows.reduce((s, r) => s + r.costBasis, 0);
    const totalVal = rows.reduce((s, r) => s + r.value, 0);
    const totalPnl = totalVal - totalCost;
    const totalPct = totalCost > 0 ? (totalPnl / totalCost) * 100 : 0;
    return { totalCost, totalVal, totalPnl, totalPct };
  }, [rows]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = parseFloat(quantity);
    const a = assetMap.get(symbol);
    const cost = avgCost.trim() ? parseFloat(avgCost) : a?.price ?? 0;
    if (!Number.isFinite(q) || q <= 0 || !Number.isFinite(cost) || cost <= 0) return;
    onAddHolding({ symbol, quantity: q, avgCost: cost });
    setAvgCost('');
  };

  const exportPortfolioCsv = () => {
    const header = 'Symbol,Name,Quantity,AvgCost,CurrentPrice,MarketValue,PnL,PnLPct\n';
    const body = rows
      .map(
        (r) =>
          `${r.holding.symbol},"${r.asset?.name || r.holding.symbol}",${r.holding.quantity},${r.holding.avgCost},${r.livePrice},${r.value.toFixed(2)},${r.pnl.toFixed(2)},${r.pnlPct.toFixed(2)}%`
      )
      .join('\n');
    const blob = new Blob([header + body], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'kronvex-local-portfolio.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* KPI Banner + Add Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/85 dark:bg-[#080D1A]/85 p-5 flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                100% Local-First · Stored Only In Your Browser (Zero Login)
              </div>
              <h2 className="font-display font-bold text-3xl text-black dark:text-white mt-1">
                ${totals.totalVal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </h2>
            </div>
            {rows.length > 0 && (
              <button
                type="button"
                onClick={exportPortfolioCsv}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-sky-500 transition"
              >
                <Download className="w-3.5 h-3.5" /> Export CSV
              </button>
            )}
          </div>

          <div className="grid grid-cols-3 gap-4 pt-3 border-t border-slate-200/70 dark:border-slate-800/70 font-mono">
            <div>
              <div className="text-[11px] text-slate-600 dark:text-slate-400">Cost Basis</div>
              <div className="font-bold text-sm text-black dark:text-white">
                ${totals.totalCost.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-600 dark:text-slate-400">Unrealized P&amp;L</div>
              <div className={`font-bold text-sm ${totals.totalPnl >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>
                {totals.totalPnl >= 0 ? '+' : ''}${totals.totalPnl.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-600 dark:text-slate-400">Total Return</div>
              <div className={`font-bold text-sm ${totals.totalPct >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>
                {formatPercent(totals.totalPct)}
              </div>
            </div>
          </div>
        </div>

        {/* Add Position Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/85 dark:bg-[#080D1A]/85 p-5 space-y-3"
        >
          <div className="text-xs font-mono font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300">
            Add Holding To Local Portfolio
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <select
              aria-label="Select asset symbol"
              value={symbol}
              onChange={(e) => setSymbol(e.target.value)}
              className="px-3 py-2 rounded-xl text-xs font-mono bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-black dark:text-white"
            >
              {assets
                .filter((a) => a.assetClass === 'stock' || a.assetClass === 'crypto' || a.assetClass === 'etf')
                .map((a) => (
                  <option key={a.symbol} value={a.symbol}>
                    {a.display} ({a.price})
                  </option>
                ))}
            </select>
            <input
              type="number"
              min="0.0001"
              step="any"
              required
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="Qty (e.g. 10)"
              className="px-3 py-2 rounded-xl text-xs font-mono bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-black dark:text-white"
            />
            <input
              type="number"
              min="0.0001"
              step="any"
              value={avgCost}
              onChange={(e) => setAvgCost(e.target.value)}
              placeholder={`Cost (default ${assetMap.get(symbol)?.price ?? ''})`}
              className="px-3 py-2 rounded-xl text-xs font-mono bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-black dark:text-white"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-mono font-bold text-xs inline-flex items-center justify-center gap-1.5 transition"
          >
            <Plus className="w-4 h-4" /> Add Position
          </button>
        </form>
      </div>

      {/* Allocation Donut + Positions Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-4 rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/85 dark:bg-[#080D1A]/85 p-5 flex flex-col items-center justify-center gap-4">
          <div className="w-full flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            <PieChart className="w-4 h-4 text-sky-500" /> Allocation Breakdown
          </div>
          {rows.length === 0 ? (
            <p className="text-xs text-slate-500 py-8">Add your first holding to visualize allocation.</p>
          ) : (
            <>
              <svg viewBox="0 0 160 160" width="160" height="160" aria-label="Portfolio allocation chart">
                {(() => {
                  const r = 56;
                  const circ = 2 * Math.PI * r;
                  let acc = 0;
                  return rows.map((row, idx) => {
                    const share = totals.totalVal > 0 ? row.value / totals.totalVal : 0;
                    const len = share * circ;
                    const offset = -acc * circ;
                    acc += share;
                    return (
                      <circle
                        key={row.holding.id}
                        cx="80"
                        cy="80"
                        r={r}
                        fill="none"
                        stroke={DONUT_COLORS[idx % DONUT_COLORS.length]}
                        strokeWidth="22"
                        strokeDasharray={`${len} ${circ - len}`}
                        strokeDashoffset={offset}
                        transform="rotate(-90 80 80)"
                      />
                    );
                  });
                })()}
                <text x="80" y="77" textAnchor="middle" fontSize="11" fontFamily="ui-monospace" fill="currentColor" className="text-slate-500">
                  POSITIONS
                </text>
                <text x="80" y="96" textAnchor="middle" fontSize="18" fontWeight="800" fontFamily="ui-monospace" fill="currentColor" className="text-black dark:text-white">
                  {rows.length}
                </text>
              </svg>
              <div className="w-full space-y-1.5 text-xs font-mono">
                {rows.map((row, idx) => {
                  const pct = totals.totalVal > 0 ? (row.value / totals.totalVal) * 100 : 0;
                  return (
                    <div key={row.holding.id} className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-2 text-slate-800 dark:text-slate-200">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ background: DONUT_COLORS[idx % DONUT_COLORS.length] }} />
                        {row.asset?.display || row.holding.symbol}
                      </span>
                      <span className="font-bold text-black dark:text-white">{pct.toFixed(1)}%</span>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>

        <div className="lg:col-span-8 rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/85 dark:bg-[#080D1A]/85 overflow-x-auto">
          <table className="w-full text-start border-collapse min-w-[600px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-mono uppercase tracking-wider text-slate-600 dark:text-slate-400">
                <th className="py-3 px-4 text-start">Asset</th>
                <th className="py-3 px-3 text-end">Qty</th>
                <th className="py-3 px-3 text-end">Avg Cost</th>
                <th className="py-3 px-3 text-end">Live Price</th>
                <th className="py-3 px-3 text-end">Value</th>
                <th className="py-3 px-3 text-end">P&amp;L</th>
                <th className="py-3 px-4 text-center">Remove</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70 text-xs font-mono">
              {rows.map((r) => (
                <tr key={r.holding.id} className="hover:bg-sky-500/[0.05] transition">
                  <td className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => onInspectAsset(r.holding.symbol)}
                      className="text-start hover:text-sky-600 dark:hover:text-sky-300"
                    >
                      <div className="font-bold text-black dark:text-white">{r.asset?.display || r.holding.symbol}</div>
                      <div className="text-[11px] font-sans text-slate-600 dark:text-slate-400">{r.asset?.name}</div>
                    </button>
                  </td>
                  <td className="py-3 px-3 text-end text-black dark:text-white">{r.holding.quantity}</td>
                  <td className="py-3 px-3 text-end text-slate-700 dark:text-slate-300">${r.holding.avgCost.toFixed(2)}</td>
                  <td className="py-3 px-3 text-end font-bold text-black dark:text-white">${r.livePrice.toFixed(2)}</td>
                  <td className="py-3 px-3 text-end font-bold text-black dark:text-white">
                    ${r.value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>
                  <td className={`py-3 px-3 text-end font-bold ${r.pnl >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>
                    {r.pnl >= 0 ? '+' : ''}${r.pnl.toFixed(2)} ({formatPercent(r.pnlPct)})
                  </td>
                  <td className="py-3 px-4 text-center">
                    <button
                      type="button"
                      onClick={() => onRemoveHolding(r.holding.id)}
                      aria-label={`Remove ${r.holding.symbol}`}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-500/10 transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
