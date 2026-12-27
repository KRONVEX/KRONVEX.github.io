import type { ChartRange, MarketAsset, OhlcvTuple, TechnicalSummary } from '../types/markets';

export function computeSMA(values: number[], period: number): (number | null)[] {
  const out: (number | null)[] = new Array(values.length).fill(null);
  if (period <= 0 || values.length < period) return out;
  let sum = 0;
  for (let i = 0; i < values.length; i++) {
    sum += values[i];
    if (i >= period) sum -= values[i - period];
    if (i >= period - 1) out[i] = sum / period;
  }
  return out;
}

export function computeEMA(values: number[], period: number): (number | null)[] {
  const out: (number | null)[] = new Array(values.length).fill(null);
  if (period <= 0 || values.length < period) return out;
  const k = 2 / (period + 1);
  let seed = 0;
  for (let i = 0; i < period; i++) seed += values[i];
  let ema = seed / period;
  out[period - 1] = ema;
  for (let i = period; i < values.length; i++) {
    ema = values[i] * k + ema * (1 - k);
    out[i] = ema;
  }
  return out;
}

export function computeBollingerBands(
  values: number[],
  period = 20,
  mult = 2
): { upper: (number | null)[]; mid: (number | null)[]; lower: (number | null)[] } {
  const mid = computeSMA(values, period);
  const upper: (number | null)[] = new Array(values.length).fill(null);
  const lower: (number | null)[] = new Array(values.length).fill(null);
  for (let i = period - 1; i < values.length; i++) {
    const m = mid[i];
    if (m === null) continue;
    let sq = 0;
    for (let j = i - period + 1; j <= i; j++) {
      const d = values[j] - m;
      sq += d * d;
    }
    const std = Math.sqrt(sq / period);
    upper[i] = m + mult * std;
    lower[i] = m - mult * std;
  }
  return { upper, mid, lower };
}

export function computeRSI(values: number[], period = 14): (number | null)[] {
  const out: (number | null)[] = new Array(values.length).fill(null);
  if (values.length <= period) return out;
  let gains = 0;
  let losses = 0;
  for (let i = 1; i <= period; i++) {
    const diff = values[i] - values[i - 1];
    if (diff >= 0) gains += diff;
    else losses -= diff;
  }
  let avgGain = gains / period;
  let avgLoss = losses / period;
  out[period] = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss);

  for (let i = period + 1; i < values.length; i++) {
    const diff = values[i] - values[i - 1];
    const g = diff > 0 ? diff : 0;
    const l = diff < 0 ? -diff : 0;
    avgGain = (avgGain * (period - 1) + g) / period;
    avgLoss = (avgLoss * (period - 1) + l) / period;
    out[i] = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss);
  }
  return out;
}

export function computeMACD(
  values: number[],
  fast = 12,
  slow = 26,
  signalPeriod = 9
): { macd: (number | null)[]; signal: (number | null)[]; hist: (number | null)[] } {
  const emaFast = computeEMA(values, fast);
  const emaSlow = computeEMA(values, slow);
  const macd: (number | null)[] = values.map((_, i) =>
    emaFast[i] !== null && emaSlow[i] !== null ? (emaFast[i] as number) - (emaSlow[i] as number) : null
  );

  const validMacd: number[] = [];
  const validIdx: number[] = [];
  macd.forEach((v, i) => {
    if (v !== null) {
      validMacd.push(v);
      validIdx.push(i);
    }
  });

  const sigCompact = computeEMA(validMacd, signalPeriod);
  const signal: (number | null)[] = new Array(values.length).fill(null);
  const hist: (number | null)[] = new Array(values.length).fill(null);
  sigCompact.forEach((sv, k) => {
    const orig = validIdx[k];
    if (sv !== null && macd[orig] !== null) {
      signal[orig] = sv;
      hist[orig] = (macd[orig] as number) - sv;
    }
  });
  return { macd, signal, hist };
}

