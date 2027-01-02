// Cricket rules and ball flight. No drawing here, so it can be tested on its own.
// World, in metres: batter's crease z = 0, bowler's end z = -20, x + = off side (right-hander).
import { SHOTS, signatures, suits, clamp } from './strokes.js';

export const HIT_Z = -0.55, STUMPS_Z = 1.2, ROPE = 62, CENTRE_Z = -10, BALL_R = 0.036;
const G = 9.81;
export const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];

export const LEVELS = {
  easy:   { name: 'Easy',   kph: [56, 68],  perfect: 0.10,  limit: 0.36, slow: 0.42, catchP: 0.42, gap: 0.5, lengths: ['full', 'full', 'good', 'short', 'short'] },
  medium: { name: 'Medium', kph: [74, 92],  perfect: 0.07,  limit: 0.26, slow: 0.55, catchP: 0.6,  gap: 0.35, lengths: ['yorker', 'full', 'full', 'good', 'good', 'short', 'bouncer'] },
  hard:   { name: 'Hard',   kph: [98, 122], perfect: 0.05,  limit: 0.19, slow: 0.7,  catchP: 0.78, gap: 0.2, lengths: ['yorker', 'full', 'good', 'good', 'short', 'bouncer'] },
};
const LENGTH = {
  yorker:  { name: 'Yorker',      z: [-1.3, -0.9],  y: 0.14 },
  full:    { name: 'Full ball',   z: [-3.4, -2.2],  y: 0.36 },
  good:    { name: 'Good length', z: [-7.2, -5.8],  y: 0.74 },
  short:   { name: 'Short ball',  z: [-10.2, -9.0], y: 1.12 },
  bouncer: { name: 'Bouncer',     z: [-11.6, -10.8], y: 1.55 },
};
const LINE = { off: [0.24, 0.48], middle: [-0.08, 0.1], leg: [-0.34, -0.2] };

// How well each stroke suits each length.
const SUIT = {
  yorker:  { straight: .9, cover: .6, square: .5, on: .8, loft: .5, flick: .75, sweep: .45, scoop: .75, reverse: .4, pull: .12, hook: .05, cut: .15, uppercut: .05 },
  full:    { straight: .97, cover: 1, square: .9, on: .95, loft: 1, flick: .95, sweep: .9, scoop: .85, reverse: .75, pull: .42, hook: .1, cut: .4, uppercut: .12 },
  good:    { straight: .85, cover: .88, square: .85, on: .85, loft: .82, flick: .88, sweep: .8, scoop: .65, reverse: .7, pull: .78, hook: .35, cut: .75, uppercut: .3 },
  short:   { straight: .5, cover: .55, square: .7, on: .5, loft: .5, flick: .6, sweep: .28, scoop: .45, reverse: .25, pull: 1, hook: .85, cut: 1, uppercut: .8 },
  bouncer: { straight: .2, cover: .25, square: .4, on: .2, loft: .3, flick: .35, sweep: .08, scoop: .4, reverse: .08, pull: .88, hook: 1, cut: .75, uppercut: 1 },
};
const CUE = {
  full:    { off: 'cover', middle: 'loft', leg: 'flick' },
  yorker:  { off: 'straight', middle: 'straight', leg: 'flick' },
  good:    { off: 'cover', middle: 'straight', leg: 'flick' },
  short:   { off: 'cut', middle: 'pull', leg: 'pull' },
  bouncer: { off: 'uppercut', middle: 'hook', leg: 'hook' },
};

// The stroke to ask for. half the time a textbook one, otherwise a signature stroke of the chosen batting style.
export function cueFor(d, style = 'all') {
  const own = signatures.filter(k => suits(k, d) && (style === 'all' || SHOTS[k].sig.st.includes(style)));
  return own.length && Math.random() < (style === 'classic' ? .4 : .6) ? pick(own) : CUE[d.length][d.line];
}
// A ball that suits the stroke you want to practise.
const TO = { straight: ['full', 'middle'], cover: ['full', 'off'], square: ['full', 'off'], on: ['full', 'leg'], loft: ['full', 'middle'], flick: ['full', 'leg'], pull: ['short', 'middle'], hook: ['bouncer', 'middle'], cut: ['short', 'off'], uppercut: ['bouncer', 'off'], defend: ['good', 'middle'], punch: ['short', 'off'] };
export const ballFor = id => { const g = SHOTS[id].sig; return g ? { length: pick(g.len), line: pick(g.line) } : { length: TO[id][0], line: TO[id][1] }; };

