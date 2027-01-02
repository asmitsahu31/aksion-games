// A batter: mirrors the real player live, finishes the stroke they played, and runs between the wickets.
import * as THREE from '../lib/three.module.min.js';
import { makeBat, disposeBat } from './kit.js';
import { Player, mix, smooth, V, aim } from './players.js';
import { SHOTS, clamp } from './strokes.js';
import { stroke, stance, easing, finishOf } from './pro.js';
import { copyBody, setArm, holdBat, TOP, LOW } from './rig.js';
const BX = -.37, rad = Math.PI / 180;                    // stands on the leg side of the line

// Body shapes for each family. c: bat direction at contact, a: after, f: finish (hands from the feet, bat direction, chest turn).
const PLAY = {
  drive:  { pel: [.1, .8, -.34], fl: [.16, 0, -.78], fr: [0, 0, .24], c: [.04, -.97, -.12], a: { h: [.36, 1.2, -.72], b: [.02, .1, -1], yaw: 48 }, f: { h: [.2, 1.62, -.52], b: [-.3, .45, .55], yaw: 24 }, yaw: 70, turn: 1 },
  flick:  { pel: [.02, .82, -.24], fl: [.1, 0, -.6], fr: [0, 0, .24], c: [.12, -.9, -.3], a: { h: [.18, 1.12, -.6], b: [-.85, .1, -.5], yaw: 25 }, f: { h: [-.05, 1.4, -.42], b: [-.55, .75, .1], yaw: 0 }, yaw: 60 },
  pull:   { pel: [-.04, .86, .1], fl: [-.12, 0, -.3], fr: [.06, 0, .4], c: [.72, -.12, -.6], a: { h: [-.02, 1.3, -.46], b: [-.95, .12, -.35], yaw: 0 }, f: { h: [-.24, 1.48, -.2], b: [-.5, .5, .65], yaw: -38 }, yaw: 28 },
  cut:    { pel: [.02, .82, .12], fl: [.02, 0, -.26], fr: [.28, 0, .3], c: [.95, -.2, .02], a: { h: [.52, 1.24, -.3], b: [.7, .2, -.7], yaw: 72 }, f: { h: [.3, 1.52, -.34], b: [-.35, .75, -.35], yaw: 48 }, yaw: 98 },
  sweep:  { pel: [.02, .5, -.22], fl: [.12, 0, -.74], fr: [-.02, .02, .42], c: [.78, -.42, -.45], a: { h: [.0, .86, -.62], b: [-.95, -.05, -.3], yaw: 10 }, f: { h: [-.2, 1.12, -.36], b: [-.55, .55, .55], yaw: -20 }, yaw: 42 },
  reverse:{ pel: [.02, .5, -.22], fl: [.12, 0, -.74], fr: [-.02, .02, .42], c: [-.5, -.5, -.6], a: { h: [.42, .86, -.5], b: [.95, -.05, -.25], yaw: 80 }, f: { h: [.5, 1.1, -.2], b: [.5, .55, .5], yaw: 100 }, yaw: 50 },
  scoop:  { pel: [.06, .52, -.2], fl: [.14, 0, -.66], fr: [0, .02, .4], c: [.2, -.5, -.85], a: { h: [.32, 1.12, -.55], b: [-.1, .5, -.8], yaw: 35 }, f: { h: [.14, 1.42, -.36], b: [-.2, .9, .3], yaw: 25 }, yaw: 45 },
  get whirl() { return this.flick; }, get switch() { return this.reverse; },
  defend: { pel: [.1, .8, -.32], fl: [.18, 0, -.72], fr: [0, 0, .24], c: [.03, -.96, .26], a: { h: [.42, 1.0, -.6], b: [.03, -.96, .26], yaw: 72 }, f: { h: [.42, 1.0, -.6], b: [.03, -.96, .26], yaw: 72 }, yaw: 74 },
};
const ELBOW = [V(.25, -.35, -.7), V(.2, -.8, .5)];        // front elbow towards the bowler, back elbow tucked in
export const REST = { x: .06, y: -.82, fx: .1, fy: -1, crouch: 0, lean: 0, tilt: 0, bend: 0, lift0: 0, lift1: 0, step0: 0, step1: 0, real: 0, fz: 0 };

