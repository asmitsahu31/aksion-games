// Camera + body tracking for one or two people. Turns video frames into hand and body movement,
// measured in torso lengths so distance from the camera doesn't matter.
import { clamp, StrokeReader } from './strokes.js';

const SEEN = 0.35;            // landmark visibility we trust
const base = new URL('../', import.meta.url);
const USED = [0, 7, 8, 11, 12, 13, 14, 15, 16, 19, 20, 23, 24, 25, 26, 27, 28, 31, 32];
const PAIRS = [[1, 4], [2, 5], [3, 6], [7, 8], [9, 10], [11, 12], [13, 14], [15, 16], [17, 18], [19, 20], [21, 22], [23, 24], [25, 26], [27, 28], [29, 30], [31, 32]];
const LINKS = [[11, 12], [11, 23], [12, 24], [23, 24], [11, 13], [13, 15], [12, 14], [14, 16], [23, 25], [24, 26], [25, 27], [26, 28]];
const MODELS = { fast: ['model/pose_landmarker_lite.task', 5777746], precise: ['model/pose_landmarker_full.task', 9398198] };

async function download(path, onBytes) {
  const res = await fetch(new URL(path, base));
  if (!res.ok) throw new Error('Could not load ' + path);
  if (!res.body) { const b = await res.arrayBuffer(); onBytes(b.byteLength); return b; }
  const rd = res.body.getReader(), parts = []; let n = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; onBytes(value.length); }
  const out = new Uint8Array(n); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; }
  return out.buffer;
}

// One person in front of the camera.
export class Body {
  constructor() { this.reader = new StrokeReader(); this.side = 1; this.clear(); }
  clear() { this.home = null; this.spots = 0; this.slide = 0; this.grip = 0; this.f = {}; this.z = {}; this.zT = 0.5; this.foot = null; this.size0 = null; this.torso = this.baseX = this.baseY = this.off = null; this.lm = null; this.seen = -1e9; this.jog = 0; this.state = { ok: false }; this.pt = 0; this.kd = this.sy = this.wd = null; this.jogE = 0; this.restX = 0.04; this.real = 0; this.bv = null; this.scan = null; this.reader.reset(); }

  // Smooths each point: steady when you are still, quick when you move fast.
  smooth(i, x, y, v, dt, T) {
    const p = this.f[i];
    if (!p || dt > 0.4) return this.f[i] = { x, y, v, dx: 0, dy: 0 };
    const jump = Math.hypot(x - p.x, y - p.y) / T;
    if (jump > 1.3 && v < 0.6 && (p.miss = (p.miss || 0) + 1) < 4) { p.v = v; return p; }     // a hidden hand that teleports is a guess: ignore it
    p.miss = 0;
    const ax = dt / (dt + 1 / (6.28 * 5)); p.dx += ((x - p.x) / dt - p.dx) * ax; p.dy += ((y - p.y) / dt - p.dy) * ax;
    const cut = 4 + 3 * Math.hypot(p.dx, p.dy) / T, a = dt / (dt + 1 / (6.28 * cut));
    p.x += (x - p.x) * a; p.y += (y - p.y) * a; p.v = v; return p;
  }