export function sliceBarsByRange(bars: OhlcvTuple[], range: ChartRange): OhlcvTuple[] {
  if (!bars || bars.length === 0) return [];
  const lastTs = bars[bars.length - 1][0];
  const daySec = 86400;

  let cutoff = 0;
  if (range === '5D') {
    return bars.slice(-Math.min(7, bars.length));
  } else if (range === '1M') {
    cutoff = lastTs - 31 * daySec;
  } else if (range === '3M') {
    cutoff = lastTs - 92 * daySec;
  } else if (range === '6M') {
    cutoff = lastTs - 183 * daySec;
  } else if (range === 'YTD') {
    const d = new Date(lastTs * 1000);
    cutoff = Math.floor(Date.UTC(d.getUTCFullYear(), 0, 1) / 1000);
  } else {
    return bars;
  }
  const sliced = bars.filter((b) => b[0] >= cutoff);
  return sliced.length >= 2 ? sliced : bars.slice(-Math.min(10, bars.length));
}

function pctReturn(bars: OhlcvTuple[], lookbackDays: number): number | null {
  if (bars.length < 2) return null;
  const last = bars[bars.length - 1];
  const cutoff = last[0] - lookbackDays * 86400;
  let ref = bars[0];
  for (let i = bars.length - 1; i >= 0; i--) {
    if (bars[i][0] <= cutoff) {
      ref = bars[i];
      break;
    }
  }
  if (!ref || ref[4] <= 0) return null;
  return ((last[4] - ref[4]) / ref[4]) * 100;
}

export function computeTechnicalSummary(asset: MarketAsset): TechnicalSummary {
  const closes = asset.bars.map((b) => b[4]);
  const price = asset.price || closes[closes.length - 1] || 0;
  const sma20Arr = computeSMA(closes, 20);
  const sma50Arr = computeSMA(closes, 50);
  const ema20Arr = computeEMA(closes, 20);
  const rsiArr = computeRSI(closes, 14);
  const macdRes = computeMACD(closes);

  const sma20 = sma20Arr[sma20Arr.length - 1] ?? null;
  const sma50 = sma50Arr[sma50Arr.length - 1] ?? null;
  const ema20 = ema20Arr[ema20Arr.length - 1] ?? null;
  const rsi14 = rsiArr[rsiArr.length - 1] ?? null;
  const macdHist = macdRes.hist[macdRes.hist.length - 1] ?? null;

  // Annualized 30D realized volatility
  let volatility30d: number | null = null;
  if (closes.length >= 31) {
    const rets: number[] = [];
    for (let i = closes.length - 30; i < closes.length; i++) {
      if (closes[i - 1] > 0) rets.push(Math.log(closes[i] / closes[i - 1]));
    }
    if (rets.length > 5) {
      const mean = rets.reduce((a, b) => a + b, 0) / rets.length;
      const variance = rets.reduce((a, b) => a + (b - mean) ** 2, 0) / rets.length;
      volatility30d = Math.sqrt(variance) * Math.sqrt(252) * 100;
    }
  }

  const return1M = pctReturn(asset.bars, 30);
  const return3M = pctReturn(asset.bars, 90);
  const return1Y = pctReturn(asset.bars, 360);
  let returnYtd: number | null = null;
  if (asset.bars.length > 1) {
    const lastTs = asset.bars[asset.bars.length - 1][0];
    const yearStart = Math.floor(Date.UTC(new Date(lastTs * 1000).getUTCFullYear(), 0, 1) / 1000);
    const firstYtd = asset.bars.find((b) => b[0] >= yearStart) || asset.bars[0];
    if (firstYtd && firstYtd[4] > 0) returnYtd = ((price - firstYtd[4]) / firstYtd[4]) * 100;
  }

  const span52 = asset.high52w - asset.low52w;
  const pos52w = span52 > 0 ? Math.max(0, Math.min(100, ((price - asset.low52w) / span52) * 100)) : 50;

  let score = 0;
  const bullishSignals: string[] = [];
  const bearishSignals: string[] = [];

  if (sma20 !== null) {
    if (price > sma20) {
      score += 20;
      bullishSignals.push(`Trading above 20-day SMA (${formatPrice(sma20, asset.assetClass, asset.currency)})`);
    } else {
      score -= 20;
      bearishSignals.push(`Trading below 20-day SMA (${formatPrice(sma20, asset.assetClass, asset.currency)})`);
    }
  }
  if (sma50 !== null) {
    if (price > sma50) {
      score += 25;
      bullishSignals.push(`Sustained above 50-day medium-term trend (${formatPrice(sma50, asset.assetClass, asset.currency)})`);
    } else {
      score -= 25;
      bearishSignals.push(`Below 50-day moving average (${formatPrice(sma50, asset.assetClass, asset.currency)})`);
    }
  }
  if (sma20 !== null && sma50 !== null) {
    if (sma20 > sma50) {
      score += 15;
      bullishSignals.push('Short-term momentum (SMA 20) leads medium-term trend (SMA 50)');
    } else {
      score -= 15;
      bearishSignals.push('SMA 20 remains below SMA 50 (bearish crossover regime)');
    }
  }
  if (rsi14 !== null) {
    if (rsi14 < 32) {
      score += 20;
      bullishSignals.push(`RSI(14) at ${rsi14.toFixed(1)} — deeply oversold mean-reversion zone`);
    } else if (rsi14 > 70) {
      score -= 15;
      bearishSignals.push(`RSI(14) at ${rsi14.toFixed(1)} — extended overbought territory`);
    } else if (rsi14 >= 52) {
      score += 10;
      bullishSignals.push(`Healthy bullish RSI(14) reading at ${rsi14.toFixed(1)}`);
    } else {
      score -= 10;
      bearishSignals.push(`Sub-50 RSI(14) momentum reading at ${rsi14.toFixed(1)}`);
    }
  }
  if (macdHist !== null) {
    if (macdHist > 0) {
      score += 20;
      bullishSignals.push('MACD histogram positive — accelerating upward impulse');
    } else {
      score -= 20;
      bearishSignals.push('MACD histogram negative — downward momentum pressure');
    }
  }

  score = Math.max(-100, Math.min(100, score));
  let rating: TechnicalSummary['rating'] = 'Neutral';
  if (score >= 45) rating = 'Strong Buy';
  else if (score >= 15) rating = 'Buy';
  else if (score <= -45) rating = 'Strong Sell';
  else if (score <= -15) rating = 'Sell';

  return {
    rating,
    score,
    rsi14,
    sma20,
    sma50,
    ema20,
    macdHist,
    volatility30d,
    return1M,
    return3M,
    returnYtd,
    return1Y,
    pos52w,
    bullishSignals,
    bearishSignals,
  };
}

