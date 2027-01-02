// Reads a stream of hand positions and says which cricket stroke was played.
//
// Input space ("batting space"):
//   x  + = off side of a right-hander (right of the screen), - = leg side
//   y  0 = shoulder height, about -1 = hips, + = above the shoulders
//   both measured in torso lengths, so it works at any distance from the camera.
// A left-hander's x is flipped before it gets here.

const START = 1.6;      // torso lengths per second: hands are moving on purpose
const END = 1.0;
const DEFEND_MAX = 2.7; // slower than this is a block, not a hit

export const SHOTS = {
  straight:   { name: 'Straight drive', az: 0,    elev: 0,  family: 'drive' },
  cover:      { name: 'Cover drive',    az: 42,   elev: 0,  family: 'drive' },
  square:     { name: 'Square drive',   az: 72,   elev: 1,  family: 'drive' },
  on:         { name: 'On drive',       az: -30,  elev: 0,  family: 'drive' },
  loft:       { name: 'Lofted drive',   az: 0,    elev: 36, family: 'drive' },
  flick:      { name: 'Flick',          az: -74,  elev: 4, family: 'flick' },
  pull:       { name: 'Pull shot',      az: -88,  elev: 20, family: 'pull' },
  hook:       { name: 'Hook shot',      az: -118, elev: 36, family: 'pull' },
  cut:        { name: 'Square cut',       az: 98,   elev: 1,  family: 'cut' },
  uppercut:   { name: 'Upper cut',      az: 140,  elev: 38, family: 'cut' },
  sweep:      { name: 'Sweep',          az: -108, elev: 14, family: 'sweep' },
  reverse:    { name: 'Reverse sweep',  az: 108,  elev: 12, family: 'reverse' },
  scoop:      { name: 'Scoop',          az: -168, elev: 44, family: 'scoop' },
  defend:     { name: 'Defensive block',az: 0,    elev: 1,  family: 'defend' },
  punch:      { name: 'Back-foot punch',az: 46,   elev: 0,  family: 'drive' },
};
// The signature strokes. len, line: the balls they are played to; like: the swings that set them off; st: the batting styles that love them.
export const LEG = ['flick', 'on', 'pull', 'hook', 'sweep', 'loft', 'straight', 'scoop'], OFF = ['cover', 'square', 'cut', 'uppercut', 'reverse', 'loft', 'straight', 'scoop'], UP = ['scoop', 'loft', 'uppercut', 'hook', 'straight', 'cut', 'cover', 'on'];
const F = ['full', 'good'], Y = ['yorker', 'full'], H = ['short', 'bouncer'], L = ['middle', 'leg'], O = ['off', 'middle'];
const more = (id, name, az, elev, family, len, line, like, st, how) => { SHOTS[id] = { name, az, elev, family, sig: { len, line, like, st }, how }; };
more('helicopter', 'Helicopter shot', -34, 35, 'whirl', Y, L, LEG, 'finisher', 'Dig it out from under your feet, then whip the bat round above your head.');
more('whip', 'Wristy whip', -84, 31, 'flick', F, L, LEG, 'finisher artist', 'Low swing, then roll your wrists and lift it over the leg side.');
more('slog', 'Slog over midwicket', -54, 35, 'pull', F, L, LEG, 'finisher power', 'Clear your front leg and swing hard up and across to the leg side.');
more('slogsweep', 'Slog sweep', -68, 37, 'sweep', F, L, [...LEG, 'reverse', 'uppercut'], 'power', 'Go down on one knee and swing up and over the leg side.');
more('paddle', 'Paddle sweep', -152, 4, 'sweep', F, L, LEG, 'around artist', 'Go low and just help the ball round behind you on the leg side.');
more('glance', 'Leg glance', -128, 1, 'flick', F, ['leg'], LEG, 'classic artist', 'Close the face and let the ball slide off your pads, very fine.');
more('insideout', 'Inside-out drive', 46, 33, 'drive', F, O, OFF, 'classic artist', 'Step to the leg side and lift the ball over the covers.');
more('kneedrive', 'Kneeling cover drive', 54, 1, 'drive', Y, ['off'], OFF, 'classic artist', 'Big stride, back knee down, and push your hands through the covers.');
more('charge', 'Down the track', -6, 36, 'drive', F, O, ['loft', 'straight', 'on', 'cover'], 'power', 'Step towards the bowler and swing it straight back over his head.');
more('latecut', 'Late cut', 140, 0, 'cut', ['good', 'short'], ['off'], OFF, 'classic artist', 'Let the ball come past you, then tap down on it to third man.');
more('smash', 'Flat-bat smash', -8, 27, 'pull', ['short', 'good'], O, ['loft', 'straight', 'on', 'pull', 'hook', 'cover', 'cut'], 'finisher power', 'Flat bat at chest height, slapped straight back past the bowler.');
more('shortarm', 'Short-arm pull', -62, 25, 'pull', ['short'], L, LEG, 'finisher', 'Keep your elbows bent and punch it over midwicket.');
more('oneleg', 'One-leg pull', -106, 27, 'pull', H, L, [...LEG, 'uppercut'], 'power artist', 'Swivel on your back foot, lift the front knee and pull it round.');
more('ramp', 'Ramp shot', 174, 40, 'scoop', ['short', 'bouncer'], O, UP, 'around', 'Hold the bat out flat and lift the ball over the keeper.');
more('revscoop', 'Reverse scoop', 152, 42, 'reverse', F, O, OFF, 'around', 'Go low, turn the bat over and flick it up over third man.');
more('switchhit', 'Switch hit', 80, 33, 'switch', F, ['middle', 'leg', 'off'], ['reverse', 'cut', 'uppercut', 'square', 'cover', 'loft', 'scoop'], 'around power', 'Jump round to bat the other way, then slog it over the off side.');
SHOTS.scoop.sig = { len: F, line: L, like: UP, st: 'around' }; SHOTS.sweep.sig = { len: F, line: ['leg', 'middle'], like: ['sweep', 'pull', 'hook', 'flick', 'on', 'loft', 'scoop'], st: 'classic artist' }; SHOTS.reverse.sig = { len: F, line: O, like: ['reverse', 'cut', 'uppercut', 'square', 'scoop'], st: 'around artist' };
// How you like to bat. Each style is its own mix of strokes: swing the same way and a different batter answers.
export const STYLES = {
  all: { name: 'Every shot', note: 'A mix of everything, ball by ball.', make: {} },
  classic: { name: 'Textbook', note: 'Drives, cuts, glances and the kneeling cover drive.', make: { flick: 'glance' } },
  finisher: { name: 'Finisher', note: 'Helicopter shots, flat-bat smashes and short-arm pulls.', make: { loft: 'helicopter', flick: 'whip', pull: 'shortarm' } },
  around: { name: '360 degrees', note: 'Ramps, scoops, paddles and the switch hit.', make: { uppercut: 'ramp', square: 'switchhit' } },
  power: { name: 'Power hitter', note: 'Slog sweeps, charges down the track and one-leg pulls.', make: { loft: 'charge', flick: 'slogsweep', pull: 'oneleg', straight: 'loft' } },
  artist: { name: 'Wristy', note: 'Whips, late cuts, inside-out drives and paddles.', make: { loft: 'insideout', flick: 'whip', cut: 'latecut', pull: 'oneleg' } },
};
export const suits = (id, D) => { const g = SHOTS[id].sig; return !g || (g.len.includes(D.length) && g.line.includes(D.line)); };
export const TOUCH = ['ramp', 'scoop', 'revscoop', 'glance', 'paddle', 'latecut'];        // the ball's own pace does the work
export const signatures = Object.keys(SHOTS).filter(k => SHOTS[k].sig);

