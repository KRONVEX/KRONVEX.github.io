import fs from 'node:fs';
import path from 'node:path';

/**
 * KRONVEX Markets Live Data Synchronizer (Zero-Dependency, $0/mo)
 * Fetches real global market quotes, 1Y daily OHLCV bars, 11 US equity sectors,
 * Crypto 24h metrics, ECB/ER-API FX rates (incl. MAD), Fear & Greed Index,
 * and curated ad-free financial wire headlines into /public/api/markets.json.
 */

const OUT_PATH = path.resolve(process.cwd(), 'public/api/markets.json');

const UNIVERSE = [
  // US Indices
  { symbol: '^GSPC', display: 'S&P 500', name: 'S&P 500 Index', group: 'us', assetClass: 'index', exchange: 'INDEXSP', currency: 'USD', sector: 'Broad Market' },
  { symbol: '^IXIC', display: 'NASDAQ', name: 'NASDAQ Composite', group: 'us', assetClass: 'index', exchange: 'INDEXNASDAQ', currency: 'USD', sector: 'Broad Market' },
  { symbol: '^DJI', display: 'DOW', name: 'Dow Jones Industrial Average', group: 'us', assetClass: 'index', exchange: 'INDEXDJX', currency: 'USD', sector: 'Broad Market' },
  { symbol: '^RUT', display: 'RUT', name: 'Russell 2000 Index', group: 'us', assetClass: 'index', exchange: 'INDEXRUSSELL', currency: 'USD', sector: 'Small Cap' },
  { symbol: '^VIX', display: 'VIX', name: 'CBOE Volatility Index', group: 'us', assetClass: 'index', exchange: 'CBOE', currency: 'USD', sector: 'Volatility' },

  // Europe Indices
  { symbol: '^FCHI', display: 'CAC 40', name: 'CAC 40 Index', group: 'europe', assetClass: 'index', exchange: 'EURONEXT', currency: 'EUR', sector: 'Europe' },
  { symbol: '^GDAXI', display: 'DAX', name: 'DAX Performance Index', group: 'europe', assetClass: 'index', exchange: 'XETRA', currency: 'EUR', sector: 'Europe' },
  { symbol: '^FTSE', display: 'FTSE 100', name: 'FTSE 100 Index', group: 'europe', assetClass: 'index', exchange: 'LSE', currency: 'GBP', sector: 'Europe' },
  { symbol: '^STOXX50E', display: 'STOXX 50', name: 'EURO STOXX 50', group: 'europe', assetClass: 'index', exchange: 'STOXX', currency: 'EUR', sector: 'Europe' },
  { symbol: '^IBEX', display: 'IBEX 35', name: 'IBEX 35 Index', group: 'europe', assetClass: 'index', exchange: 'BME', currency: 'EUR', sector: 'Europe' },

  // Asia Indices
  { symbol: '^N225', display: 'Nikkei 225', name: 'Nikkei 225 Index', group: 'asia', assetClass: 'index', exchange: 'TSE', currency: 'JPY', sector: 'Asia' },
  { symbol: '^HSI', display: 'Hang Seng', name: 'Hang Seng Index', group: 'asia', assetClass: 'index', exchange: 'HKEX', currency: 'HKD', sector: 'Asia' },
  { symbol: '^KS11', display: 'KOSPI', name: 'KOSPI Composite Index', group: 'asia', assetClass: 'index', exchange: 'KRX', currency: 'KRW', sector: 'Asia' },
  { symbol: '000001.SS', display: 'SSE', name: 'Shanghai Composite', group: 'asia', assetClass: 'index', exchange: 'SSE', currency: 'CNY', sector: 'Asia' },
  { symbol: '^NSEI', display: 'Nifty 50', name: 'NIFTY 50 Index', group: 'asia', assetClass: 'index', exchange: 'NSE', currency: 'INR', sector: 'Asia' },

  // Commodities
  { symbol: 'GC=F', display: 'GOLD', name: 'Gold Futures (COMEX)', group: 'commodities', assetClass: 'commodity', exchange: 'COMEX', currency: 'USD', sector: 'Precious Metals' },
  { symbol: 'SI=F', display: 'SILVER', name: 'Silver Futures (COMEX)', group: 'commodities', assetClass: 'commodity', exchange: 'COMEX', currency: 'USD', sector: 'Precious Metals' },
  { symbol: 'CL=F', display: 'WTI OIL', name: 'Crude Oil WTI Futures', group: 'commodities', assetClass: 'commodity', exchange: 'NYMEX', currency: 'USD', sector: 'Energy' },
  { symbol: 'BZ=F', display: 'BRENT', name: 'Brent Crude Oil Futures', group: 'commodities', assetClass: 'commodity', exchange: 'ICE', currency: 'USD', sector: 'Energy' },
  { symbol: 'NG=F', display: 'NAT GAS', name: 'Natural Gas Futures', group: 'commodities', assetClass: 'commodity', exchange: 'NYMEX', currency: 'USD', sector: 'Energy' },

  // AI & Semiconductors (KRONVEX Signature Radar)
  { symbol: 'NVDA', display: 'NVDA', name: 'NVIDIA Corporation', group: 'ai', assetClass: 'stock', exchange: 'NASDAQ', currency: 'USD', sector: 'Technology' },
  { symbol: 'AMD', display: 'AMD', name: 'Advanced Micro Devices', group: 'ai', assetClass: 'stock', exchange: 'NASDAQ', currency: 'USD', sector: 'Technology' },
  { symbol: 'TSM', display: 'TSM', name: 'Taiwan Semiconductor (TSMC)', group: 'ai', assetClass: 'stock', exchange: 'NYSE', currency: 'USD', sector: 'Technology' },
  { symbol: 'AVGO', display: 'AVGO', name: 'Broadcom Inc.', group: 'ai', assetClass: 'stock', exchange: 'NASDAQ', currency: 'USD', sector: 'Technology' },
  { symbol: 'ASML', display: 'ASML', name: 'ASML Holding N.V.', group: 'ai', assetClass: 'stock', exchange: 'NASDAQ', currency: 'USD', sector: 'Technology' },
  { symbol: 'ARM', display: 'ARM', name: 'Arm Holdings plc', group: 'ai', assetClass: 'stock', exchange: 'NASDAQ', currency: 'USD', sector: 'Technology' },
  { symbol: 'MU', display: 'MU', name: 'Micron Technology', group: 'ai', assetClass: 'stock', exchange: 'NASDAQ', currency: 'USD', sector: 'Technology' },
  { symbol: 'INTC', display: 'INTC', name: 'Intel Corporation', group: 'ai', assetClass: 'stock', exchange: 'NASDAQ', currency: 'USD', sector: 'Technology' },
  { symbol: 'QCOM', display: 'QCOM', name: 'Qualcomm Incorporated', group: 'ai', assetClass: 'stock', exchange: 'NASDAQ', currency: 'USD', sector: 'Technology' },
  { symbol: 'PLTR', display: 'PLTR', name: 'Palantir Technologies', group: 'ai', assetClass: 'stock', exchange: 'NASDAQ', currency: 'USD', sector: 'Technology' },

  // Mega-Cap Tech & Global Equities
  { symbol: 'AAPL', display: 'AAPL', name: 'Apple Inc.', group: 'stocks', assetClass: 'stock', exchange: 'NASDAQ', currency: 'USD', sector: 'Technology' },
  { symbol: 'MSFT', display: 'MSFT', name: 'Microsoft Corporation', group: 'stocks', assetClass: 'stock', exchange: 'NASDAQ', currency: 'USD', sector: 'Technology' },
  { symbol: 'GOOGL', display: 'GOOGL', name: 'Alphabet Inc.', group: 'stocks', assetClass: 'stock', exchange: 'NASDAQ', currency: 'USD', sector: 'Communication Services' },
  { symbol: 'AMZN', display: 'AMZN', name: 'Amazon.com, Inc.', group: 'stocks', assetClass: 'stock', exchange: 'NASDAQ', currency: 'USD', sector: 'Consumer Discretionary' },
  { symbol: 'META', display: 'META', name: 'Meta Platforms, Inc.', group: 'stocks', assetClass: 'stock', exchange: 'NASDAQ', currency: 'USD', sector: 'Communication Services' },
  { symbol: 'TSLA', display: 'TSLA', name: 'Tesla, Inc.', group: 'stocks', assetClass: 'stock', exchange: 'NASDAQ', currency: 'USD', sector: 'Consumer Discretionary' },
  { symbol: 'NFLX', display: 'NFLX', name: 'Netflix, Inc.', group: 'stocks', assetClass: 'stock', exchange: 'NASDAQ', currency: 'USD', sector: 'Communication Services' },
  { symbol: 'ORCL', display: 'ORCL', name: 'Oracle Corporation', group: 'stocks', assetClass: 'stock', exchange: 'NYSE', currency: 'USD', sector: 'Technology' },
  { symbol: 'CRM', display: 'CRM', name: 'Salesforce, Inc.', group: 'stocks', assetClass: 'stock', exchange: 'NYSE', currency: 'USD', sector: 'Technology' },
  { symbol: 'JPM', display: 'JPM', name: 'JPMorgan Chase & Co.', group: 'stocks', assetClass: 'stock', exchange: 'NYSE', currency: 'USD', sector: 'Financials' },
  { symbol: 'V', display: 'V', name: 'Visa Inc.', group: 'stocks', assetClass: 'stock', exchange: 'NYSE', currency: 'USD', sector: 'Financials' },
  { symbol: 'MA', display: 'MA', name: 'Mastercard Incorporated', group: 'stocks', assetClass: 'stock', exchange: 'NYSE', currency: 'USD', sector: 'Financials' },
  { symbol: 'BRK-B', display: 'BRK.B', name: 'Berkshire Hathaway', group: 'stocks', assetClass: 'stock', exchange: 'NYSE', currency: 'USD', sector: 'Financials' },
  { symbol: 'LLY', display: 'LLY', name: 'Eli Lilly and Company', group: 'stocks', assetClass: 'stock', exchange: 'NYSE', currency: 'USD', sector: 'Healthcare' },
  { symbol: 'UNH', display: 'UNH', name: 'UnitedHealth Group', group: 'stocks', assetClass: 'stock', exchange: 'NYSE', currency: 'USD', sector: 'Healthcare' },
  { symbol: 'XOM', display: 'XOM', name: 'Exxon Mobil Corporation', group: 'stocks', assetClass: 'stock', exchange: 'NYSE', currency: 'USD', sector: 'Energy' },
  { symbol: 'WMT', display: 'WMT', name: 'Walmart Inc.', group: 'stocks', assetClass: 'stock', exchange: 'NYSE', currency: 'USD', sector: 'Consumer Staples' },
  { symbol: 'COST', display: 'COST', name: 'Costco Wholesale', group: 'stocks', assetClass: 'stock', exchange: 'NASDAQ', currency: 'USD', sector: 'Consumer Staples' },
  { symbol: 'COIN', display: 'COIN', name: 'Coinbase Global, Inc.', group: 'stocks', assetClass: 'stock', exchange: 'NASDAQ', currency: 'USD', sector: 'Financials' },
  { symbol: 'MC.PA', display: 'MC.PA', name: 'LVMH Moët Hennessy', group: 'stocks', assetClass: 'stock', exchange: 'EURONEXT', currency: 'EUR', sector: 'Consumer Discretionary' },
  { symbol: 'TTE.PA', display: 'TTE.PA', name: 'TotalEnergies SE', group: 'stocks', assetClass: 'stock', exchange: 'EURONEXT', currency: 'EUR', sector: 'Energy' },

  // 11 US Equity Sector ETFs
  { symbol: 'XLK', display: 'XLK', name: 'Technology Select Sector', group: 'sectors', assetClass: 'etf', exchange: 'NYSE Arca', currency: 'USD', sector: 'Technology' },
  { symbol: 'XLF', display: 'XLF', name: 'Financial Select Sector', group: 'sectors', assetClass: 'etf', exchange: 'NYSE Arca', currency: 'USD', sector: 'Financials' },
  { symbol: 'XLV', display: 'XLV', name: 'Health Care Select Sector', group: 'sectors', assetClass: 'etf', exchange: 'NYSE Arca', currency: 'USD', sector: 'Healthcare' },
  { symbol: 'XLE', display: 'XLE', name: 'Energy Select Sector', group: 'sectors', assetClass: 'etf', exchange: 'NYSE Arca', currency: 'USD', sector: 'Energy' },
  { symbol: 'XLY', display: 'XLY', name: 'Consumer Discretionary', group: 'sectors', assetClass: 'etf', exchange: 'NYSE Arca', currency: 'USD', sector: 'Consumer Discretionary' },
  { symbol: 'XLP', display: 'XLP', name: 'Consumer Staples Sector', group: 'sectors', assetClass: 'etf', exchange: 'NYSE Arca', currency: 'USD', sector: 'Consumer Staples' },
  { symbol: 'XLI', display: 'XLI', name: 'Industrial Select Sector', group: 'sectors', assetClass: 'etf', exchange: 'NYSE Arca', currency: 'USD', sector: 'Industrials' },
  { symbol: 'XLB', display: 'XLB', name: 'Materials Select Sector', group: 'sectors', assetClass: 'etf', exchange: 'NYSE Arca', currency: 'USD', sector: 'Materials' },
  { symbol: 'XLU', display: 'XLU', name: 'Utilities Select Sector', group: 'sectors', assetClass: 'etf', exchange: 'NYSE Arca', currency: 'USD', sector: 'Utilities' },
  { symbol: 'XLRE', display: 'XLRE', name: 'Real Estate Select Sector', group: 'sectors', assetClass: 'etf', exchange: 'NYSE Arca', currency: 'USD', sector: 'Real Estate' },
  { symbol: 'XLC', display: 'XLC', name: 'Communication Services', group: 'sectors', assetClass: 'etf', exchange: 'NYSE Arca', currency: 'USD', sector: 'Communication Services' },

  // Crypto (also live-streamed via Binance WebSocket in browser)
  { symbol: 'BTC-USD', display: 'BTC', name: 'Bitcoin', group: 'crypto', assetClass: 'crypto', exchange: 'CRYPTO 24/7', currency: 'USD', sector: 'Digital Assets', binance: 'BTCUSDT' },
  { symbol: 'ETH-USD', display: 'ETH', name: 'Ethereum', group: 'crypto', assetClass: 'crypto', exchange: 'CRYPTO 24/7', currency: 'USD', sector: 'Digital Assets', binance: 'ETHUSDT' },
  { symbol: 'SOL-USD', display: 'SOL', name: 'Solana', group: 'crypto', assetClass: 'crypto', exchange: 'CRYPTO 24/7', currency: 'USD', sector: 'Digital Assets', binance: 'SOLUSDT' },
  { symbol: 'BNB-USD', display: 'BNB', name: 'BNB', group: 'crypto', assetClass: 'crypto', exchange: 'CRYPTO 24/7', currency: 'USD', sector: 'Digital Assets', binance: 'BNBUSDT' },
  { symbol: 'XRP-USD', display: 'XRP', name: 'XRP', group: 'crypto', assetClass: 'crypto', exchange: 'CRYPTO 24/7', currency: 'USD', sector: 'Digital Assets', binance: 'XRPUSDT' },
  { symbol: 'ADA-USD', display: 'ADA', name: 'Cardano', group: 'crypto', assetClass: 'crypto', exchange: 'CRYPTO 24/7', currency: 'USD', sector: 'Digital Assets', binance: 'ADAUSDT' },
  { symbol: 'DOGE-USD', display: 'DOGE', name: 'Dogecoin', group: 'crypto', assetClass: 'crypto', exchange: 'CRYPTO 24/7', currency: 'USD', sector: 'Digital Assets', binance: 'DOGEUSDT' },
  { symbol: 'AVAX-USD', display: 'AVAX', name: 'Avalanche', group: 'crypto', assetClass: 'crypto', exchange: 'CRYPTO 24/7', currency: 'USD', sector: 'Digital Assets', binance: 'AVAXUSDT' },
  { symbol: 'LINK-USD', display: 'LINK', name: 'Chainlink', group: 'crypto', assetClass: 'crypto', exchange: 'CRYPTO 24/7', currency: 'USD', sector: 'Digital Assets', binance: 'LINKUSDT' },
  { symbol: 'DOT-USD', display: 'DOT', name: 'Polkadot', group: 'crypto', assetClass: 'crypto', exchange: 'CRYPTO 24/7', currency: 'USD', sector: 'Digital Assets', binance: 'DOTUSDT' },

  // Major Currencies (also live-updated via ER-API / Frankfurter in browser)
  { symbol: 'EURUSD=X', display: 'EUR/USD', name: 'Euro / US Dollar', group: 'fx', assetClass: 'fx', exchange: 'FX', currency: 'USD', sector: 'Currencies' },
  { symbol: 'USDMAD=X', display: 'USD/MAD', name: 'US Dollar / Moroccan Dirham', group: 'fx', assetClass: 'fx', exchange: 'FX', currency: 'MAD', sector: 'Currencies' },
  { symbol: 'EURMAD=X', display: 'EUR/MAD', name: 'Euro / Moroccan Dirham', group: 'fx', assetClass: 'fx', exchange: 'FX', currency: 'MAD', sector: 'Currencies' },
  { symbol: 'GBPUSD=X', display: 'GBP/USD', name: 'British Pound / US Dollar', group: 'fx', assetClass: 'fx', exchange: 'FX', currency: 'USD', sector: 'Currencies' },
  { symbol: 'USDJPY=X', display: 'USD/JPY', name: 'US Dollar / Japanese Yen', group: 'fx', assetClass: 'fx', exchange: 'FX', currency: 'JPY', sector: 'Currencies' },
  { symbol: 'USDCHF=X', display: 'USD/CHF', name: 'US Dollar / Swiss Franc', group: 'fx', assetClass: 'fx', exchange: 'FX', currency: 'CHF', sector: 'Currencies' },
  { symbol: 'USDCAD=X', display: 'USD/CAD', name: 'US Dollar / Canadian Dollar', group: 'fx', assetClass: 'fx', exchange: 'FX', currency: 'CAD', sector: 'Currencies' },
  { symbol: 'AUDUSD=X', display: 'AUD/USD', name: 'Australian Dollar / US Dollar', group: 'fx', assetClass: 'fx', exchange: 'FX', currency: 'USD', sector: 'Currencies' },
  { symbol: 'USDAED=X', display: 'USD/AED', name: 'US Dollar / UAE Dirham', group: 'fx', assetClass: 'fx', exchange: 'FX', currency: 'AED', sector: 'Currencies' },
  { symbol: 'USDSAR=X', display: 'USD/SAR', name: 'US Dollar / Saudi Riyal', group: 'fx', assetClass: 'fx', exchange: 'FX', currency: 'SAR', sector: 'Currencies' },
];

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

