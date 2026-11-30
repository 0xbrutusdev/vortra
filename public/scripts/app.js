chrome('/app');
let overviewMarkets = [];

function renderOverviewMarkets() {
  const search = $('overview-search').value.trim().toLowerCase();
  const sort = $('overview-sort').value;
  const markets = overviewMarkets.filter(m => `${m.sym} ${m.name || ''}`.toLowerCase().includes(search));
  markets.sort((a,b) => sort === 'sym' ? a.sym.localeCompare(b.sym) : (Number(b[sort]) || 0) - (Number(a[sort]) || 0));
  $('overview-board').innerHTML = markets.map(m => `<tr><td><span class="sym">${esc(m.sym)}</span>${m.name ? `<small class="market-name">${esc(m.name)}</small>` : ''}</td><td class="r">${usd(m.oracle,2)}</td><td class="r">${usd(m.mark,2)}</td><td class="r">${sgn(m.basisBps,b=>n(b,1)+' bps')}</td><td class="r">${sgn(m.apr,a=>pct(a,2))}</td><td class="r">${usd(m.oi)}</td><td><a class="btn sm" href="/hooks?market=${encodeURIComponent(m.sym)}">Open pool &#8599;</a></td></tr>`).join('') || '<tr><td colspan="7">No markets match your search.</td></tr>';
}
$('overview-search').oninput = renderOverviewMarkets;
$('overview-sort').onchange = renderOverviewMarkets;
$('overview-connect').onclick = connect;
onAccount(a => {
  $('overview-connect').textContent = 'Manage wallet';
  $('overview-account').innerHTML = `<div><span class="cap">USDC balance</span><b>${usd(a.usdc,2)}</b></div><div><span class="cap">Account equity</span><b>${usd(a.equity,2)}</b></div><div><span class="cap">Pool holdings</span><b>${a.lps.length}</b></div><div><span class="cap">Position holdings</span><b>${a.positions.length}</b></div>`;
});

async function loadOverview() {
  const [markets,stats,feed] = await Promise.all([api('/api/markets'),api('/api/stats'),api('/api/feed')]);
  if(!Array.isArray(markets) || !markets.length || stats.error || !Number.isFinite(stats.tvl)) return false;
  overviewMarkets = markets;
  renderOverviewMarkets();
  $('overview-markets').textContent = markets.length;
  $('overview-tvl').textContent = usd(stats.tvl);
  $('overview-hedged').textContent = usd(stats.hedged);
  $('overview-fees').textContent = usd(stats.fees,2);
  $('overview-updated').textContent = stats.demo ? 'Offline demo prices' : stats.live ? 'Updated ' + new Date().toLocaleTimeString() : 'Stale prices';
  const ranked = markets.slice().sort((a,b)=>b.apr-a.apr);
  const max = Math.max(...ranked.map(m=>Math.abs(m.apr)),0.01);
  $('overview-funding').innerHTML = ranked.map(m=>`<div class="app-funding-row"><a href="/rates?market=${encodeURIComponent(m.sym)}">${esc(m.sym)}</a><div class="app-funding-track"><span class="${m.apr<0?'negative':''}" style="width:${Math.max(1,Math.min(100,Math.abs(m.apr)/max*100))}%"></span></div><span>${sgn(m.apr,a=>pct(a,2))}</span></div>`).join('');
  $('overview-activity').innerHTML = Array.isArray(feed) ? feed.slice(0,8).map(e=>`<div><span class="cap">${ago(e.t)} ago</span><p><strong>${esc(e.sym || 'Vault')}</strong> ${esc(e.text)}</p><span class="mono">${usd(e.usd,0)}</span></div>`).join('') || '<p>No protocol activity yet. Explore a product to get started.</p>' : '<p>Activity is temporarily unavailable. The next refresh will retry.</p>';
  return true;
}
const overviewLoader = createPageLoader(loadOverview,'market overview');
overviewLoader.run();
setInterval(()=>overviewLoader.run(),6000);
