// Shared stage lighting: the arcade behind each machine, chrome, enamel and glass. Painted once per machine, then reused every frame.
import { canvas, tint, alpha, INK, TAU, HD, Pen } from '../core/draw.js';
export const grad = (x, a, b, c, d, st) => { const g = x.createLinearGradient(a, b, c, d); st.forEach(([o, k]) => g.addColorStop(o, k)); return g; };
export const rad = (x, a, b, r0, c, d, r1, st) => { const g = x.createRadialGradient(a, b, r0, c, d, r1); st.forEach(([o, k]) => g.addColorStop(o, k)); return g; };
export const CHROME = [[0, '#fbfdff'], [.18, '#b9c5d3'], [.36, '#f4f8fc'], [.5, '#7f8da0'], [.56, '#5d6a7e'], [.72, '#c9d4e0'], [1, '#8794a7']], GOLD = [[0, '#fff6c8'], [.2, '#e8b83a'], [.38, '#ffeaa0'], [.52, '#a8741a'], [.75, '#f2c64a'], [1, '#8a5c12']];
export const enamel = (x, a, w, col) => grad(x, a, 0, a + w, 0, [[0, tint(col, -24)], [.08, tint(col, -6)], [.24, tint(col, 14)], [.4, tint(col, 2)], [.75, tint(col, -9)], [1, tint(col, -28)]]);
const Z = Math.min(2, HD * .8);
export const plate = f => { const k = canvas(720 * Z, 960 * Z), x = k.getContext('2d'); x.scale(Z, Z); f(x, new Pen(x, 3.5)); return k; };
const DOT = ['#ff4d5e', '#ffc933', '#19c7c0', '#8f6bff', '#5ac46a', '#ff8fc0', '#ffffff'];
// a blurred arcade hall: wall, floor line, out-of-focus lights, a warm lamp above and a contact shadow
export function hall(x, col, { floor = 768, foot = 936, wide = 330, lamp = 300 } = {}) {
  x.fillStyle = grad(x, 0, 0, 0, 960, [[0, tint(col, -36, 0, -18)], [floor / 960 - .01, tint(col, -20, 0, -12)], [floor / 960, tint(col, -32, 0, -18)], [1, tint(col, -40, 0, -18)]]); x.fillRect(0, 0, 720, 960); const R = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
  for (let i = 0; i < 34; i++) { const X = R(i) * 760 - 20, Y = 30 + R(i + 50) * 640, r = 12 + R(i + 99) * 38, c = DOT[i % 7]; x.fillStyle = rad(x, X, Y, 0, X, Y, r, [[0, alpha(c, .3)], [.75, alpha(c, .2)], [1, alpha(c, 0)]]); x.fillRect(X - r, Y - r, 2 * r, 2 * r); }
  x.fillStyle = rad(x, 360, lamp - 60, 30, 360, lamp, 560, [[0, 'rgba(255,246,220,.4)'], [1, 'rgba(255,246,220,0)']]); x.fillRect(0, 0, 720, 960); if (foot) { x.save(); x.translate(360, foot); x.scale(1, .1); x.fillStyle = rad(x, 0, 0, wide * .35, 0, 0, wide, [[0, 'rgba(8,4,24,.75)'], [1, 'rgba(8,4,24,0)']]); x.fillRect(-wide, -wide, 2 * wide, 2 * wide); x.restore(); }
}
export function soft(x, cx, cy, rx, ry, rot, a = .85) { x.save(); x.translate(cx, cy); x.rotate(rot); x.beginPath(); x.ellipse(0, 0, rx, ry, 0, 0, TAU); x.fillStyle = grad(x, 0, -ry, 0, ry, [[0, `rgba(255,255,255,${a})`], [.7, `rgba(255,255,255,${a * .18})`], [1, 'rgba(255,255,255,0)']]); x.fill(); x.restore(); }
export function panelBox(x, a, b, w, h, r, fill, lw = 4) { x.beginPath(); x.roundRect(a, b, w, h, r); x.fillStyle = fill; x.fill(); if (lw) { x.lineWidth = lw; x.strokeStyle = INK; x.stroke(); } }
// flat glass in front of a cabinet: two slanted window reflections and brighter edges
export function sheen(x, a, b, w, h) { x.save(); x.beginPath(); x.rect(a, b, w, h); x.clip(); const s = (o, k, al) => { x.fillStyle = grad(x, a + o, b, a + o + k, b + h, [[0, `rgba(255,255,255,${al})`], [.6, `rgba(255,255,255,${al * .35})`], [1, 'rgba(255,255,255,0)']]); x.beginPath(); x.moveTo(a + o + h * .32, b); x.lineTo(a + o + h * .32 + k, b); x.lineTo(a + o + k - h * .1, b + h); x.lineTo(a + o - h * .1, b + h); x.fill(); }; s(-w * .06, w * .15, .34); s(w * .14, w * .04, .26); s(w * .66, w * .1, .16); x.fillStyle = grad(x, a, 0, a + 22, 0, [[0, 'rgba(255,255,255,.4)'], [1, 'rgba(255,255,255,0)']]); x.fillRect(a, b, 22, h); x.fillStyle = grad(x, a + w - 22, 0, a + w, 0, [[0, 'rgba(255,255,255,0)'], [1, 'rgba(255,255,255,.3)']]); x.fillRect(a + w - 22, b, 22, h); x.restore(); }
