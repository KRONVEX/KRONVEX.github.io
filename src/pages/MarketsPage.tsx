import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  Briefcase,
  Calendar,
  Check,
  Coins,
  Cpu,
  Download,
  ExternalLink,
  Filter,
  Globe,
  Newspaper,
  Search,
  Share2,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { useLiveMarkets } from '../hooks/useLiveMarkets';
import type { MarketAsset, MarketsWorkspaceTab, PortfolioHolding } from '../types/markets';
import {
  computeTechnicalSummary,
  exportOhlcvCsv,
  formatCompact,
  formatPercent,
  formatPrice,
} from '../utils/marketIndicators';
import { ASSET_PROFILES, UPCOMING_EARNINGS } from '../data/marketsProfiles';
import { ProMarketChart } from '../components/markets/ProMarketChart';
import { NewsThumbnail, RangeSliderBar, SparklineSvg } from '../components/markets/SparklineSvg';
import {
  CryptoHubView,
  FxConverterView,
  MarketScreenerView,
  PortfolioTrackerView,
} from '../components/markets/MarketsSubViews';

type RibbonTab = 'us' | 'europe' | 'asia' | 'ai' | 'crypto' | 'fx' | 'commodities';
type RailMode =
  | 'watchlist'
  | 'ai'
  | 'gainers'
  | 'losers'
  | 'active'
  | 'indices'
  | 'crypto'
  | 'fx'
  | 'commodities';
type DetailTab = 'overview' | 'technicals' | 'financials' | 'historical' | 'news';

const WATCHLIST_KEY = 'kronvex-markets-watchlist-v1';
const PORTFOLIO_KEY = 'kronvex-markets-portfolio-v1';
const DEFAULT_WATCHLIST = ['NVDA', 'AAPL', 'MSFT', '^GSPC', '^FCHI', 'BTC-USD', 'ETH-USD', 'GC=F', 'USDMAD=X'];
const DEFAULT_PORTFOLIO: PortfolioHolding[] = [
  { id: 'seed-nvda', symbol: 'NVDA', quantity: 10, avgCost: 128.5, addedAt: '2026-10-01' },
  { id: 'seed-msft', symbol: 'MSFT', quantity: 5, avgCost: 418.0, addedAt: '2026-10-01' },
  { id: 'seed-btc', symbol: 'BTC-USD', quantity: 0.15, avgCost: 46500, addedAt: '2026-10-01' },
];

const RIBBON_TABS: { id: RibbonTab; label: string }[] = [
  { id: 'us', label: 'US' },
  { id: 'europe', label: 'Europe' },
  { id: 'asia', label: 'Asia' },
  { id: 'ai', label: 'AI & Chips' },
  { id: 'crypto', label: 'Crypto' },
  { id: 'fx', label: 'Currencies' },
  { id: 'commodities', label: 'Commodities' },
];

const WORKSPACE_TABS: { id: MarketsWorkspaceTab; label: string; icon: typeof Activity }[] = [
  { id: 'terminal', label: 'Terminal', icon: Activity },
  { id: 'screener', label: 'Screener', icon: Filter },
  { id: 'crypto', label: 'Crypto Hub', icon: Coins },
  { id: 'fx', label: 'FX & Converter', icon: Globe },
  { id: 'portfolio', label: 'Portfolio', icon: Briefcase },
  { id: 'news', label: 'News', icon: Newspaper },
];

