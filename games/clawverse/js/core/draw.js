// Comic drawing kit: every shape gets a flat fill and a thick ink outline.
export const INK = '#1d1333';
export const TAU = Math.PI * 2;
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
export const easeOut = t => 1 - (1 - t) ** 3;
export const backOut = t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;
export const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
export const pick = a => a[Math.floor(Math.random() * a.length)];
export const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// Seeded random, so generated art and data never change between visits.
export function seeded(s) {
  s = (s * 2654435761) >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}

// ---- colour ----
const memo = new Map();
export function hsl(hex) {
  const n = parseInt(hex.slice(1), 16), r = (n >> 16) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  let h = 0, s = 0;
  if (d) { s = d / (1 - Math.abs(2 * l - 1)); h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; }
  return [h, s * 100, l * 100];
}
export function tint(hex, dl = 0, dh = 0, ds = 0) {
  if (hex[0] !== '#' || hex.length !== 7) return hex;
  const k = hex + dl + '|' + dh + '|' + ds;
  if (memo.has(k)) return memo.get(k);
  let [h, s, l] = hsl(hex);
  h = (h + dh + 360) % 360; s = clamp(s + ds, 0, 100) / 100; l = clamp(l + dl, 0, 100) / 100;
  const f = n => { const q = (n + h / 30) % 12, a = s * Math.min(l, 1 - l); return Math.round(255 * (l - a * Math.max(-1, Math.min(q - 3, 9 - q, 1)))).toString(16).padStart(2, '0'); };
  const out = '#' + f(0) + f(8) + f(4);
  memo.set(k, out); return out;
}
export const alpha = (hex, a) => (hex.length === 4 ? '#' + hex[1] + hex[1] + hex[2] + hex[2] + hex[3] + hex[3] : hex.slice(0, 7)) + Math.round(clamp(a, 0, 1) * 255).toString(16).padStart(2, '0');

export function canvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }

// ---- pen ----
// HD: art is cached at the phone's own sharpness, and every outlined shape is lit from above instead of being one flat colour
export const HD = Math.max(2, Math.min(2.6, (typeof devicePixelRatio === 'number' && devicePixelRatio) || 1));
const lit = new Map();
function light(x, col, y0, y1) {
  if (col === '#fff') col = '#ffffff'; if (typeof col !== 'string' || col.length !== 7 || col[0] !== '#' || col === INK || !(y1 - y0 >= 9) || y1 - y0 > 5000) return col;
  y0 = Math.round(y0 / 3) * 3; y1 = Math.round(y1 / 3) * 3; if (y1 <= y0) return col; const k = col + y0 + '|' + y1; let g = lit.get(k); if (g) return g;
  g = x.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, tint(col, 9)); g.addColorStop(.42, col); g.addColorStop(1, tint(col, col === '#ffffff' ? -9 : -11)); if (lit.size > 5000) lit.clear(); lit.set(k, g); return g;
}
export class Pen {
  constructor(ctx, lw = 3, ink = INK) { this.x = ctx; this.lw = lw; this.ink = ink; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; }
  // draw path d, fill it, clip an optional pattern inside, then ink the edge
  _(fill, pat, lw, d) {
    const x = this.x;
    if (fill) { x.fillStyle = lw === 0 || (lw === undefined && !this.lw) ? fill : light(x, fill, this.y0, this.y1); x.fill(); }
    if (pat) { x.save(); x.clip(); pat(this); x.restore(); if (d) d(); }
    lw = lw === undefined ? this.lw : lw;
    if (lw) { x.lineWidth = lw; x.strokeStyle = this.ink; x.stroke(); }
    return this;
  }
  $(d, fill, pat, lw) { d(); return this._(fill, pat, lw, d); }
  c(cx, cy, r, fill, pat, lw) { const x = this.x; this.y0 = cy - r; this.y1 = cy + r; return this.$(() => { x.beginPath(); x.arc(cx, cy, Math.max(0, r), 0, TAU); }, fill, pat, lw); }
  e(cx, cy, rx, ry, fill, rot = 0, pat, lw) { const x = this.x; this.y0 = cy - ry; this.y1 = cy + ry; return this.$(() => { x.beginPath(); x.ellipse(cx, cy, Math.max(0, rx), Math.max(0, ry), rot, 0, TAU); }, fill, pat, lw); }
  r(x0, y, w, h, rad, fill, pat, lw) { const x = this.x; this.y0 = y; this.y1 = y + h; return this.$(() => { x.beginPath(); x.roundRect(x0, y, Math.max(0, w), Math.max(0, h), rad); }, fill, pat, lw); }
  span(P) { let a = 1e9, b = -1e9; for (let i = 1; i < P.length; i += 2) { if (P[i] < a) a = P[i]; if (P[i] > b) b = P[i]; } this.y0 = a; this.y1 = b; }
  p(pts, fill, pat, lw, open) { const x = this.x; this.span(pts); return this.$(() => { x.beginPath(); x.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) x.lineTo(pts[i], pts[i + 1]); if (!open) x.closePath(); }, fill, pat, lw); }
  // smooth closed blob through points
  b(pts, fill, pat, lw) {
    this.span(pts); const x = this.x, n = pts.length / 2, P = i => [pts[(i % n) * 2], pts[(i % n) * 2 + 1]];
    return this.$(() => { x.beginPath();
    for (let i = 0; i < n; i++) { const [ax, ay] = P(i), [bx, by] = P(i + 1), mx = (ax + bx) / 2, my = (ay + by) / 2; if (!i) { const [zx, zy] = P(n - 1); x.moveTo((zx + ax) / 2, (zy + ay) / 2); } x.quadraticCurveTo(ax, ay, mx, my); }
    x.closePath(); }, fill, pat, lw);
  }
  // inked tube: thick coloured line with outline
  l(pts, w, col, open = true) {
    const x = this.x, d = () => { x.beginPath(); x.moveTo(pts[0], pts[1]); if (pts.length === 6) x.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]); else for (let i = 2; i < pts.length; i += 2) x.lineTo(pts[i], pts[i + 1]); if (!open) x.closePath(); };
    if (this.lw) { d(); x.lineWidth = w + this.lw * 2; x.strokeStyle = this.ink; x.stroke(); }
    d(); x.lineWidth = w; x.strokeStyle = col; x.stroke(); if (w > 8 && this.lw && typeof col === 'string' && col.length === 7) { x.save(); x.translate(-w * .15, -w * .17); d(); x.lineWidth = w * .3; x.strokeStyle = 'rgba(255,255,255,.26)'; x.stroke(); x.restore(); } return this;
  }
  // plain ink stroke
  s(pts, w = this.lw, col = this.ink) { const x = this.x; x.beginPath(); x.moveTo(pts[0], pts[1]); if (pts.length === 6) x.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]); else for (let i = 2; i < pts.length; i += 2) x.lineTo(pts[i], pts[i + 1]); x.lineWidth = w; x.strokeStyle = col; x.stroke(); return this; }
  star(cx, cy, r, fill, n = 5, inner = .48, rot = -Math.PI / 2, lw) { const p = []; for (let i = 0; i < n * 2; i++) { const q = i % 2 ? r * inner : r, a = rot + i * Math.PI / n; p.push(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } return this.p(p, fill, null, lw); }
  heart(cx, cy, s, fill, lw) { const x = this.x; x.beginPath(); x.moveTo(cx, cy + s * .9); x.bezierCurveTo(cx - s * 1.5, cy - s * .1, cx - s * .8, cy - s * 1.1, cx, cy - s * .35); x.bezierCurveTo(cx + s * .8, cy - s * 1.1, cx + s * 1.5, cy - s * .1, cx, cy + s * .9); return this._(fill, null, lw); }
  poly(cx, cy, r, n, fill, rot = -Math.PI / 2, lw) { const p = []; for (let i = 0; i < n; i++) p.push(cx + Math.cos(rot + i * TAU / n) * r, cy + Math.sin(rot + i * TAU / n) * r); return this.p(p, fill, null, lw); }
  at(x0, y, rot, sx, fn, sy = Math.abs(sx)) { const x = this.x; x.save(); x.translate(x0, y); if (rot) x.rotate(rot); if (sx !== 1 || sy !== 1) x.scale(sx, sy); fn(this); x.restore(); return this; }
  t(str, x0, y, size, fill = '#fff', { font = 'Lilita One', align = 'center', ink = this.ink, lw = size * .16, base = 'middle', max } = {}) {
    const x = this.x; x.font = `${size}px "${font}", "Baloo 2", sans-serif`; x.textAlign = align; x.textBaseline = base;
    if (lw) { x.lineWidth = lw; x.strokeStyle = ink; x.strokeText(str, x0, y, max); }
    x.fillStyle = fill; x.fillText(str, x0, y, max); return this;
  }
}