  // Depth of every joint, in torso lengths, from the 3D estimate. Noisier than the picture, so it is smoothed more.
  depth(w, dt) {
    if (!w) return; const d = (a, b) => Math.hypot(...[0, 1, 2].map(k => (w[a[0]][k] + w[a[1]][k] - w[b[0]][k] - w[b[1]][k]) / 2)), T = d([11, 12], [23, 24]); if (T > 0.2) this.zT += (T - this.zT) * 0.05;
    for (const i of USED) { const v = w[i][2] / this.zT, p = this.z[i]; if (!p || dt > 0.4) { this.z[i] = { z: v, d: 0 }; continue; } p.d += ((v - p.z) / dt - p.d) * (dt / (dt + 0.045)); const cut = i > 24 ? 0.7 + 0.7 * Math.abs(p.d) : 1.6 + 1.5 * Math.abs(p.d); p.z += (v - p.z) * (dt / (dt + 1 / (6.28 * cut))); }
  }
  // The whole body at this very moment: the last reading carried forward by how fast each joint is moving.
  pose(now) {
    if (!this.state.ok || !this.z[11]) return null; const T = this.torso, F = this.f, age = clamp(now - this.pt, 0, 0.13) * 0.92, J = {}, go = v => { const u = clamp((v - 0.3) / 1.1, 0, 1); return u * u * (3 - 2 * u); },   // only real movement is carried forward, never the tremble of standing still
      at = i => { const p = F[i], c = 0.5 * T, k = age * go(Math.hypot(p.dx, p.dy) / T); return [p.x + clamp(p.dx * k, -c, c), p.y + clamp(p.dy * k, -c, c)]; };
    const a = at(23), b = at(24), hx = (a[0] + b[0]) / 2, hy = (a[1] + b[1]) / 2;
    for (const i of USED) { const q = at(i), z = this.z[i]; J[i] = [(q[0] - hx) / T, (q[1] - hy) / T, z.z + clamp(z.d * age * go(Math.abs(z.d) * 0.7), -0.3, 0.3)]; }
    J.legs = Math.min(F[25].v, F[26].v) > 0.45 && Math.min(F[27].v, F[28].v) > 0.35 && Math.min(F[27].y, F[28].y) > -0.02; J.crouch = this.state.crouch;
    const e = [0, 1, 2].map(k => (J[7][k] + J[8][k]) / 2), n = [J[0][0] - e[0], J[0][1] - e[1] + 0.06, J[0][2] - e[2]], nl = Math.hypot(...n) || 1; J.face = n.map(v => v / nl);
    J.toe = {}; for (const [K, h, t] of [['L', 27, 31], ['R', 28, 32]]) if (Math.min(F[h].v, F[t].v) > 0.4) J.toe[K] = [J[t][0] - J[h][0], 0, J[t][2] - J[h][2]];
    // moving about: side to side from the picture, forwards from how big you look, jumps from your feet
    const low = Math.min(F[27].y, F[28].y); this.foot ??= low; this.foot += (low - this.foot) * (low < this.foot ? 0.2 : 0.004); this.size0 ??= T; this.size0 += (T - this.size0) * 0.002;
    const fwd = T / this.size0 - 1; J.jump = J.legs ? clamp(((low - this.foot) / T - 0.14) * 0.55, 0, 0.6) : 0; J.root = [clamp((hx - this.baseX) / T * 0.5, -0.8, 0.8), -clamp(Math.sign(fwd) * Math.max(0, Math.abs(fwd) - 0.05) * 2.2, -0.5, 0.7)];
    J.top = this.grip || 0; J.near = this.near; J.real = this.real; const v = this.bv; if (v && this.real > 0.02) { const r = clamp(v.w * age * go(Math.abs(v.w) * 0.8), -1.1, 1.1), c = Math.cos(r), s = Math.sin(r); J.bat = [v.x * c - v.y * s, v.x * s + v.y * c, Math.sqrt(Math.max(0, 1 - clamp(v.n * 1.06, 0.35, 1) ** 2))]; }
    return J;
  }

