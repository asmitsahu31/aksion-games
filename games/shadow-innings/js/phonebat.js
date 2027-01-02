// Phone bat: the phone's motion sensors are the bat. Every reading gives the exact direction of the bat and its face in 3D;
// this file turns them into the game's space, finds the swing, the moment of impact and the kind of stroke.
import { SHOTS, clamp } from './strokes.js';
const deg = 57.29578, wrap = a => ((a % 360) + 540) % 360 - 180, len = v => Math.hypot(v[0], v[1], v[2]);

export class PhoneBat {
  constructor() { this.side = 1; this.hint = 'pull'; this.gap = Infinity; this.shift = 0; this.heading = null; this.reset(); this.seen = -1e9; }
  reset() { this.hist = []; this.sw = null; this.speed = 0; this.trail = []; this.cool = 0; this.now = null; }
  // the phone's clock, matched to ours by the quickest round trip
  sync(sent, got, theirs) { const rtt = got - sent; if (rtt <= this.gap + .002) { this.gap = Math.min(this.gap, rtt); this.shift = got - rtt / 2 - theirs; } this.gap += .00004; }
  get age() { return performance.now() / 1000 - this.seen; }

  // F: time, bat direction (east, north, up), face direction (east, north, up), turning speed, shake
  packet(F) {
    const now = performance.now() / 1000, t = this.gap < 9 ? Math.min(now, F[0] + this.shift) : now; this.seen = now; this.raw = { d: [F[1], F[2], F[3]], n: [F[4], F[5], F[6]], w: F[7] };
    if (this.quiet = F[7] < .35 ? (this.quiet || 0) + 1 : 0, this.wantCentre && this.quiet > 18) this.centre();
    if (this.heading == null) return; this.feed(this.place(this.raw, t));
  }
  // Hold it like a bat, toe down, screen towards the laptop: that direction is down the pitch.
  centre() { const { d, n } = this.raw, h = Math.hypot(n[0], n[1]); if (h < .45 || d[2] > .2) { this.onBadHold?.(d[2] > .2 ? 'down' : 'face'); this.quiet = 0; return false; } this.heading = Math.atan2(n[0], n[1]); this.wantCentre = false; this.reset(); this.onCentre?.(); return true; }
  place({ d, n, w }, t) { const c = Math.cos(this.heading), s = Math.sin(this.heading), m = q => [(q[0] * c - q[1] * s) * this.side, q[2], -(q[0] * s + q[1] * c)]; return { t, d: m(d), n: m(n), spin: w }; }

