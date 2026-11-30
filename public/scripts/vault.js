
chrome('/vault');
const pageLoader = createPageLoader(renderData, 'vault data');
function load() { return pageLoader.run(); }
let V = null, mode = 'dep';
function setMode(m) { mode = m; document.querySelectorAll('#mode button').forEach((b) => b.classList.toggle('on', b.dataset.m === m)); $('alab').textContent = m === 'dep' ? 'Amount · USDC' : 'Withdraw · % of your shares'; $('go').textContent = m === 'dep' ? 'Deposit' : 'Withdraw'; $('amt').value = m === 'dep' ? '' : '100'; quote(); }
document.querySelectorAll('#mode button').forEach((b) => (b.onclick = () => setMode(b.dataset.m)));
function quote() { if (!V) return; const a = +$('amt').value || 0, me = DW.acct ? DW.acct.vault : { shares: 0, usd: 0 };
  const rows = mode === 'dep' ? [['share price', usd(V.nps, 6)], ['shares you receive', n(a * (1 - 0.9 * 0.00095) / V.nps, 2)], ['entry cost', usd(a * 0.9 * 0.00095, 2) + ' · stock and perp fees'], ['your shares', n(me.shares, 2) + ' · ' + usd(me.usd, 2)]]
    : [['your shares', n(me.shares, 2) + ' · ' + usd(me.usd, 2)], ['you receive', usd(me.usd * Math.min(100, a) / 100 * (1 - 0.9 * 0.00095), 2) + ' USDC'], ['share price', usd(V.nps, 6)]];
  $('quote').innerHTML = rows.map(([k, v]) => `<div class="q"><span>${k}</span><span>${v}</span></div>`).join(''); }