  // raw: 33 landmarks. a: picture width / height. Everything is mirrored, so your right is the right of the screen.
  // The real bat, as seen by the bat tracker: direction on the mirrored screen, and how much it leans at the camera.
  follow(b, dt) {
    const sure = b?.c > 0.3, want = sure ? 1 : 0; this.real += (want - this.real) * (1 - Math.exp(-dt / (sure ? 0.05 : 0.25))); if (!sure) return;
    const x = -Math.cos(b.a), y = -Math.sin(b.a), v = this.bv;
    if (!v || dt > 0.3) { this.bv = { x, y, w: 0, n: b.len }; return; }
    const d = Math.atan2(v.x * y - v.y * x, v.x * x + v.y * y); const w = clamp(d / dt, -30, 30); v.w += (w - v.w) * 0.6; const k = dt / (dt + 1 / (6.28 * (5 + 2.4 * Math.abs(v.w)))), r = d * k, c = Math.cos(r), s = Math.sin(r), X = v.x * c - v.y * s; v.y = v.x * s + v.y * c; v.x = X; v.n += (b.len - v.n) * 0.25;
  }
  update(raw, t, a, bat, world) {
    // Left and right can get mixed up. A nose in front of the ears means you face the camera, so your left must be on its left;
    // someone who really has turned away (a hook, or a very side-on stance) is left as they are.
    const turned = (raw[12][0] - raw[11][0]) * 1.5 + (raw[24][0] - raw[23][0]), wide = Math.abs(raw[11][1] + raw[12][1] - raw[23][1] - raw[24][1]) / 2 / a;
    const nose = world ? world[0][2] - (world[7][2] + world[8][2]) / 2 : -1; if (turned > wide * 0.35 && nose < 0.015) { const sw = l => { const o = l.slice(); for (const [p, q] of PAIRS) { o[p] = l[q]; o[q] = l[p]; } return o; }; raw = sw(raw); if (world) world = sw(world).map(p => [p[0], p[1], p[2]]); }
    const dt = clamp(t - this.pt, 0.004, 1), T0 = this.torso || 0.3; this.pt = t; this.lm = raw;
    for (const i of USED) this.smooth(i, (1 - raw[i][0]) * a, 1 - raw[i][1], raw[i][3], dt, T0);
    this.depth(world, dt);
    const P = i => this.f[i], sl = P(11), sr = P(12), wl = P(15), wr = P(16), el = P(13), er = P(14), hl = P(23), hr = P(24), no = P(0);
    if (Math.max(sl.v, sr.v) < SEEN) return this.state = { ok: false };
    if (bat && bat.c != null) this.follow(bat, dt); else if (this.real) this.follow(null, dt); this.scan = bat?.scan != null ? bat : null;
    const S = { x: (sl.x + sr.x) / 2, y: (sl.y + sr.y) / 2 }, H = { x: (hl.x + hr.x) / 2, y: (hl.y + hr.y) / 2 }, sw = Math.hypot(sl.x - sr.x, sl.y - sr.y), hipV = Math.max(hl.v, hr.v);
    let torso = hipV > 0.25 ? Math.hypot(S.x - H.x, S.y - H.y) : sw * 1.35; torso = Math.max(torso, sw * 0.9, 0.05);
    const T = this.torso = this.torso ? this.torso + (torso - this.torso) * 0.08 : torso;       // steady scale through a crouch

    // Grip point. Each wrist remembers where the grip sits relative to it, so losing one hand doesn't move the bat.
    const near = Math.hypot(wl.x - wr.x, wl.y - wr.y) / T, both = wl.v > SEEN && wr.v > SEEN; this.near = (this.near ?? near) + (near - (this.near ?? near)) * 0.4;
    // Which hand is on top of the handle? Read along the bat if it is seen, otherwise by height while you wait. + is your left hand.
    if (both && near < 0.6) { const g = this.bv && this.real > 0.6 ? ((wr.x - wl.x) * this.bv.x + (wr.y - wl.y) * this.bv.y) / T : this.reader.speed < 0.5 && S.y - wl.y > 0.5 * T ? (wl.y - wr.y) / T : 0; if (Math.abs(g) > 0.035) this.grip = (this.grip || 0) + (Math.sign(g) - (this.grip || 0)) * 0.03; }
    const mid = { x: (wl.x + wr.x) / 2, y: (wl.y + wr.y) / 2 }; this.off ||= { l: [0, 0], r: [0, 0] };
    if (both && near < 0.9) { const k = 0.25; for (const [n, w] of [['l', wl], ['r', wr]]) { this.off[n][0] += (mid.x - w.x - this.off[n][0]) * k; this.off[n][1] += (mid.y - w.y - this.off[n][1]) * k; } }
    const a1 = Math.max(0.02, wl.v - 0.2) ** 2, a2 = Math.max(0.02, wr.v - 0.2) ** 2, k = a1 + a2, o = this.off;
    const W = { x: ((wl.x + o.l[0]) * a1 + (wr.x + o.r[0]) * a2) / k, y: ((wl.y + o.l[1]) * a1 + (wr.y + o.r[1]) * a2) / k };
    const El = { x: (el.x * a1 + er.x * a2) / k, y: (el.y * a1 + er.y * a2) / k };

    if (this.baseY == null || Math.abs(this.baseY - S.y) / T > 1.4) this.baseY = S.y;
    // Your usual spot, learned at the start and followed very slowly, so a step across stays a step across.
    this.home ??= S.x; if (Math.abs(this.home - S.x) / T > 2.2) this.home = S.x; this.home += (S.x - this.home) * (this.spots = (this.spots || 0) + 1, this.spots < 40 ? .1 : .0015); { const m = (S.x - this.home) / T * .5; this.slide = Math.sign(m) * clamp(Math.abs(m) - .05, 0, .55); }
    const crouch = (this.baseY - S.y) / T; this.baseY += (S.y - this.baseY) * (crouch < 0 ? 0.12 : 0.006);
    if (this.baseX == null || Math.abs(this.baseX - S.x) / T > 1.6) this.baseX = S.x; this.baseX += (S.x - this.baseX) * 0.01;

    // Running on the spot: knees pump, shoulders bob, arms swing.
    const kl = P(25), kr = P(26), kv = Math.min(kl.v, kr.v), kd = (kl.y - kr.y) / T, sy = S.y / T, wd = near > 0.3 ? (wl.y - wr.y) / T : 0, a7 = P(27), a8 = P(28), av = Math.min(a7.v, a8.v), ad = (a7.y - a8.y) / T;   // hands that stay together are holding a bat, not running
    if (this.kd != null && dt < 0.4) {
      const arms = Math.min(Math.abs(wd - this.wd) / dt, 5) * 0.3, bob = Math.abs(sy - this.sy) / dt;
      const knees = kv > 0.3 ? Math.abs(kd - this.kd) / dt * 1.3 : 0, feet = av > 0.3 ? Math.abs(ad - this.ad) / dt * 0.7 : 0;
      const e = arms + (kv > 0.3 ? Math.min(Math.max(knees, feet), 4) : bob * 1.6);
      this.jogE = (this.jogE || 0) + (e - (this.jogE || 0)) * (1 - Math.exp(-dt / 0.22)); this.jog = clamp((this.jogE - 0.55) / 1.5, 0, 1);
    }
    this.kd = kd; this.sy = sy; this.wd = wd; this.ad = ad;

    const fx = W.x - El.x, fy = W.y - El.y, fl = Math.hypot(fx, fy) || 1, s = this.side;
    // Where your hands rest is the middle of your stance, whichever way you stand or are seen by the camera.
    let hx = s * (W.x - S.x) / T; const hy = (W.y - S.y) / T;
    if (this.reader.speed < 0.8 && hy < -0.5 && Math.abs(hx) < 0.6) this.restX += (hx - this.restX) * (1 - Math.exp(-dt / 0.5));
    hx -= clamp(this.restX - 0.04, -0.3, 0.3) * 0.75;
    const al = P(27), ar = P(28), legs = Math.min(al.v, ar.v) > 0.4;
    const v = this.bv, R = v ? this.real : 0; let dx = s * fx / fl, dy = fy / fl, dz = 0;
    if (R > 0.02) { dx += (s * v.x - dx) * R; dy += (v.y - dy) * R; const q = Math.hypot(dx, dy) || 1; dx /= q; dy /= q; dz = -Math.sqrt(Math.max(0, 1 - clamp(v.n * 1.06, 0.35, 1) ** 2)); }
    return this.state = {
      slide: s * this.slide, real: R, fz: dz, spin: R > 0.4 ? s * v.w : 0, ok: Math.max(wl.v, wr.v) > SEEN, t, x: hx, y: hy, cx: S.x, cy: S.y,
      crouch: clamp(crouch, 0, 1), lean: clamp(s * (S.x - this.baseX) / T, -1, 1), fx: dx, fy: dy,
      tilt: clamp(s * (sl.x < sr.x ? sl.y - sr.y : sr.y - sl.y) / Math.max(sw, T * 0.35), -0.6, 0.6),   // + = off-side shoulder lower
      turn: Math.acos(clamp(sw / T / 0.74, 0, 1)), bend: clamp((S.x - H.x) * s / T, -0.6, 0.6),
      feet: legs ? [[s * (Math.min(al.x, ar.x) - H.x) / T, al.x < ar.x ? al.y : ar.y], [s * (Math.max(al.x, ar.x) - H.x) / T, al.x < ar.x ? ar.y : al.y]].map(q => [q[0], (q[1] - Math.min(al.y, ar.y)) / T]) : null,
      together: near < 0.6, armsUp: both && wl.y > no.y + 0.1 * T && wr.y > no.y + 0.1 * T,
      size: T, headroom: 1 - no.y, hipsIn: hipV > 0.4 && H.y > 0.01, fx0: S.x / a, inFrame: S.x > 0.1 * a && S.x < 0.9 * a,
    };
  }
}