// ---- patterns used inside bodies (coordinates in the caller's space) ----
export const PATTERNS = {
  none: null,
  dots: (c, s = 12) => p => { for (let y = -10; y < 130; y += s) for (let x = -10 + (Math.round(y / s) % 2 ? s / 2 : 0); x < 130; x += s) p.c(x, y, s * .22, c, null, 0); },
  stripes: (c, s = 13) => p => { for (let i = -130; i < 140; i += s) p.p([i, -10, i + s * .45, -10, i + s * .45 + 140, 130, i + 140, 130], c, null, 0); },
  bands: (c, s = 14) => p => { for (let y = -5; y < 130; y += s) p.r(-20, y, 160, s * .42, 0, c, null, 0); },
  stars: (c, s = 20) => p => { for (let y = 4; y < 120; y += s) for (let x = (Math.round(y / s) % 2 ? 0 : s / 2); x < 125; x += s) p.star(x, y, s * .24, c, 5, .45, -1.57, 0); },
  hearts: (c, s = 19) => p => { for (let y = 4; y < 120; y += s) for (let x = (Math.round(y / s) % 2 ? 0 : s / 2); x < 125; x += s) p.heart(x, y, s * .22, c, 0); },
  checks: (c, s = 11) => p => { for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) if ((x + y) % 2) p.r(x * s, y * s, s, s, 0, c, null, 0); },
  zig: (c, s = 15) => p => { for (let y = 0; y < 130; y += s) { const q = []; for (let i = -1; i < 12; i++) q.push(i * 11, y + (i % 2 ? 5 : -3)); p.s(q, 3.4, c); } },
  scales: (c, s = 13) => p => { for (let y = 0; y < 130; y += s * .7) for (let x = (Math.round(y / s / .7) % 2 ? 0 : s / 2); x < 125; x += s) { p.x.beginPath(); p.x.arc(x, y, s * .5, 0, Math.PI); p.x.strokeStyle = c; p.x.lineWidth = 2; p.x.stroke(); } },
  patch: (c) => p => { p.e(30, 30, 20, 16, c, .4, null, 0); p.e(76, 62, 18, 22, c, .2, null, 0); p.e(36, 86, 16, 10, c, 0, null, 0); },
  circuit: (c) => p => { for (const q of [[20, 20, 20, 45, 45, 45], [80, 25, 60, 25, 60, 60], [30, 90, 30, 70, 55, 70], [85, 85, 70, 85, 70, 65]]) { p.s([q[0], q[1], q[2], q[3]], 2.4, c); p.s([q[2], q[3], q[4], q[5]], 2.4, c); p.c(q[4], q[5], 3, c, null, 0); } },
  flame: (c) => p => { for (let x = 6; x < 120; x += 17) p.p([x - 9, 125, x - 7, 88, x - 2, 98, x, 72, x + 4, 95, x + 8, 86, x + 9, 125], c, null, 0); },
  galaxy: (c) => p => { p.e(50, 55, 46, 13, alpha(c, .5), -.5, null, 0); for (const [x, y, r] of [[22, 25, 2.4], [72, 20, 1.8], [44, 40, 1.5], [82, 52, 2.6], [30, 66, 2], [60, 80, 2.3], [18, 88, 1.6], [90, 90, 2], [52, 12, 2]]) p.star(x, y, r * 2, '#fff', 4, .3, 0, 0); }
};