$('amt').oninput = quote; onAccount(quote);
$('go').onclick = async () => { const a = +$('amt').value; const r = mode === 'dep' ? await act('/api/vault/deposit', { usdc: a }, (r) => `Deposited. ${n(r.shares, 2)} shares at ${usd(r.nps, 6)}.`) : await act('/api/vault/withdraw', { pct: a }, (r) => `Withdrawn. ${usd(r.usdc, 2)} USDC returned.`); if (r) { if (mode === 'dep') $('amt').value = ''; load(); } };
function chart(history) {
  const cv = $('cv'), d = Math.min(devicePixelRatio || 1, 2);
  const w = cv.width = Math.max(1, cv.clientWidth * d), hh = cv.height = Math.max(1, cv.clientHeight * d), c = cv.getContext('2d');
  if (!c) return;
  c.clearRect(0, 0, w, hh);
  const h = (Array.isArray(history) ? history : []).filter(p => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1])).slice().sort((a,b) => a[0]-b[0]);
  if (!h.length) return;
  const mono = typeof getComputedStyle === 'function' ? getComputedStyle(cv).getPropertyValue('--mono').trim() : 'monospace';
  c.font = `${10.5 * d}px ${mono || 'monospace'}`; c.fillStyle = '#8e9096';
  const ys = h.map(p => p[1]);
  let lo = Math.min(...ys), hi = Math.max(...ys);
  if (hi - lo < 1e-7) { lo -= 1e-6; hi += 1e-6; }
  const pad = (hi - lo) * .15; lo -= pad; hi += pad;
  const L = 74*d, R = 12*d, T = 18*d, B = 27*d;
  const first = h[0][0], last = h[h.length-1][0];
  const X = t => last === first ? L+(w-L-R)/2 : L+(w-L-R)*(t-first)/(last-first);
  const Y = v => T+(hh-T-B)*(1-(v-lo)/(hi-lo));
  c.strokeStyle = 'rgba(237,237,237,.13)'; c.lineWidth = d;
  for(let i=0;i<=3;i++) {
    const v=lo+(hi-lo)*i/3, y=Y(v);
    c.beginPath(); c.moveTo(L,y); c.lineTo(w-R,y); c.stroke(); c.fillText(v.toFixed(6),0,y+4*d);
  }
  if(h.length>1) {
    const g=c.createLinearGradient(0,T,0,hh-B); g.addColorStop(0,'rgba(200,204,210,.16)'); g.addColorStop(1,'rgba(200,204,210,0)');
    c.beginPath(); h.forEach((p,i)=>i?c.lineTo(X(p[0]),Y(p[1])):c.moveTo(X(p[0]),Y(p[1])));
    c.lineTo(X(last),hh-B); c.lineTo(X(first),hh-B); c.closePath(); c.fillStyle=g; c.fill();
    c.beginPath(); h.forEach((p,i)=>i?c.lineTo(X(p[0]),Y(p[1])):c.moveTo(X(p[0]),Y(p[1])));
    c.strokeStyle='#e3e5e9'; c.lineWidth=2*d; c.stroke();
  }
  const point=h[h.length-1]; c.beginPath(); c.arc(X(point[0]),Y(point[1]),4*d,0,Math.PI*2); c.fillStyle='#e3e5e9'; c.fill();
  if(h.length===1){const label='$'+point[1].toFixed(6);c.fillText(label,Math.max(L,Math.min(w-R-c.measureText(label).width,X(point[0])-c.measureText(label).width/2)),Y(point[1])-12*d);}
  c.fillStyle='#8e9096';
  const time=t=>new Date(t).toLocaleString([],{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'});
  c.fillText(time(first),L,hh-5*d);
  if(h.length>1){const label=time(last);if(w-L-R>c.measureText(label).width*2+20*d)c.fillText(label,w-R-c.measureText(label).width,hh-5*d);}
}
async function renderData() { const v = await api('/api/vault'); if (!v || v.error || !Array.isArray(v.legs) || !Number.isFinite(v.nps)) return false; V = v;
  $('kp').innerHTML = [['Share price', usd(v.nps, 6), 'opened at $1.000000'], ['Vault value', usd(v.nav), v.holders + ' holder' + (v.holders === 1 ? '' : 's')], ['Funding APR now', pct(v.apr, 1), 'weighted across the legs'], ['Funding collected', usd(v.funding, 2), 'since the vault opened']].map(([k, x, t]) => `<div class="card"><div class="k">${k}</div><div class="v">${x}</div><div class="s">${t}</div></div>`).join('');
  $('legs').innerHTML = v.legs.map((l) => `<tr><td><span class="sym">${l.sym}</span></td><td class="r">${pct(l.weight, 1)}</td><td class="r">${n(l.q, 2)} · ${usd(l.spotUsd)}</td><td class="r">-${n(l.q, 2)} · ${usd(l.perpUsd)}</td><td class="r">${sgn(l.basisBps, (x) => x.toFixed(1) + ' bps')}</td><td class="r">${sgn(l.fundingApr, (x) => pct(x, 1))}</td><td class="r">${sgn(l.twapApr, (x) => pct(x, 1))}</td></tr>`).join('') + `<tr><td><span class="sym">USDC</span> <span class="tag">margin</span></td><td class="r">${pct(v.nav ? 1 - v.legs.reduce((a, l) => a + l.weight, 0) : 0, 1)}</td><td class="r" colspan="5"></td></tr>`;
  $('lc').textContent = 'next rebalance in ' + Math.max(0, Math.round((v.nextRebalance - Date.now()) / 60000)) + ' min';
  const history=Array.isArray(v.history)?v.history:[];
  $('cc').textContent=history.length+' recorded point'+(history.length===1?'':'s');
  const notes=[];
  if(v.stale) notes.push('Price feed unavailable. Showing the last recorded share price.');
  else if(!history.length) notes.push('Waiting for the first recorded share price.');
  else if(history.length===1) notes.push('First observation recorded. A new point is added after about a minute of vault activity.');
  else notes.push('Recorded vault share price, sampled about once a minute while the app is active.');
  if(v.storage==='ephemeral') notes.push('Preview history is temporary and can reset when the server restarts.');
  $('chart-note').textContent=notes.join(' ');
  $('how').innerHTML = [['funding collected', sgn(v.funding, (x) => usd(x, 2))], ['basis moves', sgn(v.basis, (x) => usd(x, 2))], ['trading costs', sgn(-v.costs, (x) => usd(x, 2))], ['net since open', sgn(v.funding + v.basis - v.costs, (x) => usd(x, 2))]].map(([k, x]) => `<div class="q"><span>${k}</span><span>${x}</span></div>`).join('');
  chart(history); if (document.activeElement !== $('amt')) quote(); return true; }
load(); setInterval(load, 4000); addEventListener('resize', () => V && chart(V.history));