export class Tracker {
  constructor(video) {
    this.video = video; this.live = this.busy = this.ready = false; this.fps = 0; this.ms = 0; this.work = 0; this.people = 1;
    this.bodies = [new Body(), new Body()]; this.onPose = null; this.count = 0; this.files = {};
    this.cv = document.createElement('canvas'); this.cx = this.cv.getContext('2d');
  }
  active() { return this.bodies.slice(0, this.people); }

  // quality: 'fast' | 'precise'
  async loadModel(quality, onProgress) {
    if (this.ready && this.quality === quality) { this.worker.postMessage({ type: 'people', people: this.people }); return; }
    const [path, size] = MODELS[quality], W = 'lib/mediapipe/wasm/vision_wasm_internal.wasm', total = size + (this.files.wasm ? 0 : 9574032); let got = 0;
    const add = n => { got += n; onProgress?.(Math.min(0.97, got / total)); };
    const [model, wasm] = await Promise.all([download(path, add), this.files.wasm || download(W, add).then(b => URL.createObjectURL(new Blob([b], { type: 'application/wasm' })))]);
    this.files.wasm = wasm; this.ready = false;
    await new Promise((ok, no) => {
      const w = this.worker ||= new Worker(new URL('pose-worker.js', import.meta.url));
      w.onerror = e => no(new Error(e.message || 'Tracking could not start'));
      w.onmessage = e => {
        const m = e.data;
        if (m.type === 'ready') { this.delegate = m.delegate; this.ready = true; this.busy = false; ok(); }
        else if (m.type === 'fail') no(new Error(m.message));
        else if (m.type === 'pose') this.receive(m);
      };
      w.postMessage({ type: 'init', model, wasm, people: this.people, loader: new URL('lib/mediapipe/wasm/vision_wasm_internal.js', base).href, delegate: new URLSearchParams(location.search).get('delegate') || undefined });
    });
    this.quality = quality; this.slow = 0; onProgress?.(1);
  }

