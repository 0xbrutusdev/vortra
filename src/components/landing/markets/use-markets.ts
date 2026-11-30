'use client';
import {useEffect,useState} from 'react';
import type {Event,Market,Stats} from './model';

export function useMarkets(){
 const [data,setData]=useState<{markets:Market[];stats:Stats|null;feed:Event[];updated:number}>({markets:[],stats:null,feed:[],updated:0});
 const [failed,setFailed]=useState(false),[loading,setLoading]=useState(true),[retry,setRetry]=useState(0);
 useEffect(()=>{
  let active=true,busy=false,controller:AbortController|null=null;
  const load=async()=>{
   if(busy||document.hidden)return;busy=true;controller=new AbortController();
   const timeout=setTimeout(()=>controller?.abort(),12000);
   try{
    const paths=['markets','stats','feed'];
    const results=await Promise.allSettled(paths.map(async path=>{const r=await fetch('/api/'+path,{signal:controller!.signal});if(!r.ok)throw Error('Unavailable');const d=await r.json();if(d.error)throw Error(d.error);return d;}));
    if(!active)return;
    const value=(i:number)=>results[i].status==='fulfilled'?results[i].value:null;
    const markets=value(0) as Market[]|null;
    if(!Array.isArray(markets)||!markets.length)throw Error('Market data unavailable');
    const now=Date.now();
    setData({markets,stats:value(1)||null,feed:Array.isArray(value(2))?value(2):[],updated:now});
    setFailed(false);
   }catch{if(active)setFailed(true);}
   finally{clearTimeout(timeout);busy=false;if(active)setLoading(false);}
  };
  void load();const timer=setInterval(load,6000);document.addEventListener('visibilitychange',load);
  return()=>{active=false;clearInterval(timer);controller?.abort();document.removeEventListener('visibilitychange',load);};
 },[retry]);
 return {...data,failed,loading,retry:()=>{setLoading(true);setRetry(n=>n+1);}};
}
