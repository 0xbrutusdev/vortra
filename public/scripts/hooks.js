
chrome('/hooks');
const pageLoader = createPageLoader(renderData, 'pool and liquidity data');
function load() { return pageLoader.run(); }
let P = [], mode = 'buy', picked = new URLSearchParams(location.search).get('market') || localStorage.getItem('delta_sym') || 'TSLA';
const pool = () => P.find((p) => p.sym === picked) || P[0];
const LAB = { buy: ['Pay · USDC', 'Swap'], sell: ['Sell · shares', 'Swap'], add: ['Deposit · USDC', 'Add liquidity'], rem: ['Remove · % of your liquidity', 'Remove liquidity'] };
function setMode(m) { mode = m; document.querySelectorAll('#mode button').forEach((b) => b.classList.toggle('on', b.dataset.m === m)); $('alab').textContent = LAB[m][0].replace('shares', picked); $('go').textContent = LAB[m][1]; $('amt').value = m === 'rem' ? '100' : ''; quote(); }
document.querySelectorAll('#mode button').forEach((b) => (b.onclick = () => setMode(b.dataset.m)));
function quote() { const p = pool(); if (!p) return; const a = +$('amt').value || 0, f = p.fee; let rows = [];
  if (mode === 'buy') { const net = a * (1 - f), out = p.stock * net / (p.usdc + net); rows = [['you receive', n(out, 4) + ' ' + p.sym], ['average price', a ? usd(a / out, 2) : usd(p.price, 2)], ['beforeSwap fee', (f * 1e4).toFixed(1) + ' bps · ' + usd(a * f, 2)], ['afterSwap hedge', 'short shrinks by ' + n(out, 4) + ' perp']]; }
  else if (mode === 'sell') { const net = a * (1 - f), out = p.usdc * net / (p.stock + net); rows = [['you receive', usd(out, 2)], ['average price', a ? usd(out / a, 2) : usd(p.price, 2)], ['beforeSwap fee', (f * 1e4).toFixed(1) + ' bps'], ['afterSwap hedge', 'short grows by ' + n(a, 4) + ' perp']]; }
  else if (mode === 'add') rows = [['pool value per share', usd(p.nps, 4)], ['shares minted', n(a / p.nps, 2)], ['split', pct(p.stock * p.oracle / (p.stock * p.oracle + p.usdc), 0) + ' ' + p.sym + ' · rest USDC'], ['hedge', 'short grows by ' + n(a / (p.stock * p.oracle + p.usdc) * p.stock, 4) + ' perp']];
  else { const me = DW.acct && DW.acct.lps.find((l) => l.sym === p.sym); rows = [['your liquidity', me ? usd(me.usd, 2) : '$0.00'], ['you receive', usd((me ? me.usd : 0) * Math.min(100, a) / 100, 2) + ' USDC'], ['hedge', 'short shrinks with the pool']]; }
  $('quote').innerHTML = rows.map(([k, v]) => `<div class="q"><span>${k}</span><span>${v}</span></div>`).join(''); }
$('amt').oninput = quote; $('sym').onchange = () => pick($('sym').value);
function pick(s) { picked = s; localStorage.setItem('delta_sym', s); $('sym').value = s; setMode(mode); draw(); }
$('go').onclick = async () => { const a = +$('amt').value, s = picked; let r;
  if (mode === 'buy' || mode === 'sell') r = await act('/api/swap', { sym: s, side: mode, amount: a }, (r) => mode === 'buy' ? `Bought ${n(r.out, 4)} ${s} · fee ${(r.fee * 1e4).toFixed(1)} bps · hedge ${n(r.hedge, 4)} perp` : `Sold for ${usd(r.out, 2)} · fee ${(r.fee * 1e4).toFixed(1)} bps · hedge ${n(r.hedge, 4)} perp`);
  else if (mode === 'add') r = await act('/api/lp/add', { sym: s, usdc: a }, (r) => `Added. ${n(r.shares, 2)} pool shares minted, hedge resized.`);
  else r = await act('/api/lp/remove', { sym: s, pct: a }, (r) => `Removed. ${usd(r.usdc, 2)} USDC returned.`);
  if (r) { if (mode !== 'rem') $('amt').value = ''; load(); } };
