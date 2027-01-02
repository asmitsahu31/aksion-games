// Keeps the last second and a half of camera pictures in memory, so a swing can be watched again. Nothing is stored or sent.
import { SHOTS, clamp } from './strokes.js';
import { stroke, swingLine, finishOf } from './pro.js';
import { V } from './rig.js';
const KEEP = [0, 7, 8, 11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28];
export const BONES = [[11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24], [23, 25], [25, 27], [24, 26], [26, 28]];

export class Recorder {
  constructor(n = 56, w = 400) { this.n = n; this.w = w; this.ring = []; this.free = []; }
  // the picture that is on its way to the tracker; its body positions arrive a moment later
  shot(cv, t) {
    const e = this.ring.length >= this.n ? this.ring.shift() : {}; let c = e.cv || this.free.pop(); const w = Math.min(this.w, cv.width), h = Math.round(w * cv.height / cv.width);
    if (!c) c = document.createElement('canvas'); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } c.getContext('2d', { alpha: false }).drawImage(cv, 0, 0, w, h); this.ring.push({ t, cv: c, P: null });
  }
  pose(B, t, a) {
    const e = this.ring.find(q => q.t === t); if (!e) return;
    e.P = B.map(b => (b.state.ok && b.f[11] ? { f: Object.fromEntries(KEEP.filter(i => b.f[i]).map(i => [i, [b.f[i].x / a, 1 - b.f[i].y, b.f[i].v]])), T: b.torso, a, side: b.side, x: b.state.x, y: b.state.y, fx: b.state.fx, fy: b.state.fy, real: b.state.real, hips: b.state.hipsIn } : null));
  }
  cut(from, to) { const out = this.ring.filter(e => e.t >= from && e.t <= to); this.ring = this.ring.filter(e => !out.includes(e)); return out; }
  give(clip) { for (const f of clip.frames) if (f.cv) this.free.push(f.cv); this.free.length = Math.min(this.free.length, 90); }
  clear() { for (const e of this.ring) this.free.push(e.cv); this.ring = []; }
}

const level = y => (y > .35 ? 'above your head' : y > .02 ? 'at head height' : y > -.3 ? 'at shoulder height' : y > -.62 ? 'at chest height' : 'at waist height');
const mid = (a, b, k) => a + (b - a) * k;
function lineAt(L, t, k) { let i = 0; while (i < L.length - 2 && L[i + 1].t < t) i++; const a = L[i], b = L[i + 1], u = clamp((t - a.t) / (b.t - a.t), 0, 1); return [mid(a[k][0], b[k][0], u), mid(a[k][1], b[k][1], u)]; }