// Comic shading over a finished sprite: hard shadow edge, halftone and a shine.
export function comicShade(c, strength = .2) { // soft form shadow at the lower right, a gentle shine at the upper left
  const x = c.getContext('2d'), w = c.width, h = c.height; x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop';
  let g = x.createLinearGradient(w * .3, h * .2, w * .95, h); g.addColorStop(0, 'rgba(29,19,51,0)'); g.addColorStop(.45, 'rgba(29,19,51,0)'); g.addColorStop(1, `rgba(29,19,51,${strength * 1.7})`); x.fillStyle = g; x.fillRect(0, 0, w, h);
  g = x.createRadialGradient(w * .3, h * .2, 0, w * .3, h * .2, w * .42); g.addColorStop(0, 'rgba(255,255,255,.24)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.restore(); return c;
}

export function rays(ctx, cx, cy, r, n, col, rot = 0) {
  ctx.fillStyle = col; ctx.beginPath();
  for (let i = 0; i < n; i++) { const a = rot + i * TAU / n; ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); ctx.lineTo(cx + Math.cos(a + Math.PI / n) * r, cy + Math.sin(a + Math.PI / n) * r); }
  ctx.fill();
}
export function glow(ctx, x, y, r, col, a = .5) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, alpha(col, a)); g.addColorStop(1, alpha(col, 0)); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); }

// ---- particles ----
export class Particles {
  constructor() { this.a = []; }
  add(o) { if (this.a.length < 420) this.a.push(Object.assign({ vx: 0, vy: 0, g: 0, life: 1, age: 0, r: 5, rot: 0, vr: 0, col: '#fff', k: 'c' }, o)); }
  burst(x, y, n = 16, o = {}) { const cols = o.cols || ['#ffc933', '#ff4d5e', '#19c7c0', '#fff3d6', '#8f6bff']; for (let i = 0; i < n; i++) { const a = rnd(TAU), v = rnd(.3, 1) * (o.v || 260); this.add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.up || 60), g: o.g === undefined ? 500 : o.g, life: rnd(.5, 1.1) * (o.life || 1), r: rnd(3, 8) * (o.size || 1), col: pick(cols), k: o.k || pick(['r', 'c', 's']), vr: rnd(-8, 8) }); } }
  confetti(w, n = 90) { for (let i = 0; i < n; i++) this.add({ x: rnd(w), y: rnd(-400, -10), vx: rnd(-40, 40), vy: rnd(120, 260), g: 60, life: rnd(2.4, 4), r: rnd(5, 10), k: 'r', col: pick(['#ffc933', '#ff4d5e', '#19c7c0', '#8f6bff', '#fff3d6']), vr: rnd(-7, 7) }); }
  text(x, y, s, col = '#ffc933', size = 34) { this.add({ x, y, vy: -80, life: 1, k: 't', s, col, r: size }); }
  update(dt) { for (const p of this.a) { p.age += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; } this.a = this.a.filter(p => p.age < p.life); }
  draw(ctx) {
    const pen = new Pen(ctx, 0);
    for (const p of this.a) {
      const t = 1 - p.age / p.life; ctx.globalAlpha = Math.min(1, t * 2);
      if (p.k === 't') { const s = p.age < .15 ? .5 + p.age / .15 * .7 : 1.2 - Math.min(.2, p.age - .15); pen.t(p.s, p.x, p.y, p.r * s, p.col, { ink: INK }); continue; }
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); const r = p.r * (p.k === 'r' ? 1 : t);
      if (p.k === 'r') { ctx.fillStyle = p.col; ctx.fillRect(-r / 2, -r / 3, r, r * .66); } else if (p.k === 's') pen.star(0, 0, r, p.col, 4, .35, 0, 0); else if (p.k === 'o') { ctx.strokeStyle = p.col; ctx.lineWidth = 4 * t; ctx.beginPath(); ctx.arc(0, 0, p.r + p.age * 160, 0, TAU); ctx.stroke(); } else pen.c(0, 0, r, p.col, null, 0);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
}
