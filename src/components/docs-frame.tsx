'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';

const groups = [
  { title: 'Start', pages: [['introduction','Introduction'],['quick-start','Quick start']] },
  { title: 'Infrastructure', pages: [['data','Market data'],['ledger','Simulation ledger']] },
  { title: 'Products', pages: [['hook','Hedged liquidity'],['vault','Basis vault'],['ftoken','Funding tokens'],['swap','Rate swaps'],['opt','Caps & floors'],['pos','Position tokens']] },
  { title: 'Reference', pages: [['fees','Fees'],['api','API'],['risk','Risks']] },
];
const pages = groups.flatMap(group=>group.pages);

export function DocsFrame({children}:{children:ReactNode}) {
  const [query,setQuery]=useState(''),[active,setActive]=useState('introduction');
  const search=useRef<HTMLInputElement>(null);
  const [index,setIndex]=useState<Record<string,string>>({});
  useEffect(()=>{
    const headings=pages.map(([id])=>document.getElementById(id)).filter((el):el is HTMLElement=>!!el);
    const content:Record<string,string>={};
    headings.forEach(heading=>{
      let text=heading.textContent||'',next=heading.nextElementSibling;
      while(next&&next.tagName!=='H2'){text+=' '+next.textContent;next=next.nextElementSibling;}
      content[heading.id]=text.toLowerCase();
    });
    setIndex(content);
    let frame=0;
    const update=()=>{frame=0;let current=headings[0]?.id||'introduction';for(const heading of headings){if(heading.getBoundingClientRect().top<=150)current=heading.id;else break;}setActive(current);};
    const scroll=()=>{if(!frame)frame=requestAnimationFrame(update);};
    const key=(event:KeyboardEvent)=>{
      const target=event.target;
      if(event.key==='/'&&!event.metaKey&&!event.ctrlKey&&!event.altKey&&!(target instanceof HTMLElement&&target.closest('input,textarea,select,[contenteditable="true"]'))){event.preventDefault();search.current?.focus();}
      if(event.key==='Escape'&&document.activeElement===search.current){setQuery('');search.current?.blur();}
    };
    update();window.addEventListener('scroll',scroll,{passive:true});window.addEventListener('resize',scroll);document.addEventListener('keydown',key);
    return()=>{cancelAnimationFrame(frame);window.removeEventListener('scroll',scroll);window.removeEventListener('resize',scroll);document.removeEventListener('keydown',key);};
  },[]);
  const term=query.trim().toLowerCase();
  const match=([id,label]:string[])=>!term||label.toLowerCase().includes(term)||index[id]?.includes(term);
  return <div className="docs-layout">
    <aside className="docs-sidebar" aria-label="Documentation navigation">
      <div className="docs-search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></svg><input ref={search} type="search" aria-label="Search documentation" placeholder="Search docs" value={query} onChange={e=>setQuery(e.target.value)}/><kbd aria-hidden="true">/</kbd></div>
      <nav aria-label="Documentation chapters">{groups.map(group=>{const matches=group.pages.filter(match);return matches.length?<div className="docs-nav-group" key={group.title}><h2>{group.title}</h2>{matches.map(([id,label])=><a href={`#${id}`} key={id} className={active===id?'is-active':''} aria-current={active===id?'location':undefined} onClick={()=>setActive(id)}><span>{String(pages.findIndex(page=>page[0]===id)+1).padStart(2,'0')}</span>{label}</a>)}</div>:null;})}</nav>
      {!pages.some(match)&&<p className="docs-no-results" role="status">No matching chapters. Try “funding”, “margin” or “API”.</p>}
      <a className="docs-sidebar-roadmap" href="/#roadmap">VORTRA roadmap <span aria-hidden="true">↗</span></a>
    </aside>
    <main className="docs-content" id="docs-top">{children}</main>
    <aside className="docs-outline"><nav aria-label="On this page"><h2>On this page</h2>{pages.map(([id,label])=><a href={`#${id}`} key={id} className={active===id?'is-active':''} aria-current={active===id?'location':undefined} onClick={()=>setActive(id)}>{label}</a>)}<a className="docs-back-top" href="#docs-top">Back to top ↑</a></nav></aside>
  </div>;
}