export function currencyPrefix(currency: string): string {
  switch (currency) {
    case 'USD':
      return '$';
    case 'EUR':
      return '€';
    case 'GBP':
      return '£';
    case 'JPY':
      return '¥';
    case 'CNY':
      return '¥';
    case 'INR':
      return '₹';
    case 'KRW':
      return '₩';
    default:
      return '';
  }
}

export function formatPrice(value: number | null | undefined, assetClass: string, currency = 'USD'): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return '—';
  const decimals = assetClass === 'fx' ? (value < 20 ? 4 : 2) : assetClass === 'crypto' && value < 5 ? 4 : 2;
  const formatted = value.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  if (assetClass === 'index' || assetClass === 'fx') return formatted;
  const prefix = currencyPrefix(currency);
  return prefix ? `${prefix}${formatted}` : `${formatted} ${currency}`;
}

export function formatPercent(val: number | null | undefined): string {
  if (val === null || val === undefined || !Number.isFinite(val)) return '—';
  return `${val >= 0 ? '+' : ''}${val.toFixed(2)}%`;
}

export function formatCompact(num: number | null | undefined): string {
  if (num === null || num === undefined || !Number.isFinite(num) || num === 0) return '—';
  const abs = Math.abs(num);
  if (abs >= 1e12) return `${(num / 1e12).toFixed(2)}T`;
  if (abs >= 1e9) return `${(num / 1e9).toFixed(2)}B`;
  if (abs >= 1e6) return `${(num / 1e6).toFixed(2)}M`;
  if (abs >= 1e3) return `${(num / 1e3).toFixed(1)}K`;
  return String(Math.round(num));
}

export function exportOhlcvCsv(asset: MarketAsset): void {
  const header = 'Date,Open,High,Low,Close,Volume\n';
  const rows = asset.bars
    .map(([ts, o, h, l, c, v]) => {
      const date = new Date(ts * 1000).toISOString().slice(0, 10);
      return `${date},${o},${h},${l},${c},${v}`;
    })
    .join('\n');
  const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `kronvex-${asset.display.replace(/[^a-zA-Z0-9_-]/g, '_')}-ohlcv.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