export function classify(pts, crouch) {
  let path = 0, hx = 0, peak = 0, ip = 0, ib = 0, minX = 9, maxX = -9;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    if (i) { const q = pts[i - 1]; hx += Math.abs(p.x - q.x); path += Math.abs(p.x - q.x) + Math.abs(p.y - q.y); }
    if (p.v > peak) { peak = p.v; ip = i; }
    if (p.y < pts[ib].y) ib = i;
    minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x);
  }
  const S = pts[0], B = pts[ib], E = pts[pts.length - 1];
  const down = S.y - B.y, up = E.y - B.y, dx = E.x - S.x;
  const flat = path ? hx / path : 0;
  const out = { peak, down, up, dx, flat, crouch, tHit: pts[ip].t, id: null, az: 0 };
  const high = pts[ip].y;
  // A real bat says a lot about the stroke: held flat it is a cut or pull, held upright a drive.
  let bh = 0, bn = 0; for (let i = Math.max(0, ip - 1); i <= Math.min(pts.length - 1, ip + 1); i++) if (pts[i].bh != null) { bh += pts[i].bh; bn++; }
  const flatB = bn ? flat + clamp((bh / bn - 0.62) * 0.4, -0.12, 0.12) : flat;

  if (path < 0.25) return out;
  if (down < 0.18 && up > 0.3 && flat < 0.62) {          // hands only went up
    if (crouch > 0.26 && peak > DEFEND_MAX && Math.abs(E.x) < 0.24 && E.y > -0.05) { out.id = 'scoop'; out.az = SHOTS.scoop.az; return out; }
    if (E.x > 0.02 || peak < 4) { out.id = 'backlift'; return out; }
    out.id = 'loft'; out.az = clamp((E.x + 0.15) * 80, -40, 40); return out;
  }
  const across = flatB > 0.5 && Math.abs(dx) > 0.3 && peak > 2;
  if (peak < DEFEND_MAX && !across) { if (E.y < -0.55 && up < 0.3) { out.id = 'defend'; out.tHit = E.t; } return out; }

  const low = crouch > 0.26;                             // knees bent: sweeps, even if the hands dip on the way
  if (flatB > (low ? 0.38 : 0.5) && Math.abs(dx) > 0.28) {               // cross-bat strokes
    if (dx < 0 && S.x < 0.14 && E.x > -0.6 && peak < 3.8) { out.id = 'backlift'; return out; }          // taking the hands to the leg side, ready for a reverse sweep
    const rev = S.x < -0.04 && high < 0.05;              // hands that start on the leg side and swing to the off: a reverse sweep, crouched or not
    if (dx < 0) out.id = crouch > 0.26 ? 'sweep' : high > 0.08 ? 'hook' : high > -0.62 ? 'pull' : 'flick';
    else out.id = (crouch > 0.26 && S.x < 0.14) || rev ? 'reverse' : high > 0.12 ? 'uppercut' : high > -0.72 ? 'cut' : 'square';
    out.az = SHOTS[out.id].az + clamp((Math.abs(dx) - 0.9) * 14, -12, 12) * Math.sign(dx);
    return out;
  }
  // straight-bat strokes: where the hands travel after the bottom of the swing sets the direction
  out.tHit = B.t;
  const q = 0.75 * B.x + 0.7 * (E.x - B.x) + 0.12;
  const az = clamp(q < 0 ? q * 300 : q * 95, -70, 76);   // the follow-through wraps to the leg side only a little
  out.az = az;
  if (E.y > 0.1 && up > 0.75) out.id = 'loft';
  else out.id = az > 58 ? 'square' : az > 21 ? 'cover' : az > -19 ? 'straight' : az > -38 ? 'on' : 'flick';
  return out;
}