export function bowl(level, force = {}) {
  const L = LEVELS[level], length = force.length || pick(L.lengths), line = force.line || pick(['off', 'off', 'middle', 'middle', 'leg']);
  const kph = rnd(...L.kph), v = kph / 3.6, len = LENGTH[length];
  const r = { x: 0.42, y: 2.12, z: -18.4 }, bz = rnd(...len.z), xh = rnd(...LINE[line]);
  const t1 = (bz - r.z) / v, vy1 = (BALL_R - r.y + 0.5 * G * t1 * t1) / t1;
  const v2 = v * 0.9, t2 = (HIT_Z - bz) / v2, yh = len.y * rnd(0.92, 1.08);
  const vy2 = (yh - BALL_R + 0.5 * G * t2 * t2) / t2;
  const move = rnd(-0.14, 0.14), T = t1 + t2;
  const bx = r.x + (xh - r.x) * (t1 / T) - move;
  return { length, line, kph, r, bz, bx, t1, t2, T, v, v2, vy1, vy2, xh, yh, move, name: len.name, cue: CUE[length][line] };
}

export function ballAt(d, t, out = {}) {
  if (t <= d.t1) {
    const u = t / d.t1;
    out.x = d.r.x + (d.bx - d.r.x) * u + d.move * 0.9 * Math.sin(Math.PI * u) * 0.5;
    out.y = d.r.y + d.vy1 * t - 0.5 * G * t * t; out.z = d.r.z + d.v * t;
  } else {
    const s = t - d.t1; out.x = d.bx + (d.xh - d.bx) * (s / d.t2); out.z = d.bz + d.v2 * s;
    let y = BALL_R + d.vy2 * s - 0.5 * G * s * s; if (y < BALL_R) y = BALL_R; out.y = y;
  }
  return out;
}

export function hitsStumps(d) {
  const p = ballAt(d, d.T + (STUMPS_Z - HIT_Z) / d.v2);
  return Math.abs(p.x) < 0.15 && p.y < 0.76;
}

// err: seconds, minus = swung early, plus = swung late.
export function judge(d, stroke, err, level) {
  const L = LEVELS[level], a = Math.abs(err);
  const word = a <= L.perfect ? 'Perfect' : err < 0 ? 'Early' : 'Late';
  if (stroke.id === 'defend') return { kind: a < 0.45 ? 'block' : 'miss', word: a < 0.45 ? 'Solid' : word, q: 0.8 };
  const tq = clamp(1 - (a - L.perfect) / (L.limit - L.perfect), 0, 1);
  const asked = stroke.id === d.cue, fits = suits(stroke.id, d) ? .95 : .4, own = asked ? 1 : SUIT[d.length][stroke.id] ?? (SHOTS[stroke.id].sig ? fits : .6); let suit = stroke.pro ? Math.max(0.88, own) : own;   // Pro shots: the right shot is chosen for you, timing decides the rest
  const side = Math.sign(SHOTS[stroke.id].az);
  if (!stroke.pro && !asked && d.line === 'leg' && side > 0) suit *= 0.62;
  if (!stroke.pro && !asked && d.line === 'off' && side < 0 && !['on', 'loft'].includes(stroke.id)) suit *= 0.86;
  if (a > L.limit) return { kind: 'miss', word, q: 0, suit };
  const q = clamp(tq * (0.3 + 0.7 * suit), 0, 1);
  if (suit < 0.2 && Math.random() < 0.75) return { kind: 'miss', word, q: 0, suit };
  if (q < 0.2) return { kind: Math.random() < (level === 'easy' ? 0.35 : 0.5) ? 'miss' : 'edge', word, q, suit };
  return { kind: 'hit', word, q, suit };
}