export class Batsman extends Player {
  constructor(scene, material, kit) {
    super(scene, 'batter', material, true); this.setKit(kit);
    this.live = { ...REST }; this.mode = 'bat'; this.shot = null; this.jogP = 0; this.fade = 0; this.cur = this.livePose();
  }
  setKit(k) { if (this.bat) disposeBat(this.bat); this.bat = makeBat(k); this.g.add(this.bat); }
  // h: newest reading of the real player; delay: how old it is (s). Moving hands are carried forward a little to hide the delay.
  follow(h, dt, idle, delay = 0) {
    const go = v => smooth((v - .3) / 1.1);
    const vx = h.vx || 0, vy = h.vy || 0, want = idle ? 0 : smooth(((h.y ?? -1) + .82) / .26) * (1 - smooth((Math.hypot(vx, Math.min(0, vy)) - .8) / 2.6)); this.cock = (this.cock || 0) + (want - (this.cock || 0)) * (1 - Math.exp(-dt * (want < (this.cock || 0) ? 16 : 7)));
    const L = this.live, k = 1 - Math.exp(-dt * (idle ? 5 : 80)), lead = Math.min(.14, delay) * go(Math.hypot(h.vx || 0, h.vy || 0)), turn = Math.min(.14, delay) * go(Math.abs(h.spin || 0) * .8);
    for (const n in REST) { let v = h[n] ?? 0; if (lead && n === 'x') v += clamp((h.vx || 0) * lead, -.5, .5); if (lead && n === 'y') v += clamp((h.vy || 0) * lead, -.5, .5); L[n] += (v - L[n]) * k; }
    if (turn && L.real > .4) { const a = clamp(h.spin * turn, -.9, .9), c = Math.cos(a), s = Math.sin(a), x = h.fx * c - h.fy * s, y = h.fx * s + h.fy * c; L.fx += (x - L.fx) * k; L.fy += (y - L.fy) * k; }
  }
  // No bat in your hands: wrists cock the bat upwards while you wait and lift, and it comes in line with your arms as you swing.
  cocked(own, sx) { const c = this.cock || 0; return c < .01 ? own : own.lerp(V(sx * .3, 1, .22).normalize(), c * .92).normalize(); }
  // a real bat points where it really points
  held(sx, own) { const L = this.live, r = smooth((L.real - .2) / .5); if (r <= 0) return own; const f = Math.hypot(L.fx, L.fy) || 1, z = clamp(L.fz, -.94, 0), q = Math.sqrt(1 - z * z); return own.lerp(V(sx * L.fx / f * q, L.fy / f * q, z + (z > -.3 ? .12 : 0)), r).normalize(); }
  base() { return this.mode === 'bat' ? BX : 0; }
  // Bat swing only: the game plays the feet and body like a trained batter, and the hands and bat are yours.
  // f: the kind of stroke to step into ('drive', 'cut', ...), or null to go back to the stance.
  shape(f) { if (f === this.want) return; this.want = f; }
  footwork(dt) {
    const F = this.foot ||= { pel: V(), fl: V(), fr: V(), w: 0 }, P = this.want && this.mode === 'bat' ? PLAY[this.want] : null, k = 1 - Math.exp(-dt * (P ? 9 : 4.5));
    if (P) for (const [n, v] of [['pel', P.pel], ['fl', P.fl], ['fr', P.fr]]) { const t = V(BX + v[0], v[1], v[2]); if (F.w < .02) F[n].copy(t); else F[n].lerp(t, k); }
    F.w += ((P ? 1 : 0) - F.w) * k; F.lift = P ? Math.max(0, Math.sin(Math.min(1, F.w) * Math.PI)) * .09 : 0;
  }
  livePose() {
    if (this.mode === 'non') return this.waitPose(); if (this.mode === 'run') return this.runPose();
    const L = this.live, x = clamp(L.x, -1.15, 1.25), y = clamp(L.y, -1.1, 1), F = this.foot, w = F?.w || 0, cr = clamp(L.crouch, 0, .8) * (1 - w);
    const bob = Math.sin(performance.now() / 420) * .008, pel = V(BX + L.lean * .3, .84 - cr * .42 + bob, 0); if (w > .001) pel.lerp(F.pel, w);
    const yaw = (66 + clamp(x, -1, .8) * 46) * rad, chest = V(pel.x + .1 + L.bend * .22, pel.y + .48, pel.z - .06);
    const reach = Math.sqrt(Math.max(.05, 1.15 - x * x * .6 - y * y * .55));
    const hands = V(chest.x + .17 + x * .5, chest.y + .02 + y * .56, chest.z - .1 - reach * .27 + Math.max(0, x) * Math.max(0, y + .75) * .34);
    const fl = Math.hypot(L.fx, L.fy) || 1, up = smooth((y + .72) / .5);
    const bat = this.held(1, this.cocked(V(L.fx / fl * .9, L.fy / fl * (1 - .15 * up) + up * .5, mix(.24, .5, up) * (x > -.3 ? 1 : .4)).normalize(), 1)), fx = BX + L.lean * .2;
    const legs = [V(fx + .02, clamp(L.lift0, 0, .5) * .5, -.23 - clamp(L.step0, 0, .6) * .5), V(fx, clamp(L.lift1, 0, .5) * .5, .23 + clamp(L.step1, 0, .6) * .4)]; if (w > .001) { legs[0].lerp(F.fl, w); legs[0].y += F.lift; legs[1].lerp(F.fr, w); }
    return { pel, chest, yaw, hipYaw: 72 * rad, headYaw: 14 * rad, tilt: L.tilt * .5, h: hands, bat, open: 0, fl: legs[0], fr: legs[1], face: V(.15, 0, -1) };
  }
  // At the bowler's end, facing you: a mirror image of the second player.
  waitPose() {
    const L = this.live, cr = clamp(L.crouch, 0, .8), b = Math.sin(performance.now() / 520 + 2) * .008, x = clamp(-L.x, -1.1, 1.1), y = clamp(L.y, -1.1, 1.1);
    const pel = V(-L.lean * .3, .9 - cr * .4 + b, 0), chest = V(pel.x - L.bend * .3, pel.y + .48, -.05), reach = Math.sqrt(Math.max(.05, 1.15 - x * x * .6 - y * y * .55));
    const hands = V(chest.x + x * .52, chest.y + .02 + y * .54, -.14 - reach * .28), fl = Math.hypot(L.fx, L.fy) || 1;
    return { pel, chest, yaw: x * .5, hipYaw: 0, headYaw: 0, tilt: -L.tilt * .5, h: hands, bat: this.held(-1, V(-L.fx / fl, L.fy / fl, -.35).normalize()), open: 0, fl: V(pel.x - .13 - clamp(L.step1, 0, .6) * .3, clamp(L.lift1, 0, .5) * .6, 0), fr: V(pel.x + .13 + clamp(L.step0, 0, .6) * .3, clamp(L.lift0, 0, .5) * .6, 0), face: V(0, 0, -1) };
  }
  runPose() {
    const p = this.jogP, s = Math.sin, k = this.pace ?? 1, ft = q => [Math.max(0, .3 * Math.cos(q)) * k, .46 * s(q) * k], l = ft(p), r = ft(p + Math.PI), lean = .3 * k;
    const pel = V(0, .87 + .035 * Math.abs(s(p)) * k, 0), chest = V(0, pel.y + .48 * Math.cos(lean), -.48 * Math.sin(lean));
    return { pel, chest, yaw: .2 * s(p) * k, hipYaw: 0, headYaw: 0, tilt: 0, h: V(.27, 1.0 + .06 * s(p), -.24 - .2 * s(p)), bat: V(.12, -.5, -.86).normalize(), open: 1, off: V(-.28, 1.12 - .08 * s(p), -.1 + .34 * s(p)), fl: V(-.09, l[0], -l[1]), fr: V(.09, r[0], -r[1]), face: V(0, 0, -1) };
  }
  // The stroke, with contact due in 'lead' seconds at the ball's position.
  play(id, az, lead, at, missed, quick) {
    const s = SHOTS[id], P = PLAY[s.family]; this.shot = { id, P, t: -lead, lead: Math.max(.05, lead), az, at: V(at.x, at.y, at.z), from: this.cur, missed, quick, high: s.family === 'pull' && id === 'hook' ? .3 : id === 'uppercut' ? .35 : id === 'loft' ? .12 : 0 };
  }
  shotPose(S) {
    const P = S.P, B = V(BX, 0, 0), add = a => V(BX + a[0], a[1], a[2]), turn = P.turn ? clamp(S.az, -45, 75) * rad : 0;
    const rot = v => V(v.x * Math.cos(turn) - v.z * Math.sin(turn), v.y, v.z * Math.cos(turn) + v.x * Math.sin(turn));
    const bend = clamp((.75 - S.at.y) * .16, -.08, .12), pel = add(P.pel); if (P.turn) pel.y -= bend;
    const chest = V(pel.x + .13, pel.y + .47, pel.z - .1), dir = V(...P.c).normalize();
    const mk = (h, b, yaw) => ({ pel, chest, yaw: yaw * rad, hipYaw: mix(72, yaw, .5) * rad, headYaw: clamp(S.az, -80, 60) * .5 * rad, tilt: 0, h, bat: b.normalize(), open: 0, fl: add(P.fl), fr: add(P.fr), face: rot(V(0, 0, -1)) });
    const ball = S.at.clone(); if (S.missed) ball.x += .16;
    const contact = mk(ball.sub(dir.clone().multiplyScalar(.56)), dir.clone(), P.yaw), A = add(P.a.h), F = add(P.f.h); F.y += S.high; A.y += S.high * .5;
    return { contact, after: mk(P.turn ? rot(A.sub(B)).add(B) : A, rot(V(...P.a.b)), P.a.yaw + turn / rad * .35), fin: mk(F, V(...P.f.b), P.f.yaw + turn / rad * .35) };
  }
  blend(a, b, t) {
    const o = {}; for (const k in a) o[k] = b[k] == null ? a[k] : typeof a[k] === 'number' ? mix(a[k], b[k], t) : a[k].clone().lerp(b[k], t);
    if (b.off && !o.off) o.off = b.off; if (o.bat.lengthSq() < .02) o.bat.set(0, .3, -1); o.bat.normalize(); return o;
  }
  // Exactly what the person in front of the camera is doing. J comes from the tracker (Body.pose).
  copy(J, dt) {
    const N = this.J ||= {}, k = this.jt > .3 ? 1 : 1 - Math.exp(-dt * 60); this.jt = 0; const flip = this.mode === 'non' || (this.mode === 'run' && Math.abs(this.g.rotation.y) > 1), SW = { 11: 12, 12: 11, 13: 14, 14: 13, 15: 16, 16: 15, 23: 24, 24: 23, 25: 26, 26: 25, 27: 28, 28: 27 };
    // seen from the front (far end, or running back) you are your own mirror image
    const side = v => flip ? [-v[0], v[1], v[2]] : v; for (const i of [11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28]) { const v = side(J[flip ? SW[i] : i]), o = N[i] ||= [...v]; const far = Math.hypot(v[0] - o[0], v[1] - o[1], (v[2] - o[2]) * .5), q = k * (.12 + .88 * smooth(far / .075)); for (const a of [0, 1, 2]) o[a] += (v[a] - o[a]) * q; }
    const soft = (key, v, q = k) => { const o = N[key] ||= [...v]; v.forEach((x, a) => { o[a] += (x - o[a]) * q; }); return o; };
    soft('face', side(J.face), k * .5); const toe = {}; for (const K of ['L', 'R']) { const t = J.toe[flip ? (K === 'L' ? 'R' : 'L') : K]; if (t) toe[K] = soft('toe' + K, side(t), k * .3); } N.toe = toe; N.legs = J.legs; N.crouch = J.crouch;
    soft('root', this.mode === 'run' ? [0, 0] : [J.root[0] * (flip ? -1 : 1), J.root[1]], k * .6); soft('jy', [J.jump || 0]); N.jump = N.jy[0];
    const home = this.mode === 'bat' ? -.3 * this.side : 0, x = N.root[0]; N.root = [x + home, N.root[1]]; const o = copyBody(N, this.b, this.mem ||= {}); N.root = [x, N.root[1]];
    // the bat: the real one if it is being followed, otherwise where the hands and forearms point
    const h = o.hands, w = V().subVectors(h.L, o.elbows.L).normalize().add(V().subVectors(h.R, o.elbows.R).normalize()), hold = smooth((1.15 - J.near) / .4), mid = h.L.clone().add(h.R).multiplyScalar(.5); if (w.lengthSq() < .01) w.set(0, -1, 0); w.normalize();
    const high = smooth((mid.y - o.chest.y + .42) / .3); w.y += high * .55; w.z += (1 - high) * .12; w.normalize(); if (this.mode === 'bat' && !(J.real > .05)) this.cocked(w, this.side); let d = w;
    if (J.bat && J.real > .05) { const z = J.bat[2] * (w.z > .25 ? 1 : -1) * .9, q = Math.sqrt(1 - z * z); d = w.clone().lerp(V(J.bat[0] * (flip ? -1 : 1) * q, J.bat[1] * q, z), smooth(J.real / .6)).normalize(); }
    if (this.dir && this.dir.dot(d) > -.6) this.dir.lerp(d, k * (.15 + .85 * smooth(this.dir.angleTo(d) / .12))).normalize(); else this.dir = d.clone(); d = this.dir;
    // both hands stay on the handle while they are together; apart, the lower hand keeps the bat
    const lefty = Math.abs(J.top) > .45 ? J.top < 0 : this.side < 0, low = lefty === flip ? 'R' : 'L', top = low === 'R' ? 'L' : 'R', c = h[low].clone().lerp(mid, hold), pole = K => { const P = o.elbows[K].clone().sub(o.shoulders[K].clone().add(h[K]).multiplyScalar(.5)); return P.lengthSq() < 1e-4 ? P.set(0, -1, 0) : P.normalize(); }, set = (K, sh, el, ha) => setArm(this.b, K, sh, el, ha, o);
    if (hold < .5) set(top, o.shoulders[top], o.elbows[top], h[top]);
    const g = holdBat(this.b, c.addScaledVector(d, .02), d, [[low, LOW, o.shoulders[low], pole(low)], ...(hold < .5 ? [] : [[top, TOP, o.shoulders[top], pole(top)]])], set);
    aim(this.bat, g, g.clone().sub(d), V(0, d.z < -.6 ? 1 : 0, -1)); this.tip = g.clone().addScaledVector(d, .7); this.mid = g.clone().addScaledVector(d, .45); this.shadow.position.set(o.pel.x, .022, o.pel.z); this.o = o; this.batDir = d.clone();
    // at impact the whole body glides a little so the bat meets the ball; the pose itself never changes
    this.glide(dt);
  }
  glide(dt) {
    const M = this.pull; if (M) { M.t += dt; const u = M.t < .05 ? smooth(M.t / .05) : 1 - smooth((M.t - .05) / .4); this.root(M.v, u); if (M.t > .45) { this.pull = null; } }
  }
  root(v, u) { for (const n in this.b) this.b[n].position.addScaledVector(v, u); this.bat.position.addScaledVector(v, u); this.mid.addScaledVector(v, u); this.tip.addScaledVector(v, u); this.shadow.position.x += v.x * u; this.shadow.position.z += v.z * u; }
  meet(ball) { if (!this.mid) return; const v = V(ball.x, ball.y, ball.z).sub(this.mid); v.y = clamp(v.y, -.05, .2); if (v.length() > .75) v.setLength(.75); this.pull = { v, t: 0 }; }
  setMode(m) { if (m === this.mode) return; const d = this.base(); this.mode = m; this.shot = null; const e = this.base(); if (this.cur) { for (const k of ['pel', 'chest', 'h', 'fl', 'fr']) this.cur[k].x += e - d; } this.from = this.cur; this.fade = .28; }
  /* ---------- Pro shots: the swing sets it off, the stroke is complete ---------- */
  // P: {id, az, at, deep, power, missed}; lead: seconds until the bat meets the ball
  strike(P, lead) { this.pro = { ...P, t: this.phone ? -.24 : -lead, lead: Math.max(.05, lead) }; this.from = this.cur; this.mixT = 0; }
  adjust(P) { if (!this.pro) return; const same = this.pro.id === P.id && this.pro.deep === P.deep; Object.assign(this.pro, P); if (!same || Math.abs(P.az - this.pro.az) > 4) { this.from = this.cur; this.mixT = .1; } }
  // Phone bat: the bat is exactly where the phone is. The rest of the body is wherever a trained batter's would be with the bat there.
  phonePose(dt) {
    const Z = this.phone, W = this.plan || { id: 'straight', deep: false }, d = V(Z.d[0], Z.d[1], Z.d[2]).normalize(), n = V(Z.n[0], Z.n[1], Z.n[2]); n.addScaledVector(d, -n.dot(d)); if (n.lengthSq() < .05) n.set(0, 0, -1); n.normalize();
    const ease = (x, y, r) => x + (y - x) * (1 - Math.exp(-dt * r)), P = this.pro; this.up = ease(this.up || 0, smooth((d.y + .85) / 1.45), 22); this.press = ease(this.press || 0, this.ready ? .15 + clamp((this.ready - .5) / .35, 0, 1) * .6 : 0, 6);
    const q = { id: W.id, deep: W.deep, az: 0 }, foot = stroke(q, -.16); let pose = this.blend(stance(), stroke(q, -.3), this.up); for (const k of ['pel', 'fl', 'fr']) pose[k].lerp(foot[k], this.press); pose.chest.add(foot.pel.clone().sub(stance().pel).multiplyScalar(this.press));
    if (Math.abs(d.x) > .25 && !P) pose.h.x += clamp(d.x * .22, -.3, .2);                                  // the hands go with a bat held out to one side
    if (P) {
      // where in the stroke are we? The stage whose bat points most like yours, never going backwards
      if (P.t < .3) { let best = 9, at = P.t; const far = Math.min(finishOf(P.id, P.deep), P.t + Math.max(.05, Z.w * dt * .09 + .06)); for (let t = P.t; t <= far; t += .012) { const e = stroke(P, t).bat.angleTo(d) + (t - P.t) * .6; if (e < best) { best = e; at = t; } } P.t = at; }
      P.idle = Z.w < 2.2 ? (P.idle || 0) + dt : 0; P.age = (P.age || 0) + dt; const s = stroke(P, P.t); if (P.t < .12) s.h.addScaledVector(s.bat.clone().sub(d), .56 * Math.exp(-Math.pow(P.t / .1, 2)));   // the middle of the blade still meets the ball
      P.w = ease(P.w || 0, 1, 26); pose = this.blend(pose, s, P.w); if (P.idle > .3 || P.age > 1.6) { this.from = this.cur; this.mixT = .3; this.mixL = .3; this.pro = null; }
    }
    pose.bat = d; pose.face = n; if (this.mixT > 0 && this.from) { this.mixT -= dt; const b = this.blend(this.from, pose, smooth(1 - this.mixT / (this.mixL || .1))); b.bat = d; b.face = n; pose = b; }
    return pose;
  }
  proPose(dt) {
    if (this.still) { const { P, t } = this.still, e = finishOf(P.id, P.deep), s = stroke(P, clamp(t, -.3, e)); if (t >= -.3) return s; const w = smooth((t + .75) / .42), p = this.blend(stance(), s, w); p.h.x += .1 * Math.sin(w * Math.PI); return p; }
    if (this.phone) return this.phonePose(dt); this.mixL = 0;
    const L = this.live, W = this.plan || { id: 'straight', deep: false }, up = Math.max(L.real > .5 ? smooth((L.fy + .55) / 1.25) : smooth((L.y + .8) / .5), this.ready || 0), k = 1 - Math.exp(-dt * 14);
    this.up = (this.up || 0) + (up - (this.up || 0)) * k; this.press = (this.press || 0) + ((this.ready ? .15 + clamp((this.ready - .5) / .35, 0, 1) * .6 : 0) - (this.press || 0)) * (1 - Math.exp(-dt * 6));
    const q = { id: W.id, deep: W.deep, az: 0 }, top = stroke(q, -.3), foot = stroke(q, -.16); let wait = this.blend(stance(), top, this.up); for (const n of ['pel', 'fl', 'fr']) wait[n].lerp(foot[n], this.press); wait.chest.add(foot.pel.clone().sub(stance().pel).multiplyScalar(this.press));
    wait.h.x += clamp(L.x - .15, -.5, .5) * .1; if (this.up < .15) wait.h.y += Math.max(0, Math.sin(performance.now() / 260)) * .025;   // tapping the bat
    const b0 = performance.now() / 1000, calm = 1 - Math.max(this.up, this.press); wait.pel.x += Math.sin(b0 * 1.3) * .012 * calm; wait.chest.x += Math.sin(b0 * 1.3 - .25) * .016 * calm; wait.chest.y += Math.sin(b0 * 1.9) * .005;
    const P = this.pro; if (!P) return wait; P.t += dt; const t = P.t; let pose;
    if (t < 0) { const s = -t / P.lead; pose = stroke(P, -.2 * Math.pow(s, 1.25)); if (this.from) pose = this.blend(this.from, pose, smooth((1 - s) * 1.9)); }
    else { pose = stroke(P, Math.min(t, finishOf(P.id, P.deep))); const e = finishOf(P.id, P.deep), s = smooth((t - e) / .5); pose.h.y -= .05 * s; pose.chest.y += .012 * Math.sin(s * 3.1); if (t > .9 && !P.hold) { const rest = easing(); pose = this.blend(pose, rest, smooth((t - .9) / .55)); if (t > 1.3) pose = this.blend(pose, wait, smooth((t - 1.3) / .6)); if (t > 1.9) this.pro = null; } }
    if (this.mixT > 0) { this.mixT -= dt; pose = this.blend(this.from, pose, smooth(1 - this.mixT / .1)); }
    return pose;
  }
  // The head turns to keep the eyes on the ball, as far as a neck can.
  eyes(p) {
    const b = this.watch, x = b.x * this.side - p.chest.x, y = b.y - p.chest.y - .22, z = b.z - p.chest.z, f = Math.hypot(x, z); if (f < .25) return p; const P = this.pro, w = (P ? (P.t < .02 ? .85 : clamp(1 - (P.t - .02) * 1.6, .35, .8)) : .8) * clamp((f - .25) / .4, 0, 1);
    const yaw = clamp(Math.atan2(x, -z), p.yaw - 1.5, p.yaw + 1.1), pitch = clamp(Math.atan2(y, f), -.75, .6), o = { ...p }; o.headYaw = mix(p.headYaw, yaw, w); o.headPitch = mix(p.headPitch || 0, pitch, w * .9); return o;
  }
  step(dt, J) {
    this.jt = (this.jt || 0) + dt; if (J) { this.shot = null; this.copy(J, dt); this.cur = null; this.fade = 0; return; }
    if (this.foot || this.want) this.footwork(dt); this.cur ||= this.livePose();
    if (this.mode === 'run') this.jogP += dt * 12.5 * (.35 + .65 * (this.pace ?? 1));
    const pro = this.proOn && this.mode === 'bat', live = pro ? this.proPose(dt) : this.livePose(); let pose = live; const S = this.shot; if (!pro) this.pro = null;
    if (S) {
      S.t += dt; S.key ||= this.shotPose(S); const K = S.key, t = S.t;
      if (t < 0) { const u = 1 + t / S.lead; pose = this.blend(S.from, K.contact, u * u * (1.6 - .6 * u)); }
      else if (S.quick) {                                // playing with the camera: straight back to what you are doing
        if (t < .08) pose = this.blend(K.contact, K.after, t / .08); else if (t < .3) pose = this.blend(K.after, live, smooth((t - .08) / .22)); else this.shot = null;
      } else if (t < .1) pose = this.blend(K.contact, K.after, t / .1);
      else if (t < .3) pose = this.blend(K.after, K.fin, smooth((t - .1) / .2) * .6 + (t - .1) / .2 * .4);
      else if (t < 1.15) pose = K.fin;
      else { pose = this.blend(K.fin, live, smooth((t - 1.15) / .45)); if (t > 1.6) this.shot = null; }
    } else if (this.fade > 0) { this.fade -= dt; pose = this.blend(this.from, live, smooth(1 - this.fade / .28)); }
    this.cur = pose; if (pro && this.watch) pose = this.eyes(pose);
    if (pro) { pose.elbow = [pose.e0, pose.e1]; if (this.fade > 0 || !pose.e0) pose.elbow = ELBOW; }
    const d = pose.bat, one = pose.open || 0, sw = pose.swap > .5, top = pose.h.clone().addScaledVector(d, sw ? .055 : -.075), low = pose.h.clone().addScaledVector(d, sw ? -.075 : .055), lead = pose.off ? top.lerp(pose.off, one) : top;
    const g = this.apply({ ...pose, hands: [lead, low], feet: [pose.fl, pose.fr], footYaw: this.mode === 'bat' ? (pose.fy0 != null ? [pose.fy0, pose.fy1] : sw ? [50 * rad, 5 * rad] : [40 * rad, 80 * rad]) : null, footPitch: this.mode === 'bat' ? [pose.fp0 || 0, pose.fp1 || 0] : null, gait: this.mode === 'run', elbow: pose.elbow || (this.mode === 'bat' ? ELBOW : null) });
    const s = this.side, bd = V(d.x * s, d.y, d.z), c = one > .5 ? g[1].clone().addScaledVector(bd, -.02) : g[0].clone().add(g[1]).multiplyScalar(.5), f = pose.face;
    // close the hands round the handle: front hand at the top, back hand below it
    const [T, B] = s > 0 ? ['L', 'R'] : ['R', 'L'], poles = (pose.elbow || (this.mode === 'bat' ? ELBOW : null) || [V(-.4, -.8, -.3), V(.4, -.8, -.3)]).map(v => V(v.x * s, v.y, v.z)), fr = V(0, 0, -1).applyQuaternion(this.b.torso.quaternion), arm = (K, sh, el, ha) => { aim(this.b['arm' + K], sh.clone(), el, fr); aim(this.b['fore' + K], el, ha, fr); }, sh = K => this.b['arm' + K].position.clone();
    c.copy(holdBat(this.b, one > .5 ? c.addScaledVector(bd, -.036) : c, bd, one > .5 ? [[B, LOW, sh(B), poles[1]]] : sw ? [[B, TOP, sh(B), poles[1]], [T, LOW, sh(T), poles[0]]] : [[T, TOP, sh(T), poles[0]], [B, LOW, sh(B), poles[1]]], arm));
    aim(this.bat, c, c.clone().sub(bd), V(f.x * s, f.y, f.z));
    this.tip = c.clone().addScaledVector(bd, .7); this.mid = c.clone().addScaledVector(bd, .32); this.batDir = bd; this.glide(dt);
  }
}
