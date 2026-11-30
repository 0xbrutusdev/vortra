'use client';
import { useEffect, useRef, useState } from 'react';
import { BrandWordmark } from '@/components/brand-wordmark';
import { brand } from '@/lib/brand';

const links = [['#overview','Protocol'],['#markets','Markets'],['#mechanisms','Products'],['#roadmap','Roadmap'],['/hooks','Hooks'],['/vault','Vault'],['/rates','Rates'],['/positions','Positions']];

export function LandingNavigation() {
  const [open,setOpen]=useState(false);
  const toggle=useRef<HTMLButtonElement>(null);
  const [status,setStatus]=useState<{markets:number;demo:boolean;live:boolean}|null>(null);
  useEffect(()=>{
    let active=true,busy=false;
    let request:AbortController|undefined;
    const refresh=async()=>{
      if(busy||document.hidden)return;
      busy=true;request=new AbortController();
      const timeout=setTimeout(()=>request?.abort(),8000);
      try{
        const response=await fetch('/api/stats',{signal:request.signal});
        if(!response.ok)throw Error('Unavailable');
        const stats=await response.json();
        if(!Number.isFinite(stats.markets))throw Error('Invalid status');
        if(active)setStatus({markets:stats.markets,demo:stats.demo===true,live:stats.live===true});
      }catch{if(active)setStatus(null);}
      finally{clearTimeout(timeout);busy=false;}
    };
    void refresh();const timer=setInterval(refresh,30000);
    document.addEventListener('visibilitychange',refresh);
    return()=>{active=false;clearInterval(timer);request?.abort();document.removeEventListener('visibilitychange',refresh);};
  },[]);
  const close=()=>setOpen(false);
  return <header className={`v-nav ${open?'is-open':''}`} onKeyDown={e=>{if(e.key==='Escape'){close();toggle.current?.focus();}}}>
    <BrandWordmark beta />
    <nav className="v-nav-links" id="v-main-menu" aria-label="Main navigation">{links.map(([href,label])=><a href={href} key={href} onClick={close}>{label}</a>)}</nav>
    <a className={`v-nav-status ${status?.live&&!status.demo?'is-live':''}`} href="#markets" aria-label={status?`${status.markets} markets, ${status.demo?'demo prices':status.live?'live prices':'cached prices'}`:'Market feed status unavailable'}><span aria-hidden="true"/>{status?`${status.markets} markets ${status.demo?'demo':status.live?'live':'cached'}`:'Feed pending'}</a>
    <div className="v-nav-actions">
      <a className="v-nav-icon" href={brand.social} target="_blank" rel="noopener noreferrer" aria-label="VORTRA on X"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.9 2H22l-6.8 7.8L23.2 22H17l-4.9-7.4L5.6 22H2.4l8.2-9.5L.8 2h6.4l4.5 6.8L18.9 2Zm-1.1 18h1.7L6.2 3.9H4.4L17.8 20Z"/></svg></a>
      <a className="v-nav-icon" href="/docs" aria-label="Documentation"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M5 3.5h10l4 4V21H5zM15 3.5V8h4M8 12h8M8 16h8"/></svg></a>
      <a className="v-nav-launch" href="/hooks">Launch app <span aria-hidden="true">↗</span></a>
    </div>
    <button className="v-menu-toggle" type="button" aria-expanded={open} aria-controls="v-main-menu" aria-label={open?'Close navigation':'Open navigation'} ref={toggle} onClick={()=>setOpen(!open)}>{open?'Close':'Menu'}<span aria-hidden="true">{open?'−':'+'}</span></button>
  </header>;
}