// Ball speed and direction off the bat. az: 0 = back past the bowler, + = off side.
export function launch(d, stroke, j, err) {
  const s = SHOTS[stroke.id];
  if (j.kind === 'block') return { speed: rnd(3, 6), az: rnd(-20, 25), elev: -4 };
  if (j.kind === 'edge') return { speed: rnd(14, 24), az: rnd(150, 178) * (Math.random() < 0.8 ? 1 : -1), elev: rnd(4, 26) };
  const loose = 1 - j.q;
  const speed = (12 + 27 * stroke.power) * (0.42 + 0.58 * Math.pow(j.q, 0.7));
  let elev = s.elev + rnd(-3, 3) * (0.4 + loose);
  if (s.elev < 15 && loose > 0.45) elev += rnd(0, 34) * loose;          // mistimed: may pop up
  if (s.elev >= 15 && loose > 0.4) elev += rnd(-10, 26) * loose;
  const az = stroke.az + rnd(-30, 30) * loose + clamp(err * 60, -14, 14) * Math.sign(-(stroke.az || 1));
  return { speed, az, elev: clamp(elev, -3, 68) };
}

// Full flight of the hit ball, sampled at 60 per second.
export function flight(from, L) {
  const a = L.az * Math.PI / 180, e = L.elev * Math.PI / 180, dt = 1 / 60;
  let x = from.x, y = Math.max(from.y, 0.05), z = from.z;
  let vx = Math.sin(a) * Math.cos(e) * L.speed, vz = -Math.cos(a) * Math.cos(e) * L.speed, vy = Math.sin(e) * L.speed;
  const pts = [{ x, y, z }]; let bounced = 0, rope = null;
  for (let i = 1; i < 60 * 9; i++) {
    const v = Math.hypot(vx, vy, vz), k = 0.0052 * v * dt;
    vx -= vx * k; vz -= vz * k; vy -= vy * k + G * dt;
    x += vx * dt; y += vy * dt; z += vz * dt;
    if (y < BALL_R) {
      y = BALL_R; bounced ||= i;
      if (vy < -1.2) { const g = clamp(0.93 + vy * 0.022, 0.6, 0.92); vy = -vy * 0.46; vx *= g; vz *= g; }
      else { vy = 0; const h = Math.hypot(vx, vz), f = Math.max(0, h - 3.4 * dt) / (h || 1); vx *= f; vz *= f; }
    }
    pts.push({ x, y, z });
    if (!rope && Math.hypot(x, z - CENTRE_Z) > ROPE) rope = { i, six: !bounced };
    if (rope && i > rope.i + 50) break;
    if (!rope && Math.hypot(vx, vz) < 0.15 && y < 0.05) break;
  }
  return { pts, bounced: bounced || pts.length, rope };
}

// Fielding side for a right-hander. az, distance from the batter.
export const FIELD = [
  { name: 'point', az: 78, r: 27 }, { name: 'cover', az: 54, r: 28 }, { name: 'mid-off', az: 26, r: 31 },
  { name: 'mid-on', az: -27, r: 31 }, { name: 'midwicket', az: -50, r: 28 }, { name: 'square leg', az: -97, r: 25 },
  { name: 'third man', az: 148, r: 41 }, { name: 'deep midwicket', az: -66, r: 57 }, { name: 'long-off', az: 24, r: 66 },
].map(f => ({ ...f, x: f.r * Math.sin(f.az * Math.PI / 180), z: -f.r * Math.cos(f.az * Math.PI / 180) }));

