// shared pill nav, footer, wallet and helpers for every VORTRA page
const X_URL = 'https://x.com/VortraFi', GH_URL = '';
// Use the supplied artwork immediately, with the same tight framing as the landing header.
const LOGO = '<span class="logo-image"><img src="/brand/vortra.png" alt="" width="36" height="36"></span>';
const SITE_NAV = [['/#thesis', 'Thesis'], ['/#products', 'Products'], ['/#roadmap', 'Roadmap'], ['/docs', 'Docs']];
const NAV = [['/hooks', 'Hooks'], ['/vault', 'Basis vault'], ['/rates', 'Funding rates'], ['/positions', 'Position tokens'], ['/docs', 'Docs']];
const XI = '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.9 1.2h3.7l-8 9.2 9.4 12.4h-7.4l-5.8-7.6-6.6 7.6H.5l8.6-9.8L.1 1.2h7.6l5.2 6.9 6-6.9Zm-1.3 19.4h2L6.5 3.3H4.3l13.3 17.3Z"/></svg>';
const GI = '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z"/></svg>';
const $ = (i) => document.getElementById(i);
const esc = (s) => String(s).replace(/[<>&"']/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&#39;' }[c]));
const short = (h, a = 6, b = 4) => (h ? h.slice(0, a) + '…' + h.slice(-b) : '');
const ago = (t) => { const s = Math.max(0, Math.round((Date.now() - t) / 1000)); return s < 60 ? s + 's' : s < 3600 ? Math.round(s / 60) + 'm' : s < 86400 ? Math.round(s / 3600) + 'h' : Math.round(s / 86400) + 'd'; };
const n = (x, d = 2) => (+x || 0).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const usd = (x, d) => { x = +x || 0; const a = Math.abs(x); if (d == null && a >= 1e9) return (x < 0 ? '-' : '') + '$' + n(a / 1e9, 2) + 'B'; if (d == null && a >= 1e6) return (x < 0 ? '-' : '') + '$' + n(a / 1e6, 2) + 'M'; return (x < 0 ? '-$' : '$') + n(a, d == null ? (a >= 10000 ? 0 : 2) : d); };
const pct = (x, d = 2) => ((+x || 0) * 100).toFixed(d) + '%';
// signed, coloured number; a value that rounds to zero is shown plain
const sgn = (x, f) => { const t = f(Math.abs(x)), z = !/[1-9]/.test(t); return `<span class="${z ? '' : x > 0 ? 'up' : 'dn'}">${z ? '' : x > 0 ? '+' : '-'}${t}</span>`; };
const api = async (u, b) => {
  const controller = new AbortController(); const timeout = setTimeout(() => controller.abort(),15000);
  try { const r = await fetch(u, { ...(b ? { method:'POST', headers:{'content-type':'application/json'}, body:JSON.stringify(b) } : {}), signal:controller.signal }); if (r.status === 404) return {error:'Trading unavailable. Refresh page.',code:'ENDPOINT_UNAVAILABLE'}; const data = await r.json(); return r.ok || data.error ? data : {error:'Server request failed'}; }
  catch(e) { return {error: controller.signal.aborted ? (b ? 'Request timed out. Reload your balances before retrying the action.' : 'Market data request timed out.') : 'Network error. Please retry.'}; }
  finally { clearTimeout(timeout); }
};
function toast(m) { let t = document.querySelector('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.append(t); } t.textContent = m; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 2800); }
function copy(v) { if (!navigator.clipboard) return toast('Clipboard unavailable. Select and copy the address.'); navigator.clipboard.writeText(v).then(() => toast('Copied')).catch(() => toast('Clipboard access was declined.')); }
function say(m, ok) { const e = $('msg'); if (e) { e.textContent = m || ''; e.className = m ? (ok ? 'ok' : 'bad') : ''; } else if (m) toast(m); }

// ---- wallet: an Elysium address is the account. Balances live on VORTRA's ledger. ----
const DW = { addr: (localStorage.getItem('delta_w') || '').toLowerCase(), acct: null, cfg: null, subs: [] };
const onAccount = (f) => { DW.subs.push(f); if (DW.acct) f(DW.acct); };
async function refreshAccount() { if (!DW.addr) return null; const a = await api('/api/account', { wallet: DW.addr }); if (a.error) return null; setAccount(a); return a; }
function setAccount(a) { DW.acct = a; const b = $('wbtn'); if (b) b.innerHTML = `<span class="dot"></span>${esc(short(a.wallet))}`; DW.subs.forEach((f) => f(a)); }
function tradeError(result, trade = {}) {
  const message = String(result.error || 'Trade failed. Try again.');
  if (result.code === 'INSUFFICIENT_BALANCE' || /not enough|needs .+ USDC|the premium is/i.test(message)) {
    const asset = String(result.asset || message.match(/not enough (\w+)/i)?.[1] || 'USDC');
    if (trade.sym) {
      const token = trade.path === '/api/ftoken/sell' ? `f${trade.sym}` : trade.sym;
      const label = (trade.path === '/api/swap' && trade.side === 'sell') || trade.path === '/api/ftoken/sell'
        ? token : `${trade.path === '/api/ftoken/buy' ? 'f' : ''}${trade.sym}/USDC`;
      return `Insufficient ${label} balance`;
    }
    if (/liquidity/.test(asset)) return `Insufficient ${asset.split(/\s/)[0]}/USDC liquidity`;
    if (/vault/.test(asset)) return 'Insufficient vault shares';
    if (/shares/.test(asset)) return `Insufficient ${asset.split(/\s/)[0]} shares`;
    return `Insufficient ${asset.split(/\s/)[0]} balance`;
  }
  const errors = [
    [/not found|ENDPOINT_UNAVAILABLE|unknown trading action/i, 'Trading unavailable. Refresh page.'],
    [/timed out/i, 'Request timed out. Retry.'],
    [/stale|market data|feed/i, 'Market feed unavailable'],
    [/network/i, 'Network unavailable. Try again.'],
    [/valid wallet|connect.*wallet/i, 'Connect a valid wallet'],
    [/margin under/i, 'Minimum margin: 1 USDC'],
    [/too large/i, 'Insufficient pool liquidity'],
    [/strike.*far|far.*price/i, 'Strike cannot be priced'],
    [/strike must/i, 'Strike outside allowed range'],
    [/recipient/i, 'Invalid recipient wallet address'],
    [/own order/i, 'Cannot buy own listing'],
    [/order is gone|no such order/i, 'Listing no longer available'],
    [/no such (position|swap|option)/i, 'Position no longer available'],
    [/no pool|no such market/i, 'Market unavailable'],
    [/nothing.*exercise/i, 'No exercisable option value'],
    [/no liquidity/i, 'No liquidity to withdraw'],
    [/no vault shares/i, 'No vault shares available'],
    [/no .*redeem|hold no shares/i, 'No shares to redeem'],
    [/not enough shares/i, 'Insufficient position shares'],
    [/not enough/i, 'Insufficient asset balance'],
    [/unable to update|server request/i, 'Trade failed. Try again.'],
  ];
  return errors.find(([pattern]) => pattern.test(message))?.[1] || (message.trim().split(/\s+/).length < 5 ? message : 'Trade failed. Try again.');
}
// every write goes through here: POST, show the result, refresh the account
async function act(u, b, okMsg) {
  if (!DW.addr) { connect(); return null; }
  if (document.documentElement.dataset.pageDataReady === 'false') { say('Market feed unavailable'); return null; }
  if (DW.busy) return null;
  DW.busy = true;
  const controls = [...document.querySelectorAll('button')].filter((button) => !button.disabled);
  controls.forEach((button) => button.disabled = true);
  try {
    const wallet = DW.addr;
    // Use the established account route so the balance check does not depend
    // on a separate endpoint being present during a rolling deployment.
    const checked = await api('/api/account', { ...b, wallet, checkTrade: u.replace(/^\/api\//, '') });
    const reject = (r) => { const message = tradeError(r, { ...b, path: u }); say(message); if (/^Insufficient /.test(message)) toast(message); };
    if (checked.error) { reject(checked); return null; }
    if (DW.addr !== wallet) { say('Wallet changed. Retry trade.'); return null; }
    say('Processing…', 1);
    const r = await api(u, { ...b, wallet });
    if (r.error) { reject(r); return null; }
    if (r.account) setAccount(r.account);
    say(typeof okMsg === 'function' ? okMsg(r) : okMsg, 1);
    return r;
  } finally { DW.busy = false; controls.forEach((button) => button.disabled = false); }
}

// A single in-flight poll, explicit loading/error feedback and an accessible retry.
// Last successful tables stay visible on refresh failure, labelled as outdated.
function createPageLoader(read, label) {
  const panel = document.createElement('div'); panel.className = 'page-load-state';
  panel.setAttribute('role','status'); panel.setAttribute('aria-live','polite');
  const text = document.createElement('span'); text.textContent = `Loading ${label}…`;
  const retry = document.createElement('button'); retry.type='button'; retry.className='btn sm'; retry.textContent='Retry'; retry.hidden=true;
  panel.append(text,retry);
  document.querySelector('main.wrap .hero')?.after(panel);
  let pending = null, loaded = false;
  const setReady = ready => {
    document.documentElement.dataset.pageDataReady = String(ready);
    const go = $('go'); if(go && !DW.busy) go.disabled = !ready;
  };
  setReady(false);
  const run = () => {
    if(pending) return pending;
    retry.hidden=true;
    retry.disabled=true;
    if(!loaded || !panel.hidden) {
      panel.hidden=false;
      panel.classList.remove('has-error');
      text.textContent=loaded ? `Refreshing ${label}…` : `Loading ${label}…`;
    }
    panel.setAttribute('aria-busy','true');
    pending=(async()=> {
      try {
        if(await Promise.resolve().then(read) !== true) throw Error('Data unavailable');
        loaded=true; setReady(true); panel.hidden=true; panel.classList.remove('has-error');
      } catch {
        setReady(false); panel.hidden=false; panel.classList.add('has-error'); retry.hidden=false;
        text.textContent=loaded ? `Unable to refresh ${label}. Displayed values are outdated; trading is paused.` : `Unable to load ${label}. Check your connection and retry.`;
      } finally { panel.setAttribute('aria-busy','false'); retry.disabled=false; pending=null; }
    })();
    return pending;
  };
  retry.onclick = run;
  return {run};
}
function setAddr(a) { DW.addr = a.toLowerCase(); localStorage.setItem('delta_w', DW.addr); document.querySelector('.dlg')?.remove(); refreshAccount().then(() => toast('Connected ' + short(DW.addr))); }
function walletProvider(kind) {
  const providers = window.ethereum?.providers || (window.ethereum ? [window.ethereum] : []);
  if (kind === 'phantom') return window.phantom?.ethereum || providers.find(p => p.isPhantom);
  if (kind === 'metamask') return providers.find(p => p.isMetaMask && !p.isPhantom);
  return window.ethereum || window.phantom?.ethereum;
}
const WALLET_ICONS = {
  metamask: '<svg viewBox="0 0 28 28" fill="none" aria-hidden="true"><path fill="#E17726" d="m3 3 8 6h6l8-6-2 12 2 7-7 3-4-3-4 3-7-3 2-7z"/><path fill="#F6851B" d="m3 3 11 8L25 3l-5 15H8z"/><path fill="#763D16" d="m8 14 4 2-3 2zm12 0-4 2 3 2z"/><path fill="#CD6116" d="m3 22 6-4 2 6-3 1zm22 0-6-4-2 6 3 1z"/><path fill="#C0AD9E" d="m10 20 4 1 4-1-1 4h-6z"/><path fill="#161616" d="M12 19h4l-2 3z"/></svg>',
  phantom: '<svg viewBox="0 0 28 28" fill="none" aria-hidden="true"><rect width="28" height="28" rx="8" fill="#AB9FF2"/><path d="M6 19c0-7 4-13 9-13 5 0 8 4 8 8 0 4-2 6-4 6-1 0-1-1-1-2-2 3-4 4-5 3v-2c-3 3-7 4-7 0Z" fill="#FFFDF8"/><path d="M15 11v3m4-3v3" stroke="#AB9FF2" stroke-width="1.6" stroke-linecap="round"/></svg>',
  other: '<svg viewBox="0 0 28 28" fill="none" aria-hidden="true"><rect width="28" height="28" rx="8" fill="#303236"/><rect x="7" y="8" width="14" height="12" rx="2" stroke="#C8CCD2" stroke-width="1.5"/><path d="M17 14h2" stroke="#C8CCD2" stroke-width="1.5" stroke-linecap="round"/></svg>',
};
function connect() {
  if (document.querySelector('.dlg')) return; const d = document.createElement('div'); d.className = 'dlg';
  d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'wallet-title');
  d.innerHTML = `<div class="wallet-card">
    <button class="wallet-close" id="cX" type="button" aria-label="Close wallet connection"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button>
    <div class="wallet-brand">${LOGO}</div>
    <h3 id="wallet-title">Log in or sign up</h3>
    ${DW.addr ? `<p class="wallet-account">${esc(short(DW.addr, 10, 8))}</p>` : ''}
    <div class="wallet-options">
      <button class="wallet-option" type="button" data-wallet="metamask">${WALLET_ICONS.metamask}<span>MetaMask</span></button>
      <button class="wallet-option" type="button" data-wallet="phantom">${WALLET_ICONS.phantom}<span>Phantom</span></button>
      <button class="wallet-option" type="button" data-wallet="other">${WALLET_ICONS.other}<span>Other wallets</span><small class="wallet-pending" hidden>Connecting…</small></button>
    </div>
    <p class="wallet-status" role="status" aria-live="polite" hidden></p>
    ${DW.addr ? '<button class="wallet-disconnect" id="cOut" type="button">Disconnect wallet</button>' : ''}
    <p class="wallet-terms">By logging in I agree to the <a href="https://termac.xyz/terms" target="_blank" rel="noopener noreferrer">Terms</a> &amp; <a href="https://termac.xyz/privacy" target="_blank" rel="noopener noreferrer">Privacy Policy</a></p>
    </div>`;
  const previousFocus = document.activeElement;
  const close = () => { d.remove(); previousFocus?.focus(); };
  document.body.append(d); d.onclick = (e) => { if (e.target === d) close(); };
  d.querySelector('[data-wallet]').focus();
  d.onkeydown = (e) => {
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    if (e.key === 'Tab') {
      const all = [...d.querySelectorAll('button:not(:disabled),a[href]')];
      const first = all[0], last = all[all.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  };
  $('cX').onclick = close;
  const options = [...d.querySelectorAll('[data-wallet]')];
  const status = d.querySelector('.wallet-status');
  options.forEach(button => button.onclick = async () => {
    const provider = walletProvider(button.dataset.wallet);
    status.hidden = false;
    if (!provider?.request) {
      status.textContent = button.dataset.wallet === 'other' ? 'No browser wallet found. Install an Ethereum-compatible wallet to continue.' : `${button.querySelector('span').textContent} was not detected. Enable its browser extension and try again.`;
      return;
    }
    status.textContent = 'Confirm the connection in your wallet.';
    const pending = button.querySelector('.wallet-pending');
    if (pending) pending.hidden = false;
    options.forEach(option => option.disabled = true);
    try {
      const [address] = await provider.request({ method: 'eth_requestAccounts' });
      if (!d.isConnected) return;
      if (!/^0x[a-fA-F0-9]{40}$/.test(address || '')) throw Error('Invalid wallet address');
      close(); setAddr(address);
    } catch (error) {
      status.textContent = error?.code === 4001 ? 'Connection declined. Choose a wallet to try again.' : error?.code === -32002 ? 'A connection request is already open. Check your wallet.' : 'Unable to connect. Check your wallet and try again.';
    } finally {
      options.forEach(option => option.disabled = false);
      if (pending) pending.hidden = true;
    }
  });
  if ($('cOut')) $('cOut').onclick = () => { localStorage.removeItem('delta_w'); location.reload(); };
}


function isAppPage(active) {
  return ['/hooks', '/vault', '/rates', '/positions'].includes(active);
}
function headerMarkup(active, links) {
  const app = isAppPage(active);
  return '<a class="logo" href="/">' + LOGO + '<span>VORTRA</span></a><nav aria-label="' + (app ? 'Application' : 'Website') + '">' + (links || (app ? NAV : SITE_NAV)).map(([u,l]) => '<a href="'+u+'" class="'+(active===u?'on':'')+'"'+(active===u?' aria-current="page"':'')+'>'+l+'</a>').join('') + '</nav><div class="header-actions">' + (X_URL ? '<a class="pbtn header-social" href="'+X_URL+'" target="_blank" rel="noopener" aria-label="VORTRA on X">'+XI+'</a>' : '') + '<button class="header-contract" id="header-contract" type="button" disabled aria-label="VTR contract address coming soon">$VTR <span>Coming soon</span></button>' + (app ? '<button class="pbtn ow" id="wbtn"><span class="connect-long">Connect wallet</span><span class="connect-short">Connect</span> &#8599;</button>' : '<a class="pbtn open-app" href="/hooks">Open App <span class="launch-dot" aria-hidden="true"></span></a>') + '</div><button class="pbtn burger" aria-label="Toggle navigation" aria-expanded="false"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button>';
}
function chrome(active, links) {
  const app = isAppPage(active);
  const h = document.createElement('header'); h.className = 'nav ' + (app ? 'nav-application' : 'nav-marketing');
  h.innerHTML = headerMarkup(active, links);
  document.body.prepend(h);
  const menu = h.querySelector('.burger');
  menu.onclick = () => menu.setAttribute('aria-expanded',String(h.classList.toggle('open')));
  h.querySelectorAll('nav a').forEach(a => a.addEventListener('click', () => { h.classList.remove('open'); menu.setAttribute('aria-expanded','false'); }));
  h.addEventListener('keydown', e => { if(e.key==='Escape'){ h.classList.remove('open'); menu.setAttribute('aria-expanded','false'); menu.focus(); } });
  if(app) $('wbtn').onclick = connect;
  const f = document.createElement('footer'); f.className = 'foot';
  const footerLinks = app ? NAV : [...SITE_NAV, ['/hooks', 'Open App']];
  f.innerHTML = '<div class="wrap"><a class="logo" href="/">'+LOGO+'<span>VORTRA</span></a><div class="fl">'+footerLinks.map(([u,l])=>'<a href="'+u+'">'+l+'</a>').join('')+(X_URL?'<a href="'+X_URL+'" target="_blank" rel="noopener">X</a>':'')+'</div><p>VORTRA is a derivatives layer for tokenized equities on Elysium. The app uses a simulation ledger priced from Hyperliquid. Leverage and funding-rate products can lose the full margin posted.</p></div>';
  document.body.append(f);
  api('/api/config').then(c => {
    if (!c.error) {
      DW.cfg = c;
      if (typeof c.logo === 'string' && /^\/(?!\/)/.test(c.logo)) document.querySelectorAll('a.logo').forEach(a => {
        const icon = a.querySelector('.logo-image'), img = icon?.querySelector('img');
        if (img) img.src = c.logo;
        icon?.classList.toggle('is-official', c.logo === '/brand/vortra.png');
      });
      const contract = $('header-contract');
      if(contract && /^0x[\da-f]{40}$/i.test(c.mint || '')) {
        contract.disabled=false;
        contract.innerHTML='$VTR <span>'+esc(short(c.mint))+'</span>';
        contract.setAttribute('aria-label','Copy VTR contract address');
        contract.title=c.mint;
        contract.onclick=()=>copy(c.mint);
      }
      const ca = $('ca');
      if(ca) { ca.innerHTML = '<span class="cap">$VTR</span><code>'+esc(c.mint || 'Coming soon')+'</code>'; if(c.mint) { ca.tabIndex=0; ca.setAttribute('role','button'); ca.setAttribute('aria-label','Copy VTR contract address'); ca.onclick=()=>copy(c.mint); ca.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();copy(c.mint);}}; } }
    }
    if(app) refreshAccount();
  });
  if(app) {
    setInterval(refreshAccount,6000);
  }
  return h;
}
