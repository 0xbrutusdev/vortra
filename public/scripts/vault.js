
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
function chart(h) { const cv = $('cv'), d = devicePixelRatio || 1, w = cv.width = cv.clientWidth * d, hh = cv.height = cv.clientHeight * d, c = cv.getContext('2d'); c.clearRect(0, 0, w, hh);
  c.font = `${10.5 * d}px Geist Mono`; c.fillStyle = '#5b5d62';
  if (h.length < 2) { c.fillText('THE CURVE FILLS IN AS THE VAULT RUNS · ONE POINT A MINUTE', 4 * d, hh / 2); return; }
  const ys = h.map((p) => p[1]); let lo = Math.min(...ys), hi = Math.max(...ys); if (hi - lo < 1e-7) { lo -= 1e-6; hi += 1e-6; } const pad = (hi - lo) * 0.15; lo -= pad; hi += pad;
  const L = 70 * d, B = 22 * d, X = (i) => L + (w - L - 6 * d) * i / (h.length - 1), Y = (v) => (hh - B) * (1 - (v - lo) / (hi - lo)) + 4 * d;
  c.strokeStyle = 'rgba(12,13,16,.07)'; c.lineWidth = 1; for (let i = 0; i <= 3; i++) { const v = lo + (hi - lo) * i / 3, y = Y(v); c.beginPath(); c.moveTo(L, y); c.lineTo(w, y); c.stroke(); c.fillText(v.toFixed(6), 0, y + 4 * d); }
  const g = c.createLinearGradient(0, 0, 0, hh); g.addColorStop(0, 'rgba(36,107,89,.16)'); g.addColorStop(1, 'rgba(36,107,89,0)');
  c.beginPath(); h.forEach((p, i) => (i ? c.lineTo(X(i), Y(p[1])) : c.moveTo(X(i), Y(p[1])))); c.strokeStyle = '#246b59'; c.lineWidth = 2 * d; c.stroke(); c.lineTo(X(h.length - 1), hh - B); c.lineTo(X(0), hh - B); c.closePath(); c.fillStyle = g; c.fill();
  c.fillStyle = '#5b5d62'; c.fillText(new Date(h[0][0]).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }), L, hh - 4 * d); const e = 'now'; c.fillText(e, w - c.measureText(e).width - 4 * d, hh - 4 * d); }
async function renderData() { const v = await api('/api/vault'); if (!v || v.error || !Array.isArray(v.legs) || !Number.isFinite(v.nps)) return false; V = v;
  $('kp').innerHTML = [['Share price', usd(v.nps, 6), 'opened at $1.000000'], ['Vault value', usd(v.nav), v.holders + ' holder' + (v.holders === 1 ? '' : 's')], ['Funding APR now', pct(v.apr, 1), 'weighted across the legs'], ['Funding collected', usd(v.funding, 2), 'since the vault opened']].map(([k, x, t]) => `<div class="card"><div class="k">${k}</div><div class="v">${x}</div><div class="s">${t}</div></div>`).join('');
  $('legs').innerHTML = v.legs.map((l) => `<tr><td><span class="sym">${l.sym}</span></td><td class="r">${pct(l.weight, 1)}</td><td class="r">${n(l.q, 2)} · ${usd(l.spotUsd)}</td><td class="r">-${n(l.q, 2)} · ${usd(l.perpUsd)}</td><td class="r">${sgn(l.basisBps, (x) => x.toFixed(1) + ' bps')}</td><td class="r">${sgn(l.fundingApr, (x) => pct(x, 1))}</td><td class="r">${sgn(l.twapApr, (x) => pct(x, 1))}</td></tr>`).join('') + `<tr><td><span class="sym">USDC</span> <span class="tag">margin</span></td><td class="r">${pct(v.nav ? 1 - v.legs.reduce((a, l) => a + l.weight, 0) : 0, 1)}</td><td class="r" colspan="5"></td></tr>`;
  $('lc').textContent = 'next rebalance in ' + Math.max(0, Math.round((v.nextRebalance - Date.now()) / 60000)) + ' min';
  $('cc').textContent = v.history.length + ' points · 1 per minute';
  $('how').innerHTML = [['funding collected', sgn(v.funding, (x) => usd(x, 2))], ['basis moves', sgn(v.basis, (x) => usd(x, 2))], ['trading costs', sgn(-v.costs, (x) => usd(x, 2))], ['net since open', sgn(v.funding + v.basis - v.costs, (x) => usd(x, 2))]].map(([k, x]) => `<div class="q"><span>${k}</span><span>${x}</span></div>`).join('');
  chart(v.history); if (document.activeElement !== $('amt')) quote(); return true; }
load(); setInterval(load, 4000); addEventListener('resize', () => V && chart(V.history));
