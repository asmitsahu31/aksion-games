// The ball: gravity, air drag, the Magnus force from spin, swing from the seam, and bounces with friction that turn spin into sideways or forward kick.
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), rnd = (a, b) => a + Math.random() * (b - a), gauss = s => (Math.random() + Math.random() + Math.random() + Math.random() - 2) * s * 1.05;
const G = 9.81, RHO = 1.2, STEP = 1 / 240;
// m: kilograms, r: metres, cd: drag, cl: how strongly spin bends it, e: bounce, mu: grip on the ground
export const BALLS = {
  tennis: { name: 'Tennis ball', m: .058, r: .033, cd: .56, cl: .62, e: .8, mu: .58 }, heavy: { name: 'Heavy tennis ball', m: .09, r: .034, cd: .5, cl: .5, e: .64, mu: .52 }, rubber: { name: 'Rubber ball', m: .07, r: .031, cd: .46, cl: .5, e: .82, mu: .66 }, tape: { name: 'Tape ball', m: .075, r: .034, cd: .42, cl: .42, e: .62, mu: .42, swing: 1.7 }, plastic: { name: 'Plastic ball', m: .03, r: .036, cd: .5, cl: .8, e: .55, mu: .4, swing: 1.4 } };
// how the ball comes off things: [bounce, grip]
const SKIN = { wall: [.62, .4], house: [.6, .4], parapet: [.6, .4], window: [.45, .3], metal: [.5, .3], car: [.46, .3], tree: [.4, .6], pole: [.5, .4], soft: [.22, .7], stall: [.25, .6], bat: [.5, .5] };

