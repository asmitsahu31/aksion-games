// 3D characters: the drawings from the character sheets, inflated into rounded bodies on an eleven-bone skeleton.
import * as T from '../../lib/three.module.js';
import { pose, blend, REST } from '../core/poses.js';
const D = Math.PI / 180, DB = { meta: null, bin: null, geo: {}, tex: {}, load: null };
const NAMES = ['hips', 'torso', 'head', 'uaL', 'faL', 'uaR', 'faR', 'thL', 'shL', 'thR', 'shR'];
export function initActors(meta, bin, loader) { DB.meta = meta; DB.bin = bin; DB.load = loader; }
export const has3d = id => !!DB.meta[key(id)];
const key = id => id === 'aman' ? 'aman_front' : id;
function geo(k) {
  if (DB.geo[k]) return DB.geo[k]; const m = DB.meta[k], b = DB.bin; let o = m.off; const n = m.nv, P = new Int16Array(b.slice(o, o + n * 6)); o += n * 6; const U = new Uint16Array(b.slice(o, o + n * 4)); o += n * 4; const W = new Uint8Array(b.slice(o, o + n)); o += n; const B = new Uint8Array(b.slice(o, o + n * 2)); o += n * 2 + (n % 2); const I = new Uint16Array(b.slice(o, o + m.nt * 6));
  const g = new T.BufferGeometry(), p = new Float32Array(n * 3), si = new Uint8Array(n * 4), sw = new Uint8Array(n * 4), uv = new Float32Array(n * 2); for (let i = 0; i < n * 3; i++) p[i] = P[i] / 16000; for (let i = 0; i < n; i++) { uv[i * 2] = U[i * 2] / 65535; uv[i * 2 + 1] = 1 - U[i * 2 + 1] / 65535; si[i * 4] = B[i * 2]; si[i * 4 + 1] = B[i * 2 + 1]; sw[i * 4] = W[i]; sw[i * 4 + 1] = 255 - W[i]; }
  g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(sw, 4, true)); g.setIndex(new T.BufferAttribute(I, 1)); smoothNormals(g, p, I); return DB.geo[k] = g;
}
/** Normals shared between the front and back halves so the rim shades as one round body. */
function smoothNormals(g, p, I) { const n = new Float32Array(p.length), M = new Map(), id = new Uint32Array(p.length / 3); for (let i = 0; i < id.length; i++) { const k = Math.round(p[i * 3] * 4e3) + ',' + Math.round(p[i * 3 + 1] * 4e3) + ',' + Math.round(p[i * 3 + 2] * 4e3); let v = M.get(k); if (v === undefined) M.set(k, v = i); id[i] = v; } for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const v of [I[i], I[i + 1], I[i + 2]]) { const q = id[v] * 3; n[q] += x; n[q + 1] += y; n[q + 2] += z; } } for (let i = 0; i < id.length; i++) { const q = id[i] * 3, l = Math.hypot(n[q], n[q + 1], n[q + 2]) || 1; n[i * 3] = n[q] / (i === id[i] ? 1 : 1); if (i !== id[i]) { n[i * 3] = n[q]; n[i * 3 + 1] = n[q + 1]; n[i * 3 + 2] = n[q + 2]; } } for (let i = 0; i < n.length; i += 3) { const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1; n[i] /= l; n[i + 1] /= l; n[i + 2] /= l; } g.setAttribute('normal', new T.BufferAttribute(n, 3)); }
function mat(k) { if (DB.tex[k]) return DB.tex[k]; const m = new T.MeshLambertMaterial({ color: 0xffffff }); DB.load('assets/c3/' + k + '.webp').then(img => { const t = new T.Texture(img); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 2; t.needsUpdate = true; m.map = t; m.needsUpdate = true; }); return DB.tex[k] = m; }
const inkMat = new T.MeshBasicMaterial({ color: 0x16100f, side: T.BackSide }); inkMat.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normal * .0085;'); };
export class Actor {
  constructor(id, h = 1.7, o = {}) {
    this.id = id; this.h = h; const k = key(id), m = DB.meta[k]; this.m = m; this.root = new T.Group(); this.turn = new T.Group(); this.turn.position.y = h * .42; this.root.add(this.turn); this.body = new T.Group(); this.body.position.y = -h * .42; this.body.scale.setScalar(h); this.turn.add(this.body);
    const B = {}, at = (n, p, v) => { const b = B[n] = new T.Bone(); b.name = n; b.userData.at = v; const q = p ? B[p].userData.at : [0, 0]; b.position.set(v[0] - q[0], v[1] - q[1], 0); (p ? B[p] : this.body).add(b); return b; };
    at('hips', null, m.hip); at('torso', 'hips', m.hip); at('head', 'torso', m.neck); for (const s of 'LR') { at('ua' + s, 'torso', m['sh' + s]); at('fa' + s, 'ua' + s, m['el' + s]); } for (const s of 'LR') { at('th' + s, 'hips', m['hip' + s]); at('sh' + s, 'th' + s, m['kn' + s]); }
    this.B = B; const bones = NAMES.map(n => B[n]); this.skel = new T.Skeleton(bones, bones.map(b => new T.Matrix4().makeTranslation(-b.userData.at[0], -b.userData.at[1], 0)));
    const g = geo(k), M = new T.SkinnedMesh(g, o.mat || mat(k)); M.frustumCulled = false; M.castShadow = true; this.body.add(M); M.bind(this.skel, new T.Matrix4()); this.mesh = M; if (o.ink !== false) { const K = new T.SkinnedMesh(g, inkMat); K.frustumCulled = false; this.body.add(K); K.bind(this.skel, new T.Matrix4()); this.ink = K; }
    if (id === 'aman') { const pg = geo('pack').clone(); pg.deleteAttribute('skinIndex'); pg.deleteAttribute('skinWeight'); const pk = new T.Mesh(pg, mat('pack')); pk.rotation.y = Math.PI; pk.position.set(-m.hip[0], -m.hip[1] + .0, -.125); pk.castShadow = true; B.torso.add(pk); this.pack = pk; if (o.ink !== false) { const pi = new T.Mesh(pg, inkMat); pk.add(pi); this.packInk = pi; } }
    this.hand = new T.Group(); this.hand.position.set(m.haL[0] - m.elL[0], m.haL[1] - m.elL[1], .02); B.faL.add(this.hand); this.back = new T.Group(); B.torso.add(this.back);
    this.cur = { ...REST }; this.state = 'idle'; this.t = Math.random() * 3; this.flair = o.flair ?? .5; this.style = o.style ?? 0; this.rate = 17; this.gy = 0; const l = s => m['hip' + s][1] - m['kn' + s][1]; this.L1 = l('L'); this.L2 = m.knL[1] - .03; this.prop = !!(Math.abs(m.haR[1] - m.shR[1]) < .1);
  }
  set(s, reset) { if (this.state !== s || reset) { this.state = s; this.t = 0; } }
  setInk(v) { if (this.ink) this.ink.visible = v; if (this.packInk) this.packInk.visible = v; }
  update(dt, sp = 1) {
    this.t += dt; const p = pose(this.state, this.t, sp, { flair: this.flair, style: this.style }), st = this.state, fast = p.r > 180 || st === 'roll' || st === 'djump' || st === 'dodge' || st === 'spin', c = blend(this.cur, p, Math.min(1, dt * (fast ? 60 : this.rate))); if (fast) c.r = p.r; const B = this.B, z = c.z * D, pr = this.prop ? .25 : 1;
    this.turn.rotation.x = c.r * D; const gr = GROUND3.has(st); let y = c.y; if (gr) { const lo = Math.max(this.L1 * Math.cos(c.nh * D) + this.L2 * Math.cos((c.nh + c.nk) * D), this.L1 * Math.cos(c.fh * D) + this.L2 * Math.cos((c.fh + c.fk) * D)); y = Math.max(0, c.y) - (this.L1 + this.L2 - lo); } this.gy += (y - this.gy) * Math.min(1, dt * 30); this.turn.position.y = this.h * (.42 + this.gy); this.body.scale.set(this.h * c.sx, this.h * c.sy, this.h * c.sx);
    B.torso.rotation.set(c.t * D, -c.tw * D * .7, 0); B.head.rotation.set((-c.h * .55 - c.t * .6) * -D, c.tw * D * .5, 0); if (this.look) { B.head.rotation.y += this.look; }
    B.uaL.rotation.set(-c.ns * D, 0, -z); B.faL.rotation.set(-c.ne * D, 0, 0); B.uaR.rotation.set(-c.fs * D * pr, 0, z * pr); B.faR.rotation.set(-c.fe * D * pr, 0, 0);
    if (st === 'hero' || st === 'laugh' || st === 'cry' || st === 'think') { B.faL.rotation.set(-c.ne * D * .5, 0, .9); if (st !== 'think') B.faR.rotation.set(-c.fe * D * .5, 0, -.9); }
    B.thL.rotation.x = -c.nh * D; B.shL.rotation.x = -c.nk * D; B.thR.rotation.x = -c.fh * D; B.shR.rotation.x = -c.fk * D; if (this.pack) this.pack.rotation.x = -c.p * D;
  }
  dispose() { this.root.removeFromParent(); this.skel.dispose(); }
}
const GROUND3 = new Set(['idle', 'hero', 'walk', 'run', 'land', 'crouch', 'sneak', 'dig', 'atk1', 'atk2', 'kick', 'throw', 'shoot', 'block', 'push', 'pull', 'hold', 'drum', 'talk', 'wave', 'point', 'think', 'laugh', 'cry', 'dance', 'shrug', 'facepalm', 'victory', 'hurt']);