  async openCamera() {
    if (!navigator.mediaDevices?.getUserMedia) { const e = new Error('no camera api'); e.name = 'Unsupported'; throw e; }
    const wide = this.people > 1;
    this.stream = await navigator.mediaDevices.getUserMedia({
      audio: false, video: { facingMode: 'user', width: { ideal: wide ? 1280 : 960 }, height: { ideal: wide ? 720 : 540 }, frameRate: { ideal: 60, min: 15 } }
    }).catch(e => {
      if (e.name === 'OverconstrainedError') return navigator.mediaDevices.getUserMedia({ audio: false, video: true });
      throw e;
    });
    this.video.srcObject = this.stream; this.video.muted = true; this.video.playsInline = true;
    await this.video.play(); this.bodies.forEach(b => b.clear());
    this.live = true; this.loop();
  }
  // mode: 'off' | 'scan' | 'on'
  bat(mode, models) { this.batMode = mode; this.worker?.postMessage({ type: 'bat', mode, models }); this.bodies.forEach(b => { b.scan = null; b.real = 0; b.bv = null; }); }
  close() { this.live = false; this.stream?.getTracks().forEach(t => t.stop()); this.stream = null; this.video.srcObject = null; this.bodies.forEach(b => b.clear()); }

  loop() {
    if (!this.live) return;
    const next = () => this.loop();
    if (this.video.requestVideoFrameCallback) this.video.requestVideoFrameCallback(next); else requestAnimationFrame(next);
    this.fresh = performance.now(); this.send();
  }
  // The newest frame goes out the moment the worker is free, so nothing queues up and nothing waits.
  send() {
    if (!this.live || !this.ready || this.busy || !this.fresh || this.video.readyState < 2) return;
    const vw = this.video.videoWidth, vh = this.video.videoHeight; if (!vw) return;
    const s = Math.min(1, (this.people > 1 ? 540 : 480) / Math.min(vw, vh)), w = Math.round(vw * s), h = Math.round(vh * s);
    if (this.cv.width !== w || this.cv.height !== h) { this.cv.width = w; this.cv.height = h; }
    this.cx.drawImage(this.video, 0, 0, w, h);
    this.busy = true; const t = this.fresh; this.fresh = 0; this.rec?.shot(this.cv, t / 1000);
    createImageBitmap(this.cv).then(b => this.worker.postMessage({ type: 'frame', t, bitmap: b }, [b])).catch(() => { this.busy = false; });
  }

