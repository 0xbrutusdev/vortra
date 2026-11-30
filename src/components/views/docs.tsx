import { DocsFrame } from '../docs-frame';
import { BrandWordmark } from '../brand-wordmark';

export default function DocsView() {
  return <div className="docs-shell">
<header className="docs-topbar"><BrandWordmark/><nav aria-label="Documentation header"><a href="/">Protocol</a><a href="/#markets">Markets</a><a href="/hooks" className="docs-app-link">Launch app ↗</a></nav></header>
<DocsFrame>
<section className="docs-hero"><div><div className="docs-kicker">Documentation <span>Simulation</span></div><h1>How it <em>works.</em></h1><p>Every formula VORTRA uses, in the order money moves through it, and the public API that serves the numbers.</p></div><div className="docs-engine-preview" aria-label="VORTRA architecture overview"><div className="docs-preview-brand"><span>V</span><div><strong>The VORTRA engine</strong><small>Equity derivatives · Elysium</small></div></div><div className="docs-preview-inputs"><span>Oracle</span><span>Perp mark</span><span>Funding</span></div><div className="docs-preview-flow"><span>Hyperliquid market data</span><i aria-hidden="true">↓</i><strong>Shared simulation ledger</strong><i aria-hidden="true">↓</i></div><div className="docs-preview-products"><span>Hook pools</span><span>Basis vault</span><span>Funding markets</span><span>Position tokens</span></div><p>One market engine. Four connected mechanisms.</p></div></section>
<nav className="docs-quick-links" aria-label="Quick documentation links">{[['#quick-start','Quick start','Find your first product.'],['#vault','Vault math','Basis, funding and NAV.'],['#risk','Risks','Understand your exposure.'],['#api','API','JSON endpoints and payloads.']].map(([href,title,text])=><a href={href} key={href}><strong>{title}<span aria-hidden="true">↗</span></strong><span>{text}</span></a>)}</nav>
<article className="docs-article">
<h2 id="introduction">Where markets converge.</h2>
<p>VORTRA connects tokenized equities to hedged liquidity, a basis vault, tradable funding and transferable perpetual positions on Elysium. This documentation explains the existing simulation ledger, its calculations and its API.</p>
<p>Prices, marks and funding come from Hyperliquid or explicitly labelled demo data. Connecting an address does not transfer funds or request approval. Onchain contracts remain a planned roadmap phase.</p>
<h2 id="quick-start">Quick start</h2>
<ol><li>Open <a href="/#markets">the market board</a> to compare oracle prices, perpetual marks, basis and funding.</li><li>Choose <a href="/hooks">liquidity pools</a>, the <a href="/vault">basis vault</a>, <a href="/rates">funding markets</a> or <a href="/positions">position tokens</a> for the exposure you want.</li><li>Connect a browser wallet or enter an Elysium address in the application. Each address starts with 10,000 simulated USDC.</li><li>Review the quote, fees and risks before submitting a simulated action. Your account balance and product holdings update on the ledger.</li></ol>
<h2 id="data">{"Data"}</h2>
<p>{"VORTRA reads Hyperliquid's public info endpoint every three seconds for sixteen equity perps. Per market it takes the "}<b>{"oracle price"}</b>{" (the stock's spot price), the "}<b>{"mark price"}</b>{" (where the perp trades) and the "}<b>{"hourly funding rate"}</b>{". Between two reads, funding accrues at the earlier rate:"}</p>
<pre>{"dRate   = funding × seconds / 3600\r\ncumRate += dRate                  // funding per 1 USDC of notional\r\ncumFU   += mark × dRate           // funding per share of the perp\r\nfIdx    ×= 1 + dRate              // the fToken index"}</pre>
<p>{"At most 300 seconds are applied per read, so an outage does not create a jump."}</p>

<h2 id="ledger">{"Ledger"}</h2>
<p>{"An Elysium address is an account. Each address opens with "}<b>{"10,000 USDC"}</b>{" on the VORTRA ledger. Nothing is transferred from the wallet and no approval is requested. Every trade, hedge order, funding payment and fee is an entry on that ledger at the prices above. Elysium is chain "}<code>{"99901"}</code>{"."}</p>

<h2 id="hook">{"Hook pools"}</h2>
<p>{"Each stock has one constant-product pool against USDC with one hook attached."}</p>
<pre>{"beforeSwap   fee = clamp(5 bps + |mark − oracle| / oracle, 5 bps, 100 bps)\r\nswap         x · y = k, fee taken from the amount in\r\nafterSwap    hedge = −(stock in the pool), filled at mark, 4.5 bps taker fee on the change\r\nfunding      hedgeCash += −hedge × mark × dRate\r\nmark         hedgeCash += hedge × (mark_new − mark_old)"}</pre>
<p>{"A liquidity share is worth "}<code>{"(stock × oracle + usdc + hedgeCash) / shares"}</code>{". Adding liquidity is single-sided in USDC: the pool grows in its current ratio and the hedge is resized. Removing pays the share's value in USDC less 5 basis points on the stock part."}</p>
<p>{"When the pool price leaves the band "}<code>{"oracle × (1 ± fee)"}</code>{", arbitrage trades it back to the edge of the band and pays the fee. That is the pools' baseline volume. 90% of every fee stays in the pool, 10% goes to the protocol. Each pool opens with 200,000 USDC of protocol-owned liquidity, shown as such by the API."}</p>

<h2 id="vault">{"Basis vault"}</h2>
<p>{"The vault holds "}<code>{"q"}</code>{" shares of a stock and is short "}<code>{"q"}</code>{" perps. Its value changes by:"}</p>
<pre>{"dNAV = q × (dOracle − dMark)  +  q × mark × dRate  −  costs\r\n       basis move                funding received"}</pre>
<ul><li>{"Targets are set hourly from the one-hour average funding: the five highest positive rates, weighted by rate, 35% each at most, on 90% of the vault. The remaining 10% is USDC margin."}</li><li>{"A leg is only traded when the change is more than 1% of the vault."}</li><li>{"Each trade costs 5 bps on the stock and 4.5 bps on the perp."}</li><li>{"Deposits and withdrawals are priced at net asset value. Each scales every leg and pays its own cost, so the share price does not move for other holders."}</li></ul>

<h2 id="ftoken">{"fTokens"}</h2>
<p><code>{"fTSLA"}</code>{" is worth the TSLA funding index, which starts at 1.000000. Mint and redeem at the index, 5 bps each way. It rises when shorts are paid and falls when they pay."}</p>

<h2 id="swap">{"Rate swaps"}</h2>
<p>{"A 30-day swap on a notional "}<code>{"N"}</code>{". The fixed rate is the one-hour average funding, annualised, plus 0.25% for the payer and minus 0.25% for the receiver."}</p>
<pre>{"carry = N × ((cumRate − cumRate_open) − fixed × years_elapsed)\r\nmark  = N × (rate_now − fixed) × years_left\r\nvalue = margin ± (carry + mark)        // + for pay fixed, − for receive fixed"}</pre>
<p>{"Margin is 5% of notional or more. The opening fee is 2 bps of notional. A swap is closed when 30 days have passed, or when its value falls to a quarter of its margin."}</p>

<h2 id="opt">{"Rate options"}</h2>
<p>{"A cap or a floor on one market's funding, on a notional "}<code>{"N"}</code>{", for 7 days. The buyer pays the premium once."}</p>
<pre>{"cap   pays  N × max(0, (cumRate − cumRate_open) − strike × years_accrued)\r\nfloor pays  N × max(0, strike × years_accrued − (cumRate − cumRate_open))\r\n\r\npremium = N × (7 / 365) × Bachelier(F, strike, sd) × 1.10\r\nF  = one-hour average funding, annualised\r\nsd = standard deviation of the last day's funding ÷ √7, at least 25%"}</pre>
<p>{"The holder can exercise at any time for the payoff accrued so far, and the option settles by itself after 7 days. The fixed side of options and swaps runs on accrued time: if the price feed pauses, neither side moves."}</p>

<h2 id="pos">{"Position tokens"}</h2>
<p>{"Opening a position of size "}<code>{"S"}</code>{" at leverage "}<code>{"L"}</code>{" posts "}<code>{"S / L"}</code>{" USDC of margin and mints the same number of shares. The ticker reads "}<code>{"pTSLA-5L-a1b"}</code>{": market, leverage, side, id."}</p>
<pre>{"equity      = margin + q × (mark − entry) − q × (cumFU − cumFU_open)\r\nshare value = equity / shares\r\nmaintenance = notional / (2 × max leverage)"}</pre>
<ul><li><b>{"Transfer"}</b>{" moves shares to any address."}</li><li><b>{"List"}</b>{" puts shares in escrow at a price. A buyer pays the seller, less a 0.3% fee."}</li><li><b>{"Redeem"}</b>{" closes that fraction of the position and pays its equity, less 6 bps of the closed notional."}</li><li><b>{"Liquidation"}</b>{" at maintenance takes 0.5% of notional, cancels listings and pays the rest to holders pro rata."}</li></ul>

<h2 id="fees">{"Fees"}</h2>
<table><tbody><tr><td>{"hook swap"}</td><td>{"5 to 100 bps, 90% to the pool, 10% to the protocol"}</td></tr><tr><td>{"hedge order"}</td><td>{"4.5 bps, Hyperliquid's taker fee"}</td></tr><tr><td>{"vault trade"}</td><td>{"5 bps stock, 4.5 bps perp"}</td></tr><tr><td>{"fToken"}</td><td>{"5 bps mint, 5 bps redeem"}</td></tr><tr><td>{"rate swap"}</td><td>{"2 bps of notional, 0.25% spread on the fixed rate"}</td></tr><tr><td>{"rate option"}</td><td>{"10% spread inside the premium"}</td></tr><tr><td>{"position"}</td><td>{"6 bps open, 6 bps redeem, 0.5% at liquidation, 0.3% on a sale"}</td></tr></tbody></table>

<h2 id="api">{"API"}</h2>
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

<h2 id="risk">{"Risks"}</h2>
<p>{"Funding changes every hour and can turn negative, which costs fTokens, the vault and pool hedges until they rebalance. The perp can trade away from the stock, which moves the vault and widens hook fees. Leveraged position tokens and rate swaps can lose all of the margin posted. Hedged pools still pay arbitrage and hedging costs when prices move quickly."}</p>
</article>
<footer className="docs-footer"><span>VORTRA · Elysium Chain</span><a href="https://x.com/VortraFi" target="_blank" rel="noopener noreferrer">Follow VortraFi ↗</a><a href="/#roadmap">Roadmap ↗</a></footer>
</DocsFrame></div>;
}
