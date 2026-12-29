// 2D characters: cut-outs of the character sheets on a jointed skeleton.
import { pose, blend, REST } from './poses.js';
const D = Math.PI / 180, RIG = { d: null, img: {}, faces: null, req: {} };
export async function initRigs(json, faces, loader) { RIG.d = json; RIG.faces = faces; RIG.load = loader; RIG.img.faces = await loader('assets/c2/aman_faces.webp'); }
export function need(id) { if (RIG.img[id] || RIG.req[id] || !RIG.d[id]) return RIG.req[id]; return RIG.req[id] = RIG.load('assets/c2/' + id + '.webp').then(i => { RIG.img[id] = i; }); }
export const ready = id => !!RIG.img[id];
export const rigOf = id => RIG.d[id];
const LOCO = new Set(['walk', 'run', 'jump', 'djump', 'fall', 'land', 'slide', 'crouch', 'sneak', 'roll', 'rope', 'wall', 'hang', 'swim', 'tread', 'dive', 'dig', 'atk1', 'atk2', 'atk3', 'kick', 'throw', 'shoot', 'block', 'dodge', 'push', 'pull', 'hold', 'sit', 'ride', 'fly', 'drum', 'point']);
/** States where the feet stay planted: the body is lowered until the lower foot touches the ground. */
const GROUND = new Set(['idle', 'hero', 'walk', 'run', 'land', 'crouch', 'sneak', 'dig', 'atk1', 'atk2', 'kick', 'throw', 'shoot', 'block', 'push', 'pull', 'hold', 'drum', 'talk', 'wave', 'point', 'think', 'laugh', 'cry', 'dance', 'shrug', 'facepalm', 'victory', 'hurt']);
/** Faces Aman pulls for a state when the script does not name one. */
const FACE = { celebrate: 'laugh', dance: 'laugh', victory: 'det', cry: 'sad', shock: 'surp', panic: 'surp', laugh: 'laugh', hurt: 'surp', faint: 'surp', fall: 0, think: 'conf', facepalm: 'sad', hero: 'conf', wave: 'happy', talk: 'happy', stuck: 'surp', spin: 'surp', shrug: 'sad' };
export class Puppet {
  constructor(id, o = {}) { this.id = id; this.rig = id; this.cur = { ...REST }; this.state = 'idle'; this.t = Math.random() * 3; this.flair = o.flair ?? .5; this.style = o.style ?? 0; this.face = null; this.need(); this.prop = o.prop || null; this.flash = 0; this.gy = 0; }
  need() { if (this.id === 'aman') { need('aman_side'); need('aman_front'); need('aman_back'); } else need(this.id); }
  set(s, reset) { if (this.state !== s || reset) { this.state = s; this.t = 0; } }
  update(dt, sp = 1) { this.t += dt; this.sp = sp; const p = pose(this.state, this.t, sp, { flair: this.flair, style: this.style }); const fast = p.r > 180 || this.state === 'roll' || this.state === 'djump' || this.state === 'dodge' || this.state === 'spin'; blend(this.cur, p, Math.min(1, dt * (fast ? 60 : 19))); if (fast) this.cur.r = p.r; }
  /** Draw with the feet at (x, y). h = body height in pixels, dir = 1 right, -1 left. */
  draw(c, x, y, h, dir = 1, al = 1) {
    let id = this.id, st = this.state; if (id === 'aman') id = st === 'climb' ? 'aman_back' : LOCO.has(st) && !this.front ? 'aman_side' : 'aman_front';
    const g = RIG.d[id], im = RIG.img[id]; if (!g || !im) { c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(x, y - h * .4, h * .14, h * .38, 0, 0, 7); c.fill(); return; }
    const p = this.cur, k = h / g.h; let py = p.y; if (GROUND.has(st)) { const m = g.side ? 1 : .8, hp = g.side ? g.hip : g.hipL, kn = g.side ? g.kn : g.knL, ft = g.side ? g.ft : g.ftL, a = kn[1] - hp[1], b = ft[1] - kn[1], lo = Math.max(a * Math.cos(p.nh * m * D) + b * Math.cos((p.nh + p.nk) * m * D), a * Math.cos(p.fh * m * D) + b * Math.cos((p.fh + p.fk) * m * D)); py = Math.max(0, p.y) - (a + b - lo) / g.h; } this.gy += (py - this.gy) * .5; if (Math.abs(this.gy - py) > .3) this.gy = py; py = this.gy; c.save(); if (al !== 1) c.globalAlpha *= al; this.J = { r: p.r, x: p.x, y: py }; c.translate(x + p.x * h * dir, y - py * h); c.scale(dir * k * p.sx, k * p.sy);
    // turn around the middle of the body, not the feet
    if (p.r) { const m = -g.h * .42; c.translate(0, m); c.rotate(p.r * D); c.translate(0, -m); }
    c.translate(-(g.side ? g.hip[0] : g.hip[0]), -g.foot[1]); this.last = { id, k }; if (g.side) this.side(c, g, im, p); else this.frontal(c, g, im, p, id); c.restore();
  }
  part(c, g, im, n, jx, jy, a, sc = 1) { const q = g.parts[n]; if (!q) return; c.save(); c.translate(jx, jy); c.rotate(-a * D); if (sc !== 1) c.scale(sc, sc); c.drawImage(im, q[0], q[1], q[2], q[3], -q[4], -q[5], q[2], q[3]); c.restore(); }
  /** Limb of two parts. ax,ay joint; r = rest angles; a,b pose angles */
  limb(c, g, im, A, B, j, e, a, b, rest, pr) { const w = Math.min(1, Math.abs(a) / 80), a1 = a - rest[0] * w, b1 = b - rest[1] * Math.min(1, Math.abs(b) / 60), q = g.parts[A]; c.save(); c.translate(j[0], j[1]); c.rotate(-a1 * D); if (!pr || pr !== 'over') { c.drawImage(im, q[0], q[1], q[2], q[3], -q[4], -q[5], q[2], q[3]); } c.translate(e[0] - j[0], e[1] - j[1]); c.rotate(-b1 * D); if (typeof pr === 'function') pr(c, g); const z = g.parts[B]; c.drawImage(im, z[0], z[1], z[2], z[3], -z[4], -z[5], z[2], z[3]); c.restore(); }
  tool(c, g, hand, el) { const T = this.prop; if (!T) return; c.save(); c.translate(hand[0] - el[0], hand[1] - el[1]); T(c, g.h); c.restore(); }
  side(c, g, im, p) {
    const T = p.t, H = g.hip, bend = v => { const a = -T * D, dx = v[0] - H[0], dy = v[1] - H[1]; return [H[0] + dx * Math.cos(a) - dy * Math.sin(a), H[1] + dx * Math.sin(a) + dy * Math.cos(a)]; };
    // forward lean is a turn toward the face: positive = clockwise on screen
    const lean = v => { const a = T * D, dx = v[0] - H[0], dy = v[1] - H[1]; return [H[0] + dx * Math.cos(a) - dy * Math.sin(a), H[1] + dx * Math.sin(a) + dy * Math.cos(a)]; };
    const sh = lean(g.sh), nk = lean(g.neck), pk = lean(g.pack), e0 = [g.el[0] - g.sh[0] + sh[0], g.el[1] - g.sh[1] + sh[1]], k0 = g.kn;
    const far = [sh[0] + 9, sh[1] - 2]; c.save(); c.filter = 'none'; this.shade = 1;
    this.limb(c, g, im, 'ua', 'fa', far, [e0[0] + 9, e0[1] - 2], p.fs, p.fe, g.rest.a); this.limb(c, g, im, 'th', 'sh', [H[0] + 7, H[1]], [k0[0] + 7, k0[1]], p.fh, p.fk, g.rest.l); c.restore();
    this.part(c, g, im, 'pack', pk[0], pk[1], -T - p.p); this.limb(c, g, im, 'th', 'sh', H, k0, p.nh, p.nk, g.rest.l);
    this.part(c, g, im, 'torso', nk[0], nk[1], -T); this.head(c, g, im, nk, p.h - T * 0, 'aman_side');
    this.limb(c, g, im, 'ua', 'fa', sh, e0, p.ns, p.ne, g.rest.a, this.prop ? (cc) => this.tool(cc, g, g.ha, g.el) : null);
  }
  frontal(c, g, im, p, id) {
    const T = p.t * .7, H = g.hip, a = T * D, lean = v => { const dx = v[0] - H[0], dy = v[1] - H[1]; return [H[0] + dx * Math.cos(a) - dy * Math.sin(a), H[1] + dx * Math.sin(a) + dy * Math.cos(a)]; }, at = (s, e, L) => [e[0] - s[0] + L[0], e[1] - s[1] + L[1]];
    const sR = lean(g.shR), sL = lean(g.shL), nk = lean(g.neck), R = g.rest, back = id === 'aman_back';
    // Seen from the front, arms that spread do so to both sides
    const sym = this.sym || ['hero', 'celebrate', 'shock', 'panic', 'shrug', 'fall', 'climb', 'hold', 'hang', 'stuck', 'tread', 'cry', 'laugh'].includes(this.state), fs = sym ? -p.ns : p.fs * .8, fe = sym ? -p.ne : p.fe, ns = p.ns, ne = p.ne;
    const nsA = sym ? -Math.abs(ns) : ns, neA = sym ? (this.state === 'hero' ? Math.abs(ne) : -Math.abs(ne)) : ne, fsA = sym ? Math.abs(ns) : fs, feA = sym ? (this.state === 'hero' ? -Math.abs(ne) : Math.abs(ne)) : fe;
    const inn = ['cry', 'laugh'].includes(this.state);
    if (g.parts.uaR) { if (!inn) this.limb(c, g, im, 'uaR', 'faR', sR, at(g.shR, g.elR, sR), fsA, feA, R.aR); this.limb(c, g, im, 'thR', 'shR', g.hipR, g.knR, p.fh * .8, p.fk * .8, R.lR); this.limb(c, g, im, 'thL', 'shL', g.hipL, g.knL, p.nh * .8, p.nk * .8, R.lL); }
    this.part(c, g, im, 'torso', nk[0], nk[1], -T); if (back) this.head(c, g, im, nk, p.h, id); else this.head(c, g, im, nk, p.h, id);
    if (g.parts.uaL) { const pr = this.prop ? (cc) => this.tool(cc, g, g.haL, g.elL) : null; if (inn) { this.limb(c, g, im, 'uaR', 'faR', sR, at(g.shR, g.elR, sR), -28, -112, R.aR); this.limb(c, g, im, 'uaL', 'faL', sL, at(g.shL, g.elL, sL), 28, 112, R.aL, pr); } else this.limb(c, g, im, 'uaL', 'faL', sL, at(g.shL, g.elL, sL), nsA, neA, R.aL, pr); }
  }
  head(c, g, im, nk, a, id) {
    let f = this.face ?? FACE[this.state]; if (this.id !== 'aman' || !f || !RIG.img.faces || id === 'aman_back' || (id === 'aman_side' && !this.face)) { this.part(c, g, im, 'head', nk[0], nk[1], -a); return; }
    const q = RIG.faces[f], r = RIG.d.aman_front, hq = r.parts.head, s = (hq[3] / 250) * .985 * (id === 'aman_side' ? g.h / r.h : 1); c.save(); c.translate(nk[0], nk[1]); c.rotate(a * D); c.scale(s, s); const w = q[2], cx = id === 'aman_side' ? w * .44 : w * (hq[4] / hq[2]); c.drawImage(RIG.img.faces, q[0], q[1], w, q[3], -cx, -hq[5] * (250 / hq[3]) / .985, w, q[3]); c.restore();
  }
}
