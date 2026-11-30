import type { CSSProperties } from 'react';
import { PageScripts } from '../page-scripts';

// Original DELTA layout (5e4e96a), with VORTRA branding.
export default function LandingView(){return <>
<section id={"top"}><canvas id={"field"}></canvas><h1 className={"hero-h"}>{"Every stock token"}<br /><span className={"g"}>{"needs a perp"}</span><br />{"next door."}</h1><a className={"cue"} href={"#thesis"} aria-label={"scroll"}>{"↓"}</a></section>

<div className={"over"}>
<section id={"thesis"}><div className={"wrap"}>
  <div className={"labels reveal"}><span>{"why"}</span><i></i><span>{"a stock token"}</span><i></i><span>{"needs"}</span><i></i><span>{"derivatives"}</span></div>
  <div className={"spread reveal"}><span className={"disp"}>{"Spot."}</span><span className={"disp"}>{"Perp."}</span><span className={"disp"}>{"One venue."}</span></div>
  <p className={"lead reveal"}>{"A tokenized stock on a chain with no derivatives can be bought, held and sold. That is all. Put it beside a perp market trading billions a day and it can be "}<b>{"hedged, levered, lent against its own funding and split into rates"}</b>{". Elysium is Hyperliquid's L2, so that market is one hop away. VORTRA is what gets built in the gap."}</p>
  <div className={"frame ledger reveal"}><div className={"top"}><span className={"cap"}>{"● "}<span id={"lsym"}>{"TSLA"}</span>{" · same share, two places"}</span><span className={"yr"} id={"lpx"}>{"—"}</span></div>
    <div className={"cols"}><div><div className={"cap"} style={{"marginBottom":"8px"} as CSSProperties}>{"held on a chain with no perps"}</div>
      <div className={"lrow"}><span>{"hedge the price"}</span><span className={"open"}>{"sell it"}</span></div><div className={"lrow"}><span>{"earn on it"}</span><span className={"open"}>{"0.00%"}</span></div><div className={"lrow"}><span>{"provide liquidity"}</span><span className={"open"}>{"carry the full stock risk"}</span></div><div className={"lrow"}><span>{"leverage"}</span><span className={"open"}>{"none"}</span></div></div>
    <div><div className={"cap"} style={{"marginBottom":"8px"} as CSSProperties}>{"held on elysium, through vortra"}</div>
      <div className={"lrow"}><span>{"hedge the price"}</span><span className={"held"} id={"l1"}>{"—"}</span></div><div className={"lrow"}><span>{"earn on it"}</span><span className={"held"} id={"l2"}>{"—"}</span></div><div className={"lrow"}><span>{"provide liquidity"}</span><span className={"held"} id={"l3"}>{"—"}</span></div><div className={"lrow"}><span>{"leverage"}</span><span className={"held"} id={"l4"}>{"—"}</span></div></div></div>
    <div style={{"display":"flex","justifyContent":"space-between","alignItems":"center","marginTop":"14px","gap":"12px","flexWrap":"wrap"} as CSSProperties}><span className={"cap"} id={"lnote"}>{"numbers from hyperliquid, refreshed every 3 seconds"}</span><button className={"pbtn"} id={"lnext"}>{"next stock →"}</button></div></div>
</div></section>

<section id={"live"}><div className={"wrap"}>
  <div className={"labels reveal"}><span>{"the"}</span><i></i><span>{"book"}</span><i></i><span>{"right"}</span><i></i><span>{"now"}</span></div>
  <div className={"spread reveal"}><span className={"disp"}>{"Marked to"}</span><span className={"disp"}>{"Hyperliquid."}</span></div>
  <p className={"lead reveal"}>{"VORTRA reads the oracle price, the mark price and the hourly funding of Hyperliquid's equity perps every three seconds. "}<b>{"Every pool, hedge, vault leg, rate and position on this site is priced off those three numbers."}</b></p>
  <div className={"stats reveal"}><div><span>{"equity markets"}</span><b id={"s_m"}>{"—"}</b></div><div><span>{"value on vortra"}</span><b className={"g"} id={"s_tvl"}>{"—"}</b></div><div><span>{"hedged on hyperliquid"}</span><b id={"s_h"}>{"—"}</b></div><div><span>{"volume"}</span><b id={"s_v"}>{"—"}</b></div><div><span>{"protocol fees"}</span><b id={"s_f"}>{"—"}</b></div></div>
  <div className={"feed reveal"}><div className={"frame"}><div className={"tw"}><table><thead><tr><th>{"Market"}</th><th className={"r"}>{"Oracle"}</th><th className={"r"}>{"Perp mark"}</th><th className={"r"}>{"Basis"}</th><th className={"r"}>{"Funding APR"}</th><th className={"r"}>{"HL open interest"}</th></tr></thead><tbody id={"board"}></tbody></table></div></div><div className={"frame"} id={"acts"} style={{"overflow":"hidden"} as CSSProperties}></div></div>
</div></section>

<section id={"products"}><div className={"wrap"}>
  <div className={"labels reveal"}><span>{"what"}</span><i></i><span>{"the gap"}</span><i></i><span>{"is"}</span><i></i><span>{"filled with"}</span></div>
  <div className={"mark reveal"}><span id={"bigmark"}></span><h2>{"Four things a stock token can do once "}<b>{"a deep perp market"}</b>{" sits beside it, each one "}<b>{"live on this site"}</b>{":"}</h2></div>
  <div className={"cards"}>
    <div className={"dc frame"}><span className={"cap"}>{"01 · hooks"}</span><div><h4>{"Pools that hedge themselves"}</h4><p>{"A hook on each stock/USDC pool sets the swap fee from the perp basis, then shorts the pool's stock on Hyperliquid after every trade. LPs keep fees and funding."}</p></div><div className={"rep"}><b id={"r1"}>{"—"}</b><a href={"/hooks"}>{"open pools ↗"}</a></div></div>
    <div className={"dc frame"}><span className={"cap"}>{"02 · vault"}</span><div><h4>{"The basis trade in one share"}</h4><p>{"Long the stock, short the perp, collect what shorts are paid. Rebalanced hourly to the five highest-paying names. Deposits priced at net asset value."}</p></div><div className={"rep"}><b id={"r2"}>{"—"}</b><a href={"/vault"}>{"open vault ↗"}</a></div></div>
    <div className={"dc frame"}><span className={"cap"}>{"03 · rates, spot"}</span><div><h4>{"fTokens"}</h4><p>{"A token that holds one market's funding stream. Starts at $1.00 and compounds at whatever the perp pays, hour by hour. Mint and redeem at the index."}</p></div><div className={"rep"}><b id={"r3"}>{"—"}</b><a href={"/rates"}>{"mint ↗"}</a></div></div>
    <div className={"dc frame"}><span className={"cap"}>{"03 · rates, swaps"}</span><div><h4>{"Fixed for floating"}</h4><p>{"Lock a funding rate for 30 days. Pay fixed to be long the rate, receive fixed to be short it. Settles against Hyperliquid's realised funding."}</p></div><div className={"rep"}><b id={"r4"}>{"—"}</b><a href={"/rates"}>{"trade rates ↗"}</a></div></div>
    <div className={"dc frame"}><span className={"cap"}>{"03 · rates, options"}</span><div><h4>{"Caps and floors"}</h4><p>{"An option on funding itself. Pay a premium once; a cap pays if the 7-day average runs above your strike, a floor if it runs below. The premium is the most you can lose."}</p></div><div className={"rep"}><b id={"r6"}>{"—"}</b><a href={"/rates"}>{"buy an option ↗"}</a></div></div>
    <div className={"dc frame"}><span className={"cap"}>{"04 · positions"}</span><div><h4>{"Perps you can hand over"}</h4><p>{"A leveraged position minted as shares. Send it, sell a slice of it at any price, or redeem it for its equity. Funding and liquidation follow the token."}</p></div><div className={"rep"}><b id={"r5"}>{"—"}</b><a href={"/positions"}>{"mint ↗"}</a></div></div>
    <div className={"dc frame"}><span className={"cap"}>{"open"}</span><div><h4>{"Read it yourself"}</h4><p>{"Every number above comes from a public JSON API with open CORS. Markets, pools, vault legs, funding indices and the order board, refreshed every three seconds."}</p></div><div className={"rep"}><b>{"/api/markets"}</b><a href={"/docs"}>{"docs ↗"}</a></div></div>
  </div>
</div></section>

<section id={"funding"}><div className={"sheet"}>
  <div className={"labels reveal"}><span>{"what"}</span><i></i><span>{"shorts"}</span><i></i><span>{"are paid"}</span></div>
  <h2 className={"disp reveal"} style={{"textAlign":"center"} as CSSProperties}>{"Funding is the yield."}</h2>
  <p className={"lead reveal"}>{"When more traders want to be long a stock perp than short it, longs pay shorts every hour. Whoever holds the stock and shorts the perp collects that without taking the price. These are the live annualised rates the hook hedges, the vault and the fTokens are earning."}</p>
  <div className={"bars reveal"} id={"bars"}></div>
</div></section>

<section id={"compare"}><div className={"wrap"}>
  <div className={"labels reveal"}><span>{"one"}</span><i></i><span>{"share"}</span><i></i><span>{"three"}</span><i></i><span>{"homes"}</span></div>
  <div className={"spread reveal"}><span className={"disp"}>{"Same stock."}</span><span className={"disp"}>{"More to do."}</span></div>
  <p className={"lead reveal"}>{"A token is only as useful as the market around it. "}<b>{"What can the holder do without leaving the venue?"}</b></p>
  <div className={"cmp frame reveal"}>
    <div><span className={"cap"}>{"stock token + vortra"}</span><h4>{"Works"}</h4><span className={"cap"}>{"spot and derivatives together"}</span><div className={"k"} style={{"marginTop":"18px"} as CSSProperties}><span>{"hedge"}</span><b>{"Perp short at Hyperliquid's mark, sized by the hook"}</b></div><div className={"k"}><span>{"yield"}</span><b>{"Swap fees plus hourly funding"}</b></div><div className={"k"}><span>{"rates"}</span><b>{"fTokens and 30-day swaps"}</b></div><div className={"k"}><span>{"leverage"}</span><b>{"Up to the perp's limit, as a transferable token"}</b></div></div>
    <div><span className={"cap"}>{"stock token alone"}</span><h4>{"Sits"}</h4><span className={"cap"}>{"spot only"}</span><div className={"k"} style={{"marginTop":"18px"} as CSSProperties}><span>{"hedge"}</span><b>{"Sell the token"}</b></div><div className={"k"}><span>{"yield"}</span><b>{"Dividends, where the issuer passes them on"}</b></div><div className={"k"}><span>{"rates"}</span><b>{"None"}</b></div><div className={"k"}><span>{"leverage"}</span><b>{"Borrow elsewhere, if a lender lists it"}</b></div></div>
    <div><span className={"cap"}>{"perp alone"}</span><h4>{"Floats"}</h4><span className={"cap"}>{"derivatives only"}</span><div className={"k"} style={{"marginTop":"18px"} as CSSProperties}><span>{"hedge"}</span><b>{"Nothing underneath to hedge"}</b></div><div className={"k"}><span>{"yield"}</span><b>{"Funding, with the full price risk"}</b></div><div className={"k"}><span>{"rates"}</span><b>{"Paid or received, never traded"}</b></div><div className={"k"}><span>{"leverage"}</span><b>{"Yes, bound to one account"}</b></div></div>
  </div>
</div></section>

<section id={"roadmap"}><div className={"wrap"}>
  <div className={"labels reveal"}><span>{"from"}</span><i></i><span>{"ledger"}</span><i></i><span>{"to"}</span><i></i><span>{"contracts"}</span></div>
  <div className={"spread reveal"}><span className={"disp"}>{"The"}</span><span className={"disp"}>{"roadmap."}</span></div>
  <div className={"tline reveal"}>
    <div><div className={"ph"}><b>{"phase 1"}</b><span>{"live"}</span></div><p><strong>{"The engine."}</strong>{" Oracle, mark and funding for sixteen equity perps read from Hyperliquid every three seconds."}</p></div>
    <div><div className={"ph"}><b>{"phase 2"}</b><span>{"live"}</span></div><p><strong>{"Four products."}</strong> <a href={"/hooks"}>{"Hook pools"}</a>{", the "}<a href={"/vault"}>{"basis vault"}</a>{", "}<a href={"/rates"}>{"funding rates"}</a>{" and "}<a href={"/positions"}>{"position tokens"}</a>{", on one ledger."}</p></div>
    <div><div className={"ph"}><b>{"phase 3"}</b><span>{"now"}</span></div><p><strong>{"$VTR."}</strong>{" The token launches on Elysium and funds the contract work."}</p></div>
    <div><div className={"ph"}><b>{"phase 4"}</b><span>{"next"}</span></div><p><strong>{"Contracts."}</strong>{" The hook on Uniswap v4 pools and the vault as an onchain share, with hedges placed on Hyperliquid."}</p></div>
    <div><div className={"ph"}><b>{"phase 5"}</b><span>{"live"}</span></div><p><strong>{"Options on funding."}</strong> <a href={"/rates"}>{"Caps and floors"}</a>{" on the rate, 7-day term, settled on the funding Hyperliquid pays."}</p></div>
  </div>
  <div className={"rowc reveal"} style={{"marginTop":"46px"} as CSSProperties}><a className={"pbtn"} href={"/docs"}>{"read the docs ↗"}</a><a className={"pbtn"} href={"/hooks"}>{"open the pools ↗"}</a><a className={"pbtn"} href={"/vault"}>{"open the vault ↗"}</a></div>
</div></section>

<section id={"faq"}><div className={"wrap"}>
  <div className={"labels reveal"}><span>{"things"}</span><i></i><span>{"people"}</span><i></i><span>{"keep"}</span><i></i><span>{"asking"}</span></div>
  <div className={"spread reveal"}><span className={"disp"}>{"Questions."}</span><span className={"disp"}>{"Answers."}</span></div>
  <div className={"faq"}>
    <div className={"reveal"}><h5>{"Where do the prices and funding rates come from?"}</h5><p>{"From Hyperliquid's public info API, for the equity perps listed there: TSLA, NVDA, AAPL, MSFT, GOOGL, AMZN, META, HOOD, COIN, PLTR, AMD, MU, INTC, MSTR, CRCL and NFLX. VORTRA reads three numbers per market every three seconds. The oracle price is the stock's spot price, the mark price is where the perp trades, and funding is the hourly rate longs pay shorts. The seven-day rate on the funding board is the average of Hyperliquid's own funding history."}</p></div>
    <div className={"reveal"}><h5>{"What exactly does the hook do?"}</h5><p>{"Three things. Before a swap it sets the fee: 5 basis points plus the distance between the perp's mark and the stock's oracle price, capped at 100. After the swap it reads how much stock the pool holds and resizes a perp short to match, at Hyperliquid's mark, paying Hyperliquid's taker fee of 4.5 basis points on the change. Between swaps the short collects or pays funding into the pool. The "}<a href={"/hooks"}>{"hooks page"}</a>{" shows all three numbers for every pool."}</p></div>
    <div className={"reveal"}><h5>{"What does a liquidity provider end up holding?"}</h5><p>{"A share of the pool's stock, its USDC and its hedge account. Because the hedge is the same size as the stock, a rise or fall in the share price largely cancels. What moves the share value is swap fees coming in, funding on the hedge, hedge trading costs, and what arbitrageurs take when the price moves between hedges. One tenth of swap fees goes to the protocol."}</p></div>
    <div className={"reveal"}><h5>{"What does the vault earn, and what can it lose?"}</h5><p>{"It holds stock and shorts the same number of perps. It earns the funding paid to shorts. It loses when funding turns negative before the next hourly rebalance, when the perp's premium over spot widens while the position is open, and on trading costs each time it rebalances. It never holds a name whose one-hour average funding is negative. The "}<a href={"/vault"}>{"vault page"}</a>{" splits the result into funding, basis and costs."}</p></div>
    <div className={"reveal"}><h5>{"What is an fToken?"}</h5><p>{"A claim on one market's funding index. The index starts at 1.000000 and is multiplied by one plus the funding rate, pro rata, every time VORTRA reads Hyperliquid. Mint at the index, redeem at the index, 5 basis points each way. If funding is positive it grows. If funding is negative it shrinks."}</p></div>
    <div className={"reveal"}><h5>{"How does a rate swap settle?"}</h5><p>{"You choose a notional and a side. The payer of fixed owes the locked annual rate on the notional for the time elapsed and is owed the funding Hyperliquid actually paid over that time. The receiver is the mirror. The open swap is also marked against the current one-hour average rate for the days remaining. It closes after 30 days, when you close it, or when losses reach three quarters of the margin."}</p></div>
    <div className={"reveal"}><h5>{"How do caps and floors work?"}</h5><p>{"They are options on the funding rate with a 7-day term. You choose a notional and a strike, and pay a premium once. A cap pays notional times the amount by which the funding actually paid exceeds the strike, for the time elapsed. A floor pays when funding comes in under the strike. You can exercise at any time for what has built up, and it settles by itself on day 7. The premium comes from the normal model on the 7-day average rate, with volatility measured from the last day of funding, plus a 10% spread. It is the most you can lose."}</p></div>
    <div className={"reveal"}><h5>{"What happens to a position token at liquidation?"}</h5><p>{"A position is liquidated when its equity falls to the maintenance margin, which is half the initial margin at the market's maximum leverage. A fee of 0.5% of notional is taken, open listings are cancelled, and whatever equity is left is paid to every holder in proportion to their shares."}</p></div>
    <div className={"reveal"}><h5>{"Where do my funds sit?"}</h5><p>{"In your wallet. VORTRA does not take deposits: connecting reads your address, nothing is transferred and no approval is requested. Each address opens with 10,000 USDC on the VORTRA ledger, and every swap, hedge, funding payment and fee is booked on that ledger at Hyperliquid's live prices."}</p></div>
    <div className={"reveal"}><h5>{"What is $VTR?"}</h5><p>{"The protocol's token on Elysium. Its contract address appears at the bottom of this page when it launches. Protocol fees are counted live in the figures above: one tenth of hook swap fees, plus mint, swap, trading and listing fees."}</p></div>
  </div>
</div></section>

<section className={"follow"}><canvas id={"rays"}></canvas><div className={"wrap"}>
  <div className={"side"}><div className={"cap"} style={{"marginBottom":"8px"} as CSSProperties}>{"follow"}</div><span id={"soc"}></span><p>{"Derivatives for tokenized equities"}</p></div>
  <div style={{"textAlign":"center"} as CSSProperties}><div className={"cap"} style={{"marginBottom":"14px"} as CSSProperties}>{"● "}<span id={"fH"}>{"…"}</span>{" markets live from hyperliquid"}</div><h2>{"Put the perp next door"}</h2><div className={"rowc"} style={{"marginTop":"26px"} as CSSProperties}><a className={"pbtn"} href={"/hooks"}>{"open the app ↗"}</a><div className={"ca"} id={"ca"}></div></div></div>
  <div className={"side"} style={{"textAlign":"right"} as CSSProperties}><div className={"cap"} style={{"marginBottom":"8px"} as CSSProperties}>{"built for"}</div><p>{"Elysium · chain 99901. Prices, marks and funding from Hyperliquid."}</p></div>
</div></section>
</div>
<PageScripts page="landing" /></>;}
