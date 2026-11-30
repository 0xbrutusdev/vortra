'use client';
import { useEffect, useState } from 'react';

export function ContractAddress({address=''}:{address?:string}) {
  const [copied,setCopied]=useState(false),[error,setError]=useState(false);
  useEffect(()=>{if(!copied)return;const timer=setTimeout(()=>setCopied(false),2000);return()=>clearTimeout(timer);},[copied]);
  const copy=async()=>{
    if(!address)return;
    try{await navigator.clipboard.writeText(address);setCopied(true);setError(false);}
    catch{setError(true);}
  };
  return <div className="v-contract-wrap">
    <div className="v-contract-field"><label htmlFor="v-token-ca">$VTR</label><input id="v-token-ca" aria-label="$VTR contract address" readOnly value={address||'Coming soon'} spellCheck={false}/><button type="button" onClick={copy} disabled={!address} aria-label={copied?'Contract address copied':'Copy contract address'} title={address?'Copy contract address':'Contract address coming soon'}>{copied?<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/></svg>}</button></div>
    <p className={error?'v-contract-error':'sr-only'} role="status">{error?'Copy unavailable. Select the address to copy it.':copied?'Contract address copied.':''}</p>
  </div>;
}
