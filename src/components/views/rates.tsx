import type { CSSProperties } from 'react';
import { PageScripts } from '../page-scripts';

// Original DELTA layout (5e4e96a), with VORTRA branding.
export default function RatesView(){return <>
<main className={"wrap"}>
<section className={"hero"}><span className={"kick"}>{"// funding rates · spot, swaps and options"}</span>
<h1>{"Funding is a yield."}<br /><span className={"g"}>{"Now it trades."}</span></h1>
<p>{"Every hour Hyperliquid's equity perps pay funding between longs and shorts. An fToken holds that stream: one unit starts at $1.00 and compounds at the market's funding. A rate swap fixes it: pay a fixed annual rate and receive the floating one for 30 days, or the reverse. A cap or a floor is an option on it: a known premium for a payoff if the rate breaks your strike."}</p></section>
<div className={"kpis"} id={"kp"}></div>
<div className={"lay"}>
<div className={"stack"}>
 <div className={"card pn"}><div className={"tabs"} id={"mode"}><button data-m={"buy"} className={"on"}>{"fToken"}</button><button data-m={"pay"}>{"Pay fixed"}</button><button data-m={"receive"}>{"Receive"}</button><button data-m={"cap"}>{"Cap"}</button><button data-m={"floor"}>{"Floor"}</button></div>
  <div className={"f"}><div className={"lbl"}>{"Market"}</div><select id={"sym"}></select></div>
  <div className={"f"}><div className={"lbl"} id={"alab"}>{"Amount · USDC"}</div><input id={"amt"} inputMode={"decimal"} placeholder={"0.00"} autoComplete={"off"} /></div>
  <div className={"f"} id={"kf"} hidden={true}><div className={"lbl"}>{"Strike · % a year"}</div><input id={"k"} inputMode={"decimal"} autoComplete={"off"} /></div>
  <div style={{"marginTop":"14px"} as CSSProperties} id={"quote"}></div>
  <button className={"btn pri full"} id={"go"}>{"Mint"}</button><div id={"msg"}></div></div>
 <div className={"card pn"}><div className={"lbl"} style={{"marginBottom":"8px"} as CSSProperties}>{"Reading an option"}</div><p className={"note"}>{"A cap pays when funding, averaged over 7 days, runs above your strike. A floor pays when it runs below. You pay the premium once and cannot lose more than that. Payoff is notional times the gap between the funding actually paid and the strike, for the time elapsed. Exercise any time for what has built up, or let it settle on day 7. The premium uses the normal model on the 7-day average rate, with volatility taken from the last day of funding, plus a 10% spread."}</p></div>
 <div className={"card pn"}><div className={"lbl"} style={{"marginBottom":"8px"} as CSSProperties}>{"Reading a swap"}</div><p className={"note"}>{"Pay fixed is the long: you gain when funding runs above the rate you locked. Receive fixed is the short: you keep the fixed rate and owe the floating one. The fixed rate is the one-hour average funding, annualised, plus or minus 0.25%. Margin is 5% of notional or more. A swap closes itself after 30 days, or earlier if three quarters of its margin is gone."}</p></div>
</div>
<div className={"stack"}>
 <div className={"card"}><div className={"hd"}><h3>{"Funding board"}</h3><span className={"cap"}>{"hyperliquid · hourly"}</span></div><div className={"tw"}><table><thead><tr><th>{"Market"}</th><th className={"r"}>{"Funding / hour"}</th><th className={"r"}>{"APR now"}</th><th className={"r"}>{"7-day APR"}</th><th className={"r"}>{"fToken"}</th><th className={"r"}>{"Pay fixed"}</th><th className={"r"}>{"Receive fixed"}</th></tr></thead><tbody id={"rows"}></tbody></table></div></div>
 <div className={"card"}><div className={"hd"}><h3>{"Your rate book"}</h3><span className={"cap"} id={"eq"}></span></div><div id={"mine"}><div className={"empty"}>{"Connect to see your fTokens and swaps."}</div></div></div>
</div>
</div>
</main>
<PageScripts page="rates" /></>;}
