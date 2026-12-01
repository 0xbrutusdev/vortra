import { PageScripts } from '../page-scripts';

const topics = [
  {label:'Start',items:[['intro','Introduction'],['quick-start','Quick start'],['data','Market data'],['ledger','Simulation ledger']]},
  {label:'Products',items:[['hook','Hook pools'],['vault','Basis vault'],['ftoken','fTokens'],['swap','Rate swaps'],['opt','Rate options'],['pos','Position tokens']]},
  {label:'Reference',items:[['fees','Fees'],['api','API'],['risk','Risks']]},
];

export default function DocsView(){let number=0;return <>
<main className="wrap docs-layout" id="docs-top">
  <aside className="docs-sidebar" aria-label="Documentation navigation">
    <label className="docs-search"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></svg><input id="docs-search" type="search" placeholder="Search docs" aria-label="Search documentation topics" aria-controls="docs-topics"/><kbd aria-hidden="true">/</kbd></label>
    <button className="docs-topics-toggle" id="docs-topics-toggle" aria-controls="docs-topics" aria-expanded="false">Browse topics <span aria-hidden="true">+</span></button>
    <p className="docs-search-status" id="docs-search-status" role="status" aria-live="polite" hidden />
    <nav id="docs-topics" className="docs-sidebar-nav" aria-label="Documentation topics">
      {topics.map(group=><div className="docs-topic-group" key={group.label}><h2>{group.label}</h2>{group.items.map(([id,label])=><a href={'#'+id} key={id} data-doc-link={id} className={id==='intro'?'is-active':''} aria-current={id==='intro'?'location':undefined}><span>{String(++number).padStart(2,'0')}</span>{label}</a>)}</div>)}
      <p className="docs-no-results" id="docs-no-results" hidden>No matching topics. Try a product name, formula, or endpoint.</p>
    </nav>
    <a className="docs-sidebar-app" href="/hooks">Explore the app <span aria-hidden="true">&#8599;</span></a>
  </aside>
  <article className="docs-article" aria-label="VORTRA documentation">
    <section id="intro" className="docs-intro docs-section" data-doc-section>
      <div className="docs-intro-grid"><div><div className="docs-eyebrow"><span>Documentation</span><span className="docs-preview-label">Simulation</span></div><h1 tabIndex={-1}>How VORTRA<br/><span className="g">works.</span></h1><p className="docs-intro-copy">From stock tokens to a full derivatives book. Understand the hedges, funding, margin and fees behind every VORTRA product on Elysium Chain.</p></div>
      <aside className="docs-diagram" aria-label="VORTRA combines long stock and short perpetual exposure">
        <div className="docs-diagram-brand"><span className="logo-image"><img src="/brand/vortra.png" alt="" width={36} height={36}/></span><div><strong>One stock. Two legs.</strong><span>Inside the derivatives layer</span></div></div>
        <div className="docs-legs"><div><span className="cap">Spot leg</span><strong>Long stock</strong><span>+q shares</span></div><span className="docs-legs-plus" aria-hidden="true">+</span><div><span className="cap">Perp leg</span><strong>Short perp</strong><span>&#8722;q contracts</span></div></div>
        <div className="docs-flow" aria-hidden="true"><span/><span/><span/></div>
        <p>Matched exposure.<br/><strong>Funding, basis and costs drive the result.</strong></p>
        <div className="docs-mechanisms"><a href="#hook">Hooks</a><a href="#vault">Vault</a><a href="#swap">Rates</a><a href="#pos">Positions</a></div>
      </aside></div>
      <div className="docs-shortcuts" aria-label="Documentation shortcuts">
        <a href="#quick-start"><strong>Quick start <span aria-hidden="true">&#8594;</span></strong><span>Choose a product and explore the simulation.</span></a>
        <a href="#hook"><strong>Mechanisms <span aria-hidden="true">&#8594;</span></strong><span>Follow the hedge, funding and position math.</span></a>
        <a href="#risk"><strong>Risks <span aria-hidden="true">&#8594;</span></strong><span>Understand losses, margin and data limits.</span></a>
        <a href="#api"><strong>API <span aria-hidden="true">&#8594;</span></strong><span>Read endpoints, payloads and market data.</span></a>
      </div>
    </section>
    <section id="quick-start" className="docs-section" data-doc-section>
      <span className="docs-section-label">Start / Quick start</span><h2 tabIndex={-1}>From an idea to a position.</h2>
      <p>Choose the exposure you want before choosing the instrument. VORTRA's app is a simulation ledger; connecting an address does not transfer funds or request token approvals.</p>
      <ol className="docs-steps"><li><strong>Explore the markets.</strong> <a href="/hooks">Open the app</a> to compare oracle prices, perp marks and funding. Check the feed status before acting.</li><li><strong>Choose your instrument.</strong> Use <a href="/hooks">hook pools</a> for swaps and liquidity, the <a href="/vault">basis vault</a> for a stock-and-perp strategy, <a href="/rates">funding markets</a> for rate exposure, or <a href="/positions">position tokens</a> for leverage.</li><li><strong>Connect an account.</strong> Use the wallet control in the app. Accounts start at 0 USDC. Connecting a wallet does not add funds; trades require sufficient available ledger funds or holdings. Review the quote, costs and margin before submitting.</li><li><strong>Track the result.</strong> Revisit the product page to manage holdings, withdraw, redeem or close. Funding can turn negative and leverage can lead to liquidation.</li></ol>
      <div className="docs-callout"><strong>Simulation first.</strong><p>Balances and trades are recorded on VORTRA's ledger. They are not onchain deposits or live Hyperliquid orders. Read <a href="#ledger">how the ledger works</a> and the <a href="#risk">risk reference</a> before using a product.</p></div>
    </section>
<section id="data" className="docs-section" data-doc-section><h2 tabIndex={-1}>{"Data"}</h2>
<p>{"VORTRA reads Hyperliquid's public info endpoint every three seconds for sixteen equity perps. Per market it takes the "}<b>{"oracle price"}</b>{" (the stock's spot price), the "}<b>{"mark price"}</b>{" (where the perp trades) and the "}<b>{"hourly funding rate"}</b>{". Between two reads, funding accrues at the earlier rate:"}</p>
<pre>{"dRate   = funding × seconds / 3600\r\ncumRate += dRate                  // funding per 1 USDC of notional\r\ncumFU   += mark × dRate           // funding per share of the perp\r\nfIdx    ×= 1 + dRate              // the fToken index"}</pre>
<p>{"At most 300 seconds are applied per read, so an outage does not create a jump."}</p>

</section><section id="ledger" className="docs-section" data-doc-section><h2 tabIndex={-1}>{"Ledger"}</h2>
<p>{"An Elysium address is an account. New accounts start with "}<b>{"0 USDC"}</b>{" on the VORTRA ledger. Connecting a wallet does not credit funds, transfer funds, or request approval. Trades require sufficient available ledger funds or asset holdings. Every trade, funding payment and fee is an entry on that ledger at the prices above. Elysium is chain "}<code>{"99901"}</code>{"."}</p>

</section><section id="hook" className="docs-section" data-doc-section><h2 tabIndex={-1}>{"Hook pools"}</h2>
<p>{"Each stock has one constant-product pool against USDC with one hook attached."}</p>
<pre>{"beforeSwap   fee = clamp(5 bps + |mark − oracle| / oracle, 5 bps, 100 bps)\r\nswap         x · y = k, fee taken from the amount in\r\nafterSwap    hedge = −(stock in the pool), filled at mark, 4.5 bps taker fee on the change\r\nfunding      hedgeCash += −hedge × mark × dRate\r\nmark         hedgeCash += hedge × (mark_new − mark_old)"}</pre>
<p>{"A liquidity share is worth "}<code>{"(stock × oracle + usdc + hedgeCash) / shares"}</code>{". Adding liquidity is single-sided in USDC: the pool grows in its current ratio and the hedge is resized. Removing pays the share's value in USDC less 5 basis points on the stock part."}</p>
<p>{"When the pool price leaves the band "}<code>{"oracle × (1 ± fee)"}</code>{", arbitrage trades it back to the edge of the band and pays the fee. That is the pools' baseline volume. 90% of every fee stays in the pool, 10% goes to the protocol. Each pool opens with 200,000 USDC of protocol-owned liquidity, shown as such by the API."}</p>

</section><section id="vault" className="docs-section" data-doc-section><h2 tabIndex={-1}>{"Basis vault"}</h2>
<p>{"The vault holds "}<code>{"q"}</code>{" shares of a stock and is short "}<code>{"q"}</code>{" perps. Its value changes by:"}</p>
<pre>{"dNAV = q × (dOracle − dMark)  +  q × mark × dRate  −  costs\r\n       basis move                funding received"}</pre>
<ul><li>{"Targets are set hourly from the one-hour average funding: the five highest positive rates, weighted by rate, 35% each at most, on 90% of the vault. The remaining 10% is USDC margin."}</li><li>{"A leg is only traded when the change is more than 1% of the vault."}</li><li>{"Each trade costs 5 bps on the stock and 4.5 bps on the perp."}</li><li>{"Deposits and withdrawals are priced at net asset value. Each scales every leg and pays its own cost, so the share price does not move for other holders."}</li></ul>

</section><section id="ftoken" className="docs-section" data-doc-section><h2 tabIndex={-1}>{"fTokens"}</h2>
<p><code>{"fTSLA"}</code>{" is worth the TSLA funding index, which starts at 1.000000. Mint and redeem at the index, 5 bps each way. It rises when shorts are paid and falls when they pay."}</p>

</section><section id="swap" className="docs-section" data-doc-section><h2 tabIndex={-1}>{"Rate swaps"}</h2>
<p>{"A 30-day swap on a notional "}<code>{"N"}</code>{". The fixed rate is the one-hour average funding, annualised, plus 0.25% for the payer and minus 0.25% for the receiver."}</p>
<pre>{"carry = N × ((cumRate − cumRate_open) − fixed × years_elapsed)\r\nmark  = N × (rate_now − fixed) × years_left\r\nvalue = margin ± (carry + mark)        // + for pay fixed, − for receive fixed"}</pre>
<p>{"Margin is 5% of notional or more. The opening fee is 2 bps of notional. A swap is closed when 30 days have passed, or when its value falls to a quarter of its margin."}</p>

</section><section id="opt" className="docs-section" data-doc-section><h2 tabIndex={-1}>{"Rate options"}</h2>
<p>{"A cap or a floor on one market's funding, on a notional "}<code>{"N"}</code>{", for 7 days. The buyer pays the premium once."}</p>
<pre>{"cap   pays  N × max(0, (cumRate − cumRate_open) − strike × years_accrued)\r\nfloor pays  N × max(0, strike × years_accrued − (cumRate − cumRate_open))\r\n\r\npremium = N × (7 / 365) × Bachelier(F, strike, sd) × 1.10\r\nF  = one-hour average funding, annualised\r\nsd = standard deviation of the last day's funding ÷ √7, at least 25%"}</pre>
<p>{"The holder can exercise at any time for the payoff accrued so far, and the option settles by itself after 7 days. The fixed side of options and swaps runs on accrued time: if the price feed pauses, neither side moves."}</p>

</section><section id="pos" className="docs-section" data-doc-section><h2 tabIndex={-1}>{"Position tokens"}</h2>
<p>{"Opening a position of size "}<code>{"S"}</code>{" at leverage "}<code>{"L"}</code>{" posts "}<code>{"S / L"}</code>{" USDC of margin and mints the same number of shares. The ticker reads "}<code>{"pTSLA-5L-a1b"}</code>{": market, leverage, side, id."}</p>
<pre>{"equity      = margin + q × (mark − entry) − q × (cumFU − cumFU_open)\r\nshare value = equity / shares\r\nmaintenance = notional / (2 × max leverage)"}</pre>
<ul><li><b>{"Transfer"}</b>{" moves shares to any address."}</li><li><b>{"List"}</b>{" puts shares in escrow at a price. A buyer pays the seller, less a 0.3% fee."}</li><li><b>{"Redeem"}</b>{" closes that fraction of the position and pays its equity, less 6 bps of the closed notional."}</li><li><b>{"Liquidation"}</b>{" at maintenance takes 0.5% of notional, cancels listings and pays the rest to holders pro rata."}</li></ul>

</section><section id="fees" className="docs-section" data-doc-section><h2 tabIndex={-1}>{"Fees"}</h2>
<table><tbody><tr><td>{"hook swap"}</td><td>{"5 to 100 bps, 90% to the pool, 10% to the protocol"}</td></tr><tr><td>{"hedge order"}</td><td>{"4.5 bps, Hyperliquid's taker fee"}</td></tr><tr><td>{"vault trade"}</td><td>{"5 bps stock, 4.5 bps perp"}</td></tr><tr><td>{"fToken"}</td><td>{"5 bps mint, 5 bps redeem"}</td></tr><tr><td>{"rate swap"}</td><td>{"2 bps of notional, 0.25% spread on the fixed rate"}</td></tr><tr><td>{"rate option"}</td><td>{"10% spread inside the premium"}</td></tr><tr><td>{"position"}</td><td>{"6 bps open, 6 bps redeem, 0.5% at liquidation, 0.3% on a sale"}</td></tr></tbody></table>

</section><section id="api" className="docs-section" data-doc-section><h2 tabIndex={-1}>{"API"}</h2>
<p>{"JSON over HTTPS with open CORS. Reads need no key."}</p>
<table><tbody>
<tr><td>{"GET /api/markets"}</td><td>{"oracle, mark, basis, funding, APR, 7-day APR, fToken index and swap quotes per market"}</td></tr>
<tr><td>{"GET /api/pools"}</td><td>{"price, fee, reserves, hedge, volume, fee and funding APR per pool"}</td></tr>
<tr><td>{"GET /api/vault"}</td><td>{"share price, legs, funding, basis and cost totals, history"}</td></tr>
<tr><td>{"GET /api/positions"}</td><td>{"every position token and every listing"}</td></tr>
<tr><td>{"GET /api/stats"}</td><td>{"totals across the protocol"}</td></tr>
<tr><td>{"GET /api/feed"}</td><td>{"the last 40 events"}</td></tr>
<tr><td>{"POST /api/account"}</td><td><code>{"{wallet}"}</code>{" → balances, holdings, equity"}</td></tr>
<tr><td>{"POST /api/swap"}</td><td><code>{"{wallet, sym, side: \"buy\"|\"sell\", amount}"}</code></td></tr>
<tr><td>{"POST /api/lp/add · /api/lp/remove"}</td><td><code>{"{wallet, sym, usdc}"}</code>{" · "}<code>{"{wallet, sym, pct}"}</code></td></tr>
<tr><td>{"POST /api/vault/deposit · /withdraw"}</td><td><code>{"{wallet, usdc}"}</code>{" · "}<code>{"{wallet, pct}"}</code></td></tr>
<tr><td>{"POST /api/ftoken/buy · /sell"}</td><td><code>{"{wallet, sym, usdc}"}</code>{" · "}<code>{"{wallet, sym, pct}"}</code></td></tr>
<tr><td>{"POST /api/rateswap/open · /close"}</td><td><code>{"{wallet, sym, side: \"pay\"|\"receive\", notional, margin?}"}</code>{" · "}<code>{"{wallet, id}"}</code></td></tr>
<tr><td>{"POST /api/option/buy · /close"}</td><td><code>{"{wallet, sym, kind: \"cap\"|\"floor\", notional, strike}"}</code>{" (strike in % a year) · "}<code>{"{wallet, id}"}</code></td></tr>
<tr><td>{"POST /api/pos/open"}</td><td><code>{"{wallet, sym, side: \"long\"|\"short\", sizeUsd, lev}"}</code></td></tr>
<tr><td>{"POST /api/pos/redeem · /transfer · /list"}</td><td><code>{"{wallet, id, pct}"}</code>{" · "}<code>{"{wallet, id, to, shares}"}</code>{" · "}<code>{"{wallet, id, shares, px}"}</code></td></tr>
<tr><td>{"POST /api/pos/buy · /cancel"}</td><td><code>{"{wallet, id}"}</code>{" with the listing id"}</td></tr>
</tbody></table>
<pre>{"curl -s https://vortra.xyz/api/markets | jq '.[0]'"}</pre>

</section><section id="risk" className="docs-section" data-doc-section><h2 tabIndex={-1}>{"Risks"}</h2>
<p>{"Funding changes every hour and can turn negative, which costs fTokens, the vault and pool hedges until they rebalance. The perp can trade away from the stock, which moves the vault and widens hook fees. Leveraged position tokens and rate swaps can lose all of the margin posted. Hedged pools still pay arbitrage and hedging costs when prices move quickly."}</p>
</section>
    <div className="docs-end"><span className="cap">Keep exploring</span><a href="/hooks">Open the VORTRA app &#8599;</a><a href="#docs-top">Back to top &#8593;</a></div>
  </article>
  <aside className="docs-page-rail" aria-label="On this page"><p className="cap">On this page</p><nav aria-label="Page outline">{topics.flatMap(g=>g.items).map(([id,label])=><a href={'#'+id} key={id} data-doc-outline={id} className={id==='intro'?'is-active':''} aria-current={id==='intro'?'location':undefined}>{label}</a>)}</nav><a className="docs-back-top" href="#docs-top">Back to top &#8593;</a></aside>
</main>
<PageScripts page="docs" /></>;}
