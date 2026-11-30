export type Market = { sym:string; oracle:number; mark:number; basisBps:number; funding:number; apr:number; twapApr:number; apr7:number|null; change:number; maxLev:number; vol24:number; oi:number; fIdx:number; payFixed:number; receiveFixed:number };
export type Pool = {sym:string;fee:number;tvl:number;fundingApr:number;feeApr:number};
export type Stats = {markets:number;tvl:number;hedged:number;poolTvl:number;vaultTvl:number;fTvl:number;posTvl:number;swapNotional:number;fees:number;positions:number;swaps:number;demo:boolean;live:boolean;lastPrice:number};
export type Event = {t:number;sym?:string;kind:string;text:string;usd:number};
export type Observation = {t:number;mark:number;oracle:number};
export type MarketFilter = 'all'|'positive'|'negative'|'watchlist';
export type MarketSort = 'volume'|'funding'|'change'|'basis';
export const companies:Record<string,string>={TSLA:'Tesla',NVDA:'NVIDIA',AAPL:'Apple',MSFT:'Microsoft',GOOGL:'Alphabet',AMZN:'Amazon',META:'Meta',HOOD:'Robinhood',COIN:'Coinbase',PLTR:'Palantir',AMD:'AMD',MU:'Micron',INTC:'Intel',MSTR:'Strategy',CRCL:'Circle',NFLX:'Netflix'};
export function filterMarkets(markets:Market[],query:string,filter:MarketFilter,sort:MarketSort,watchlist:string[]){
 const q=query.trim().toLowerCase();
 return markets.filter(m=>(!q||`${m.sym} ${companies[m.sym]||''}`.toLowerCase().includes(q))&&(filter!=='positive'||m.apr>0)&&(filter!=='negative'||m.apr<0)&&(filter!=='watchlist'||watchlist.includes(m.sym))).sort((a,b)=>{
  const value=(m:Market)=>sort==='funding'?m.apr:sort==='change'?m.change:sort==='basis'?Math.abs(m.basisBps):m.vol24;
  return value(b)-value(a)||a.sym.localeCompare(b.sym);
 });
}
export function positionPreview(market:Market,notional:number,leverage:number,side:'long'|'short',feeRate=.0006){
 const size=Number.isFinite(notional)?Math.max(0,Math.min(notional,1e8)):0;
 const lev=Math.max(1,Math.min(Number.isFinite(leverage)?leverage:1,market.maxLev));
 return {margin:size/lev,fee:size*feeRate,fundingPerDay:size*market.funding*24*(side==='long'?-1:1),leverage:lev};
}
export function selectMarket(sym:string){try{localStorage.setItem('delta_sym',sym);}catch{/* Navigation still works if browser storage is unavailable. */}}
export const currency=(value:number|undefined,compact=false)=>value==null||!Number.isFinite(value)?'—':new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',notation:compact?'compact':'standard',maximumFractionDigits:compact?2:2}).format(value);
export const percent=(value:number|undefined,digits=2)=>value==null||!Number.isFinite(value)?'—':`${(value*100).toFixed(digits)}%`;
export const signed=(value:number,suffix='')=>`${value>0?'+':''}${value.toFixed(2)}${suffix}`;