// Personal examples: the same swing looks different on different people, so a trained player is
// compared with their own recordings first.
const N = 14;
export function shape(pts, crouch) {
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  const T = L[L.length - 1] || 1, out = []; let j = 1;
  for (let k = 0; k < N; k++) { const d = T * k / (N - 1); while (j < pts.length - 1 && L[j] < d) j++; const u = clamp((d - L[j - 1]) / ((L[j] - L[j - 1]) || 1), 0, 1); out.push(+(pts[j - 1].x + (pts[j].x - pts[j - 1].x) * u).toFixed(3), +(pts[j - 1].y + (pts[j].y - pts[j - 1].y) * u).toFixed(3)); }
  return { p: out, c: +(crouch || 0).toFixed(2) };
}
export function apart(a, b) { let d = 0; for (let i = 0; i < N; i++) d += Math.hypot(a.p[i * 2] - b.p[i * 2], a.p[i * 2 + 1] - b.p[i * 2 + 1]); return d / N + Math.abs(a.c - b.c) * 0.45; }

export class StrokeReader {
  constructor() { this.powerRef = 6.5; this.learned = null; this.onSegment = null; this.reset(); }
  reset() { this.last = null; this.seg = null; this.speed = 0; this.trail = []; this.slowSince = 0; this.crouch = 0; this.onStroke ??= null; }