  feed(s) {
    const H = this.hist, p = H[H.length - 1]; if (p && s.t <= p.t) return; if (p && s.t - p.t > .4) { H.length = 0; this.sw = null; }
    const a = H[H.length - 2] || H[H.length - 1]; if (a) { const dt = Math.max(.004, s.t - a.t); s.v = s.d.map((x, i) => (x - a.d[i]) / dt); } else s.v = [0, 0, 0];
    s.w = len(s.v); s.flat = Math.hypot(s.d[0], s.d[2]); s.phi = Math.atan2(s.d[0], -s.d[2]) * deg; const q = H[H.length - 1]; s.turn = q && s.flat > .5 && q.flat > .5 ? wrap(s.phi - q.phi) : 0; if (Math.abs(s.turn) > 70) s.turn = 0;
    H.push(s); while (H.length > 150) H.shift(); this.now = s; this.speed = s.w * .34; this.trail.push({ x: s.d[0], y: s.d[1], t: s.t, v: s.w }); if (this.trail.length > 40) this.trail.shift();
    // sensors drift slowly: while you stand still with the bat down, ease the pitch back to where you face
    if (s.w < .6 && s.d[1] < -.6 && Math.hypot(s.n[0], s.n[2]) > .5) { const e = Math.atan2(s.n[0], -s.n[2]); if (Math.abs(e) < .45) this.heading += e * this.side * .004; }
    if (this.sw) this.track(s, q); else this.start(s);
  }
  start(s) {
    const H = this.hist; if (s.t < this.cool || H.length < 5) return; const b = H.slice(-3), rate = b.reduce((x, y) => x + y.turn, 0) / Math.max(.01, b[2].t - H[H.length - 4].t) / deg, was = H.filter(q => s.t - q.t > .06 && s.t - q.t < .32);
    const down = s.v[1] < -2 && s.w > 4 && s.d[1] > -.8, across = Math.abs(rate) > 3.4 && s.flat > .5 && s.v[1] < 2.4 && s.w > 4, scoop = s.w > 6 && s.v[1] > 4 && s.d[2] < -.25 && was.length > 5 && was.every(q => q.d[1] < -.35);
    if (!down && !across && !scoop) return;
    const kind = scoop ? 'scoop' : across && Math.abs(rate) * s.flat > Math.abs(s.v[1]) * .8 ? (rate > 0 ? 'reverse' : this.hint === 'cut' ? 'cut' : 'pull') : 'straight';
    this.sw = { t0: s.t, pts: H.slice(-4), low: s, peak: s.w, turn: 0, hit: scoop ? { ...s } : null, scoop }; this.onSwing?.(kind, s.t); if (scoop) this.onImpact?.(s.t);
  }
  track(s, q) {
    const g = this.sw; g.pts.push(s); g.peak = Math.max(g.peak, s.w); g.turn += s.turn; if (s.d[1] < g.low.d[1]) g.low = s;
    if (!g.hit && q) {
      if (g.low.d[1] < -.66 && s.v[1] > 0 && s.w > 2.5) {            // an upright bat meets the ball at the bottom of its arc
        const u = clamp(q.v[1] / ((q.v[1] - s.v[1]) || 1), 0, 1); g.hit = between(q, s, u); g.hit.t -= s.t - q.t; g.up = true;       // speeds are measured over two readings, so they run one reading late
      } else if (Math.abs(g.turn) > 14 && s.flat > .55 && q.flat > .55) {   // a flat bat, as it comes round in front
        const at = g.turn > 0 ? -5 : this.hint === 'cut' ? 72 : 28, x = wrap(q.phi - at), y = wrap(s.phi - at); if (Math.abs(x - y) < 80 && (g.turn < 0 ? x > 0 && y <= 0 : x < 0 && y >= 0)) g.hit = between(q, s, x / (x - y));
      }
      if (g.hit) this.onImpact?.(g.hit.t);
    }
    if (g.hit && s.t - g.hit.t > .115) { this.sw = null; this.cool = s.t + .4; this.name(g, s); }
    else if (!g.hit && (s.t - g.t0 > .85 || (s.w < 1.4 && s.t - g.t0 > .12))) { this.sw = null; this.cool = s.t + .08; }
  }
  name(g, e) {
    const h = g.hit, c = { tHit: h.t, peak: g.peak, power: clamp(.3 + .7 * (g.peak - 6) / 15, .3, 1), kph: Math.round(g.peak * .95 * 3.6), trail: this.trail.slice(), phone: true };
    if (g.scoop) { c.id = 'scoop'; c.az = SHOTS.scoop.az; }
    else if (g.up) {                                       // where the face points and where the bat travels decide the direction
      const f = Math.hypot(h.n[0], h.n[2]) > .4 ? Math.atan2(h.n[0], -h.n[2]) * deg : 0, p = Math.atan2(h.v[0], -h.v[2]) * deg, z = e.flat > .45 ? wrap(e.phi) : p, near = (x, k) => (Math.abs(x) < 110 ? x * k : 0); c.az = clamp(near(f, .4) + near(p, .2) + near(z, .45), -72, 78); const a = c.az;
      c.id = e.d[1] > .3 && g.peak > 19 && Math.abs(a) < 45 ? 'loft' : a > 58 ? 'square' : a > 18 ? 'cover' : a > -18 ? 'straight' : a > -38 ? 'on' : 'flick';
    } else { c.id = g.turn > 0 ? 'reverse' : (this.hint === 'cut' ? wrap(e.phi) < -62 && e.flat > .4 : wrap(e.phi) < 6 || e.flat < .4) ? 'pull' : 'cut'; c.az = SHOTS[c.id].az + clamp((g.peak - 13) * 1.2, -10, 10) * Math.sign(SHOTS[c.id].az); }
    this.onStroke?.(c);
  }
  // Bat down, a gentle push: a block.
  blocking(t) { const r = this.hist.filter(q => t - q.t < .45); return r.length > 3 && r[r.length - 1].d[1] < -.6 && Math.max(...r.map(q => q.w)) < 4.2; }
  stirred(t) { const r = this.hist.filter(q => t - q.t < .5); return r.length > 3 && Math.max(...r.map(q => q.w)) > 2; }
  get swinging() { return !!(this.sw && !this.sw.hit); }

  // The bat right now: the newest reading turned on by how fast it is moving, so it never trails behind.
  live() {
    const s = this.now; if (!s) return null; const a = clamp(performance.now() / 1000 - s.t, 0, .06) * clamp((s.w - .5) / 2, 0, 1), d = s.d.map((x, i) => x + s.v[i] * a), k = len(d) || 1; return { d: d.map(x => x / k), n: s.n, w: s.w, swinging: !!this.sw, hit: !!this.sw?.hit };
  }
}
function between(a, b, u) { const m = (x, y) => x.map((v, i) => v + (y[i] - v) * u); return { t: a.t + (b.t - a.t) * u, d: m(a.d, b.d), n: m(a.n, b.n), v: m(a.v, b.v), w: a.w + (b.w - a.w) * u, phi: b.phi, flat: b.flat }; }