export class Ball {
  constructor(kind = 'tennis') { this.kind = BALLS[kind] || BALLS.tennis; this.p = { x: 0, y: 1, z: 0 }; this.v = { x: 0, y: 0, z: 0 }; this.w = { x: 0, y: 0, z: 0 }; this.swing = 0; this.wind = 0; this.rest = false; this.wet = 0; this.rough = 0; }
  copy(b) { this.kind = b.kind; for (const k of ['p', 'v', 'w']) Object.assign(this[k], b[k]); this.swing = b.swing; this.wind = b.wind; this.rest = b.rest; this.wet = b.wet; this.rough = 0; this.floor = b.floor; return this; }
  // on(tag, solid, normal, speed) is called at every touch; the ground is 'ground'
  step(dt, street, on) { let n = Math.max(1, Math.round(dt / STEP)); const h = dt / n; while (n-- && !this.rest) this.sub(h, street, on); }
  sub(h, S, on) {
    const { p, v, w, kind: K } = this, sp = Math.hypot(v.x, v.y, v.z), A = Math.PI * K.r * K.r, q = .5 * RHO * A / K.m;
    let ax = 0, ay = -G, az = 0; if (sp > .05) {
      const d = q * K.cd * sp, W = Math.hypot(w.x, w.y, w.z); ax -= d * (v.x - this.wind); ay -= d * v.y; az -= d * v.z;
      if (W > .5) { const cx = w.y * v.z - w.z * v.y, cy = w.z * v.x - w.x * v.z, cz = w.x * v.y - w.y * v.x, c = Math.hypot(cx, cy, cz) || 1, cl = Math.min(.42, K.cl * K.r * W / sp), f = q * cl * sp * sp / c * Math.min(1, c / (W * sp)); ax += f * cx; ay += f * cy; az += f * cz; }
      ax += this.swing;
    }
    v.x += ax * h; v.y += ay * h; v.z += az * h; const k = Math.exp(-h * .12); w.x *= k; w.y *= k; w.z *= k;
    let nx = p.x + v.x * h, ny = p.y + v.y * h, nz = p.z + v.z * h;
    // solid things: the earliest one on the way
    if (S?.cells) { let best = 2, bo, bn; for (const o of S.near(nx, nz)) { const t = hit(o, p, nx, ny, nz, K.r); if (t && t[0] < best) { best = t[0]; bo = o; bn = t; } }
      if (bo) { const n = { x: bn[1], y: bn[2], z: bn[3] }, into = -(v.x * n.x + v.y * n.y + v.z * n.z); nx = p.x + (nx - p.x) * best + n.x * .002; ny = p.y + (ny - p.y) * best + n.y * .002; nz = p.z + (nz - p.z) * best + n.z * .002; if (into > 0) { const s = SKIN[bo.tag] || SKIN.wall; this.bounce(n, s[0] * (K.e / .78), s[1]); on?.(bo.tag, bo, n, into, { x: nx, y: ny, z: nz }); } } }
    const fl = this.floor ? this.floor(nx, nz) : 0;
    if (ny < fl + K.r) {
      ny = fl + K.r; const into = -v.y; this.swing = 0;
      if (into > .55) { const e = K.e * (1 - .012 * into) * (1 - .3 * this.wet) * (this.hop || 1), n = { x: 0, y: 1, z: 0 }; if (this.rough) { n.x = gauss(.05 * this.rough); n.z = gauss(.05 * this.rough); } this.bounce(n, e, K.mu * (1 - .45 * this.wet)); this.hop = 1; on?.('ground', null, n, into, { x: nx, y: ny, z: nz }); }
      else { v.y = 0; const s = Math.hypot(v.x, v.z), f = Math.max(0, s - (1.5 + 2.4 * this.wet) * h) / (s || 1); v.x *= f; v.z *= f; w.x = v.z / K.r; w.z = -v.x / K.r; w.y *= .98; if (s < .08) { v.x = v.z = 0; this.rest = true; } }
    }
    p.x = nx; p.y = ny; p.z = nz;
  }
  // A hollow ball (I = 0.55 m r2) meeting a surface: the grip changes speed along the surface and the spin together.
  bounce(n, e, mu) {
    const { v, w, kind: K } = this, r = K.r, vn = v.x * n.x + v.y * n.y + v.z * n.z, tx = v.x - vn * n.x, ty = v.y - vn * n.y, tz = v.z - vn * n.z;
    const sx = tx - r * (w.y * n.z - w.z * n.y), sy = ty - r * (w.z * n.x - w.x * n.z), sz = tz - r * (w.x * n.y - w.y * n.x), s = Math.hypot(sx, sy, sz) || 1e-6, J = Math.min(mu * (1 + e) * Math.abs(vn), s / (1 + 1 / .55)), jx = -J * sx / s, jy = -J * sy / s, jz = -J * sz / s;
    v.x = tx + jx - e * vn * n.x; v.y = ty + jy - e * vn * n.y; v.z = tz + jz - e * vn * n.z; const c = -1 / (.55 * r); w.x += c * (n.y * jz - n.z * jy); w.y += c * (n.z * jx - n.x * jz); w.z += c * (n.x * jy - n.y * jx);
  }
}
// sphere moving from p to (x, y, z) against an upright box: [when 0 to 1, normal]
function hit(o, p, x, y, z, r) {
  const dx = p.x - o.x, dz = p.z - o.z, ex = x - o.x, ez = z - o.z, a = [dx * o.c - dz * o.s, p.y - (o.y0 + o.y1) / 2, dx * o.s + dz * o.c], b = [ex * o.c - ez * o.s, y - (o.y0 + o.y1) / 2, ex * o.s + ez * o.c], H = [o.hx + r, (o.y1 - o.y0) / 2 + r, o.hz + r]; let t0 = 0, t1 = 1, ax = -1, sg = 0;
  for (let i = 0; i < 3; i++) { const d = b[i] - a[i]; if (Math.abs(d) < 1e-9) { if (Math.abs(a[i]) > H[i]) return null; continue; } let u = (-H[i] - a[i]) / d, v = (H[i] - a[i]) / d, s = -1; if (u > v) { [u, v] = [v, u]; s = 1; } if (u > t0) { t0 = u; ax = i; sg = s; } t1 = Math.min(t1, v); if (t0 > t1) return null; }
  if (ax < 0) { if (Math.abs(a[0]) < H[0] && Math.abs(a[1]) < H[1] && Math.abs(a[2]) < H[2]) { let m = 9; for (let i = 0; i < 3; i++) { const q = H[i] - Math.abs(a[i]); if (q < m) { m = q; ax = i; sg = Math.sign(a[i]) || 1; } } t0 = 0; } else return null; }
  const n = [0, 0, 0]; n[ax] = sg; return [t0, n[0] * o.c + n[2] * o.s, n[1], -n[0] * o.s + n[2] * o.c];
}

