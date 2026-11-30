
chrome('/positions');
const pageLoader = createPageLoader(renderData, 'positions and market data');
function load() { return pageLoader.run(); }
let MK = [], side = new URLSearchParams(location.search).get('side') === 'short' ? 'short' : 'long', picked = new URLSearchParams(location.search).get('market') || localStorage.getItem('delta_sym') || 'TSLA', tool = null;
const mk = () => MK.find((m) => m.sym === picked) || MK[0];
const draft = new URLSearchParams(location.search);
const draftSize = Number(draft.get('size'));
if (Number.isFinite(draftSize) && draftSize > 0 && draftSize <= 1e8) $('amt').value = String(draftSize);
const draftLev = Number(draft.get('leverage'));
if (Number.isFinite(draftLev) && draftLev >= 1) $('lev').value = String(Math.min(20,draftLev));
document.querySelectorAll('#side button').forEach(b=>b.classList.toggle('on',b.dataset.m===side));
document.querySelectorAll('#side button').forEach((b) => (b.onclick = () => { side = b.dataset.m; document.querySelectorAll('#side button').forEach((x) => x.classList.toggle('on', x === b)); quote(); }));
function quote() { const m = mk(); if (!m) return; const a = +$('amt').value || 0, lev = Math.min(+$('lev').value, m.maxLev); $('lev').max = m.maxLev; $('levv').textContent = lev;
  const margin = a / lev, mm = 1 / (2 * m.maxLev), liq = side === 'long' ? m.mark * (1 - 1 / lev + mm) : m.mark * (1 + 1 / lev - mm);
  $('quote').innerHTML = [['entry · Hyperliquid mark', usd(m.mark, 2)], ['margin · shares minted', usd(margin, 2) + ' · ' + n(margin, 2)], ['liquidation near', usd(Math.max(0, liq), 2)], ['funding', (side === 'long' ? 'you pay ' : 'you receive ') + pct(m.apr, 2) + ' a year'], ['fee', '6 bps · ' + usd(a * 0.0006, 2)]].map(([k, v]) => `<div class="q"><span>${k}</span><span>${v}</span></div>`).join(''); }
$('amt').oninput = quote; $('lev').oninput = quote; $('sym').onchange = () => { picked = $('sym').value; localStorage.setItem('delta_sym', picked); quote(); };
$('go').onclick = async () => { const r = await act('/api/pos/open', { sym: picked, side, sizeUsd: +$('amt').value, lev: +$('lev').value }, (r) => `Minted ${r.position.ticker}: ${n(r.position.shares, 2)} shares.`); if (r) { $('amt').value = ''; load(); } };
// transfer / list / redeem share one small form
function openTool(kind, id, ticker, held, price) { tool = { kind, id }; $('tool').hidden = false; $('tl').textContent = ({ send: 'Transfer ', list: 'List for sale · ', redeem: 'Redeem · ' })[kind] + ticker; $('tsh').value = (+held).toFixed(4); $('tpx').value = (+price).toFixed(4); $('tpxf').hidden = kind !== 'list'; $('ttof').hidden = kind !== 'send'; $('tool').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); tool.held = +held; }
$('tx').onclick = () => { $('tool').hidden = true; tool = null; };
$('tgo').onclick = async () => { if (!tool) return; const sh = +$('tsh').value; let r;
  if (tool.kind === 'send') r = await act('/api/pos/transfer', { id: tool.id, to: $('tto').value.trim(), shares: sh }, 'Shares transferred.');
  else if (tool.kind === 'list') r = await act('/api/pos/list', { id: tool.id, shares: sh, px: +$('tpx').value }, 'Listed for sale.');
  else r = await act('/api/pos/redeem', { id: tool.id, pct: Math.min(100, sh / tool.held * 100) }, (r) => `Redeemed for ${usd(r.usdc, 2)} USDC.`);
  if (r) { $('tool').hidden = true; tool = null; load(); } };