  receive(m) {
    this.busy = false; const now = performance.now();
    if (this.prev) this.fps += (1000 / Math.max(5, m.t - this.prev) - this.fps) * 0.1; this.prev = m.t;
    this.ms += (now - m.t - this.ms) * 0.1; this.work += (m.ms - this.work) * 0.1;
    const a = this.video.videoWidth / this.video.videoHeight || 4 / 3, t = m.t / 1000, B = this.active();
    const who = this.assign(m.people, a);
    B.forEach((b, i) => {
      if (who[i]) { b.update(who[i], t, a, m.bats?.[m.people.indexOf(who[i])], m.world?.[m.people.indexOf(who[i])]); if (b.state.ok) b.seen = now; } else if (now - b.seen > 400) { b.state = { ok: false }; b.lm = null; b.jog *= 0.8; }
      if (who[i]) this.onPose?.(b, i);
    });
    this.rec?.pose(B, t, a); this.count = who.filter(Boolean).length;
    // The precise model is too slow for this device: fall back to the fast one.
    if (this.quality === 'precise' && !this.locked) { this.slow = this.work > 52 ? this.slow + 1 : 0; if (this.slow > 45) { this.slow = -1e9; this.loadModel('fast').catch(() => {}); } }
    this.send();
  }

  // Player 1 is whoever stands on the left of the screen, player 2 on the right.
  assign(people, a) {
    const c = people.map(l => { const x = (1 - (l[11][0] + l[12][0]) / 2) * a, y = 1 - (l[11][1] + l[12][1]) / 2, T = Math.max(0.05, Math.hypot((l[11][0] + l[12][0] - l[23][0] - l[24][0]) / 2 * a, (l[11][1] + l[12][1] - l[23][1] - l[24][1]) / 2)); return { l, x, y, T, v: Math.max(l[11][3], l[12][3]) }; }).filter(p => p.v > SEEN).sort((p, q) => q.T - p.T);
    const one = []; for (const p of c) if (!one.some(q => Math.hypot(p.x - q.x, p.y - q.y) < 0.45 * q.T)) one.push(p);   // same person found twice
    const B = this.bodies, far = (b, p) => b.state.cx == null ? 1e3 : Math.hypot(b.state.cx - p.x, b.state.cy - p.y);
    if (this.people < 2) { const b = B[0], best = one.sort((p, q) => (far(b, p) - p.T) - (far(b, q) - q.T))[0]; return [best?.l]; }
    if (one.length > 1) { const [p, q] = one.slice(0, 2).sort((u, v) => u.x - v.x); return [p.l, q.l]; }
    if (!one.length) return [];
    const p = one[0], f0 = far(B[0], p), f1 = far(B[1], p); return f0 === f1 ? (p.x < a / 2 ? [p.l] : [null, p.l]) : f0 < f1 ? [p.l] : [null, p.l];
  }