function draw() { const p = pool(); if (!p) return;
  $('rows').innerHTML = P.map((x) => `<tr class="pick ${x.sym === picked ? 'sel' : ''}" onclick="pick('${x.sym}')"><td><span class="sym">${x.sym}</span> <span class="dim">/ USDC</span></td><td class="r">${usd(x.price, 2)}</td><td class="r">${usd(x.oracle, 2)}</td><td class="r">${(x.fee * 1e4).toFixed(1)} bps</td><td class="r">${usd(x.tvl)}</td><td class="r">${n(x.hedge, 1)} · ${usd(x.hedgeUsd)}</td><td class="r">${usd(x.vol24)}</td><td class="r">${pct(x.feeApr, 1)}</td><td class="r">${sgn(x.fundingApr, (v) => pct(v, 1))}</td></tr>`).join('');
  $('pc').textContent = P.length + ' pools · one hook';
  $('cb').innerHTML = `<div><code>beforeSwap()</code><b>${(p.fee * 1e4).toFixed(1)} bps</b><p>${p.sym} fee right now: 5 bps base plus the perp basis of ${Math.abs(p.basisBps).toFixed(1)} bps. Capped at 100 bps.</p></div>
   <div><code>afterSwap()</code><b>${n(p.hedge, 2)} ${p.sym}-PERP</b><p>The pool holds ${n(p.stock, 2)} ${p.sym}. The hook is short the same number of perps at Hyperliquid's mark of ${usd(p.mark, 2)}.</p></div>
   <div><code>funding()</code><b>${usd(p.fundingEarned, 2)}</b><p>Funding collected by the ${p.sym} hedge since the pool opened. Hedge orders have cost ${usd(p.hedgeCost, 2)} in Hyperliquid taker fees.</p></div>`; }
function drawMine(a) { $('eq').textContent = 'account equity ' + usd(a.equity, 2);
  const rows = [...a.stocks.map((s) => `<tr><td><span class="sym">${s.sym}</span> <span class="tag">stock</span></td><td class="r">${n(s.qty, 4)}</td><td class="r">${usd(s.usd, 2)}</td><td class="r"><button class="btn sm" onclick="pick('${s.sym}');setMode('sell');$('amt').value=${s.qty};quote()">sell</button></td></tr>`),
    ...a.lps.map((l) => `<tr><td><span class="sym">${l.sym}/USDC</span> <span class="tag">liquidity</span></td><td class="r">${n(l.shares, 2)} shares</td><td class="r">${usd(l.usd, 2)}</td><td class="r"><button class="btn sm" onclick="pick('${l.sym}');setMode('rem')">remove</button></td></tr>`)];
  $('mine').innerHTML = rows.length ? `<div class="tw"><table><thead><tr><th>Holding</th><th class="r">Amount</th><th class="r">Value</th><th></th></tr></thead><tbody>${rows.join('')}</tbody></table></div>` : `<div class="empty">USDC balance ${usd(a.usdc, 2)}. Buy a stock or add liquidity to a pool.</div>`; if (mode === 'rem') quote(); }
onAccount(drawMine);
async function renderData() { const [p, s, f] = await Promise.all([api('/api/pools'), api('/api/stats'), api('/api/feed')]); if (!Array.isArray(p) || !p.length || s.error || !Number.isFinite(s.poolTvl)) return false;
  const first = !P.length; P = p; if (first) { $('sym').innerHTML = P.map((x) => `<option value="${x.sym}">${x.sym} / USDC</option>`).join(''); if (!pool() || pool().sym !== picked) picked = P[0].sym; $('sym').value = picked; setMode('buy'); }
  draw(); if (!$('amt').value || document.activeElement !== $('amt')) quote();
  $('kp').innerHTML = [['Pool liquidity', usd(s.poolTvl), P.length + ' stock pairs'], ['24h volume', usd(s.vol24), 'swaps and arbitrage'], ['Hedged on Hyperliquid', usd(P.reduce((a, x) => a + x.hedgeUsd, 0)), 'short perps against pool stock'], ['Fees to LPs', usd(P.reduce((a, x) => a + x.fees, 0), 2), 'since the pools opened']].map(([k, v, t]) => `<div class="card"><div class="k">${k}</div><div class="v">${v}</div><div class="s">${t}</div></div>`).join('');
  if (f.error || !Array.isArray(f)) $('log').innerHTML = '<div><span></span><span>Hook activity is temporarily unavailable. Pool data remains available.</span><span></span></div>'; else $('log').innerHTML = f.filter((e) => e.kind === 'swap' || e.kind === 'lp').slice(0, 14).map((e) => `<div><span>${ago(e.t)} ago</span><span><b>${esc(e.sym)}</b> ${esc(e.text)}</span><span>${usd(e.usd, 0)}</span></div>`).join('') || '<div><span></span><span>Swaps and liquidity changes appear here with the fee charged and the hedge order sent.</span><span></span></div>'; return true; }
load(); setInterval(load, 3000);
