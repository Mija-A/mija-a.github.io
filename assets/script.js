// research blocks: placeholder links do nothing; copy citation buttons
document.querySelectorAll('a[data-soon]').forEach(a => a.addEventListener('click', e => e.preventDefault()));
document.querySelectorAll('.cite .copy').forEach(b => b.addEventListener('click', () => {
  const span = b.previousElementSibling;
  navigator.clipboard.writeText(span.textContent).then(() => { b.textContent = 'Copied'; setTimeout(() => b.textContent = 'Copy citation', 1500); })
    .catch(() => { const r = document.createRange(); r.selectNodeContents(span); const s = getSelection(); s.removeAllRanges(); s.addRange(r); });
}));

// photo: shows photo.jpg if it exists next to this page
(() => { const i = document.getElementById('photo'); i.onerror = () => i.remove(); i.onload = () => i.parentElement.classList.add('has-img'); i.src = 'photo.jpg'; })();

// email popover
(() => {
  const btn = document.getElementById('mailBtn'), pop = document.getElementById('mailPop');
  const set = open => { pop.hidden = !open; btn.setAttribute('aria-expanded', open); };
  btn.addEventListener('click', e => { e.stopPropagation(); set(pop.hidden); });
  pop.addEventListener('click', e => e.stopPropagation());
  document.addEventListener('click', () => set(false));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !pop.hidden) { set(false); btn.focus(); } });
  document.getElementById('copyEmail').addEventListener('click', e => {
    const el = document.getElementById('emailText'), b = e.currentTarget;
    navigator.clipboard.writeText(el.textContent).then(() => { b.textContent = 'Copied'; setTimeout(() => b.textContent = 'Copy', 1500); })
      .catch(() => { const r = document.createRange(); r.selectNodeContents(el); const s = getSelection(); s.removeAllRanges(); s.addRange(r); });
  });
})();

const nameFont = () => getComputedStyle(document.documentElement).getPropertyValue('--display').trim();
// Name in dots; near the cursor the dots link into a small network.
(() => {
  const cv = document.getElementById('nameDots'), ctx = cv.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W = 0, H = 0, pts = [], mx = -1e4, my = -1e4, tx = -1e4, ty = -1e4, inside = false;
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();

  function build() {
    W = cv.parentElement.clientWidth;
    const o0 = document.createElement('canvas').getContext('2d');
    const fit = (lines, cap) => { o0.font = '700 100px ' + nameFont(); const w = Math.max(...lines.map(l => o0.measureText(l).width)); return Math.min(cap, 100 * (W * 0.95) / w); };
    let lines = ['Mija Aleksandraviciute'], fs = fit(lines, 96);
    if (fs < 46) { lines = ['Mija', 'Aleksandraviciute']; fs = fit(lines, 96); }
    H = Math.round(lines.length * fs * 1.12 + 8); cv.style.height = H + 'px';
    const d = devicePixelRatio || 1; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    const off = document.createElement('canvas'); off.width = W; off.height = H;
    const o = off.getContext('2d', { willReadFrequently: true });
    o.font = `700 ${fs}px ` + nameFont(); o.fillStyle = '#000'; o.textBaseline = 'middle';
    lines.forEach((l, i) => o.fillText(l, 1, 4 + fs * 1.12 * (i + 0.5)));
    const data = o.getImageData(0, 0, W, H).data;
    let seed = 3; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    pts = []; const step = Math.max(1.9, Math.min(3, fs / 30));
    for (let y = 0; y < H; y += step) for (let x = 0; x < W; x += step) {
      const jx = x + (rnd() - 0.5) * step, jy = y + (rnd() - 0.5) * step;
      if (data[((jy | 0) * W + (jx | 0)) * 4 + 3] > 128 && rnd() < 0.8) pts.push({ hx: jx, hy: jy, x: jx, y: jy, ph: rnd() * 6.28 });
    }
    // flag stripes: yellow, green, red from the top to the bottom of each line of letters
    const lh = fs * 1.12;
    lines.forEach((_, li) => {
      const mine = pts.filter(p => Math.min(lines.length - 1, Math.max(0, Math.floor((p.hy - 4) / lh))) === li);
      const ys = mine.map(p => p.hy).sort((a, b) => a - b);
      const top = ys[Math.floor(ys.length * 0.03)] || 0, bot = ys[Math.floor(ys.length * 0.97)] || 1;
      mine.forEach(p => { p.band = Math.max(0, Math.min(2, Math.floor((p.hy - top) / ((bot - top) / 3)))); });
    });
  }
  function draw(t) {
    const ink = css('--ink'), R = 58;
    const flag = [css('--lt-y'), css('--lt-g'), css('--lt-r')];
    if (inside) { mx += (tx - mx) * 0.25; my += (ty - my) * 0.25; } else { mx = my = -1e4; }
    ctx.clearRect(0, 0, W, H);
    const near = [];
    for (const p of pts) {
      let gx = p.hx + (reduce ? 0 : Math.sin(t * 0.9 + p.ph) * 0.35), gy = p.hy + (reduce ? 0 : Math.cos(t * 0.8 + p.ph) * 0.35);
      const dx = gx - mx, dy = gy - my, dd = Math.hypot(dx, dy);
      if (dd < R) { const f = 1 - dd / R; gx += dx / (dd || 1) * f * 10; gy += dy / (dd || 1) * f * 10; near.push(p); }
      p.x += (gx - p.x) * 0.2; p.y += (gy - p.y) * 0.2;
    }
    ctx.lineWidth = 0.6;
    for (let i = 0; i < near.length; i++) { let k = 0; for (let j = i + 1; j < near.length && k < 2; j++) {
      const a = near[i], b = near[j], dd = (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
      if (dd < 200) { ctx.strokeStyle = flag[a.band ?? 1]; ctx.globalAlpha = Math.max(0, 1 - Math.hypot((a.x + b.x) / 2 - mx, (a.y + b.y) / 2 - my) / R) * 0.85; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); k++; }
    } }
    ctx.globalAlpha = 1;
    const ns = new Set(near);
    ctx.fillStyle = ink; ctx.beginPath();
    for (const p of pts) if (!ns.has(p)) { ctx.moveTo(p.x + 1, p.y); ctx.arc(p.x, p.y, 1, 0, 6.283); }
    ctx.fill();
    for (const p of near) { ctx.fillStyle = flag[p.band ?? 1]; ctx.beginPath(); ctx.arc(p.x, p.y, 1.6, 0, 6.283); ctx.fill(); }
  }
  const pos = e => { const r = cv.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top; if (!inside) { mx = tx; my = ty; } inside = true; if (reduce) draw(0); };
  cv.addEventListener('pointermove', pos); cv.addEventListener('pointerdown', pos);
  cv.addEventListener('pointerleave', () => { inside = false; if (reduce) draw(0); });
  new ResizeObserver(() => { build(); draw(0); }).observe(cv.parentElement);
  window.rebuildName = () => { build(); draw(0); };
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { build(); draw(0); });
  build();
  if (reduce) draw(0); else { const loop = now => { draw(now / 1000); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
})();