export function fielding(fl, men, level, kind) {
  const P = LEVELS[level], n = fl.pts.length;
  let best = null;
  men.forEach((m, k) => {
    const react = m.keeper ? 0.12 : m.bowler ? 0.6 : 0.42, speed = m.keeper ? 4 : 5.7, reach = m.keeper ? 1.1 : 0.9;
    for (let i = 6; i < n; i++) {
      if (best && i >= best.i) break;
      if (fl.rope && i >= fl.rope.i) break;
      const p = fl.pts[i]; if (p.y > 2.35) continue;
      const need = Math.hypot(p.x - m.x, p.z - m.z) - reach, can = Math.max(0, i / 60 - react) * speed;
      if (need <= can) { best = { i, k, slack: can - need, p, air: i < fl.bounced && p.y > 0.3 }; break; }
    }
  });
  const out = { runs: 0, wicket: null, end: n - 1, by: null, boundary: 0, back: 0 };   // back: seconds until the ball is home again
  if (best) {
    if (best.air) {
      const hard = clamp(best.slack / 3, 0, 1);
      if (Math.random() < P.catchP * (0.55 + 0.45 * hard)) return { ...out, wicket: men[best.k].keeper ? 'Caught behind' : 'Caught at ' + men[best.k].name, by: best.k, end: best.i, at: best.p };
      out.dropped = true;
    }
    const t = best.i / 60 + (best.air ? 0.9 : 0) + 0.75 + Math.hypot(best.p.x, best.p.z + 10) / 27;
    out.runs = kind === 'block' ? 0 : clamp(Math.floor((t - 0.75) / 2.05), 0, 3);
    return { ...out, by: best.k, end: best.i, at: best.p, back: t };
  }
  if (fl.rope) { out.boundary = out.runs = fl.rope.six ? 6 : 4; out.end = fl.rope.i; return out; }
  // Nobody got there in time: the nearest fielder walks up to a ball that has stopped.
  const p = fl.pts[n - 1]; let k = 0, d = 1e9; men.forEach((m, i) => { const q = Math.hypot(p.x - m.x, p.z - m.z); if (q < d) { d = q; k = i; } });
  out.end = Math.max(n - 1, Math.ceil((d / 6 + 0.4) * 60)); out.by = k; out.at = p;
  out.runs = kind === 'block' ? 0 : clamp(Math.floor((out.end / 60 + 0.4) / 2.05), 0, 3);
  if (kind === 'block') out.end = Math.min(out.end, 60);
  out.back = out.end / 60 + 0.75 + Math.hypot(p.x, p.z + 10) / 27;
  return out;
}

// Work out the whole shot. Good timing is rewarded: the ball looks for the gap close to where you aimed.
export function playShot(d, stroke, j, err, men, level) {
  const at = ballAt(d, d.T), L = launch(d, stroke, j, err); let best = null;
  const tries = j.kind === 'hit' && j.q > 0.72 && Math.random() < LEVELS[level].gap ? [0, 5, -5, 10, -10] : [0];
  for (const o of tries) {
    const l = { ...L, az: L.az + o }, fl = flight(at, l), out = fielding(fl, men, level, j.kind), v = out.wicket ? -1 : out.runs;
    if (!best || v > best.v) best = { L: l, fl, out, v };
    if (v >= 4) break;
  }
  return best;
}

// An innings of any length. Longer chases ask for a slightly lower rate, and give more wickets.
export function innings(mode, overs, level) {
  if (mode === 'nets') return { balls: Infinity, wickets: Infinity, target: 0 };
  const wickets = overs === 1 ? 2 : overs <= 3 ? 3 : Math.min(10, overs), ease = { easy: 0.85, medium: 1, hard: 0.85 }[level];
  return { balls: overs * 6, wickets, target: Math.round(overs * rnd(10.5, 14.5) * (1 - 0.35 * (overs - 1) / (overs + 14)) * ease) };
}

// Running between the wickets. l0, l1: how hard each player is running on the spot, 0 to 1.
export const PITCH_RUN = 17.7;
export const runSpeed = (l0, l1, level) => (4.7 + 2.3 * l0 + 2.3 * l1) * (level === 'easy' ? 1.08 : 1);
// The ball is home. part: how much of the current run is done.
export function atTheCrease(part, level) {
  if (part <= 0) return 'safe';
  if (level === 'easy') return part > 0.45 ? 'made' : 'back';
  return part > 0.93 ? 'made' : part < 0.14 ? 'back' : 'out';
}