  // s: {t (seconds), x, y, crouch}
  push(s) {
    const p = this.last;
    if (!p || s.t - p.t > 0.4) { this.last = { ...s, v: 0, vx: 0, vy: 0 }; this.seg = null; this.speed = 0; return; }
    const dt = Math.max(0.008, s.t - p.t);
    let vx = (s.x - p.x) / dt, vy = (s.y - p.y) / dt;
    const raw = Math.hypot(vx, vy);
    if (raw > 32) return;                                // tracking glitch: ignore the sample
    vx = vx * 0.65 + p.vx * 0.35; vy = vy * 0.65 + p.vy * 0.35;
    const cur = { ...s, vx, vy, v: Math.hypot(vx, vy) };
    this.last = cur; this.speed = cur.v;
    this.trail.push(cur); while (this.trail.length && s.t - this.trail[0].t > 0.9) this.trail.shift();

    let g = this.seg;
    if (!g) {
      if (cur.v > START) this.seg = g = { pts: [{ ...p }, cur], crouch: s.crouch || 0, sent: false };
      this.slowSince = 0;
      return;
    }
    g.pts.push(cur); g.crouch = Math.max(g.crouch, s.crouch || 0);

    // A backlift that turns into the downswing starts a new stroke.
    const S = g.pts[0];
    let low = S.y; for (const q of g.pts) low = Math.min(low, q.y);
    const rising = S.y - low < 0.15 && p.y - S.y > 0.14;
    if (!g.sent && rising && vy < 0.15 * cur.v && g.pts.length > 3) {
      this.seg = g = { pts: [{ ...p }, cur], crouch: s.crouch || 0, sent: false };
      this.slowSince = 0;
      return;
    }
    // The downswing has begun: early enough to start the batsman's stroke with yours. The first direction is only a guess.
    if (this.onSwing && !g.swung && !g.sent && cur.v > 2.1 && g.pts.length > 2 && ((vy < -1.3 && Math.abs(vy) > Math.abs(vx) * 0.8) || (Math.abs(vx) > 2 && Math.abs(vx) > Math.abs(vy) * 1.1 && vy < 0.9 && (vx < 0 ? S.x > 0.14 : true)))) {
      g.swung = true; const flat = Math.abs(vx) > Math.abs(vy) * 1.15; this.onSwing(flat ? (vx < 0 ? 'pull' : S.x < -0.04 ? 'reverse' : 'cut') : 'straight', s.t);
    }
    // The moment of impact, before the follow-through says which stroke it was: the hands pass the ball.
    if (!g.hit && !g.sent && this.onImpact) {
      let hi = S.y, lo = S.y; for (const q of g.pts) { hi = Math.max(hi, q.y); lo = Math.min(lo, q.y); } const pk = Math.max(...g.pts.map(q => q.v)), dx = Math.abs(cur.x - S.x);
      if (pk > DEFEND_MAX && ((hi - lo > 0.3 && cur.y > lo + 0.06 && lo < S.y - 0.25) || (dx > 0.4 && Math.abs(vx) > Math.abs(vy) && cur.v < pk * 0.985))) { g.hit = true; this.onImpact(s.t); }
    }
    if (cur.v < END) this.slowSince ||= s.t; else this.slowSince = 0;
    const over = (this.slowSince && s.t - this.slowSince > 0.09) || s.t - S.t > 1.1;
    if (!g.sent && (over || this.ready(g, s.t))) this.emit(g);
    if (over) this.seg = null;
  }

