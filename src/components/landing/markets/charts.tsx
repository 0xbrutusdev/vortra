import type {Market,Observation} from './model';
import {currency,percent} from './model';

export function FundingChart({markets,selected}:{markets:Market[];selected:string}){
 const ranked=[...markets].sort((a,b)=>b.apr-a.apr);
 const rows=ranked.slice(0,8);
 if(!rows.some(m=>m.sym===selected)){const chosen=markets.find(m=>m.sym===selected);if(chosen){rows[rows.length-1]=chosen;rows.sort((a,b)=>b.apr-a.apr);}}
 const max=Math.max(...rows.map(m=>Math.abs(m.apr)),.001);
 return <div className="terminal-funding-chart" role="img" aria-label="Current annualized funding by equity market. Positive rates pay shorts; negative rates pay longs.">{rows.map(m=><div key={m.sym} className={m.sym===selected?'selected':''}><span>{m.sym}</span><div><i style={{width:`${Math.max(1,Math.abs(m.apr)/max*100)}%`,background:m.apr<0?'#b94b5b':undefined}}/></div><b className={m.apr<0?'negative':'positive'}>{percent(m.apr)}</b></div>)}</div>;
}
export function SessionChart({observations,sym}:{observations:Observation[];sym:string}){
 if(observations.length<2)return <div className="terminal-chart-pending"><strong>{currency(observations[0]?.mark)}</strong><p>Collecting {sym} price observations.</p><small>The chart starts after two samples. No synthetic history is shown.</small></div>;
 const values=observations.flatMap(o=>[o.mark,o.oracle]);const lo=Math.min(...values),hi=Math.max(...values),padding=Math.max((hi-lo)*.15,hi*.00005,.001),low=lo-padding,high=hi+padding;
 const x=(i:number)=>58+i/(observations.length-1)*640,y=(v:number)=>18+(high-v)/(high-low)*154;
 const path=(field:'mark'|'oracle')=>observations.map((o,i)=>`${i?'L':'M'}${x(i).toFixed(2)} ${y(o[field]).toFixed(2)}`).join(' ');
 return <div className="terminal-session-chart"><svg viewBox="0 0 720 208" role="img" aria-label={`${sym} perpetual mark and oracle prices observed during this browser session`}>
  {[0,.5,1].map(t=><g key={t}><line x1="58" x2="698" y1={18+t*154} y2={18+t*154} stroke="#dee7e3"/><text x="0" y={23+t*154}>{currency(high-t*(high-low))}</text></g>)}
  <path d={path('oracle')} fill="none" stroke="#8a9f94" strokeWidth="1.5" strokeDasharray="4 4"/>
  <path d={path('mark')} fill="none" stroke="#246b59" strokeWidth="2"/>
  <text x="58" y="199">{new Date(observations[0].t).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit',second:'2-digit'})}</text><text x="650" y="199">Latest</text>
 </svg><div className="terminal-chart-legend"><span><i/>Perp mark</span><span><i/>Oracle</span><small>USD · session observations · {observations.length} samples</small></div></div>;
}
