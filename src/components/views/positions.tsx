import type { CSSProperties } from 'react';
import { PageScripts } from '../page-scripts';

// Original DELTA layout (5e4e96a), with VORTRA branding.
export default function PositionsView(){return <>
<main className={"wrap"}>
<section className={"hero"}><span className={"kick"}>{"// position tokens · perps you can hand over"}</span>
<h1>{"A perp position"}<br /><span className={"g"}>{"is now a token."}</span></h1>
<p>{"Open a long or short on a Hyperliquid equity perp and it is minted as shares, one per USDC of margin. A share is worth its slice of the position's equity. Send shares to another address, list them for sale, or redeem them and that slice of the position closes."}</p></section>
<div className={"kpis"} id={"kp"}></div>
<div className={"lay"}>
<div className={"stack"}>
 <div className={"card pn"}><div className={"tabs"} id={"side"}><button data-m={"long"} className={"on"}>{"Long"}</button><button data-m={"short"}>{"Short"}</button></div>
  <div className={"f"}><div className={"lbl"}>{"Market"}</div><select id={"sym"}></select></div>
  <div className={"f"}><div className={"lbl"}>{"Position size · USDC"}</div><input id={"amt"} inputMode={"decimal"} placeholder={"0.00"} autoComplete={"off"} /></div>
  <div className={"f"}><div className={"lbl"}>{"Leverage · "}<span id={"levv"}>{"5"}</span>{"x"}</div><input id={"lev"} type={"range"} min={"1"} max={"10"} step={"1"} defaultValue={"5"} style={{"padding":"0","border":"0","accentColor":"#c8ccd2"} as CSSProperties} /></div>
  <div style={{"marginTop":"14px"} as CSSProperties} id={"quote"}></div>
  <button className={"btn pri full"} id={"go"}>{"Mint position"}</button><div id={"msg"}></div></div>
 <div className={"card pn"} id={"tool"} hidden={true}><div className={"lbl"} style={{"marginBottom":"4px"} as CSSProperties} id={"tl"}></div>
  <div className={"f"}><div className={"lbl"}>{"Shares"}</div><input id={"tsh"} inputMode={"decimal"} autoComplete={"off"} /></div>
  <div className={"f"} id={"tpxf"}><div className={"lbl"}>{"Price per share · USDC"}</div><input id={"tpx"} inputMode={"decimal"} autoComplete={"off"} /></div>
  <div className={"f"} id={"ttof"}><div className={"lbl"}>{"Recipient · 0x address"}</div><input id={"tto"} placeholder={"0x…"} spellCheck={"false"} autoComplete={"off"} /></div>
  <div style={{"display":"flex","gap":"8px"} as CSSProperties}><button className={"btn pri full"} id={"tgo"}>{"Confirm"}</button><button className={"btn full"} id={"tx"} style={{"flex":"0 0 96px"} as CSSProperties}>{"Cancel"}</button></div></div>
</div>
<div className={"stack"}>
 <div className={"card"}><div className={"hd"}><h3>{"Your position tokens"}</h3><span className={"cap"} id={"eq"}></span></div><div id={"mine"}><div className={"empty"}>{"Connect to see your position tokens."}</div></div></div>
 <div className={"card"}><div className={"hd"}><h3>{"For sale"}</h3><span className={"cap"} id={"oc"}></span></div><div id={"ord"}></div></div>
 <div className={"card"}><div className={"hd"}><h3>{"All position tokens"}</h3><span className={"cap"} id={"ac"}></span></div><div id={"all"}></div></div>
</div>
</div>
</main>
<PageScripts page="positions" /></>;}
