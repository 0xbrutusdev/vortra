import type { CSSProperties } from 'react';
import { PageScripts } from '../page-scripts';

// Original DELTA layout (5e4e96a), with VORTRA branding.
export default function VaultView(){return <>
<main className={"wrap"}>
<section className={"hero"}><span className={"kick"}>{"// basis vault · long stock, short perp"}</span>
<h1>{"The whole basis trade,"}<br /><span className={"g"}>{"in one share."}</span></h1>
<p>{"The vault buys the stock and shorts the same number of perps on Hyperliquid. Price moves cancel. What is left is the funding the shorts are paid every hour, plus or minus changes in the gap between perp and spot."}</p></section>
<div className={"kpis"} id={"kp"}></div>
<div className={"lay"}>
<div className={"stack"}>
 <div className={"card pn"}><div className={"tabs"} id={"mode"}><button data-m={"dep"} className={"on"}>{"Deposit"}</button><button data-m={"wd"}>{"Withdraw"}</button></div>
  <div className={"f"}><div className={"lbl"} id={"alab"}>{"Amount · USDC"}</div><input id={"amt"} inputMode={"decimal"} placeholder={"0.00"} autoComplete={"off"} /></div>
  <div style={{"marginTop":"14px"} as CSSProperties} id={"quote"}></div>
  <button className={"btn pri full"} id={"go"}>{"Deposit"}</button><div id={"msg"}></div></div>
 <div className={"card pn"}><div className={"lbl"} style={{"marginBottom":"8px"} as CSSProperties}>{"How the return is made"}</div><div id={"how"}></div>
  <p className={"note"} style={{"marginTop":"12px"} as CSSProperties}>{"Legs are sized by the one-hour average funding rate, five names at most, 35% each at most, and only names where shorts are being paid. 10% of the vault stays in USDC as margin. A deposit or withdrawal scales every leg and pays its own trading cost, so existing holders are not diluted."}</p></div>
</div>
<div className={"stack"}>
 <div className={"card"}><div className={"hd"}><h3>{"Share price"}</h3><span className={"cap"} id={"cc"}></span></div><div className={"chart"}><canvas id={"cv"} role="img" aria-label="Recorded vault share price history" aria-describedby="chart-note"></canvas></div><p className="vault-chart-note" id="chart-note" role="status">Loading recorded share prices.</p></div>
 <div className={"card"}><div className={"hd"}><h3>{"Legs"}</h3><span className={"cap"} id={"lc"}></span></div><div className={"tw"}><table><thead><tr><th>{"Market"}</th><th className={"r"}>{"Weight"}</th><th className={"r"}>{"Long stock"}</th><th className={"r"}>{"Short perp"}</th><th className={"r"}>{"Basis"}</th><th className={"r"}>{"Funding now"}</th><th className={"r"}>{"1h average"}</th></tr></thead><tbody id={"legs"}></tbody></table></div></div>
</div>
</div>
</main>
<PageScripts page="vault" /></>;}
