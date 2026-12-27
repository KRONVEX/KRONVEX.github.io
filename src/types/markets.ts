export type MarketGroup = 'us' | 'europe' | 'asia' | 'ai' | 'stocks' | 'sectors' | 'crypto' | 'fx' | 'commodities';
export type AssetClass = 'index' | 'stock' | 'etf' | 'crypto' | 'fx' | 'commodity';
export type ChartType = 'area' | 'line' | 'candle' | 'baseline';
export type ChartRange = '5D' | '1M' | '3M' | '6M' | 'YTD' | '1Y';
export type MarketsWorkspaceTab = 'terminal' | 'screener' | 'crypto' | 'fx' | 'portfolio' | 'news';

/** Compact OHLCV tuple: [unixSeconds, open, high, low, close, volume] */
export type OhlcvTuple = [number, number, number, number, number, number];

export interface MarketAsset {
  symbol: string;
  display: string;
  name: string;
  group: MarketGroup;
  assetClass: AssetClass;
  exchange: string;
  currency: string;
  sector: string;
  binance: string | null;
  price: number;
  prevClose: number;
  open: number;
  dayHigh: number;
  dayLow: number;
  high52w: number;
  low52w: number;
  change: number;
  changePct: number;
  volume: number;
  avgVolume: number;
  marketTime: number;
  spark: number[];
  bars: OhlcvTuple[];
  /** Runtime flag when streaming live ticks from Binance WebSocket or live ER-API */
  isLiveStream?: boolean;
}

export interface FxRatesPayload {
  base: string;
  updatedAt: string;
  rates: Record<string, number>;
}

export interface FearGreedPayload {
  value: number;
  classification: string;
  timestamp: number;
  history: { value: number; label: string; ts: number }[];
}

export interface MarketNewsItem {
  title: string;
  link: string;
  source: string;
  publishedAt: string;
  summary: string;
  image?: string | null;
  tickers: string[];
}

export interface MarketsPayload {
  schemaVersion: string;
  syncedAt: string;
  source: string;
  count: number;
  fx: FxRatesPayload;
  fearGreed: FearGreedPayload | null;
  news: MarketNewsItem[];
  assets: MarketAsset[];
}

export interface AssetProfile {
  symbol: string;
  description: string;
  hq?: string;
  ceo?: string;
  founded?: string;
  industry?: string;
  website?: string;
  peers?: string[];
  marketCapLabel?: string;
  peRatio?: string;
  dividendYield?: string;
  beta?: string;
  revenueTtm?: string;
  netMargin?: string;
  roe?: string;
  nextEarnings?: string;
  bullThesis?: string[];
  bearThesis?: string[];
}

export interface TechnicalSummary {
  rating: 'Strong Buy' | 'Buy' | 'Neutral' | 'Sell' | 'Strong Sell';
  score: number; // -100 to +100
  rsi14: number | null;
  sma20: number | null;
  sma50: number | null;
  ema20: number | null;
  macdHist: number | null;
  volatility30d: number | null;
  return1M: number | null;
  return3M: number | null;
  returnYtd: number | null;
  return1Y: number | null;
  pos52w: number; // 0 to 100
  bullishSignals: string[];
  bearishSignals: string[];
}

export interface PortfolioHolding {
  id: string;
  symbol: string;
  quantity: number;
  avgCost: number;
  addedAt: string;
}
