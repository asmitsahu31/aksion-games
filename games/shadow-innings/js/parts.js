// The people of both games. One file holds every body part (a real human shape, clothes, hair, pads, hats) on one skeleton;
// a player is a list of parts put together. Body, clothes and hair come from the free MakeHuman set (CC0), the rest is modelled here.
import * as THREE from '../lib/three.module.min.js';
import { BONES, BIND, solve } from './rig.js';
export const PIECES = {}; let HALF = [], loading = null;
const here = p => new URL('../art/' + p, import.meta.url).href;
export const SHEET = { uDet: { value: null }, uDetN: { value: null } };
const sheet = (n, slot) => new Promise(r => new THREE.TextureLoader().load(here(n), t => { t.flipY = false; t.anisotropy = 4; t.colorSpace = THREE.NoColorSpace; SHEET[slot].value = t; r(); }, undefined, () => r()));
export function loadParts(tick = () => {}) {
  return loading ||= Promise.all([sheet('people.webp', 'uDet').then(tick), sheet('people_n.webp', 'uDetN').then(tick), (async () => {
    const q = await fetch(here('people.gz')); if (!q.ok) throw new Error('Could not load the players'); const b = await new Response(q.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), n = new Uint32Array(b, 0, 1)[0], J = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), o = 4 + n; HALF = J.half;
    for (const k in J.parts) { const [nv, ni, p, nn, u, d, i, w, t] = J.parts[k]; PIECES[k] = { nv, ni, p: new Int16Array(b, o + p, nv * 3), n: new Int8Array(b, o + nn, nv * 4), u: new Uint16Array(b, o + u, nv * 2), d: new Uint16Array(b, o + d, nv * 2), i: new Uint8Array(b, o + i, nv * 4), w: new Uint8Array(b, o + w, nv * 4), t: new Uint16Array(b, o + t, ni) }; }
    tick();
  })()]);
}
// fix(name, x, y, z, normal) may move a point (a hat presses the hair down)
const geos = {};
export function compose(list, tag = '', fix) {
  const key = list.join() + tag; if (geos[key]) return geos[key]; let nv = 0, ni = 0; for (const n of list) { nv += PIECES[n].nv; ni += PIECES[n].ni; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3), uv = new Uint16Array(nv * 2), du = new Uint16Array(nv * 2), si = new Uint8Array(nv * 4), sw = new Uint8Array(nv * 4), ix = new (nv > 65535 ? Uint32Array : Uint16Array)(ni), P = [0, 0, 0], N = [0, 0, 0]; let v = 0, t = 0;
  for (const n of list) { const q = PIECES[n]; for (let i = 0; i < q.nv; i++) { for (let a = 0; a < 3; a++) { P[a] = q.p[i * 3 + a] / 16000; N[a] = q.n[i * 4 + a] / 127; col[(v + i) * 3 + a] = q.n[i * 4 + 3] / 127; } fix?.(n, P, N); for (let a = 0; a < 3; a++) { pos[(v + i) * 3 + a] = P[a]; nor[(v + i) * 3 + a] = N[a]; } } uv.set(q.u, v * 2); du.set(q.d, v * 2); si.set(q.i, v * 4); sw.set(q.w, v * 4); for (let i = 0; i < q.ni; i++) ix[t + i] = q.t[i] + v; v += q.nv; t += q.ni; }
  const g = new THREE.BufferGeometry(), A = (k, a, c, norm) => g.setAttribute(k, new THREE.BufferAttribute(a, c, norm)); A('position', pos, 3); A('normal', nor, 3); A('color', col, 3); A('uv', uv, 2, true); A('duv', du, 2, true); A('skinIndex', si, 4); A('skinWeight', sw, 4, true); g.setIndex(new THREE.BufferAttribute(ix, 1)); return geos[key] = g;
}

/* ---------- the skeleton, with a helper joint half way at every shoulder, elbow, hip and knee ---------- */
const frames = () => Object.fromEntries(BONES.map(n => [n, new THREE.Bone()]));
let rest; const atRest = () => rest ||= (() => { const f = frames(); solve(BIND, f); return f; })();
const A = new THREE.Quaternion(), B = new THREE.Quaternion(), P = new THREE.Vector3(), ONE = new THREE.Vector3(1, 1, 1), M = new THREE.Matrix4();
export function skeletonOf(bones, group) {
  const R = atRest(), inv = BONES.map(n => { R[n].updateMatrix(); return R[n].matrix.clone().invert(); }), H = HALF.map(([name, p, c, b, l]) => { const o = new THREE.Bone(), L = new THREE.Vector3(...l), J = L.clone().applyQuaternion(R[BONES[b]].quaternion).add(R[BONES[b]].position); o.name = name; inv.push(new THREE.Matrix4().makeTranslation(-J.x, -J.y, -J.z)); return { o, p: bones[BONES[p]], c: bones[BONES[c]], b: bones[BONES[b]], l: L, p0: R[BONES[p]].quaternion.clone().invert(), c0: R[BONES[c]].quaternion.clone().invert() }; });
  const S = new THREE.Skeleton([...BONES.map(n => bones[n]), ...H.map(h => h.o)], inv), up = S.update;
  S.update = function () { for (const h of H) { A.copy(h.p.quaternion).multiply(h.p0); B.copy(h.c.quaternion).multiply(h.c0); A.slerp(B, .5); P.copy(h.l).applyQuaternion(h.b.quaternion).add(h.b.position); h.o.matrixWorld.multiplyMatrices(group.matrixWorld, M.compose(P, A, ONE)); } up.call(this); };
  return S;
}