// Compares your swing with the same stroke played by a trained batter. Every part scores 0 to 10.
export function study(c) {
  const at = V(c.at.x, c.at.y, c.at.z), L = swingLine(c.id, c.D, at), rows = [], tips = []; c.line = L; const add = (name, score, text, tip) => { rows.push({ name, score: Math.round(clamp(score, 0, 10)), text }); if (score < 7 && tip) tips.push([score, tip]); };
  const ms = Math.round(c.ms); add('Timing', c.time === 'On time' ? 10 : 10 - ms / 32, c.time, c.early ? 'Wait longer. Start your downswing as the ball bounces, not before.' : 'Start sooner. The bat should already be coming down when the ball bounces.');
  const H = c.frames.filter(f => f.P).map(f => ({ t: f.t, x: f.P.x, y: f.P.y, nose: f.P.f[0], T: f.P.T, a: f.P.a }));
  if (!c.phone && H.length > 8) {
    // the best small shift in time and place, so only the shape of the swing counts
    const M = H.filter(p => p.t > -.26 && p.t < .26); let best = 9; for (let s = -.1; s <= .1; s += .02) { const d = M.map(p => { const q = lineAt(L, p.t + s, 'h'); return [p.x - q[0], p.y - q[1]]; }), mx = d.reduce((a, q) => a + q[0], 0) / d.length, my = d.reduce((a, q) => a + q[1], 0) / d.length, e = d.reduce((a, q) => a + Math.hypot(q[0] - mx * .8, q[1] - my * .8), 0) / d.length; if (e < best) { best = e; c.shift = s; } }
    c.match = Math.round(clamp(108 - best * 145, 5, 99)); add('Path of your hands', c.match / 10, `${c.match}% like the pro`, `Follow the red line more closely: ${SHOTS[c.id].az < -40 ? 'finish further round to the leg side' : SHOTS[c.id].az > 40 ? 'push your hands out further to the off side' : 'keep your hands going straight at the bowler'}.`);
    const up = Math.max(...H.filter(p => p.t < -.08).map(p => p.y), -1.2), pu = Math.max(...L.filter(p => p.t < -.1).map(p => p.h[1])); add('Backlift', 10 - Math.max(0, pu - up) * 13, `Hands ${level(up)}`, 'Lift the bat higher before the ball comes. A bigger backlift gives you more speed.');
    const fin = Math.max(...H.filter(p => p.t > .04).map(p => p.y), -1.2), pf = Math.max(...L.filter(p => p.t > .04).map(p => p.h[1])); add('Follow-through', 10 - Math.max(0, pf - fin) * 11, `Hands finish ${level(fin)}`, 'Don’t stop at the ball. Let your hands carry on and finish high.');
    const N = H.filter(p => p.nose && p.t > -.3 && p.t < .08); if (N.length > 4) { const xs = N.map(p => p.nose[0] * p.a), ys = N.map(p => p.nose[1]), T = N[0].T, move = Math.hypot(Math.max(...xs) - Math.min(...xs), (Math.max(...ys) - Math.min(...ys)) * .6) / T; add('Head still', 11 - move * 13, move < .16 ? 'Very still' : move < .4 ? 'Moves a little' : 'Moves a lot', 'Keep your head still and your eyes on the ball until after you hit it.'); }
  } else if (c.phone?.length > 8) {
    const par = { id: c.id, az: c.az, at, deep: c.deep, power: .7 }, P = c.phone.filter(p => p.t > -.24 && p.t < .24); let best = 180; for (let s = -.08; s <= .08; s += .02) { const e = P.reduce((a, p) => a + stroke(par, clamp(p.t + s, -.3, finishOf(c.id, c.deep))).bat.angleTo(V(...p.d)) * 57.3, 0) / P.length; if (e < best) { best = e; c.shift = s; } }
    c.match = Math.round(clamp(112 - best * 1.25, 5, 99)); add('Path of the bat', c.match / 10, `${c.match}% like the pro`, 'Follow the red line more closely, and let your wrists turn with the swing.');
    const up = Math.max(...c.phone.filter(p => p.t < -.08).map(p => p.d[1]), -1); add('Backlift', 5 + up * 6.5, up > .6 ? 'Bat points at the sky' : up > .1 ? 'Bat a little above level' : 'Bat below level', 'Lift the bat until it points at the sky before the ball comes.');
    const fin = Math.max(...c.phone.filter(p => p.t > .04).map(p => p.d[1]), -1), low = ['cut', 'latecut', 'glance', 'paddle', 'defend'].includes(c.id); add('Follow-through', low ? 9 : 5 + fin * 7, fin > .5 ? 'High finish' : fin > -.1 ? 'Level finish' : 'Short finish', 'Don’t stop at the ball. Let the bat carry on and finish high.');
  }
  add('Bat speed', c.bat ? c.kph / 9 : c.kph / 3.6, `${c.kph} km/h ${c.bat ? 'at the bat' : 'at your hands'}`, 'Swing faster through the ball. Loose wrists and a full backlift add speed.');
  tips.sort((a, b) => a[0] - b[0]); c.rows = rows; c.tips = tips.slice(0, 2).map(t => t[1]); c.score = rows.reduce((a, r) => a + r.score, 0) / rows.length; return c;
}