  // Skeletons over the mirrored picture. look: per body {name, colour, bat, trail}
  draw(ctx, w, h, look, close, whole) {
    const v = this.video; if (!v.videoWidth) return;
    const B = this.active(), a = v.videoWidth / v.videoHeight; let s = Math.max(w / v.videoWidth, h / v.videoHeight), fx = 0.5, fy = 0.5;
    if (whole && Math.max(a * h / w, w / h / a) > 1.35) { s = Math.min(w / v.videoWidth, h / v.videoHeight); ctx.fillStyle = '#0a2a20'; ctx.fillRect(0, 0, w, h); fy = 0.5; }   // show the full picture rather than cutting someone off
    if (close) {                                         // zoom the small picture in on the players
      const on = B.filter(b => b.lm && b.torso);
      if (on.length) {
        const xs = on.map(b => 1 - b.state.cx / a), ys = on.map(b => 1 - b.state.cy), T = Math.max(...on.map(b => b.torso)), span = (Math.max(...xs) - Math.min(...xs)) * v.videoWidth + T * v.videoHeight * 2.6;
        const tx = (Math.max(...xs) + Math.min(...xs)) / 2, ty = ys.reduce((p, q) => p + q, 0) / ys.length + T * 0.4, z = Math.max(s, Math.min(h * (look?.some(l => l?.guide) ? 0.2 : 0.26) / (T * v.videoHeight), w / span));
        if (isFinite(tx + ty + z)) { const c = this.crop ||= { x: tx, y: ty, z }; c.x += (tx - c.x) * 0.06; c.y += (ty - c.y) * 0.06; c.z += (z - c.z) * 0.06; }
      }
      if (this.crop) { fx = this.crop.x; fy = this.crop.y; s = Math.max(s, this.crop.z); }
    }
    const dw = v.videoWidth * s, dh = v.videoHeight * s, ox = dw < w ? (w - dw) / 2 : Math.min(0, Math.max(w - dw, w / 2 - fx * dw)), oy = dh < h - 1 ? (h - dh) * 0.3 : Math.min(0, Math.max(h - dh, h / 2 - fy * dh));
    ctx.save(); ctx.translate(w, 0); ctx.scale(-1, 1); ctx.drawImage(v, ox, oy, dw, dh); ctx.restore();
    ctx.lineCap = ctx.lineJoin = 'round';
    B.forEach((b, i) => { if (b.lm && b.f[11]) this.person(ctx, b, look?.[i] || {}, i, p => [w - ox - dw + p.x / a * dw, oy + (1 - p.y) * dh], w, h, dh); });
  }
  // the red swing line, with a ghost of the bat moving along it
  guide(ctx, S, T, side, G, lw) {
    const P = G.pts, tall = Math.min(1, (S[1] - lw * 5) / (Math.max(...P.map(p => p.b[1])) * T || 1)), X = q => [S[0] + side * q[0] * T * .88, S[1] - (q[1] > 0 ? q[1] * Math.max(.45, tall) : q[1] * .94) * T], n = P.length, stroke = (f, w, a, z) => { ctx.strokeStyle = f; ctx.lineWidth = w; ctx.beginPath(); for (let i = a; i <= z; i++) ctx.lineTo(...X(P[i].b)); ctx.stroke(); }; let k = 0; while (k < n - 1 && P[k].t < G.t) k++;
    stroke('rgba(20,8,6,.5)', lw * 2.6, 0, n - 1); stroke('rgba(255,70,45,.55)', lw * 1.5, 0, n - 1);
    const e = X(P[n - 1].b), p = X(P[n - 4].b), a = Math.atan2(e[1] - p[1], e[0] - p[0]); ctx.fillStyle = '#ff3b22'; ctx.save(); ctx.translate(...e); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(lw * 4, 0); ctx.lineTo(-lw * 2, -lw * 3); ctx.lineTo(-lw * 2, lw * 3); ctx.fill(); ctx.restore();
    const m = X(P[n >> 1].b); ctx.strokeStyle = '#fff'; ctx.lineWidth = lw * .9; ctx.beginPath(); ctx.arc(m[0], m[1], lw * 3.2, 0, 7); ctx.stroke();                 // where the ball is met
    if (G.t < P[0].t - .06 || G.t > P[n - 1].t + .1) k = G.t > 0 ? n - 1 : 0;
    stroke('#ff2a12', lw * 2.2, Math.max(0, k - 14), k);
    const h = X(P[k].h), t = X(P[k].b), d = Math.hypot(t[0] - h[0], t[1] - h[1]) || 1, ux = (t[0] - h[0]) / d, uy = (t[1] - h[1]) / d, w = Math.max(lw * 1.6, T * .085); ctx.fillStyle = 'rgba(255,236,196,.72)'; ctx.strokeStyle = '#ff2a12'; ctx.lineWidth = lw * .8;
    ctx.beginPath(); for (const [u, v] of [[.3, -1], [1, -1], [1, 1], [.3, 1]]) ctx.lineTo(h[0] + ux * d * u - uy * w * v, h[1] + uy * d * u + ux * w * v); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.lineWidth = lw * 1.4; ctx.beginPath(); ctx.moveTo(...h); ctx.lineTo(h[0] + ux * d * .3, h[1] + uy * d * .3); ctx.stroke();
  }
  person(ctx, b, L, i, at, w, h, dh) {
    const lw = Math.max(2.5, Math.min(w * 0.012, h * 0.013)), P = k => at(b.f[k]), T = b.torso * dh, col = L.colour || '#fff';
    for (const [c, k] of [['rgba(10,24,18,.55)', 1.9], [col, 1]]) {
      ctx.strokeStyle = c; ctx.lineWidth = lw * k;
      for (const [p, q] of LINKS) { if (b.f[p].v < 0.3 || b.f[q].v < 0.3) continue; const u = P(p), z = P(q); ctx.beginPath(); ctx.moveTo(...u); ctx.lineTo(...z); ctx.stroke(); }
    }
    const S = at({ x: (b.f[11].x + b.f[12].x) / 2, y: (b.f[11].y + b.f[12].y) / 2 }), st = b.state;
    if (L.guide) this.guide(ctx, S, T, b.side, L.guide, lw);
    if (L.phone && st.ok) { const d = L.phone.d, X = S[0] + b.side * st.x * T, Y = S[1] - st.y * T, seg = (f, w, u, v) => { ctx.strokeStyle = f; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(X + b.side * d[0] * T * u, Y - d[1] * T * u); ctx.lineTo(X + b.side * d[0] * T * v, Y - d[1] * T * v); ctx.stroke(); }; seg('#1f9d55', lw * 1.6, 0, .4); seg('#13261e', lw * 4.4, .4, 1.5); seg('#ffd76a', lw * 3.2, .4, 1.5); }
    const q = b.scan;
    if (q && q.len) {                                    // the bat being scanned, outlined
      const G = at({ x: (1 - q.x) * (this.video.videoWidth / this.video.videoHeight), y: 1 - q.y }), c = -Math.cos(q.a), s = Math.sin(q.a), t = q.T * dh, u = q.hw * 1.25 * t; ctx.strokeStyle = q.found ? '#7dff5a' : '#ffffff88'; ctx.lineWidth = lw * 1.3; ctx.beginPath();
      for (const [r, l] of [[.3, -1], [q.len + .03, -1], [q.len + .03, 1], [.3, 1]]) ctx.lineTo(G[0] + c * r * t - s * l * u, G[1] + s * r * t + c * l * u); ctx.closePath(); if (q.found || q.done) ctx.stroke();
    } else if (st.ok && L.bat && st.real > 0.4) {        // your real bat, being followed
      const X = S[0] + b.side * st.x * T, Y = S[1] - st.y * T, n = 1.45 * Math.sqrt(1 - st.fz * st.fz); ctx.strokeStyle = '#ffc933'; ctx.lineWidth = lw * 1.5; ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(X + b.side * st.fx * T * n, Y - st.fy * T * n); ctx.stroke(); ctx.fillStyle = '#e03a1a'; ctx.beginPath(); ctx.arc(X + b.side * st.fx * T * n, Y - st.fy * T * n, lw * 1.8, 0, 7); ctx.fill();
    } else if (st.ok && L.bat) {                         // a bat in your hands
      const X = S[0] + b.side * st.x * T, Y = S[1] - st.y * T, bx = b.side * st.fx, by = -st.fy;
      ctx.strokeStyle = '#7a4a22'; ctx.lineWidth = lw * 2.4; ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(X + bx * T * .35, Y + by * T * .35); ctx.stroke();
      ctx.strokeStyle = '#f0d39a'; ctx.lineWidth = lw * 5; ctx.beginPath(); ctx.moveTo(X + bx * T * .45, Y + by * T * .45); ctx.lineTo(X + bx * T * 1.15, Y + by * T * 1.15); ctx.stroke();
    }
    const tr = L.trail;
    if (tr?.length > 1) { ctx.strokeStyle = '#ff4b2b'; for (let j = 1; j < tr.length; j++) { ctx.globalAlpha = j / tr.length; ctx.lineWidth = lw * (0.8 + 2.4 * j / tr.length); ctx.beginPath(); ctx.moveTo(S[0] + b.side * tr[j - 1].x * T, S[1] - tr[j - 1].y * T); ctx.lineTo(S[0] + b.side * tr[j].x * T, S[1] - tr[j].y * T); ctx.stroke(); } ctx.globalAlpha = 1; }
    if (L.name) {
      const fs = Math.max(15, Math.min(h * 0.075, w * 0.06)), n = at(b.f[0]); ctx.font = `700 ${fs}px Teko,sans-serif`; ctx.textAlign = 'center'; const tw = ctx.measureText(L.name).width + fs * 0.8, y = Math.max(fs * 0.7, n[1] - T * 0.55), x = Math.max(tw / 2 + 3, Math.min(w - tw / 2 - 3, n[0]));
      ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(x - tw / 2, y - fs * 0.62, tw, fs * 1.12, fs * 0.2); ctx.fill(); ctx.fillStyle = L.ink || '#13261e'; ctx.fillText(L.name, x, y + fs * 0.3);
    }
  }
}