/* ---------- bowling ---------- */
// pace: share of the bowler's speed, w: spin in turns per second (x: top spin, z: turns to the leg side of a right-hander), sw: swing in m/s2, towards the off side if positive
export const TYPES = {
  fast: { name: 'Fast', pace: 1, w: [-6, 0, 0], sw: 0, icon: 'F' }, medium: { name: 'Medium', pace: .84, w: [-3, 0, 0], sw: 0, icon: 'M' }, yorker: { name: 'Yorker', pace: 1, w: [0, 0, 0], sw: 0, len: 'yorker', icon: 'Y' }, bouncer: { name: 'Bouncer', pace: 1, w: [-10, 0, 0], sw: 0, len: 'bouncer', icon: 'B', hop: 1.2 }, slower: { name: 'Slower ball', pace: .66, w: [4, 0, 0], sw: 0, icon: 'S' },
  outswing: { name: 'Outswing', pace: .88, w: [-4, 0, 0], sw: 3.6, icon: '↗' }, inswing: { name: 'Inswing', pace: .88, w: [-4, 0, 0], sw: -3.6, icon: '↖' }, off: { name: 'Off spin', pace: .6, w: [5, 4, 11], sw: 0, icon: '↰' }, leg: { name: 'Leg spin', pace: .6, w: [5, -4, -12], sw: 0, icon: '↱' }, top: { name: 'Top spin', pace: .62, w: [36, 0, 0], sw: 0, icon: '↑' } };
export const HIT_Z = -.55;
const LENS = [['yorker', -1.6], ['full', -3.9], ['good', -6.6], ['short', -9], ['bouncer', -99]];
// Aim at a spot on the ground with a speed and spin: the throw that lands there is found by trying, correcting and trying again.
export function bowl({ type = 'medium', kph = 60, x = .1, z = -4, from = { x: .28, y: 2.0, z: -13.5 }, ball = 'tennis', side = 1, wind = 0, wet = 0, rough = 0, floor, spin = 1 }) {
  const T = TYPES[type], v = kph / 3.6, TAU = 6.2832, K = BALLS[ball] || BALLS.tennis, mk = (a, b) => { const B = new Ball(ball); Object.assign(B.p, from); B.v = { x: a * v, y: b, z: Math.sqrt(Math.max(1, v * v - b * b - a * a * v * v)) }; B.w = { x: T.w[0] * TAU, y: T.w[1] * TAU * side, z: T.w[2] * TAU * side * spin }; B.swing = T.sw * side * (K.swing || 1) * clamp(v / 20, .5, 1.3); B.wind = wind; B.wet = wet; B.floor = floor; return B; };
  const land = (a, b) => { const B = mk(a, b); for (let i = 0; i < 900; i++) { const y = B.v.y; B.sub(1 / 120, null, null); if (B.v.y > 0 && y < 0) return [B.p.x, B.p.z]; } return [B.p.x, B.p.z]; };
  const d = z - from.z, t = d / (v * .9); let a = (x - from.x) / d, b = clamp((-from.y + .5 * G * t * t) / t, -v * .7, v * .55);
  for (let i = 0; i < 9; i++) { const o = land(a, b), ex = x - o[0], ez = z - o[1]; if (Math.hypot(ex, ez) < .02) break; a += ex / d * .9; const s = land(a, b + .25); b += clamp(ez / (((s[1] - o[1]) / .25) || 1), -2.5, 2.5) * .85; b = clamp(b, -v * .8, v * .7); }
  const B = mk(a, b); B.rough = rough; B.hop = (T.hop || 1) * (1 + Math.max(0, -z - 4.4) * .03); const path = []; let T1 = 0, hitT = 0, bz = z, bx = x, n = 0; for (let i = 0; i < 1400; i++) { path.push([B.p.x, B.p.y, B.p.z]); if (!hitT && B.p.z >= HIT_Z) { hitT = i / 240; } if (B.p.z > 9 || i / 240 > 5) break; B.sub(1 / 240, null, tag => { if (tag === 'ground' && !n++) { T1 = i / 240; bx = B.p.x; bz = B.p.z; } }); }
  hitT ||= path.length / 240; const P = posAt(path, hitT), len = LENS.find(l => bz > l[1])[0]; return { type, kph, path, T: hitT, t1: T1, bx, bz, xh: P.x, yh: P.y, length: P.y > 1.18 ? 'bouncer' : P.y > .82 && bz < -3.9 ? 'short' : P.y < .24 && bz > -2 ? 'yorker' : len === 'bouncer' ? 'short' : len, line: P.x > .2 ? 'off' : P.x < -.13 ? 'leg' : 'middle', name: TYPES[type].name, wide: Math.abs(P.x) > .95 || P.y > 2.05 };
}
export function posAt(path, t) { const u = clamp(t * 240, 0, path.length - 1.001), i = Math.floor(u), f = u - i, a = path[i], b = path[i + 1]; return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, z: a[2] + (b[2] - a[2]) * f }; }
export const STUMPS_Z = 1.2;
export const hitsStumps = d => { const t = d.path.findIndex(p => p[2] >= STUMPS_Z); if (t < 0) return false; const p = d.path[t]; return Math.abs(p[0]) < .16 && p[1] < .76; };
