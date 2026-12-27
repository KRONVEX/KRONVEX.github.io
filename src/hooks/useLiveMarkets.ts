import { useEffect, useRef, useState } from 'react';
import type { FearGreedPayload, FxRatesPayload, MarketAsset, MarketsPayload, MarketNewsItem } from '../types/markets';

interface UseLiveMarketsState {
  loading: boolean;
  error: string | null;
  syncedAt: string | null;
  assets: MarketAsset[];
  fx: FxRatesPayload | null;
  fearGreed: FearGreedPayload | null;
  news: MarketNewsItem[];
  wsConnected: boolean;
  lastLiveTickAt: number | null;
}

export function useLiveMarkets(): UseLiveMarketsState {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [syncedAt, setSyncedAt] = useState<string | null>(null);
  const [assets, setAssets] = useState<MarketAsset[]>([]);
  const [fx, setFx] = useState<FxRatesPayload | null>(null);
  const [fearGreed, setFearGreed] = useState<FearGreedPayload | null>(null);
  const [news, setNews] = useState<MarketNewsItem[]>([]);
  const [wsConnected, setWsConnected] = useState(false);
  const [lastLiveTickAt, setLastLiveTickAt] = useState<number | null>(null);

  const binanceMapRef = useRef<Map<string, string>>(new Map());

  // 1. Load static snapshot from /api/markets.json (zero impact on main bundle)
  useEffect(() => {
    let active = true;
    const base = import.meta.env.BASE_URL || '/';
    fetch(`${base}api/markets.json`, { cache: 'no-cache' })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<MarketsPayload>;
      })
      .then((data) => {
        if (!active) return;
        const map = new Map<string, string>();
        for (const a of data.assets || []) {
          if (a.binance) map.set(a.binance.toUpperCase(), a.symbol);
        }
        binanceMapRef.current = map;
        setAssets(data.assets || []);
        setFx(data.fx || null);
        setFearGreed(data.fearGreed || null);
        setNews(data.news || []);
        setSyncedAt(data.syncedAt || null);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load market snapshot');
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // 2. Live Browser-Direct FX (Open ER-API incl. MAD) & Live Fear & Greed Index
  useEffect(() => {
    if (loading) return;
    let active = true;

    fetch('https://open.er-api.com/v6/latest/USD')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!active || d?.result !== 'success' || !d.rates) return;
        const keep = ['USD', 'EUR', 'MAD', 'GBP', 'JPY', 'CHF', 'CAD', 'AUD', 'AED', 'SAR', 'CNY', 'INR', 'TRY', 'BRL', 'KRW', 'HKD', 'SGD'];
        const rates: Record<string, number> = {};
        for (const k of keep) {
          if (typeof d.rates[k] === 'number') rates[k] = Math.round(d.rates[k] * 1e6) / 1e6;
        }
        setFx({ base: 'USD', updatedAt: d.time_last_update_utc || new Date().toISOString(), rates });

        // Update FX pairs live in assets list
        setAssets((prev) =>
          prev.map((a) => {
            if (a.assetClass !== 'fx') return a;
            let liveRate: number | null = null;
            if (a.symbol === 'EURUSD=X' && rates.EUR) liveRate = 1 / rates.EUR;
            else if (a.symbol === 'GBPUSD=X' && rates.GBP) liveRate = 1 / rates.GBP;
            else if (a.symbol === 'AUDUSD=X' && rates.AUD) liveRate = 1 / rates.AUD;
            else if (a.symbol === 'USDMAD=X' && rates.MAD) liveRate = rates.MAD;
            else if (a.symbol === 'EURMAD=X' && rates.MAD && rates.EUR) liveRate = rates.MAD / rates.EUR;
            else if (a.symbol === 'USDJPY=X' && rates.JPY) liveRate = rates.JPY;
            else if (a.symbol === 'USDCHF=X' && rates.CHF) liveRate = rates.CHF;
            else if (a.symbol === 'USDCAD=X' && rates.CAD) liveRate = rates.CAD;
            else if (a.symbol === 'USDAED=X' && rates.AED) liveRate = rates.AED;
            else if (a.symbol === 'USDSAR=X' && rates.SAR) liveRate = rates.SAR;

            if (!liveRate || !Number.isFinite(liveRate)) return a;
            const dec = liveRate < 20 ? 4 : 2;
            const rounded = Number(liveRate.toFixed(dec));
            const change = Number((rounded - a.prevClose).toFixed(dec));
            const changePct = a.prevClose > 0 ? Number((((rounded - a.prevClose) / a.prevClose) * 100).toFixed(2)) : a.changePct;
            return { ...a, price: rounded, change, changePct, isLiveStream: true };
          })
        );
      })
      .catch(() => {});

    fetch('https://api.alternative.me/fng/?limit=7')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!active || !Array.isArray(d?.data) || d.data.length === 0) return;
        const cur = d.data[0];
        setFearGreed({
          value: Number(cur.value),
          classification: cur.value_classification,
          timestamp: Number(cur.timestamp),
          history: d.data.map((x: { value: string; value_classification: string; timestamp: string }) => ({
            value: Number(x.value),
            label: x.value_classification,
            ts: Number(x.timestamp),
          })),
        });
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [loading]);

  // 3. Real-Time Binance Public WebSocket for all 10 Crypto assets (throttled state batch every 1200ms for smooth 60fps UI)
  useEffect(() => {
    if (loading || binanceMapRef.current.size === 0) return;
    let closed = false;
    let ws: WebSocket | null = null;
    const pendingTicks = new Map<string, { price: number; open: number; high: number; low: number; vol: number }>();

    const streams = Array.from(binanceMapRef.current.keys())
      .map((s) => `${s.toLowerCase()}@miniTicker`)
      .join('/');

    const flushTimer = window.setInterval(() => {
      if (pendingTicks.size === 0) return;
      const batch = new Map(pendingTicks);
      pendingTicks.clear();
      setLastLiveTickAt(Date.now());
      setAssets((prev) =>
        prev.map((a) => {
          const tick = batch.get(a.symbol);
          if (!tick) return a;
          const dec = tick.price < 5 ? 4 : 2;
          const price = Number(tick.price.toFixed(dec));
          const prevClose = tick.open > 0 ? tick.open : a.prevClose;
          const change = Number((price - prevClose).toFixed(dec));
          const changePct = prevClose > 0 ? Number((((price - prevClose) / prevClose) * 100).toFixed(2)) : a.changePct;
          const spark = a.spark.length > 0 ? [...a.spark.slice(0, -1), price] : [price];
          return {
            ...a,
            price,
            open: Number(tick.open.toFixed(dec)),
            dayHigh: Number(tick.high.toFixed(dec)),
            dayLow: Number(tick.low.toFixed(dec)),
            change,
            changePct,
            volume: Math.round(tick.vol),
            spark,
            isLiveStream: true,
          };
        })
      );
    }, 1200);

    try {
      ws = new WebSocket(`wss://stream.binance.com:9443/stream?streams=${streams}`);
      ws.onopen = () => {
        if (!closed) setWsConnected(true);
      };
      ws.onmessage = (ev) => {
        try {
          const msg = JSON.parse(ev.data);
          const d = msg?.data;
          if (!d?.s || !d?.c) return;
          const sym = binanceMapRef.current.get(String(d.s).toUpperCase());
          if (!sym) return;
          const price = parseFloat(d.c);
          const open = parseFloat(d.o);
          const high = parseFloat(d.h);
          const low = parseFloat(d.l);
          const vol = parseFloat(d.q || d.v || '0');
          if (Number.isFinite(price) && price > 0) {
            pendingTicks.set(sym, { price, open, high, low, vol });
          }
        } catch {
          // ignore malformed tick
        }
      };
      ws.onerror = () => {
        if (!closed) setWsConnected(false);
      };
      ws.onclose = () => {
        if (!closed) setWsConnected(false);
      };
    } catch {
      setWsConnected(false);
    }

    return () => {
      closed = true;
      window.clearInterval(flushTimer);
      try {
        ws?.close();
      } catch {
        // ignore
      }
    };
  }, [loading]);

  return { loading, error, syncedAt, assets, fx, fearGreed, news, wsConnected, lastLiveTickAt };
}