export function MarketsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { loading, error, syncedAt, assets, fx, fearGreed, news, wsConnected } = useLiveMarkets();

  const [workspaceTab, setWorkspaceTab] = useState<MarketsWorkspaceTab>(() => {
    const t = searchParams.get('tab') as MarketsWorkspaceTab | null;
    return t && ['terminal', 'screener', 'crypto', 'fx', 'portfolio', 'news'].includes(t) ? t : 'terminal';
  });
  const [ribbonTab, setRibbonTab] = useState<RibbonTab>('us');
  const [railMode, setRailMode] = useState<RailMode>('watchlist');
  const [railQuery, setRailQuery] = useState('');
  const [detailTab, setDetailTab] = useState<DetailTab>('overview');
  const [selectedSymbol, setSelectedSymbol] = useState<string>(() => searchParams.get('symbol') || 'NVDA');
  const [compareSymbol, setCompareSymbol] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const [watchlist, setWatchlist] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(WATCHLIST_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage failure
    }
    return DEFAULT_WATCHLIST;
  });

  const [holdings, setHoldings] = useState<PortfolioHolding[]>(() => {
    try {
      const saved = localStorage.getItem(PORTFOLIO_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return DEFAULT_PORTFOLIO;
  });

  useEffect(() => {
    try {
      localStorage.setItem(WATCHLIST_KEY, JSON.stringify(watchlist));
    } catch {
      // ignore
    }
  }, [watchlist]);

  useEffect(() => {
    try {
      localStorage.setItem(PORTFOLIO_KEY, JSON.stringify(holdings));
    } catch {
      // ignore
    }
  }, [holdings]);

  useEffect(() => {
    document.title = 'KRONVEX Markets — Live Stocks, Crypto, FX & AI Terminal';
  }, []);

  const assetMap = useMemo(() => new Map(assets.map((a) => [a.symbol, a])), [assets]);

  const activeAsset: MarketAsset | null = useMemo(() => {
    return assetMap.get(selectedSymbol) || assetMap.get('NVDA') || assets[0] || null;
  }, [assetMap, selectedSymbol, assets]);

  const selectAsset = (sym: string, switchToTerminal = false) => {
    setSelectedSymbol(sym);
    setCompareSymbol(null);
    if (switchToTerminal) setWorkspaceTab('terminal');
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('symbol', sym);
      if (switchToTerminal) next.set('tab', 'terminal');
      return next;
    }, { replace: true });
  };

  const toggleWatchlist = (sym: string) => {
    setWatchlist((prev) => (prev.includes(sym) ? prev.filter((s) => s !== sym) : [sym, ...prev]));
  };

  const handleShare = () => {
    if (!activeAsset) return;
    const url = `${window.location.origin}/markets/?symbol=${encodeURIComponent(activeAsset.symbol)}`;
    navigator.clipboard?.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 1800);
  };

  const ribbonAssets = useMemo(() => {
    if (ribbonTab === 'ai') return assets.filter((a) => a.group === 'ai').slice(0, 6);
    if (ribbonTab === 'crypto') return assets.filter((a) => a.group === 'crypto').slice(0, 6);
    if (ribbonTab === 'fx') return assets.filter((a) => a.group === 'fx').slice(0, 6);
    return assets.filter((a) => a.group === ribbonTab).slice(0, 5);
  }, [assets, ribbonTab]);

  const tickerTapeItems = useMemo(() => {
    const picks = ['^GSPC', '^IXIC', '^FCHI', 'NVDA', 'AAPL', 'MSFT', 'BTC-USD', 'ETH-USD', 'SOL-USD', 'GC=F', 'EURUSD=X', 'USDMAD=X'];
    return picks.map((s) => assetMap.get(s)).filter((a): a is MarketAsset => Boolean(a));
  }, [assetMap]);

  const sectorEtfs = useMemo(() => assets.filter((a) => a.group === 'sectors'), [assets]);

  const railAssets = useMemo(() => {
    const q = railQuery.trim().toLowerCase();
    if (q) {
      return assets
        .filter(
          (a) =>
            a.display.toLowerCase().includes(q) ||
            a.name.toLowerCase().includes(q) ||
            a.symbol.toLowerCase().includes(q) ||
            a.sector.toLowerCase().includes(q)
        )
        .slice(0, 20);
    }

    switch (railMode) {
      case 'watchlist':
        return watchlist.map((s) => assetMap.get(s)).filter((a): a is MarketAsset => Boolean(a));
      case 'ai':
        return assets.filter((a) => a.group === 'ai');
      case 'gainers':
        return [...assets].sort((a, b) => b.changePct - a.changePct).slice(0, 12);
      case 'losers':
        return [...assets].sort((a, b) => a.changePct - b.changePct).slice(0, 12);
      case 'active':
        return [...assets].filter((a) => a.assetClass === 'stock').sort((a, b) => b.volume - a.volume).slice(0, 12);
      case 'indices':
        return assets.filter((a) => a.assetClass === 'index');
      case 'crypto':
        return assets.filter((a) => a.assetClass === 'crypto');
      case 'fx':
        return assets.filter((a) => a.assetClass === 'fx');
      case 'commodities':
        return assets.filter((a) => a.assetClass === 'commodity');
      default:
        return assets.slice(0, 12);
    }
  }, [assets, railMode, railQuery, watchlist, assetMap]);

  const activeTech = useMemo(() => (activeAsset ? computeTechnicalSummary(activeAsset) : null), [activeAsset]);
  const activeProfile = activeAsset ? ASSET_PROFILES[activeAsset.symbol] : undefined;

  const peerAssets = useMemo(() => {
    if (!activeAsset) return [];
    const peerSyms = activeProfile?.peers || [];
    const fromProfile = peerSyms.map((s) => assetMap.get(s)).filter((a): a is MarketAsset => Boolean(a));
    if (fromProfile.length >= 3) return fromProfile;
    return assets
      .filter((a) => a.symbol !== activeAsset.symbol && a.assetClass === activeAsset.assetClass)
      .slice(0, 5);
  }, [activeAsset, activeProfile, assetMap, assets]);

  const relevantNews = useMemo(() => {
    if (!activeAsset) return news;
    const key = activeAsset.display.toUpperCase();
    const matched = news.filter(
      (n) =>
        n.tickers.includes(key) ||
        n.title.toUpperCase().includes(key) ||
        n.title.toUpperCase().includes(activeAsset.name.split(' ')[0].toUpperCase())
    );
    return matched.length >= 3 ? matched : news;
  }, [news, activeAsset]);

  return (
    <div className="max-w-[1560px] mx-auto px-3 sm:px-6 lg:px-10 xl:px-12 py-6 sm:py-10 space-y-6">
      {/* 1. Persistent Live Market Ticker Strip */}
      {tickerTapeItems.length > 0 && (
        <div className="rounded-xl border border-slate-200/90 dark:border-slate-800/90 bg-white/80 dark:bg-[#070C18]/90 px-3 py-2 overflow-x-auto">
          <div className="flex items-center gap-4 min-w-max">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 pe-2 border-e border-slate-300 dark:border-slate-700">
              <span className={`w-2 h-2 rounded-full ${wsConnected ? 'bg-emerald-500 animate-pulse' : 'bg-sky-500'}`} />
              {wsConnected ? 'LIVE' : 'SYNCED'}
            </span>
            {tickerTapeItems.map((item) => {
              const up = item.changePct >= 0;
              return (
                <button
                  key={item.symbol}
                  type="button"
                  onClick={() => selectAsset(item.symbol, true)}
                  className="inline-flex items-center gap-2 text-xs font-mono hover:text-sky-600 dark:hover:text-sky-300 transition"
                >
                  <span className="font-bold text-black dark:text-white">{item.display}</span>
                  <span className="text-black dark:text-white">
                    {formatPrice(item.price, item.assetClass, item.currency)}
                  </span>
                  <span className={`font-bold ${up ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>
                    {formatPercent(item.changePct)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. Page Header + Workspace Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
            <BarChart3 className="w-4 h-4" /> KRONVEX MARKET INTELLIGENCE · ZERO ADS · ZERO TRACKING
          </div>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-black dark:text-white tracking-tight">
            KRONVEX Markets
          </h1>
          <p className="text-sm text-black dark:text-white max-w-2xl">
            Global equities, indices, AI semiconductors, 24/7 WebSocket crypto, live FX (including MAD), commodities, and client-side technical analysis — built clean-room at 60fps.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {syncedAt && (
            <span className="text-[11px] font-mono font-semibold px-2.5 py-1 rounded-full border border-slate-300 dark:border-slate-700 text-black dark:text-white">
              Snapshot: {syncedAt.slice(0, 16).replace('T', ' ')} UTC
            </span>
          )}
          <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800">
            {WORKSPACE_TABS.map((wt) => {
              const Icon = wt.icon;
              const active = workspaceTab === wt.id;
              return (
                <button
                  key={wt.id}
                  type="button"
                  onClick={() => {
                    setWorkspaceTab(wt.id);
                    setSearchParams((prev) => {
                      const next = new URLSearchParams(prev);
                      next.set('tab', wt.id);
                      return next;
                    }, { replace: true });
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold inline-flex items-center gap-1.5 transition ${
                    active
                      ? 'bg-sky-500 text-slate-950 shadow-xs'
                      : 'text-black dark:text-white hover:opacity-80'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {wt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3. 7-Tab Global Markets Ribbon */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/75 dark:bg-[#080D1A]/80 p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1">
            {RIBBON_TABS.map((rt) => (
              <button
                key={rt.id}
                type="button"
                onClick={() => setRibbonTab(rt.id)}
                className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition ${
                  ribbonTab === rt.id
                    ? 'bg-slate-950 dark:bg-white text-white dark:text-slate-950'
                    : 'text-black dark:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800'
                }`}
              >
                {rt.label}
              </button>
            ))}
          </div>
          {fearGreed && (
            <span className="text-[11px] font-mono font-semibold text-black dark:text-white">
              Sentiment: <strong className="text-black dark:text-white">{fearGreed.value}/100 ({fearGreed.classification})</strong>
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-2.5">
          {ribbonAssets.map((item) => {
            const up = item.changePct >= 0;
            const isSelected = activeAsset?.symbol === item.symbol && workspaceTab === 'terminal';
            return (
              <button
                key={item.symbol}
                type="button"
                onClick={() => selectAsset(item.symbol, true)}
                className={`text-start p-3 rounded-xl border transition flex flex-col justify-between gap-2 ${
                  isSelected
                    ? 'border-sky-500 bg-sky-500/10 ring-1 ring-sky-500/30'
                    : 'border-slate-200/90 dark:border-slate-800 bg-white/80 dark:bg-slate-900/50 hover:border-sky-500/50'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-mono font-bold text-xs text-black dark:text-white truncate flex items-center gap-1">
                      {item.display}
                      {item.isLiveStream && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />}
                    </div>
                    <div className="text-[10px] text-slate-900 dark:text-slate-100 truncate">{item.name}</div>
                  </div>
                  <SparklineSvg values={item.spark} positive={up} width={48} height={20} />
                </div>
                <div className="flex items-baseline justify-between gap-1 font-mono">
                  <span className="font-bold text-xs text-black dark:text-white">
                    {formatPrice(item.price, item.assetClass, item.currency)}
                  </span>
                  <span className={`text-[11px] font-bold ${up ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>
                    {formatPercent(item.changePct)}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Loading / Error State */}
      {loading && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center font-mono text-sm text-sky-700 dark:text-sky-300">
          Loading KRONVEX Market Intelligence dataset (82 global assets)...
        </div>
      )}

      {error && !loading && (
        <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 p-6 font-mono text-sm text-rose-700 dark:text-rose-300">
          Unable to load market snapshot: {error}
        </div>
      )}

      {/* 4. Active Workspace View */}
      {!loading && assets.length > 0 && workspaceTab === 'screener' && (
        <MarketScreenerView
          assets={assets}
          watchlist={watchlist}
          onToggleWatchlist={toggleWatchlist}
          onInspectAsset={(sym) => selectAsset(sym, true)}
        />
      )}

      {!loading && assets.length > 0 && workspaceTab === 'crypto' && (
        <CryptoHubView
          assets={assets}
          fearGreed={fearGreed}
          wsConnected={wsConnected}
          onInspectAsset={(sym) => selectAsset(sym, true)}
        />
      )}

      {!loading && assets.length > 0 && workspaceTab === 'fx' && (
        <FxConverterView
          fx={fx}
          assets={assets}
          onInspectAsset={(sym) => selectAsset(sym, true)}
        />
      )}

      {!loading && assets.length > 0 && workspaceTab === 'portfolio' && (
        <PortfolioTrackerView
          assets={assets}
          holdings={holdings}
          onAddHolding={(h) =>
            setHoldings((prev) => [
              ...prev,
              { ...h, id: `h-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, addedAt: new Date().toISOString().slice(0, 10) },
            ])
          }
          onRemoveHolding={(id) => setHoldings((prev) => prev.filter((x) => x.id !== id))}
          onInspectAsset={(sym) => selectAsset(sym, true)}
        />
      )}

      {/* Dedicated Market News & Earnings Hub Tab */}
      {!loading && assets.length > 0 && workspaceTab === 'news' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/85 dark:bg-[#080D1A]/85 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display font-bold text-2xl text-black dark:text-white inline-flex items-center gap-2">
                  <Newspaper className="w-5 h-5 text-sky-500" /> Global Financial Wire
                </h2>
                <p className="text-xs text-black dark:text-white mt-0.5">
                  Pure financial &amp; tech market headlines — zero ads, zero sponsored cards, zero clickbait.
                </p>
              </div>
              <span className="text-xs font-mono font-bold text-sky-700 dark:text-sky-300">
                {news.length} Live Dispatches
              </span>
            </div>
            <div className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
              {news.map((item, idx) => (
                <a
                  key={idx}
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-4 first:pt-0 last:pb-0 group flex flex-col sm:flex-row items-start gap-4"
                >
                  <NewsThumbnail
                    src={item.image}
                    alt={item.title}
                    source={item.source}
                    ticker={item.tickers[0]}
                    className="w-full sm:w-44 h-40 sm:h-28"
                  />
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-black dark:text-white">
                      <span className="font-bold text-sky-700 dark:text-sky-300">{item.source}</span>
                      <span>·</span>
                      <span>{item.publishedAt.slice(0, 16).replace('T', ' ')} UTC</span>
                      {item.tickers.map((tk) => (
                        <span
                          key={tk}
                          className="px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 text-[10px] font-bold text-black dark:text-white"
                        >
                          {tk}
                        </span>
                      ))}
                    </div>
                    <div className="font-semibold text-base text-black dark:text-white group-hover:text-sky-600 dark:group-hover:text-sky-300 transition flex items-start justify-between gap-2">
                      <span>{item.title}</span>
                      <ArrowUpRight className="w-4 h-4 shrink-0 mt-1" />
                    </div>
                    {item.summary && (
                      <p className="text-xs text-slate-900 dark:text-slate-100 leading-relaxed line-clamp-2">{item.summary}</p>
                    )}
                  </div>
                </a>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/85 dark:bg-[#080D1A]/85 p-5 space-y-4">
            <h2 className="font-display font-bold text-xl text-black dark:text-white inline-flex items-center gap-2">
              <Calendar className="w-5 h-5 text-emerald-500" /> Upcoming Earnings Radar
            </h2>
            <div className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
              {UPCOMING_EARNINGS.map((ev) => (
                <button
                  key={ev.symbol}
                  type="button"
                  onClick={() => selectAsset(ev.symbol, true)}
                  className="w-full py-3 flex items-center justify-between gap-2 text-start hover:bg-slate-100/70 dark:hover:bg-slate-800/40 rounded-lg px-2 transition"
                >
                  <div>
                    <div className="font-mono font-bold text-xs text-black dark:text-white">
                      {ev.symbol} · {ev.quarter}
                    </div>
                    <div className="text-xs text-slate-900 dark:text-slate-100">{ev.name}</div>
                  </div>
                  <div className="text-end font-mono">
                    <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400">Est. {ev.estEps}</div>
                    <div className="text-[11px] text-black dark:text-white">{ev.date}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 5. Flagship Master-Detail Terminal View */}
      {!loading && activeAsset && activeTech && workspaceTab === 'terminal' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Persistent Rail (Watchlist / 9-Mode Browser + 11 Equity Sectors) */}
          <aside className="lg:col-span-4 xl:col-span-3 space-y-5 lg:sticky lg:top-20">
            <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/85 dark:bg-[#080D1A]/85 p-3.5 space-y-3">
              {/* Instant Symbol Jump Search */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute start-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={railQuery}
                  onChange={(e) => setRailQuery(e.target.value)}
                  placeholder="Jump to NVDA, CAC 40, BTC, MAD..."
                  aria-label="Search market symbol"
                  className="w-full ps-8 pe-3 py-2 rounded-xl text-xs font-mono bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-black dark:text-white focus:outline-none focus:border-sky-500"
                />
              </div>

              {/* 9-Mode Selector */}
              <select
                aria-label="Market list view"
                value={railMode}
                onChange={(e) => setRailMode(e.target.value as RailMode)}
                className="w-full px-3 py-2 rounded-xl text-xs font-mono font-bold bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-black dark:text-white"
              >
                <option value="watchlist">★ My Watchlist ({watchlist.length})</option>
                <option value="ai">⚡ AI &amp; Semiconductors (10)</option>
                <option value="gainers">▲ Top Gainers Today</option>
                <option value="losers">▼ Top Losers Today</option>
                <option value="active">🔥 Most Active Stocks</option>
                <option value="indices">🌐 Global Indices (15)</option>
                <option value="crypto">₿ Crypto Live (10)</option>
                <option value="fx">💱 Currencies &amp; MAD (10)</option>
                <option value="commodities">🪙 Gold, Silver &amp; Oil (5)</option>
              </select>

              {/* Sparkline Watchlist Rows */}
              <div className="max-h-[420px] overflow-y-auto divide-y divide-slate-200/70 dark:divide-slate-800/70 -mx-1 px-1">
                {railAssets.map((item) => {
                  const up = item.changePct >= 0;
                  const selected = item.symbol === activeAsset.symbol;
                  const watched = watchlist.includes(item.symbol);
                  return (
                    <div
                      key={item.symbol}
                      onClick={() => selectAsset(item.symbol)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') selectAsset(item.symbol);
                      }}
                      className={`py-2.5 px-2 rounded-xl flex items-center justify-between gap-2 cursor-pointer transition ${
                        selected ? 'bg-sky-500/15' : 'hover:bg-slate-100/80 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleWatchlist(item.symbol);
                          }}
                          aria-label={`Watchlist ${item.display}`}
                          className="shrink-0"
                        >
                          <Star className={`w-3.5 h-3.5 ${watched ? 'fill-amber-400 text-amber-400' : 'text-slate-400'}`} />
                        </button>
                        <div className="min-w-0">
                          <div className="font-mono font-bold text-xs text-black dark:text-white truncate flex items-center gap-1">
                            {item.display}
                            {item.isLiveStream && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />}
                          </div>
                          <div className="text-[10px] text-slate-900 dark:text-slate-100 truncate">{item.name}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <SparklineSvg values={item.spark} positive={up} width={44} height={18} />
                        <div className="text-end font-mono min-w-[60px]">
                          <div className="font-bold text-[11px] text-black dark:text-white">
                            {formatPrice(item.price, item.assetClass, item.currency)}
                          </div>
                          <div className={`text-[10px] font-bold ${up ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>
                            {formatPercent(item.changePct)}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 11 US Equity Sectors Pulse */}
            {sectorEtfs.length > 0 && (
              <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/85 dark:bg-[#080D1A]/85 p-3.5 space-y-2.5">
                <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-black dark:text-white">
                  11 Equity Sectors (SPDR)
                </div>
                <div className="space-y-1.5">
                  {sectorEtfs.map((sec) => {
                    const up = sec.changePct >= 0;
                    return (
                      <button
                        key={sec.symbol}
                        type="button"
                        onClick={() => selectAsset(sec.symbol)}
                        className="w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/60 text-xs transition"
                      >
                        <span className="text-black dark:text-white truncate text-start">
                          {sec.sector}
                        </span>
                        <div className="flex items-center gap-2 shrink-0">
                          <SparklineSvg values={sec.spark} positive={up} width={36} height={14} />
                          <span className={`font-mono font-bold text-[11px] min-w-[52px] text-end ${up ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>
                            {formatPercent(sec.changePct)}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </aside>

          {/* Right Main Asset Deep-Dive Workspace */}
          <div className="lg:col-span-8 xl:col-span-9 space-y-5 min-w-0">
            {/* Hero Quote Header */}
            <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/85 dark:bg-[#080D1A]/85 p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-black dark:text-white">
                    <span className="px-2 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 font-bold text-black dark:text-white">
                      {activeAsset.display}
                    </span>
                    <span>{activeAsset.exchange}</span>
                    <span>·</span>
                    <span>{activeAsset.sector}</span>
                    <span>·</span>
                    <span>{activeAsset.currency}</span>
                  </div>
                  <h2 className="font-display font-bold text-2xl sm:text-3xl text-black dark:text-white tracking-tight">
                    {activeAsset.name}
                  </h2>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleWatchlist(activeAsset.symbol)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold inline-flex items-center gap-1.5 border transition ${
                      watchlist.includes(activeAsset.symbol)
                        ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/40'
                        : 'border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-sky-500'
                    }`}
                  >
                    <Star className={`w-3.5 h-3.5 ${watchlist.includes(activeAsset.symbol) ? 'fill-amber-400 text-amber-400' : ''}`} />
                    {watchlist.includes(activeAsset.symbol) ? 'Following' : 'Watchlist'}
                  </button>

                  <button
                    type="button"
                    onClick={handleShare}
                    className="px-3 py-2 rounded-xl text-xs font-mono font-semibold border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-sky-500 inline-flex items-center gap-1.5 transition"
                  >
                    {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Share2 className="w-3.5 h-3.5" />}
                    {copiedLink ? 'Copied' : 'Share'}
                  </button>

                  <Link
                    to="/models?tab=chat"
                    className="px-3.5 py-2 rounded-xl text-xs font-mono font-bold bg-sky-500 hover:bg-sky-400 text-slate-950 inline-flex items-center gap-1.5 transition"
                  >
                    <Cpu className="w-3.5 h-3.5" />
                    Analyze in Local AI
                  </Link>
                </div>
              </div>

              {/* Price + Delta + Technical Badge Strip */}
              <div className="flex flex-wrap items-end justify-between gap-4 pt-2 border-t border-slate-200/70 dark:border-slate-800/70">
                <div className="flex flex-wrap items-baseline gap-3">
                  <span className="font-mono font-bold text-3xl sm:text-4xl text-black dark:text-white">
                    {formatPrice(activeAsset.price, activeAsset.assetClass, activeAsset.currency)}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-mono font-bold text-sm ${
                      activeAsset.changePct >= 0
                        ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300'
                        : 'bg-rose-500/15 text-rose-800 dark:text-rose-300'
                    }`}
                  >
                    {activeAsset.changePct >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                    {activeAsset.change >= 0 ? '+' : ''}
                    {activeAsset.change} ({formatPercent(activeAsset.changePct)})
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                  <span className="text-black dark:text-white font-semibold">Quant Signal:</span>
                  <span
                    className={`px-2.5 py-1 rounded-full font-bold border ${
                      activeTech.rating.includes('Buy')
                        ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-500/30'
                        : activeTech.rating.includes('Sell')
                          ? 'bg-rose-500/15 text-rose-800 dark:text-rose-300 border-rose-500/30'
                          : 'bg-slate-200/80 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-300 dark:border-slate-700'
                    }`}
                  >
                    {activeTech.rating} ({activeTech.score >= 0 ? '+' : ''}{activeTech.score})
                  </span>
                </div>
              </div>
            </div>

            {/* Interactive Pure-SVG Pro Chart */}
            <ProMarketChart
              asset={activeAsset}
              allAssets={assets}
              compareSymbol={compareSymbol}
              onSelectCompare={setCompareSymbol}
            />

            {/* 5 Clean Non-Redundant Asset Detail Sub-Tabs */}
            <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-200 dark:border-slate-800 pb-3">
              {(
                [
                  { id: 'overview', label: 'Overview' },
                  { id: 'technicals', label: 'Technicals & Sentiment' },
                  { id: 'financials', label: 'Financials & Peers' },
                  { id: 'historical', label: 'Historical (OHLCV)' },
                  { id: 'news', label: 'News & Earnings' },
                ] as { id: DetailTab; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setDetailTab(tab.id)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold transition ${
                    detailTab === tab.id
                      ? 'bg-slate-950 dark:bg-white text-white dark:text-slate-950'
                      : 'text-black dark:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab 1: Overview */}
            {detailTab === 'overview' && (
              <div className="space-y-5">
                {/* Visual Day Range & 52W Range Sliders */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/85 dark:bg-[#080D1A]/85 p-4">
                    <RangeSliderBar
                      title="Day Trading Range"
                      low={activeAsset.dayLow}
                      high={activeAsset.dayHigh}
                      current={activeAsset.price}
                      lowLabel={`Low ${formatPrice(activeAsset.dayLow, activeAsset.assetClass, activeAsset.currency)}`}
                      highLabel={`High ${formatPrice(activeAsset.dayHigh, activeAsset.assetClass, activeAsset.currency)}`}
                    />
                  </div>
                  <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/85 dark:bg-[#080D1A]/85 p-4">
                    <RangeSliderBar
                      title="52-Week Price Range"
                      low={activeAsset.low52w}
                      high={activeAsset.high52w}
                      current={activeAsset.price}
                      lowLabel={`52W Low ${formatPrice(activeAsset.low52w, activeAsset.assetClass, activeAsset.currency)}`}
                      highLabel={`52W High ${formatPrice(activeAsset.high52w, activeAsset.assetClass, activeAsset.currency)}`}
                    />
                  </div>
                </div>

                {/* 12 Key Market Statistics Grid */}
                <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/85 dark:bg-[#080D1A]/85 p-5">
                  <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-black dark:text-white mb-4">
                    Key Statistics &amp; Performance Matrix
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 font-mono">
                    {[
                      { k: 'Open', v: formatPrice(activeAsset.open, activeAsset.assetClass, activeAsset.currency) },
                      { k: 'Prev Close', v: formatPrice(activeAsset.prevClose, activeAsset.assetClass, activeAsset.currency) },
                      { k: 'Volume', v: formatCompact(activeAsset.volume) },
                      { k: 'Avg Vol (30D)', v: formatCompact(activeAsset.avgVolume) },
                      { k: '1M Return', v: formatPercent(activeTech.return1M), colored: activeTech.return1M },
                      { k: '3M Return', v: formatPercent(activeTech.return3M), colored: activeTech.return3M },
                      { k: 'YTD Return', v: formatPercent(activeTech.returnYtd), colored: activeTech.returnYtd },
                      { k: '1Y Return', v: formatPercent(activeTech.return1Y), colored: activeTech.return1Y },
                      { k: 'RSI (14)', v: activeTech.rsi14 !== null ? activeTech.rsi14.toFixed(1) : '—' },
                      { k: '30D Volatility', v: activeTech.volatility30d !== null ? `${activeTech.volatility30d.toFixed(1)}%` : '—' },
                      { k: 'Market Cap', v: activeProfile?.marketCapLabel || activeAsset.assetClass.toUpperCase() },
                      { k: 'P/E Ratio', v: activeProfile?.peRatio || '—' },
                    ].map((stat) => (
                      <div key={stat.k} className="p-3 rounded-xl bg-slate-50/90 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800/70">
                        <div className="text-[10px] uppercase font-semibold text-black dark:text-white">{stat.k}</div>
                        <div
                          className={`font-bold text-sm mt-0.5 ${
                            stat.colored !== undefined && stat.colored !== null
                              ? stat.colored >= 0
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-rose-700 dark:text-rose-400'
                              : 'text-black dark:text-white'
                          }`}
                        >
                          {stat.v}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Quick Peer Compare Strip */}
                {peerAssets.length > 0 && (
                  <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/85 dark:bg-[#080D1A]/85 p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-black dark:text-white">
                        Related &amp; Peer Assets (Click to Compare or Inspect)
                      </h3>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                      {peerAssets.map((peer) => {
                        const up = peer.changePct >= 0;
                        return (
                          <div
                            key={peer.symbol}
                            className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 flex flex-col justify-between gap-2"
                          >
                            <button
                              type="button"
                              onClick={() => selectAsset(peer.symbol)}
                              className="text-start group"
                            >
                              <div className="font-mono font-bold text-xs text-black dark:text-white group-hover:text-sky-600 dark:group-hover:text-sky-300">
                                {peer.display}
                              </div>
                              <div className="text-[11px] text-slate-900 dark:text-slate-100 truncate">{peer.name}</div>
                            </button>
                            <div className="flex items-center justify-between font-mono text-xs">
                              <span className="font-bold text-black dark:text-white">
                                {formatPrice(peer.price, peer.assetClass, peer.currency)}
                              </span>
                              <span className={`font-bold ${up ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>
                                {formatPercent(peer.changePct)}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => setCompareSymbol(peer.symbol)}
                              className="w-full py-1 rounded-lg text-[10px] font-mono font-semibold border border-slate-300 dark:border-slate-700 text-black dark:text-white hover:border-sky-500 hover:text-sky-600 dark:hover:text-sky-300 transition"
                            >
                              Overlay on Chart
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Asset Profile */}
                {activeProfile && (
                  <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/85 dark:bg-[#080D1A]/85 p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display font-bold text-lg text-black dark:text-white">
                        About {activeAsset.name}
                      </h3>
                      {activeProfile.website && (
                        <a
                          href={activeProfile.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-mono text-sky-700 dark:text-sky-300 inline-flex items-center gap-1 hover:underline"
                        >
                          Official Website <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                    <p className="text-sm text-black dark:text-white leading-relaxed">
                      {activeProfile.description}
                    </p>
                    <div className="flex flex-wrap gap-x-6 gap-y-2 pt-2 text-xs font-mono text-black dark:text-white">
                      {activeProfile.ceo && <span>CEO: <strong className="text-black dark:text-white">{activeProfile.ceo}</strong></span>}
                      {activeProfile.founded && <span>Founded: <strong className="text-black dark:text-white">{activeProfile.founded}</strong></span>}
                      {activeProfile.hq && <span>HQ: <strong className="text-black dark:text-white">{activeProfile.hq}</strong></span>}
                      {activeProfile.industry && <span>Industry: <strong className="text-black dark:text-white">{activeProfile.industry}</strong></span>}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Tab 2: Technicals & Sentiment */}
            {detailTab === 'technicals' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/85 dark:bg-[#080D1A]/85 p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display font-bold text-lg text-black dark:text-white">
                      Deterministic Quant Gauge
                    </h3>
                    <span className="font-mono font-bold text-sm text-sky-700 dark:text-sky-300">
                      {activeTech.rating} ({activeTech.score >= 0 ? '+' : ''}{activeTech.score}/100)
                    </span>
                  </div>
                  <div className="h-3 rounded-full bg-gradient-to-r from-rose-500 via-amber-400 to-emerald-500 relative">
                    <span
                      className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-white dark:bg-slate-950 ring-2 ring-black dark:ring-white shadow"
                      style={{ left: `${((activeTech.score + 100) / 200) * 100}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] font-mono font-semibold text-black dark:text-white">
                    <span>Strong Sell</span>
                    <span>Neutral</span>
                    <span>Strong Buy</span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-2 font-mono text-xs">
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60">
                      <div className="text-[10px] font-semibold text-black dark:text-white">SMA (20)</div>
                      <div className="font-bold text-black dark:text-white">{formatPrice(activeTech.sma20, activeAsset.assetClass, activeAsset.currency)}</div>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60">
                      <div className="text-[10px] font-semibold text-black dark:text-white">SMA (50)</div>
                      <div className="font-bold text-black dark:text-white">{formatPrice(activeTech.sma50, activeAsset.assetClass, activeAsset.currency)}</div>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60">
                      <div className="text-[10px] font-semibold text-black dark:text-white">EMA (20)</div>
                      <div className="font-bold text-black dark:text-white">{formatPrice(activeTech.ema20, activeAsset.assetClass, activeAsset.currency)}</div>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60">
                      <div className="text-[10px] font-semibold text-black dark:text-white">RSI (14)</div>
                      <div className="font-bold text-black dark:text-white">{activeTech.rsi14?.toFixed(2) ?? '—'}</div>
                    </div>
                  </div>
                </div>

                {/* Bullish vs Bearish Factor Breakdown */}
                <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/85 dark:bg-[#080D1A]/85 p-5 space-y-4">
                  <h3 className="font-display font-bold text-lg text-black dark:text-white">
                    Bullish vs. Bearish Signal Factors
                  </h3>
                  <div className="space-y-3">
                    <div>
                      <div className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400 mb-1.5">
                        ▲ Bullish Signals
                      </div>
                      <ul className="space-y-1.5 text-xs text-black dark:text-white">
                        {[...activeTech.bullishSignals, ...(activeProfile?.bullThesis || [])].map((sig, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-emerald-500 font-bold">+</span>
                            <span>{sig}</span>
                          </li>
                        ))}
                        {activeTech.bullishSignals.length === 0 && !(activeProfile?.bullThesis?.length) && (
                          <li className="text-black dark:text-white">No active bullish momentum triggers right now.</li>
                        )}
                      </ul>
                    </div>
                    <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800/70">
                      <div className="text-xs font-mono font-bold text-rose-700 dark:text-rose-400 mb-1.5">
                        ▼ Bearish / Risk Factors
                      </div>
                      <ul className="space-y-1.5 text-xs text-black dark:text-white">
                        {[...activeTech.bearishSignals, ...(activeProfile?.bearThesis || [])].map((sig, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-rose-500 font-bold">−</span>
                            <span>{sig}</span>
                          </li>
                        ))}
                        {activeTech.bearishSignals.length === 0 && !(activeProfile?.bearThesis?.length) && (
                          <li className="text-black dark:text-white">No active bearish technical alerts right now.</li>
                        )}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 3: Financials & Valuation */}
            {detailTab === 'financials' && (
              <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/85 dark:bg-[#080D1A]/85 p-5 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display font-bold text-lg text-black dark:text-white">
                    Fundamental Valuation &amp; Return Profile
                  </h3>
                  {activeProfile?.nextEarnings && (
                    <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-sky-500/15 text-sky-800 dark:text-sky-300 font-bold">
                      Next Earnings: {activeProfile.nextEarnings}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 font-mono">
                  {[
                    { k: 'Market Cap', v: activeProfile?.marketCapLabel || '—' },
                    { k: 'Revenue TTM', v: activeProfile?.revenueTtm || '—' },
                    { k: 'Net Margin', v: activeProfile?.netMargin || '—' },
                    { k: 'P/E Ratio', v: activeProfile?.peRatio || '—' },
                    { k: 'ROE', v: activeProfile?.roe || '—' },
                    { k: 'Div Yield / Beta', v: activeProfile?.dividendYield ? `${activeProfile.dividendYield} · β${activeProfile.beta || '—'}` : activeProfile?.beta ? `β ${activeProfile.beta}` : '—' },
                  ].map((f) => (
                    <div key={f.k} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800/70">
                      <div className="text-[10px] uppercase font-semibold text-black dark:text-white">{f.k}</div>
                      <div className="font-bold text-sm text-black dark:text-white mt-0.5">{f.v}</div>
                    </div>
                  ))}
                </div>

                {/* Multi-Horizon Return Bar Chart */}
                <div className="space-y-2.5 pt-2">
                  <div className="text-xs font-mono font-bold uppercase tracking-wider text-black dark:text-white">
                    Multi-Horizon Performance vs. Peers
                  </div>
                  {[activeAsset, ...peerAssets.slice(0, 4)].map((item) => {
                    const t = computeTechnicalSummary(item);
                    const r1y = t.return1Y ?? 0;
                    const barW = Math.min(100, Math.max(4, Math.abs(r1y)));
                    return (
                      <div key={item.symbol} className="grid grid-cols-[90px_1fr_76px] items-center gap-3 text-xs font-mono">
                        <button
                          type="button"
                          onClick={() => selectAsset(item.symbol)}
                          className={`text-start font-bold truncate ${item.symbol === activeAsset.symbol ? 'text-sky-600 dark:text-sky-400' : 'text-black dark:text-white'}`}
                        >
                          {item.display}
                        </button>
                        <div className="h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${r1y >= 0 ? 'bg-emerald-500' : 'bg-rose-500'}`}
                            style={{ width: `${barW}%` }}
                          />
                        </div>
                        <span className={`text-end font-bold ${r1y >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>
                          {formatPercent(t.return1Y)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Tab 4: Historical OHLCV + 1-Click CSV Export */}
            {detailTab === 'historical' && (
              <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/85 dark:bg-[#080D1A]/85 overflow-hidden">
                <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display font-bold text-base text-black dark:text-white">
                      Historical Daily OHLCV — {activeAsset.display} ({activeAsset.bars.length} sessions)
                    </h3>
                    <p className="text-xs text-black dark:text-white">
                      Showing most recent 60 trading sessions; CSV export includes full 1-year history.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => exportOhlcvCsv(activeAsset)}
                    className="px-3.5 py-2 rounded-xl text-xs font-mono font-bold bg-sky-500 hover:bg-sky-400 text-slate-950 inline-flex items-center gap-1.5 transition"
                  >
                    <Download className="w-3.5 h-3.5" /> Export Full CSV
                  </button>
                </div>
                <div className="overflow-x-auto max-h-[440px]">
                  <table className="w-full text-start border-collapse min-w-[580px]">
                    <thead className="sticky top-0 bg-slate-100 dark:bg-slate-900 text-[11px] font-mono uppercase text-black dark:text-white">
                      <tr>
                        <th className="py-2.5 px-4 text-start">Date</th>
                        <th className="py-2.5 px-3 text-end">Open</th>
                        <th className="py-2.5 px-3 text-end">High</th>
                        <th className="py-2.5 px-3 text-end">Low</th>
                        <th className="py-2.5 px-3 text-end">Close</th>
                        <th className="py-2.5 px-3 text-end">Day %</th>
                        <th className="py-2.5 px-4 text-end">Volume</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70 text-xs font-mono">
                      {[...activeAsset.bars]
                        .reverse()
                        .slice(0, 60)
                        .map(([ts, o, h, l, c, v]) => {
                          const chg = o > 0 ? ((c - o) / o) * 100 : 0;
                          return (
                            <tr key={ts} className="hover:bg-slate-100/70 dark:hover:bg-slate-800/40">
                              <td className="py-2 px-4 text-black dark:text-white">
                                {new Date(ts * 1000).toISOString().slice(0, 10)}
                              </td>
                              <td className="py-2 px-3 text-end text-black dark:text-white">{formatPrice(o, activeAsset.assetClass, activeAsset.currency)}</td>
                              <td className="py-2 px-3 text-end text-emerald-700 dark:text-emerald-400">{formatPrice(h, activeAsset.assetClass, activeAsset.currency)}</td>
                              <td className="py-2 px-3 text-end text-rose-700 dark:text-rose-400">{formatPrice(l, activeAsset.assetClass, activeAsset.currency)}</td>
                              <td className="py-2 px-3 text-end font-bold text-black dark:text-white">{formatPrice(c, activeAsset.assetClass, activeAsset.currency)}</td>
                              <td className={`py-2 px-3 text-end font-bold ${chg >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>
                                {formatPercent(chg)}
                              </td>
                              <td className="py-2 px-4 text-end text-black dark:text-white">{formatCompact(v)}</td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Tab 5: Pure Financial News & Upcoming Earnings (Zero Ads / Zero Clickbait) */}
            {detailTab === 'news' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-8 rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/85 dark:bg-[#080D1A]/85 p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display font-bold text-lg text-black dark:text-white inline-flex items-center gap-2">
                      <Newspaper className="w-4 h-4 text-sky-500" /> Financial Wire (Ad-Free)
                    </h3>
                    <span className="text-[11px] font-mono font-semibold text-black dark:text-white">MarketWatch · CNBC · BBC · Cointelegraph</span>
                  </div>
                  <div className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
                    {relevantNews.slice(0, 10).map((item, idx) => (
                      <a
                        key={idx}
                        href={item.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-3.5 first:pt-0 last:pb-0 group flex flex-col sm:flex-row items-start gap-3.5"
                      >
                        <NewsThumbnail
                          src={item.image}
                          alt={item.title}
                          source={item.source}
                          ticker={item.tickers[0]}
                          className="w-full sm:w-36 h-36 sm:h-24"
                        />
                        <div className="min-w-0 flex-1 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-black dark:text-white">
                            <span className="font-bold text-sky-700 dark:text-sky-300">{item.source}</span>
                            <span>·</span>
                            <span>{item.publishedAt.slice(0, 10)}</span>
                            {item.tickers.map((tk) => (
                              <span
                                key={tk}
                                className="px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 text-[10px] font-bold text-black dark:text-white"
                              >
                                {tk}
                              </span>
                            ))}
                          </div>
                          <div className="font-semibold text-sm text-black dark:text-white group-hover:text-sky-600 dark:group-hover:text-sky-300 transition flex items-start justify-between gap-2">
                            <span>{item.title}</span>
                            <ArrowUpRight className="w-4 h-4 shrink-0 mt-0.5" />
                          </div>
                          {item.summary && (
                            <p className="text-xs text-slate-900 dark:text-slate-100 line-clamp-2">{item.summary}</p>
                          )}
                        </div>
                      </a>
                    ))}
                  </div>
                </div>

                {/* Upcoming Earnings Calendar */}
                <div className="lg:col-span-4 rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/85 dark:bg-[#080D1A]/85 p-5 space-y-4">
                  <h3 className="font-display font-bold text-lg text-black dark:text-white inline-flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-emerald-500" /> Earnings Radar
                  </h3>
                  <div className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
                    {UPCOMING_EARNINGS.map((ev) => (
                      <button
                        key={ev.symbol}
                        type="button"
                        onClick={() => selectAsset(ev.symbol)}
                        className="w-full py-2.5 flex items-center justify-between gap-2 text-start hover:bg-slate-100/70 dark:hover:bg-slate-800/40 rounded-lg px-1.5 transition"
                      >
                        <div>
                          <div className="font-mono font-bold text-xs text-black dark:text-white">
                            {ev.symbol} <span className="font-normal text-black dark:text-white">· {ev.quarter}</span>
                          </div>
                          <div className="text-[11px] text-slate-900 dark:text-slate-100">{ev.name}</div>
                        </div>
                        <div className="text-end font-mono">
                          <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400">Est. {ev.estEps}</div>
                          <div className="text-[10px] text-black dark:text-white">{ev.date}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 5b. Always-Visible Financial Wire & Earnings Strip on Terminal View */}
      {!loading && news.length > 0 && workspaceTab === 'terminal' && detailTab !== 'news' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-2">
          <div className="lg:col-span-8 rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/85 dark:bg-[#080D1A]/85 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display font-bold text-xl text-black dark:text-white inline-flex items-center gap-2">
                <Newspaper className="w-5 h-5 text-sky-500" /> Latest Market News (Ad-Free)
              </h2>
              <button
                type="button"
                onClick={() => setWorkspaceTab('news')}
                className="text-xs font-mono font-bold text-sky-700 dark:text-sky-300 hover:underline"
              >
                View All {news.length} Stories →
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {news.slice(0, 6).map((item, idx) => (
                <a
                  key={idx}
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl border border-slate-200/80 dark:border-slate-800/80 hover:border-sky-500/60 bg-slate-50/70 dark:bg-slate-900/50 overflow-hidden flex flex-col group transition"
                >
                  <NewsThumbnail
                    src={item.image}
                    alt={item.title}
                    source={item.source}
                    ticker={item.tickers[0]}
                    className="w-full h-36 rounded-none"
                  />
                  <div className="p-3.5 space-y-1.5 flex-1 flex flex-col justify-between">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono text-black dark:text-white">
                        <span className="font-bold text-sky-700 dark:text-sky-300 truncate max-w-[160px]">{item.source}</span>
                        <span>·</span>
                        <span>{item.publishedAt.slice(0, 10)}</span>
                      </div>
                      <div className="font-semibold text-sm text-black dark:text-white group-hover:text-sky-600 dark:group-hover:text-sky-300 transition line-clamp-2">
                        {item.title}
                      </div>
                    </div>
                    {item.summary && (
                      <p className="text-xs text-slate-900 dark:text-slate-100 line-clamp-2 pt-1">{item.summary}</p>
                    )}
                  </div>
                </a>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/85 dark:bg-[#080D1A]/85 p-5 space-y-3">
            <h2 className="font-display font-bold text-xl text-black dark:text-white inline-flex items-center gap-2">
              <Calendar className="w-5 h-5 text-emerald-500" /> Upcoming Earnings
            </h2>
            <div className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
              {UPCOMING_EARNINGS.slice(0, 6).map((ev) => (
                <button
                  key={ev.symbol}
                  type="button"
                  onClick={() => selectAsset(ev.symbol)}
                  className="w-full py-2.5 flex items-center justify-between gap-2 text-start hover:bg-slate-100/70 dark:hover:bg-slate-800/40 rounded-lg px-1.5 transition"
                >
                  <div>
                    <div className="font-mono font-bold text-xs text-black dark:text-white">
                      {ev.symbol} · {ev.quarter}
                    </div>
                    <div className="text-xs text-slate-900 dark:text-slate-100">{ev.name}</div>
                  </div>
                  <div className="text-end font-mono">
                    <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400">Est. {ev.estEps}</div>
                    <div className="text-[11px] text-black dark:text-white">{ev.date}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6. Clean Transparency & Informational Disclaimer */}
      <div className="rounded-2xl border border-slate-300/90 dark:border-slate-700/90 bg-white/85 dark:bg-[#070B14]/90 px-4 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-black dark:text-white">
        <span className="inline-flex items-center gap-2 font-medium text-black dark:text-white">
          <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          Informational &amp; quantitative research terminal only — not financial or investment advice. Zero tracking; watchlists &amp; portfolios stay strictly in your browser.
        </span>
        <span className="inline-flex items-center gap-1 font-bold text-sky-700 dark:text-sky-300">
          <Sparkles className="w-3.5 h-3.5" /> Pillar 02 · KRONVEX Market Intelligence
        </span>
      </div>
    </div>
  );
}
