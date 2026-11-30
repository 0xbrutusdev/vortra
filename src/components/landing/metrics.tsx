'use client';
// @refresh reset
import { useEffect, useState } from 'react';

type Stats = { markets: number; tvl: number; hedged: number };
export function LandingMetrics() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    let controller: AbortController | undefined;
    let busy = false;
    const refresh = async () => {
      if (busy) return; busy = true;
      controller = new AbortController();
      const timeout = setTimeout(() => controller?.abort(), 12000);
      try {
        const r = await fetch('/api/stats', { signal: controller.signal });
        if (!r.ok) throw Error('Unavailable');
        const data = await r.json();
        if (![data.markets, data.tvl, data.hedged].every(Number.isFinite)) throw Error('Invalid metrics');
        if (active) { setStats(data); setFailed(false); }
      }
      catch { if (active) setFailed(true); }
      finally { clearTimeout(timeout); busy = false; }
    };
    void refresh();
    const timer = setInterval(refresh, 6000);
    return () => { active = false; controller?.abort(); clearInterval(timer); };
  }, []);
  const usd = (v?: number) => v == null ? '—' : new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 2 }).format(v);
  return <div className="v-metrics">
    <dl>
      <div><dt>Equity markets</dt><dd>{stats?.markets ?? '—'}</dd></div>
      <div><dt>Ledger value</dt><dd>{usd(stats?.tvl)}</dd></div>
      <div><dt>Hedged notional</dt><dd>{usd(stats?.hedged)}</dd></div>
    </dl>
    {/* Keep the same element on the server and the first client render. */}
    <p role="status" hidden={!failed}>{failed ? 'Market data unavailable · retrying' : null}</p>
  </div>;
}
