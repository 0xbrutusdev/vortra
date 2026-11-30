const LANDING = [['/#thesis', 'Thesis'], ['/#live', 'Live'], ['/#products', 'Products'], ['/#roadmap', 'Roadmap'], ['/hooks', 'Hooks'], ['/vault', 'Vault'], ['/rates', 'Rates'], ['/positions', 'Positions']];
const nav = chrome('/', LANDING); $('bigmark').innerHTML = LOGO;
$('soc').innerHTML = (X_URL ? `<a href="${X_URL}" target="_blank" rel="noopener">X</a>` : '') + (GH_URL ? `<a href="${GH_URL}" target="_blank" rel="noopener">GitHub</a>` : '') + '<a href="/docs">Docs</a>';
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); if (e.target.id === 'bars') barsIn = true, bars(); } }), { threshold: 0.12 }); document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
const secs = ['thesis', 'live', 'products', 'roadmap'];
addEventListener('scroll', () => { let cur = ''; for (const s of secs) if ($(s).getBoundingClientRect().top <= innerHeight * 0.35) cur = s; nav.querySelectorAll('nav a').forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '/#' + cur)); $('top').style.opacity = Math.max(0, 1 - scrollY / (innerHeight * 0.9)); }, { passive: true });

// Original silver-grain field, using the supplied VORTRA image as the brand silhouette.
const cv0 = $('field'), g = cv0.getContext('2d'); let W, H, dpr = Math.min(2, devicePixelRatio || 1), flash = 0;
const fit = () => { W = cv0.offsetWidth; H = cv0.offsetHeight; cv0.width = W * dpr; cv0.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); }; fit(); addEventListener('resize', fit);
const P = new Uint8Array(512); for (let i = 0; i < 256; i++) P[i] = i; for (let i = 255; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [P[i], P[j]] = [P[j], P[i]]; } for (let i = 0; i < 256; i++) P[i + 256] = P[i];
const fade = (t) => t * t * (3 - 2 * t), lerp = (a, b, t) => a + (b - a) * t, hv = (x, y) => P[P[x & 255] + (y & 255)] / 255;
const noise = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi; return lerp(lerp(hv(xi, yi), hv(xi + 1, yi), fade(xf)), lerp(hv(xi, yi + 1), hv(xi + 1, yi + 1), fade(xf)), fade(yf)); };
let brandShape=null,brandEdge=null;
const brandImage=new Image();
brandImage.onload=()=>{
  const size=256,mask=document.createElement('canvas');mask.width=mask.height=size;const context=mask.getContext('2d');
  context.drawImage(brandImage,0,0,size,size);let pixels=context.getImageData(0,0,size,size).data;
  let left=size,top=size,right=0,bottom=0;
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){const i=(y*size+x)*4;if(pixels[i+3]>100&&pixels[i]+pixels[i+1]+pixels[i+2]<540){left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);}}
  if(right<=left||bottom<=top)return;
  const side=Math.max(right-left,bottom-top)+10,cx=(left+right)/2,cy=(top+bottom)/2;
  context.clearRect(0,0,size,size);context.drawImage(brandImage,(cx-side/2)/size*brandImage.naturalWidth,(cy-side/2)/size*brandImage.naturalHeight,side/size*brandImage.naturalWidth,side/size*brandImage.naturalHeight,0,0,size,size);
  pixels=context.getImageData(0,0,size,size).data;brandShape=new Uint8Array(size*size);brandEdge=new Uint8Array(size*size);
  for(let i=0;i<brandShape.length;i++)brandShape[i]=pixels[i*4+3]>100&&pixels[i*4]+pixels[i*4+1]+pixels[i*4+2]<540?1:0;
  for(let y=4;y<size-4;y++)for(let x=4;x<size-4;x++){const i=y*size+x;brandEdge[i]=[i-4,i+4,i-size*4,i+size*4].some(j=>brandShape[j]!==brandShape[i])?1:0;}
  if(still)requestAnimationFrame(draw);
};
brandImage.src='/brand/vortra.png';
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, t0 = performance.now(), STEP = 5;
function draw(now) { const t = still ? 0 : (now - t0) / 1000; g.clearRect(0, 0, W, H); flash *= 0.96;
  const S = Math.min(H * 0.86, W * 0.9), ox=(W-S)/2,oy=(H-S)/2;
  if (scrollY < innerHeight) for (let y = 0; y < H; y += STEP) for (let x = 0; x < W; x += STEP) {
    const mx=Math.floor((x-ox)/S*256),my=Math.floor((y-oy)/S*256),inMask=mx>=0&&my>=0&&mx<256&&my<256;
    const index=my*256+mx,inside=!!(inMask&&brandShape&&brandShape[index]),edge=inMask&&brandEdge?brandEdge[index]:0;
    const nz = noise(x / 250 + t * 0.04, y / 250 - t * 0.025) * 0.75 + noise(x / 70 - t * 0.06, y / 70) * 0.25;
    const d = nz - 0.62 + edge * 0.34 + (inside ? 0.09 : 0);
    const r = ((Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1 + 1) % 1;
    if (d > 0 && r < Math.min(0.92, d * 9)) { const v = 150 + Math.round(r * 105); g.fillStyle = 'rgb(' + v + ',' + (v + 3) + ',' + (v + 8) + ')'; g.globalAlpha = Math.min(1, 0.4 + r * 0.45 + edge * 0.15 + flash * 0.35); g.fillRect(x + (r - 0.5) * 4, y + (((r * 7) % 1) - 0.5) * 4, 1.8, 1.8); } }
  g.globalAlpha = 1; if (!still) requestAnimationFrame(draw); }
requestAnimationFrame(draw);

// live data
let MK = [], PL = [], VT = null, li = 0, barsIn = false;
function ledger() { if (!MK.length) return; const m = MK[li % MK.length], p = PL.find((x) => x.sym === m.sym);
  $('lsym').textContent = m.sym; $('lpx').textContent = usd(m.oracle, 2);
  $('l1').textContent = 'short the perp at ' + usd(m.mark, 2); $('l2').textContent = pct(m.apr, 2) + ' a year in funding';
  $('l3').textContent = p ? 'hedged pool · fee ' + (p.fee * 1e4).toFixed(1) + ' bps' : 'hedged pool'; $('l4').textContent = 'up to ' + m.maxLev + 'x, as a token'; }
$('lnext').onclick = () => { li++; ledger(); };
function bars() { if (!MK.length || !barsIn) return; const s = MK.slice().sort((a, b) => b.apr - a.apr), mx = Math.max(...s.map((m) => Math.abs(m.apr)), 0.01);
  $('bars').innerHTML = s.map((m) => `<div class="bar"><span>${m.sym} <i>${usd(m.oracle, 2)}</i></span><div class="t ${m.apr < 0 ? 'neg' : ''}" style="width:${Math.max(0.6, Math.abs(m.apr) / mx * 100)}%"></div><span class="n">${m.apr > 0 ? '+' : ''}${pct(m.apr, 2)}</span></div>`).join('') + '<p class="cap" style="margin-top:18px;line-height:1.7;letter-spacing:.08em;text-transform:none">Hourly funding on Hyperliquid, multiplied by 8,760. Positive means shorts are paid. Rates change every hour and can turn negative.</p>'; }
async function load() { const [m, p, v, s, f] = await Promise.all([api('/api/markets'), api('/api/pools'), api('/api/vault'), api('/api/stats'), api('/api/feed')]); if (m.error || !m.length) return;
  if (MK.length && m[0].mark !== MK[0].mark) flash = 1; MK = m; PL = p.error ? [] : p; VT = v; ledger(); bars();
  $('s_m').textContent = $('fH').textContent = s.markets; $('s_tvl').textContent = usd(s.tvl); $('s_h').textContent = usd(s.hedged); $('s_v').textContent = usd(s.volume); $('s_f').textContent = usd(s.fees, 2);
  $('board').innerHTML = MK.slice(0, 9).map((x) => `<tr><td><span class="sym">${x.sym}</span></td><td class="r">${usd(x.oracle, 2)}</td><td class="r">${usd(x.mark, 2)}</td><td class="r">${sgn(x.basisBps, (b) => b.toFixed(1) + ' bps')}</td><td class="r">${sgn(x.apr, (a) => pct(a, 2))}</td><td class="r">${usd(x.oi)}</td></tr>`).join('');
  $('acts').innerHTML = (f.error ? [] : f).slice(0, 8).map((e) => `<div class="blk"><span>${ago(e.t)}</span><span><b>${esc(e.sym || 'vault')}</b> ${esc(e.text)}</span><span>${usd(e.usd, 0)}</span></div>`).join('') || '<div class="blk"><span></span><span>Activity appears here as it happens.</span><span></span></div>';
  $('r1').textContent = usd(s.poolTvl) + ' in pools'; $('r2').textContent = v.error ? '' : pct(v.apr, 1) + ' funding APR'; $('r3').textContent = usd(s.fTvl, 0) + ' minted'; $('r4').textContent = usd(s.swapNotional, 0) + ' notional'; $('r5').textContent = s.positions + ' open'; $('r6').textContent = usd(s.optNotional || 0, 0) + ' notional';
  const c = DW.cfg, ca = $('ca'); if (c) { ca.innerHTML = `<span class="cap">$VTR</span><code>${c.mint || 'contract address at launch'}</code>`; ca.onclick = () => c.mint && copy(c.mint); } }
load(); setInterval(load, 3000);

const rc = $('rays'), rg = rc.getContext('2d'), rays = Array.from({ length: 22 }, (_, i) => ({ a: (i / 22) * Math.PI * 2 + Math.random() * 0.2, r0: 0.28 + Math.random() * 0.12, len: 0.18 + Math.random() * 0.25 }));
(function ray(now) { const w = rc.width = rc.offsetWidth, h = rc.height = rc.offsetHeight, x0 = w / 2, y0 = h / 2, R = Math.max(w, h), t = still ? 0 : now / 9000; rg.strokeStyle = 'rgba(210,214,220,.5)'; rg.lineWidth = 1.2;
  for (const r of rays) { const a = r.a + t * 0.15; rg.beginPath(); rg.moveTo(x0 + Math.cos(a) * R * r.r0, y0 + Math.sin(a) * R * r.r0 * 0.7); rg.lineTo(x0 + Math.cos(a) * R * (r.r0 + r.len), y0 + Math.sin(a) * R * (r.r0 + r.len) * 0.7); rg.stroke(); }
  if (!still) setTimeout(() => requestAnimationFrame(ray), 60); })(0);
