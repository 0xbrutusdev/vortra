import type { CSSProperties } from 'react';
import { PageScripts } from '../page-scripts';

// Original DELTA layout (5e4e96a), with VORTRA branding.
export default function HooksView(){return <>
<main className={"wrap"}>
<section className={"hero"}><span className={"kick"}>{"// strategy hooks · stock / usdc pools"}</span>
<h1>{"Pools that"}<br /><span className={"g"}>{"hedge themselves."}</span></h1>
<p>{"Each pool runs one hook. Before a swap it sets the fee from the perp's distance to spot. After the swap it shorts exactly the stock the pool now holds, at Hyperliquid's mark. Liquidity providers keep the fees and the funding, without the stock exposure."}</p></section>
<div className={"kpis"} id={"kp"}></div>
<div className={"frame cb"} id={"cb"}></div>
<div className={"lay"}>
<div className={"stack"}>
 <div className={"card pn"}><div className={"tabs"} id={"mode"}><button data-m={"buy"} className={"on"}>{"Buy"}</button><button data-m={"sell"}>{"Sell"}</button><button data-m={"add"}>{"Add liquidity"}</button><button data-m={"rem"}>{"Remove"}</button></div>
  <div className={"f"}><div className={"lbl"}>{"Pool"}</div><select id={"sym"}></select></div>
  <div className={"f"}><div className={"lbl"} id={"alab"}>{"Pay · USDC"}</div><input id={"amt"} inputMode={"decimal"} placeholder={"0.00"} autoComplete={"off"} /></div>
  <div style={{"marginTop":"14px"} as CSSProperties} id={"quote"}></div>
  <button className={"btn pri full"} id={"go"}>{"Swap"}</button><div id={"msg"}></div></div>
 <div className={"card"}><div className={"hd"}><h3>{"Hook trace"}</h3><span className={"cap"}>{"live"}</span></div><div className={"log"} id={"log"}></div></div>
</div>
<div className={"stack"}>
 <div className={"card"}><div className={"hd"}><h3>{"Pools"}</h3><span className={"cap"} id={"pc"}></span></div><div className={"tw"}><table><thead><tr><th>{"Pair"}</th><th className={"r"}>{"Pool price"}</th><th className={"r"}>{"Oracle"}</th><th className={"r"}>{"Hook fee"}</th><th className={"r"}>{"TVL"}</th><th className={"r"}>{"Hedge on HL"}</th><th className={"r"}>{"24h volume"}</th><th className={"r"}>{"Fee APR"}</th><th className={"r"}>{"Funding APR"}</th></tr></thead><tbody id={"rows"}></tbody></table></div></div>
 <div className={"card"}><div className={"hd"}><h3>{"Your stock and liquidity"}</h3><span className={"cap"} id={"eq"}></span></div><div id={"mine"}><div className={"empty"}>{"Connect to see your balances."}</div></div></div>
</div>
</div>
</main>
<PageScripts page="hooks" /></>;}