function roundNum(n, dec = 2) {
  if (typeof n !== 'number' || !Number.isFinite(n)) return null;
  const f = 10 ** dec;
  return Math.round(n * f) / f;
}

function priceDecimals(assetClass, price) {
  if (assetClass === 'fx') return price < 20 ? 4 : 2;
  if (assetClass === 'crypto' && price < 5) return 4;
  return 2;
}

async function fetchJson(url, timeoutMs = 12000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': UA, Accept: 'application/json,text/plain,*/*' },
      signal: ctrl.signal,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(t);
  }
}

async function fetchText(url, timeoutMs = 12000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': UA, Accept: 'application/rss+xml,application/xml,text/xml,*/*' },
      signal: ctrl.signal,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } finally {
    clearTimeout(t);
  }
}

async function fetchYahooChart(item) {
  const encoded = encodeURIComponent(item.symbol);
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encoded}?range=1y&interval=1d&includePrePost=false`;
  const json = await fetchJson(url);
  const result = json?.chart?.result?.[0];
  if (!result) throw new Error('Empty chart result');

  const meta = result.meta || {};
  const timestamps = result.timestamp || [];
  const q = result.indicators?.quote?.[0] || {};
  const opens = q.open || [];
  const highs = q.high || [];
  const lows = q.low || [];
  const closes = q.close || [];
  const vols = q.volume || [];

  const bars = [];
  for (let i = 0; i < timestamps.length; i++) {
    const c = closes[i];
    if (typeof c !== 'number' || !Number.isFinite(c) || c <= 0) continue;
    const dec = priceDecimals(item.assetClass, c);
    const o = typeof opens[i] === 'number' && Number.isFinite(opens[i]) ? opens[i] : c;
    const h = typeof highs[i] === 'number' && Number.isFinite(highs[i]) ? highs[i] : Math.max(o, c);
    const l = typeof lows[i] === 'number' && Number.isFinite(lows[i]) ? lows[i] : Math.min(o, c);
    const v = typeof vols[i] === 'number' && Number.isFinite(vols[i]) ? Math.round(vols[i]) : 0;
    bars.push([timestamps[i], roundNum(o, dec), roundNum(h, dec), roundNum(l, dec), roundNum(c, dec), v]);
  }

  if (bars.length === 0) throw new Error('No valid OHLCV bars');

  const lastBar = bars[bars.length - 1];
  const prevBar = bars.length > 1 ? bars[bars.length - 2] : lastBar;
  const price = typeof meta.regularMarketPrice === 'number' && meta.regularMarketPrice > 0
    ? meta.regularMarketPrice
    : lastBar[4];
  const prevClose = typeof meta.chartPreviousClose === 'number' && meta.chartPreviousClose > 0 && bars.length === 1
    ? meta.chartPreviousClose
    : typeof meta.previousClose === 'number' && meta.previousClose > 0
      ? meta.previousClose
      : prevBar[4];

  const dec = priceDecimals(item.assetClass, price);
  const change = roundNum(price - prevClose, dec);
  const changePct = prevClose > 0 ? roundNum(((price - prevClose) / prevClose) * 100, 2) : 0;

  let high52w = typeof meta.fiftyTwoWeekHigh === 'number' ? meta.fiftyTwoWeekHigh : null;
  let low52w = typeof meta.fiftyTwoWeekLow === 'number' ? meta.fiftyTwoWeekLow : null;
  if (!high52w || !low52w) {
    high52w = Math.max(...bars.map((b) => b[2]));
    low52w = Math.min(...bars.map((b) => b[3]));
  }

  const dayHigh = typeof meta.regularMarketDayHigh === 'number' && meta.regularMarketDayHigh > 0
    ? meta.regularMarketDayHigh
    : lastBar[2];
  const dayLow = typeof meta.regularMarketDayLow === 'number' && meta.regularMarketDayLow > 0
    ? meta.regularMarketDayLow
    : lastBar[3];
  const volume = typeof meta.regularMarketVolume === 'number' && meta.regularMarketVolume > 0
    ? Math.round(meta.regularMarketVolume)
    : lastBar[5];

  const avgVolBars = bars.slice(-30).map((b) => b[5]).filter((v) => v > 0);
  const avgVolume = avgVolBars.length > 0
    ? Math.round(avgVolBars.reduce((a, b) => a + b, 0) / avgVolBars.length)
    : 0;

  const spark = bars.slice(-24).map((b) => b[4]);

  return {
    symbol: item.symbol,
    display: item.display,
    name: meta.shortName || meta.longName || item.name,
    group: item.group,
    assetClass: item.assetClass,
    exchange: meta.fullExchangeName || meta.exchangeName || item.exchange,
    currency: meta.currency || item.currency,
    sector: item.sector,
    binance: item.binance || null,
    price: roundNum(price, dec),
    prevClose: roundNum(prevClose, dec),
    open: roundNum(lastBar[1], dec),
    dayHigh: roundNum(dayHigh, dec),
    dayLow: roundNum(dayLow, dec),
    high52w: roundNum(high52w, dec),
    low52w: roundNum(low52w, dec),
    change,
    changePct,
    volume,
    avgVolume,
    marketTime: meta.regularMarketTime || lastBar[0],
    spark,
    bars,
  };
}

async function fetchFxRates() {
  try {
    const data = await fetchJson('https://open.er-api.com/v6/latest/USD', 10000);
    if (data?.result === 'success' && data.rates) {
      const keep = ['USD', 'EUR', 'MAD', 'GBP', 'JPY', 'CHF', 'CAD', 'AUD', 'AED', 'SAR', 'CNY', 'INR', 'TRY', 'BRL', 'KRW', 'HKD', 'SGD'];
      const rates = {};
      for (const k of keep) {
        if (typeof data.rates[k] === 'number') rates[k] = roundNum(data.rates[k], 6);
      }
      return { base: 'USD', updatedAt: data.time_last_update_utc || new Date().toISOString(), rates };
    }
  } catch (err) {
    console.warn('[MARKETS] FX ER-API fallback failed:', err.message);
  }
  return null;
}

async function fetchFearGreed() {
  try {
    const data = await fetchJson('https://api.alternative.me/fng/?limit=7', 8000);
    if (Array.isArray(data?.data) && data.data.length > 0) {
      const cur = data.data[0];
      return {
        value: Number(cur.value),
        classification: cur.value_classification,
        timestamp: Number(cur.timestamp),
        history: data.data.map((d) => ({ value: Number(d.value), label: d.value_classification, ts: Number(d.timestamp) })),
      };
    }
  } catch (err) {
    console.warn('[MARKETS] Fear & Greed fetch failed:', err.message);
  }
  return null;
}

function decodeXml(str) {
  return String(str || '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeImageUrl(rawImg) {
  if (!rawImg || !rawImg.startsWith('https://')) return null;
  let url = rawImg.trim();
  // Upgrade BBC low-res 240px thumbnails to crisp 800px editorial photos
  if (url.includes('ichef.bbci.co.uk/ace/standard/240/')) {
    url = url.replace('/ace/standard/240/', '/ace/standard/800/');
  }
  // Optimize oversized 1920px CNBC og:images to fast 800x450 thumbnails
  if (url.includes('image.cnbcfm.com/') && url.includes('w=1920')) {
    url = url.replace('w=1920&h=1080', 'w=800&h=450').replace('w=1920', 'w=800');
  }
  return url;
}

function parseRssItems(xml, sourceName, max = 8) {
  const items = [];
  const blocks = xml.match(/<item\b[\s\S]*?<\/item>/gi) || [];
  for (const block of blocks) {
    const title = decodeXml((block.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1]);
    const link = decodeXml((block.match(/<link[^>]*>([\s\S]*?)<\/link>/i) || [])[1]);
    const pubDate = decodeXml((block.match(/<pubDate[^>]*>([\s\S]*?)<\/pubDate>/i) || [])[1]);
    const desc = decodeXml((block.match(/<description[^>]*>([\s\S]*?)<\/description>/i) || [])[1]);
    const imgMatch =
      block.match(/<media:content[^>]+url=["']([^"']+)["']/i) ||
      block.match(/<media:thumbnail[^>]+url=["']([^"']+)["']/i) ||
      block.match(/<enclosure[^>]+url=["']([^"']+)["']/i);
    const rawImg = imgMatch ? decodeXml(imgMatch[1]) : null;
    const image = normalizeImageUrl(rawImg);

    if (!title || !link || !link.startsWith('http')) continue;
    // Detect mentioned tickers in headline/desc
    const hay = `${title} ${desc}`.toUpperCase();
    const tickers = [];
    for (const sym of ['NVDA', 'AAPL', 'MSFT', 'GOOGL', 'AMZN', 'META', 'TSLA', 'AMD', 'TSM', 'AVGO', 'ASML', 'INTC', 'PLTR', 'BTC', 'ETH', 'SOL', 'GOLD', 'OIL', 'S&P 500', 'NASDAQ', 'FED']) {
      if (hay.includes(sym)) tickers.push(sym);
    }
    const parsedTime = pubDate ? Date.parse(pubDate) : NaN;
    items.push({
      title,
      link,
      source: sourceName,
      publishedAt: Number.isFinite(parsedTime) ? new Date(parsedTime).toISOString() : new Date().toISOString(),
      summary: desc.slice(0, 220),
      image,
      tickers: tickers.slice(0, 4),
    });
    if (items.length >= max) break;
  }
  return items;
}

async function resolveOgImage(url) {
  try {
    const html = await fetchText(url, 6000);
    const m =
      html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i) ||
      html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i) ||
      html.match(/<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["']/i);
    const img = m ? normalizeImageUrl(decodeXml(m[1])) : null;
    if (img && !img.includes('cnbc_logo') && !img.includes('default')) {
      return img;
    }
  } catch {
    // ignore
  }
  return null;
}

async function verifyBrowserImage(url) {
  if (!url) return false;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 5000);
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      headers: {
        'User-Agent': UA,
        Accept: 'image/avif,image/webp,image/apng,image/*,*/*;q=0.8',
      },
    });
    const ct = (res.headers.get('content-type') || '').toLowerCase();
    const corp = (res.headers.get('cross-origin-resource-policy') || '').toLowerCase();
    // Cancel body download once headers are verified
    res.body?.cancel?.().catch(() => {});
    return res.ok && ct.startsWith('image/') && corp !== 'same-origin';
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchFinancialNews() {
  const feeds = [
    { name: 'MarketWatch', url: 'https://feeds.content.dowjones.io/public/rss/mw_topstories', max: 8 },
    { name: 'CNBC Markets', url: 'https://search.cnbc.com/rs/search/combinedcms/view.xml?partnerId=wrss01&id=20910258', max: 6 },
    { name: 'CNBC Tech', url: 'https://search.cnbc.com/rs/search/combinedcms/view.xml?partnerId=wrss01&id=19854910', max: 6 },
    { name: 'BBC Business', url: 'https://feeds.bbci.co.uk/news/business/rss.xml', max: 6 },
    { name: 'Cointelegraph', url: 'https://cointelegraph.com/rss', max: 5 },
  ];
  const all = [];
  for (const feed of feeds) {
    try {
      const xml = await fetchText(feed.url, 9000);
      all.push(...parseRssItems(xml, feed.name, feed.max));
    } catch (err) {
      console.warn(`[MARKETS] News RSS failed (${feed.name}):`, err.message);
    }
  }
  // Deduplicate by title
  const seen = new Set();
  const candidates = [];
  for (const item of all.sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt))) {
    const key = item.title.toLowerCase().slice(0, 60);
    if (seen.has(key)) continue;
    seen.add(key);
    candidates.push(item);
    if (candidates.length >= 26) break;
  }

  // Enrich articles lacking inline RSS thumbnails via og:image in parallel
  const needOg = candidates.filter((item) => !item.image);
  await Promise.all(
    needOg.map(async (item) => {
      item.image = await resolveOgImage(item.link);
    })
  );

  // Verify every image URL actually returns HTTP 200 image/* for browsers (blocks 403/hotlink-protected CDNs)
  await Promise.all(
    candidates.map(async (item) => {
      if (item.image) {
        const ok = await verifyBrowserImage(item.image);
        if (!ok) item.image = null;
      }
    })
  );

  // Prioritize articles with verified real photos so news cards always display real article photography
  const withPhoto = candidates.filter((item) => Boolean(item.image));
  const withoutPhoto = candidates.filter((item) => !item.image);
  return [...withPhoto, ...withoutPhoto].slice(0, 20);
}

async function runPool(items, concurrency, fn) {
  const results = new Array(items.length);
  let idx = 0;
  async function worker() {
    while (idx < items.length) {
      const cur = idx++;
      try {
        results[cur] = await fn(items[cur]);
      } catch (err) {
        console.warn(`[MARKETS] Skipped ${items[cur].symbol}: ${err.message}`);
        results[cur] = null;
      }
    }
  }
  await Promise.all(Array.from({ length: concurrency }, () => worker()));
  return results.filter(Boolean);
}

async function main() {
  let prevPayload = null;
  if (fs.existsSync(OUT_PATH)) {
    try {
      prevPayload = JSON.parse(fs.readFileSync(OUT_PATH, 'utf-8'));
    } catch {
      prevPayload = null;
    }
  }

  console.log(`[MARKETS] Syncing ${UNIVERSE.length} global assets, FX, Fear & Greed & financial news...`);

  const [fetchedAssets, fx, fearGreed, news] = await Promise.all([
    runPool(UNIVERSE, 6, fetchYahooChart),
    fetchFxRates(),
    fetchFearGreed(),
    fetchFinancialNews(),
  ]);

  // Merge with previous snapshot if any individual ticker momentarily failed
  const fetchedMap = new Map(fetchedAssets.map((a) => [a.symbol, a]));
  const prevMap = new Map((prevPayload?.assets || []).map((a) => [a.symbol, a]));
  const mergedAssets = [];

  for (const item of UNIVERSE) {
    const fresh = fetchedMap.get(item.symbol);
    if (fresh) mergedAssets.push(fresh);
    else if (prevMap.has(item.symbol)) mergedAssets.push(prevMap.get(item.symbol));
  }

  if (mergedAssets.length === 0) {
    console.warn('[MARKETS] Warning: 0 assets fetched (likely offline/sandbox). Keeping existing snapshot if present.');
    if (prevPayload) return;
    process.exit(1);
  }

  const payload = {
    schemaVersion: '1.0.0',
    syncedAt: new Date().toISOString(),
    source: 'KRONVEX Market Intelligence Pipeline (Yahoo Finance Chart, Open ER-API, Alternative.me, CNBC/Yahoo RSS)',
    count: mergedAssets.length,
    fx: fx || prevPayload?.fx || { base: 'USD', updatedAt: new Date().toISOString(), rates: { USD: 1, EUR: 0.92, MAD: 9.85, GBP: 0.79, JPY: 155 } },
    fearGreed: fearGreed || prevPayload?.fearGreed || null,
    news: news.length > 0 ? news : prevPayload?.news || [],
    assets: mergedAssets,
  };

  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, JSON.stringify(payload), 'utf-8');
  const kb = (Buffer.byteLength(JSON.stringify(payload)) / 1024).toFixed(1);
  console.log(`[MARKETS] Wrote ${OUT_PATH} (${mergedAssets.length} assets, ${payload.news.length} news, ${kb} KB).`);
}

main().catch((err) => {
  console.error('[MARKETS] Fatal:', err);
  process.exit(1);
});
