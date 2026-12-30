// Effets de surface : confettis, coulée de gouache, réactions, éclaboussures, texte géant.
import { h, calme, attendre } from './ui.js';
import { jouer } from './son.js';

const alea = (a, b) => a + Math.random() * (b - a);
let toile, ctx, grains = [], actif = false;
export function confettis(couleurs = ['#EE3E32', '#FFC31F', '#3358F4', '#A3D92B', '#FF7DA8'], { n = 160, x = 0.5, y = 0.45, force = 1 } = {}) {
  if (calme()) return;
  if (!toile) { toile = document.body.appendChild(h('canvas.confettis', { 'aria-hidden': 'true' })); ctx = toile.getContext('2d'); }
  const W = (toile.width = innerWidth), H = (toile.height = innerHeight);
  for (let i = 0; i < n; i++) { const a = alea(-Math.PI, 0), v = alea(0.3, 1.25) * H * 1.15 * force; grains.push({ x: x * W, y: y * H, vx: Math.cos(a) * v * 0.9, vy: Math.sin(a) * v, r: alea(0, 6.3), vr: alea(-9, 9), t: alea(0.008, 0.017) * H, c: couleurs[i % couleurs.length], f: i % 3, b: alea(0, 6), vie: alea(2.4, 4.4) }); }
  if (actif) return; actif = true; let av = performance.now();
  const pas = (t) => {
    const dt = Math.max(0, Math.min(0.04, (t - av) / 1000)); av = t; ctx.clearRect(0, 0, toile.width, toile.height);
    grains = grains.filter((g) => (g.vie -= dt) > 0 && g.y < H + 40);
    for (const g of grains) {
      g.vy += H * 0.95 * dt; const fr = Math.exp(-1.7 * dt); g.vx *= fr; g.vy *= fr; g.x += (g.vx + Math.sin(g.b + g.vie * 4) * 40) * dt; g.y += g.vy * dt; g.r += g.vr * dt;
      ctx.save(); ctx.translate(g.x, g.y); ctx.rotate(g.r); ctx.scale(1, 0.3 + 0.7 * Math.abs(Math.cos(g.b + g.vie * 7))); ctx.fillStyle = ctx.strokeStyle = g.c; ctx.globalAlpha = Math.min(1, g.vie * 2);
      if (g.f === 0) ctx.fillRect(-g.t / 2, -g.t / 3, g.t, g.t * 0.66); else if (g.f === 1) { ctx.beginPath(); ctx.arc(0, 0, g.t * 0.42, 0, 7); ctx.fill(); } else { ctx.lineWidth = g.t * 0.24; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-g.t, 0); ctx.quadraticCurveTo(-g.t / 2, -g.t, 0, 0); ctx.quadraticCurveTo(g.t / 2, g.t, g.t, 0); ctx.stroke(); }
      ctx.restore();
    }
    if (grains.length) requestAnimationFrame(pas); else { actif = false; ctx.clearRect(0, 0, toile.width, toile.height); }
  };
  requestAnimationFrame(pas);
}

// Une coulée de gouache couvre l'écran, on change de décor dessous, puis elle s'écoule.
let coulee;
export async function balayer(couleur, milieu) {
  if (calme()) { await milieu(); return; }
  const pts = Array.from({ length: 9 }, (_, i) => [i * 12.5, alea(3, 17)]);
  const bord = (s) => pts.map(([x], i) => { const y = 100 + s * pts[i][1]; const p = pts[i - 1]; return i ? `C${p[0] + 6} ${100 + s * p[1]} ${x - 6} ${y} ${x} ${y}` : ''; }).join(' ');
  coulee?.remove(); const e = (coulee = h('div.coulee', { 'aria-hidden': 'true' }));
  e.innerHTML = `<svg viewBox="0 0 100 120" preserveAspectRatio="none"><path fill="${couleur}" d="M0 0V${100 + pts[0][1]} ${bord(1)} V0z"/></svg>`;
  document.body.append(e); jouer('folie');
  await e.animate([{ transform: 'translateY(-125%)' }, { transform: 'translateY(0)' }], { duration: 430, easing: 'cubic-bezier(.5,0,.7,1)', fill: 'forwards' }).finished.catch(() => {});
  await milieu(); await attendre(0.12);
  e.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(130%)' }], { duration: 560, easing: 'cubic-bezier(.6,0,.8,.6)', fill: 'forwards' }).finished.catch(() => {}).then(() => e.remove());
}

let zone;
export function reaction(e, nom) {
  zone ||= document.body.appendChild(h('div.reactions', { 'aria-hidden': 'true' })); if (zone.children.length > 26) return;
  const d = h('div.reac', { style: { left: `${alea(6, 90)}%`, '--dx': `${alea(-5, 5)}vw`, '--r': `${alea(-25, 25)}deg` } }, h('b', {}, e), h('span', {}, nom)); zone.append(d); setTimeout(() => d.remove(), 3200);
}

export function tacheSvg(couleur) {
  const n = 26, a0 = alea(0, 6), p = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, r = 30 + (i % 2 ? alea(-7, 0) : alea(2, 16)); p.push([50 + Math.cos(a + a0) * r, 50 + Math.sin(a + a0) * r]); }
  const d = p.map(([x, y], i) => { const [q, s] = p[(i + 1) % n]; return `${i ? '' : `M${(p[n - 1][0] + x) / 2} ${(p[n - 1][1] + y) / 2}`}Q${x} ${y} ${(x + q) / 2} ${(y + s) / 2}`; }).join('');
  const g = Array.from({ length: 6 }, () => { const a = alea(0, 6.3), r = alea(40, 49); return `<circle cx="${50 + Math.cos(a) * r}" cy="${50 + Math.sin(a) * r}" r="${alea(1, 3.6)}"/>`; }).join('');
  return `<svg viewBox="0 0 100 130" fill="${couleur}"><path d="${d}z"/>${g}<path d="M38 66h7v${alea(25, 50)}a3.500 3.500 0 0 1-7 0zM58 68h5v${alea(14, 34)}a2.500 2.500 0 0 1-5 0z"/></svg>`;
}

// Le mot prend toute la place disponible, sans jamais couper une ligne n'importe où.
export function ajuster(el, { max = 200, min = 20, lignes = 3 } = {}) {
  const b = el.parentElement; let a = min, z = max;
  for (let i = 0; i < 9; i++) { const m = (a + z) / 2; el.style.fontSize = `${m}px`; const ok = el.scrollWidth <= b.clientWidth + 1 && el.offsetHeight <= b.clientHeight && el.offsetHeight <= m * 1.02 * lignes + 4; if (ok) a = m; else z = m; }
  el.style.fontSize = `${Math.floor(a)}px`;
}
export function secouer(el) { if (!calme()) el.animate([{ translate: '0 0' }, { translate: '-1vw .6vw' }, { translate: '.9vw -.5vw' }, { translate: '-.5vw -.4vw' }, { translate: '.3vw .3vw' }, { translate: '0 0' }], { duration: 420 }); }
