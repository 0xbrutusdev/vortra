import { PageScripts } from '../page-scripts';

export default function AppView() {
  return <>
    <main className="wrap app-overview">
      <div className="hero">
        <span className="kick">VORTRA / App</span>
        <h1>One place for equity derivatives.</h1>
        <p>Compare markets, put funding to work, and manage your positions.</p>
        <p className="app-disclosure">Simulation accounts use virtual USDC. Prices and funding come from Hyperliquid; no funds are transferred from your wallet.</p>
      </div>

      <section className="app-products" aria-label="Trading products">
        <a href="/hooks"><span className="cap">01 / Hooks</span><strong>Swap &amp; provide liquidity</strong><span>Stock pools with a matching perp hedge <b aria-hidden="true">↗</b></span></a>
        <a href="/vault"><span className="cap">02 / Basis vault</span><strong>Hold the basis trade</strong><span>Long stock, short perp, one share <b aria-hidden="true">↗</b></span></a>
        <a href="/rates"><span className="cap">03 / Funding rates</span><strong>Trade the funding stream</strong><span>fTokens, fixed rates, caps and floors <b aria-hidden="true">↗</b></span></a>
        <a href="/positions"><span className="cap">04 / Position tokens</span><strong>Manage leveraged exposure</strong><span>Mint, transfer and redeem positions <b aria-hidden="true">↗</b></span></a>
      </section>

      <section className="app-metrics frame" aria-label="Protocol metrics">
        <div><span className="cap">Equity markets</span><b id="overview-markets">—</b></div>
        <div><span className="cap">Ledger value</span><b id="overview-tvl">—</b></div>
        <div><span className="cap">Hedged notional</span><b id="overview-hedged">—</b></div>
        <div><span className="cap">Protocol fees</span><b id="overview-fees">—</b></div>
      </section>

      <section className="frame app-account" aria-labelledby="account-title">
        <div className="app-section-head"><h2 id="account-title">Your account</h2><button className="btn sm" id="overview-connect">Connect wallet ↗</button></div>
        <div id="overview-account" className="app-account-body">Connect a wallet to view your balances, pool shares and positions.</div>
      </section>

      <section className="frame app-markets" aria-labelledby="markets-title">
        <div className="app-section-head"><h2 id="markets-title">Markets</h2><span className="cap" id="overview-updated">Waiting for prices</span></div>
        <div className="app-market-controls">
          <label><span className="cap">Find a market</span><input id="overview-search" type="search" placeholder="Search symbol" /></label>
          <label><span className="cap">Sort by</span><select id="overview-sort" defaultValue="oi"><option value="oi">Open interest</option><option value="apr">Funding APR</option><option value="sym">Symbol</option></select></label>
        </div>
        <div className="tw"><table><thead><tr><th>Market</th><th className="r">Oracle</th><th className="r">Perp mark</th><th className="r">Basis</th><th className="r">Funding APR</th><th className="r">HL open interest</th><th><span className="sr-only">Action</span></th></tr></thead><tbody id="overview-board"><tr><td colSpan={7}>Loading markets…</td></tr></tbody></table></div>
      </section>

      <div className="app-detail-grid">
        <section className="frame" aria-labelledby="funding-title"><div className="app-section-head"><h2 id="funding-title">Funding profile</h2><a className="cap" href="/rates">Explore rates ↗</a></div><p className="app-methodology">Current hourly funding × 8,760. Positive rates pay shorts; negative rates pay longs. Annualised rates change and are not a forecast.</p><div id="overview-funding" className="app-funding">Loading funding…</div></section>
        <section className="frame" aria-labelledby="activity-title"><div className="app-section-head"><h2 id="activity-title">Protocol activity</h2><span className="cap">Simulation ledger</span></div><div id="overview-activity" className="app-activity">Loading activity…</div></section>
      </div>
    </main>
    <PageScripts page="app" />
  </>;
}