window.buyOrder = async (id) => { const r = await act('/api/pos/buy', { id }, (r) => `Bought ${n(r.shares, 2)} shares for ${usd(r.cost, 2)}.`); if (r) load(); };
window.cancelOrder = async (id) => { const r = await act('/api/pos/cancel', { id }, 'Listing cancelled.'); if (r) load(); };
const tk = (p) => `<span class="sym">${esc(p.ticker)}</span> <span class="tag ${p.side === 'long' ? 'up' : 'dn'}">${p.side}</span>`;
function drawMine(a) { $('eq').textContent = 'account equity ' + usd(a.equity, 2);
  const rows = a.positions.map((p) => `<tr><td>${tk(p)}</td><td class="r">${n(p.held, 2)} of ${n(p.shares, 2)}</td><td class="r">${usd(p.price, 4)}</td><td class="r">${usd(p.usd, 2)}</td><td class="r">${sgn(p.price - 1, (x) => pct(x, 1))}</td><td class="r"><button class="btn sm" onclick="openTool('redeem','${p.id}','${p.ticker}',${p.held},${p.price})">redeem</button> <button class="btn sm" onclick="openTool('list','${p.id}','${p.ticker}',${p.held},${p.price})">sell</button> <button class="btn sm" onclick="openTool('send','${p.id}','${p.ticker}',${p.held},${p.price})">send</button></td></tr>`);
  const mineO = a.orders.map((o) => `<tr><td><span class="sym">${esc(o.ticker)}</span> <span class="tag">listed</span></td><td class="r">${n(o.shares, 2)}</td><td class="r">${usd(o.px, 4)}</td><td class="r">${usd(o.shares * o.px, 2)}</td><td class="r"></td><td class="r"><button class="btn sm" onclick="cancelOrder('${o.id}')">cancel</button></td></tr>`);
  $('mine').innerHTML = rows.length + mineO.length ? `<div class="tw"><table><thead><tr><th>Token</th><th class="r">Shares</th><th class="r">Share value</th><th class="r">Worth</th><th class="r">Since mint</th><th></th></tr></thead><tbody>${rows.join('')}${mineO.join('')}</tbody></table></div>` : `<div class="empty">USDC balance ${usd(a.usdc, 2)}. Mint a position on the left, or buy one below.</div>`; }
onAccount(drawMine);
async function renderData() { const [m, d, s] = await Promise.all([api('/api/markets'), api('/api/positions'), api('/api/stats')]); if (!Array.isArray(m) || !m.length || d.error || !Array.isArray(d.positions) || !Array.isArray(d.orders) || s.error) return false;
  const first = !MK.length; MK = m; if (first) { $('sym').innerHTML = MK.map((x) => `<option value="${x.sym}">${x.sym} · up to ${x.maxLev}x</option>`).join(''); if (!MK.some((x) => x.sym === picked)) picked = MK[0].sym; $('sym').value = picked; $('lev').max = mk().maxLev; if (Number.isFinite(draftLev) && draftLev >= 1) $('lev').value = String(Math.min(draftLev,mk().maxLev)); }
  if (document.activeElement !== $('amt')) quote();
  $('kp').innerHTML = [['Position tokens', n(d.positions.length, 0), 'open right now'], ['Equity tokenized', usd(s.posTvl, 2), 'margin plus unrealized PnL'], ['Notional', usd(d.positions.reduce((a, p) => a + p.notional, 0)), 'at Hyperliquid marks'], ['Listed for sale', n(d.orders.length, 0), 'orders on the board']].map(([k, v, t]) => `<div class="card"><div class="k">${k}</div><div class="v">${v}</div><div class="s">${t}</div></div>`).join('');
  $('oc').textContent = d.orders.length + ' listing' + (d.orders.length === 1 ? '' : 's'); $('ac').textContent = d.positions.length + ' token' + (d.positions.length === 1 ? '' : 's');
  $('ord').innerHTML = d.orders.length ? `<div class="tw"><table><thead><tr><th>Token</th><th class="r">Shares</th><th class="r">Ask</th><th class="r">Share value</th><th class="r">Against value</th><th class="r">Cost</th><th></th></tr></thead><tbody>${d.orders.map((o) => `<tr><td>${tk(o)}</td><td class="r">${n(o.shares, 2)}</td><td class="r">${usd(o.px, 4)}</td><td class="r">${usd(o.value, 4)}</td><td class="r"><span class="${o.discount <= 0 ? 'up' : 'dn'}">${o.discount > 0 ? '+' : ''}${pct(o.discount, 1)}</span></td><td class="r">${usd(o.shares * o.px, 2)}</td><td class="r">${o.seller === DW.addr ? '<span class="dim">yours</span>' : `<button class="btn sm" onclick="buyOrder('${o.id}')">buy</button>`}</td></tr>`).join('')}</tbody></table></div>` : '<div class="empty">Nothing listed. Holders can list any number of their shares at any price.</div>';
  $('all').innerHTML = d.positions.length ? `<div class="tw"><table><thead><tr><th>Token</th><th class="r">Entry</th><th class="r">Mark</th><th class="r">Notional</th><th class="r">Leverage now</th><th class="r">PnL</th><th class="r">Funding</th><th class="r">Share value</th><th class="r">Holders</th></tr></thead><tbody>${d.positions.map((p) => `<tr><td>${tk(p)}</td><td class="r">${usd(p.entry, 2)}</td><td class="r">${usd(p.mark, 2)}</td><td class="r">${usd(p.notional)}</td><td class="r">${n(p.lev, 1)}x</td><td class="r">${sgn(p.pnl, (x) => usd(x, 2))}</td><td class="r">${sgn(p.funding, (x) => usd(x, 2))}</td><td class="r">${usd(p.price, 4)}</td><td class="r">${p.holders}</td></tr>`).join('')}</tbody></table></div>` : '<div class="empty">No position tokens yet. The first one minted appears here.</div>'; return true; }
load(); setInterval(load, 3000);