  // Enough of the swing has been seen to name it, without waiting for the hands to stop.
  ready(g, now) {
    const c = classify(g.pts, g.crouch);
    if (!c.id || c.id === 'backlift' || c.id === 'defend') return false;
    if (['pull', 'hook', 'cut', 'uppercut', 'sweep', 'reverse'].includes(c.id)) return Math.abs(c.dx) > 0.34 && now - c.tHit > 0.05 && this.speed < c.peak * 0.7;
    const E = g.pts[g.pts.length - 1];
    if (c.id === 'scoop') return c.up > 0.6;
    return c.up > 0.3 && (E.y > 0.12 || now - c.tHit > 0.22 || (now - c.tHit > 0.16 && this.speed < c.peak * 0.35));
  }

  emit(g) {
    const c = classify(g.pts, g.crouch);
    g.sent = true;
    this.onSegment?.(g.pts, g.crouch, c);
    if (this.learned && c.id !== 'defend' && c.peak > 2) this.personal(g, c);
    if (!c.id || c.id === 'backlift') return;
    if (c.id !== 'defend') this.powerRef = clamp(Math.max(this.powerRef * 0.985, c.peak * 0.92), 5.5, 15);
    c.power = c.id === 'defend' ? 0.1 : clamp(0.3 + 0.7 * (c.peak - 2.7) / (this.powerRef - 2.7), 0.3, 1);
    c.path = g.pts.map(q => [q.x, q.y]); c.pts = g.pts;
    this.onStroke?.(c);
  }

  personal(g, c) {
    const me = shape(g.pts, g.crouch); let id = null, best = 9, own = 9;
    for (const k in this.learned) for (const t of this.learned[k]) { const d = apart(me, t); if (d < best) { best = d; id = k; } if (k === c.id) own = Math.min(own, d); }
    if (id && id !== c.id && best < 0.3 && (own > best * 2.5 || own === 9) && !(c.id === 'backlift' && best > 0.2)) {
      if (SHOTS[id].family === 'drive' && SHOTS[c.id]?.family !== 'drive' || SHOTS[id].family !== 'drive') c.az = SHOTS[id].az;
      c.id = id; c.own = true;
    }
  }

  // Hands low and nudging forward: a block, even when it is too gentle to count as a swing.
  blocking(now) {
    const r = this.trail.filter(p => now - p.t < 0.45); if (r.length < 3) return false;
    const e = r[r.length - 1]; let m = 0; for (const p of r) m = Math.max(m, p.v);
    return e.y < -0.55 && Math.abs(e.x) < 0.7 && m > 0.6 && m < DEFEND_MAX;
  }

  // For strokes that only touch the ball (ramp, glance, late cut): any real movement of the hands as it arrives is enough.
  stirred(now) { const r = this.trail.filter(p => now - p.t < 0.5); return r.length > 3 && Math.max(...r.map(p => p.v)) > 0.9; }

  // What the current movement looks like so far (used to hold the ball for a late swing).
  get swinging() { return !!(this.seg && !this.seg.sent && this.speed > 2 && classify(this.seg.pts, this.seg.crouch).id !== 'backlift'); }
}

export function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