// Your picture at time t, the right way round (not a mirror), with your body, your hands' path (yellow) and the pro's (red).
export function drawMe(g, c, t, w, h, two) {
  g.fillStyle = '#0a2a20'; g.fillRect(0, 0, w, h); if (c.phone && !c.frames.some(f => f.P)) return drawBat(g, c, t, w, h);
  const F = c.frames; if (!F.length) return; let i = 0; while (i < F.length - 1 && F[i + 1].t <= t) i++; const f = F[i], A = f.cv.width / f.cv.height, P = f.P || F.slice(0, i).reverse().find(q => q.P)?.P || F.find(q => q.P)?.P;
  // zoom in on you, steadily
  const Q = c.zoom ||= (() => { const S = F.filter(q => q.P).map(q => q.P); if (!S.length) return { x: .5, y: .5, k: 1 }; const m = k => S.reduce((a, q) => a + k(q), 0) / S.length; return { x: 1 - m(q => (q.f[11][0] + q.f[12][0]) / 2), y: m(q => (q.f[11][1] + q.f[12][1]) / 2) + m(q => q.T) * .55, k: clamp(.235 / m(q => q.T), 1, 2.6) }; })();
  const s = Math.max(w / (A * h), 1) * (two ? 1 : Q.k), dw = A * h * s, dh = h * s, ox = clamp(w / 2 - Q.x * dw, Math.min(0, w - dw), Math.max(0, w - dw)), oy = clamp(h / 2 - Q.y * dh, h - dh, 0); g.imageSmoothingQuality = 'high'; g.drawImage(f.cv, ox, oy, dw, dh); if (!P) return;
  const X = p => [ox + (1 - p[0]) * dw, oy + p[1] * dh], lw = Math.max(2, h * .009); g.lineCap = g.lineJoin = 'round'; for (const [col, k] of [['rgba(6,20,14,.55)', 2.1], ['#ffffff', 1]]) { g.strokeStyle = col; g.lineWidth = lw * k; for (const [a, b] of BONES) { const u = P.f[a], v = P.f[b]; if (!u || !v || u[2] < .35 || v[2] < .35) continue; g.beginPath(); g.moveTo(...X(u)); g.lineTo(...X(v)); g.stroke(); } }
  const S0 = X([(P.f[11][0] + P.f[12][0]) / 2, (P.f[11][1] + P.f[12][1]) / 2]), T = P.T * dh, at = q => [S0[0] - P.side * q[0] * T, S0[1] - q[1] * T], path = (pts, col, k) => { g.strokeStyle = col; g.lineWidth = lw * k; g.beginPath(); pts.forEach(p => g.lineTo(...at(p))); g.stroke(); };
  path(c.line.map(p => (c.phone ? p.b : p.h)), 'rgba(255,58,34,.85)', 1.6);
  const mine = c.phone ? c.phone.filter(q => q.t <= t && q.t > -.45).map(q => { const H = near(F.filter(f => f.P), q.t).P; return [H.x + q.d[0] * 1.35, H.y + q.d[1] * 1.35]; }) : F.filter(q => q.P && q.t <= t && q.t > -.5).map(q => [q.P.x, q.P.y]); if (mine.length > 1) { path(mine, 'rgba(6,20,14,.5)', 3.6); path(mine, '#ffc933', 2.4); }
  if (!c.phone && !(P.real > .4)) return;                // without a real bat in view there is only your hands to go by
  const d = c.phone ? near(c.phone, t)?.d : null, b = d ? [d[0], d[1]] : [P.fx, P.fy], H = at([P.x, P.y]), E = k => [H[0] - P.side * b[0] * T * k, H[1] - b[1] * T * k]; g.strokeStyle = '#6b4320'; g.lineWidth = lw * 1.8; g.beginPath(); g.moveTo(...H); g.lineTo(...E(.36)); g.stroke(); g.strokeStyle = '#f4d9a2'; g.lineWidth = lw * 4.2; g.beginPath(); g.moveTo(...E(.46)); g.lineTo(...E(1.25)); g.stroke();
}
const near = (a, t) => a.reduce((x, y) => (Math.abs(y.t - t) < Math.abs(x.t - t) ? y : x), a[0]);
// Phone bat without a camera: a figure holding your bat at the angles the phone measured.
function drawBat(g, c, t, w, h) {
  const q = near(c.phone, t), T = h * .2, S = [w / 2, h * .4], f = -c.side, draw = (pts, lw, col) => { g.strokeStyle = col; g.lineWidth = lw; g.lineCap = g.lineJoin = 'round'; g.beginPath(); for (const p of pts) g.lineTo(S[0] + f * p[0] * T, S[1] - p[1] * T); g.stroke(); };
  g.fillStyle = '#123c2d'; g.fillRect(0, 0, w, h); g.fillStyle = '#1b5240'; g.fillRect(0, S[1] + T * 1.95, w, h); const hands = d => [clamp(.1 + d[0] * .3, -.5, .6), clamp(-.62 + Math.max(0, d[1] + .6) * .42, -.7, .3)], toe = d => { const a = hands(d); return [a[0] + d[0] * 1.5, a[1] + d[1] * 1.5]; }, hd = hands(q.d);
  draw([[-.1, -1], [-.24, -1.9]], T * .17, '#7fae97'); draw([[.1, -1], [.24, -1.9]], T * .17, '#7fae97'); draw([[0, -.05], [0, -1]], T * .4, '#7fae97'); g.fillStyle = '#a9ccb9'; g.beginPath(); g.arc(S[0], S[1] - T * .42, T * .21, 0, 7); g.fill(); draw([[-.32, 0], hd], T * .13, '#a9ccb9'); draw([[.32, 0], hd], T * .13, '#a9ccb9');
  const par = { id: c.id, az: c.az, at: V(c.at.x, c.at.y, c.at.z), deep: c.deep, power: .7 }, pro = []; for (let u = -.28; u < finishOf(c.id, c.deep); u += .02) { const b = stroke(par, u).bat; pro.push(toe([b.x, b.y])); } draw(pro, T * .05, 'rgba(255,58,34,.9)');
  const mine = c.phone.filter(p => p.t <= t && p.t > -.45).map(p => toe(p.d)); if (mine.length > 1) draw(mine, T * .075, '#ffc933'); const b = toe(q.d), m = [mid(hd[0], b[0], .3), mid(hd[1], b[1], .3)]; draw([hd, m], T * .09, '#1f9d55'); draw([m, b], T * .2, '#13261e'); draw([m, b], T * .15, '#f4d9a2');
}
