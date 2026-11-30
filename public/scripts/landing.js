const nav = chrome('/'); $('bigmark').innerHTML = LOGO;
$('soc').innerHTML = (X_URL ? `<a href="${X_URL}" target="_blank" rel="noopener">X</a>` : '') + (GH_URL ? `<a href="${GH_URL}" target="_blank" rel="noopener">GitHub</a>` : '') + '<a href="/docs">Docs</a>';
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); } }), { threshold: 0.12 }); document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
const secs = ['thesis', 'products', 'roadmap'];
addEventListener('scroll', () => { let cur = ''; for (const s of secs) if ($(s).getBoundingClientRect().top <= innerHeight * 0.35) cur = s; nav.querySelectorAll('nav a').forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '/#' + cur)); $('top').style.opacity = Math.max(0, 1 - scrollY / (innerHeight * 0.9)); }, { passive: true });

// The React hero owns the 3D particle canvas. The original footer retains its motion preference.
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;

const rc = $('rays'), rg = rc.getContext('2d'), rays = Array.from({ length: 22 }, (_, i) => ({ a: (i / 22) * Math.PI * 2 + Math.random() * 0.2, r0: 0.28 + Math.random() * 0.12, len: 0.18 + Math.random() * 0.25 }));
(function ray(now) { const w = rc.width = rc.offsetWidth, h = rc.height = rc.offsetHeight, x0 = w / 2, y0 = h / 2, R = Math.max(w, h), t = still ? 0 : now / 9000; rg.strokeStyle = 'rgba(210,214,220,.5)'; rg.lineWidth = 1.2;
  for (const r of rays) { const a = r.a + t * 0.15; rg.beginPath(); rg.moveTo(x0 + Math.cos(a) * R * r.r0, y0 + Math.sin(a) * R * r.r0 * 0.7); rg.lineTo(x0 + Math.cos(a) * R * (r.r0 + r.len), y0 + Math.sin(a) * R * (r.r0 + r.len) * 0.7); rg.stroke(); }
  if (!still) setTimeout(() => requestAnimationFrame(ray), 60); })(0);
