// The skeleton: turns a pose (points in space) into bone positions and rotations. No drawing here.
import * as THREE from '../lib/three.module.min.js';
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const FQ = new THREE.Quaternion(), FX = V(1, 0, 0), UP = V(0, 1, 0), X = V(), Y = V(), Z = V(), M4 = new THREE.Matrix4(), T1 = V(), T2 = V();
export const BONES = ['hips', 'torso', 'head', 'armL', 'armR', 'foreL', 'foreR', 'handL', 'handR', 'thighL', 'thighR', 'shinL', 'shinR', 'footL', 'footR'];

// Put a bone with its base at a, pointing at b; its -z side faces 'front'.
export function aim(o, a, b, front) {
  Y.subVectors(b, a).normalize(); Z.copy(front).negate(); Z.addScaledVector(Y, -Z.dot(Y));
  if (Z.lengthSq() < 1e-5) Z.set(0, 0, 1).addScaledVector(Y, -Y.z);
  Z.normalize(); X.crossVectors(Y, Z); M4.makeBasis(X, Y, Z); o.quaternion.setFromRotationMatrix(M4); o.position.copy(a);
}
export function ik(a, t, l1, l2, pole) {
  const d = T1.subVectors(t, a); let L = d.length(); const max = (l1 + l2) * .995;
  if (L > max) { t = a.clone().addScaledVector(d, max / L); L = max; } else t = t.clone();
  if (L < .12) L = .12;
  d.normalize(); const k = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - k * k));
  const p = T2.copy(pole).addScaledVector(d, -pole.dot(d)); if (p.lengthSq() < 1e-6) p.set(0, 0, 1); p.normalize();
  return [a.clone().addScaledVector(d, k).addScaledVector(p, h), t];
}

// P: pel, chest (points), yaw (0 looks down the pitch, + turns to the off side), hipYaw, headYaw, hands[2], feet[2], footYaw[2]
// side -1 mirrors everything for a left-hander. bones: {name: {position, quaternion}}
export function solve(P, bones, side = 1) {
  const s = side, m = v => V(v.x * s, v.y, v.z), face = a => V(Math.sin(a) * s, 0, -Math.cos(a));
  const pel = m(P.pel), chest = m(P.chest), f = face(P.yaw), hf = face(P.hipYaw ?? P.yaw), right = V(-f.z, 0, f.x), hr = V(-hf.z, 0, hf.x);
  const up = V().subVectors(chest, pel).normalize(), tilt = P.tilt || 0;         // tilt drops one shoulder
  if (tilt) right.addScaledVector(up, -tilt * s).normalize();
  aim(bones.torso, V().copy(chest).addScaledVector(up, -.47), chest, f);
  if (tilt) bones.torso.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(f, tilt * s * .8));
  bones.hips.position.copy(pel); bones.hips.quaternion.setFromAxisAngle(UP, Math.atan2(-hf.x, -hf.z));
  const hy = P.headYaw ?? P.yaw, hd = V().copy(chest).addScaledVector(up, .15).addScaledVector(UP, .08).addScaledVector(face(hy), .03);
  bones.head.position.copy(hd); bones.head.quaternion.setFromEuler(new THREE.Euler(P.headPitch || 0, Math.atan2(-face(hy).x, -face(hy).z), 0, 'YXZ'));
  const grips = [];
  for (let i = 0; i < 2; i++) {                          // 0 = left limb of a right-hander
    const sg = (i ? 1 : -1) * s, K = sg < 0 ? 'L' : 'R';
    const sh = V().copy(chest).addScaledVector(right, sg * .185).addScaledVector(up, -.04);
    const pole = P.elbow ? m(P.elbow[i]) : V(0, -1, 0).addScaledVector(right, sg * .6).addScaledVector(f, -.25);
    const [el, h] = ik(sh, m(P.hands[i]), .28, .27, pole);
    aim(bones['arm' + K], sh, el, f); aim(bones['fore' + K], el, h, f);
    bones['hand' + K].position.copy(h); bones['hand' + K].quaternion.copy(bones['fore' + K].quaternion); grips.push(h);
    const hip = V().copy(pel).addScaledVector(hr, sg * .095).addScaledVector(UP, -.03), fy = P.footYaw ? P.footYaw[i] : P.hipYaw ?? P.yaw, ff = face(fy), foot = m(P.feet[i]), back = P.gait ? V().subVectors(pel, foot).dot(ff) : 0, fp = P.footPitch ? P.footPitch[i] : P.gait ? (back > 0 ? Math.min(1, foot.y * 3.2 + Math.max(0, back - .1) * 2.2) : -Math.min(.35, -back * .9)) : 0;
    // a raised heel turns on the ball of the foot, a striding foot lands on its heel
    if (fp > 0) { const c = Math.cos(fp), n = Math.sin(fp); foot.addScaledVector(ff, .125 - .125 * c + .07 * n); foot.y += Math.max(0, .125 * n + .07 * (c - 1) - (P.gait ? foot.y * .5 : 0)); }
    const [kn, an] = ik(hip, V(foot.x, foot.y + .09, foot.z), .43, .43, V().copy(hf).multiplyScalar(.6).add(ff));
    aim(bones['thigh' + K], hip, kn, ff); aim(bones['shin' + K], kn, an, ff);
    bones['foot' + K].position.copy(an); bones['foot' + K].quaternion.setFromAxisAngle(UP, Math.atan2(-ff.x, -ff.z)); if (fp) bones['foot' + K].quaternion.multiply(FQ.setFromAxisAngle(FX, -fp));
  }
  return grips;
}
// A closed hand round a handle. G: point on the handle, d: from the grip towards the toe of the bat.
// The knuckles line up along the handle, index finger nearest the blade, and the wrist bends towards the forearm.
const PALM = .034, UPH = .052, HX = V(), HY = V(), HZ = V(), HW = V();
export function grasp(bones, K, G, d, sh, pole, arm) {
  const s = K === 'L' ? -1 : 1; let t = G.clone(), el, ha, miss = 0;
  for (let i = 0; i < 4; i++) {
    [el, ha] = ik(sh, t, .28, .27, pole); HW.subVectors(ha, el).normalize(); HZ.copy(d).negate(); const k = HW.dot(HZ); HY.copy(HW).addScaledVector(HZ, -k);
    if (HY.lengthSq() < .02) HY.crossVectors(HZ, X.copy(sh).sub(G).cross(HZ)).multiplyScalar(-1).addScaledVector(HW, .4).addScaledVector(HZ, -HY.dot(HZ)); HY.normalize();
    const a = Math.min(.5, Math.max(0, Math.acos(Math.min(1, Math.max(-1, HW.dot(HY)))) - .45)), g = Math.sign(k) || 1, c = Math.cos(a), n = Math.sin(a) * g, y = HY.clone();
    HY.multiplyScalar(c).addScaledVector(HZ, n); HZ.multiplyScalar(c).addScaledVector(y, -n); HX.crossVectors(HY, HZ).normalize();
    const want = G.clone().addScaledVector(HX, -s * PALM).addScaledVector(HY, -UPH); miss = want.distanceTo(ha); if (i < 3) t = want; else t.copy(want);
  }
  arm(K, sh, el, ha); const h = bones['hand' + K]; h.position.copy(ha); h.quaternion.setFromRotationMatrix(M4.makeBasis(HX, HY, HZ)); return V().subVectors(ha, t);
}
// Both hands on the bat (or one). c: middle of the handle. If the arms can't reach, the bat comes to them. Returns the final middle.
export const TOP = -.078, LOW = .036;
export function holdBat(bones, c, d, who, arm) {        // who: [[side, place on the handle, shoulder, elbow pole], ...]
  c = c.clone(); for (let i = 0; i < 5; i++) { let far = V(); for (const [K, o, sh, pole] of who) { const e = grasp(bones, K, c.clone().addScaledVector(d, o), d, sh, pole, arm); if (e.length() > far.length()) far = e; } if (far.length() < .004 || i === 4) break; c.addScaledVector(far, 1.05); }
  return c;
}
// The pose the body mesh was modelled in.
export const BIND = { pel: V(0, .92, 0), chest: V(0, 1.39, 0), yaw: 0, hands: [V(-.52, .92, 0), V(.52, .92, 0)], elbow: [V(-.2, 0, 1), V(.2, 0, 1)], feet: [V(-.12, 0, 0), V(.12, 0, 0)] };

/* ---------- exact copy of a real person ----------
   J: joints of the tracked person in torso lengths from the middle of the hips.
   x to the right of the mirrored screen, y up, z negative towards the camera (which is down the pitch in the game).
   Only the directions are used, so the game player keeps their own proportions but every limb points exactly where yours does. */
const q1 = new THREE.Quaternion(), B0 = V(), hintOf = (from, to, hint) => hint.clone().applyQuaternion(q1.setFromUnitVectors(from, to));
const dirOf = (a, b, keep) => { const d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]); return d.lengthSq() < 1e-6 ? keep.clone() : d.normalize(); };
export function copyBody(J, bones, mem) {
  const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], S = m(J[11], J[12]), up = dirOf([0, 0, 0], S, UP);
  const across = (l, r, key, axis) => { const d = V(r[0] - l[0], r[1] - l[1], r[2] - l[2]); d.addScaledVector(axis, -d.dot(axis)); if (d.length() > .12) mem[key] = d.normalize().clone(); return mem[key] ||= V(1, 0, 0); };
  const right = across(J[11], J[12], 'r', up), f = V().crossVectors(up, right).normalize(), hr = across(J[23], J[24], 'h', UP), hf = V().crossVectors(UP, hr).normalize();
  const o = { up, right, f }, down = V(0, -1, 0), L = {};
  for (const [K, s, sh, el, wr, hi, kn, an] of [['L', -1, 11, 13, 15, 23, 25, 27], ['R', 1, 12, 14, 16, 24, 26, 28]]) {
    const u = dirOf(J[sh], J[el], down), w = dirOf(J[el], J[wr], u), t = J.legs ? dirOf(J[hi], J[kn], down) : V(s * .12, -.93, -.34 - J.crouch * .5).normalize(), c = J.legs ? dirOf(J[kn], J[an], t) : V(s * .02, -.95, .3 + J.crouch * .5).normalize();
    L[K] = { s, u, w, t, c };
  }
  // stand on the lower foot
  const drop = K => -.03 + L[K].t.y * .43 + L[K].c.y * .43, h = .09 - Math.min(drop('L'), drop('R')) + (J.jump || 0), pel = V(J.root[0], h, J.root[1]), chest = pel.clone().addScaledVector(up, .47);
  aim(bones.torso, V().copy(chest).addScaledVector(up, -.47), chest, f); bones.hips.position.copy(pel); aim(bones.hips, pel, V().copy(pel).add(V().copy(UP).lerp(up, .5).normalize()), hf);
  bones.head.position.copy(chest).addScaledVector(up, .19).addScaledVector(UP, .04).addScaledVector(f, .03);
  const hd = J.face ? V(...J.face) : f.clone(); if (hd.dot(f) < .1) hd.addScaledVector(f, .1 - hd.dot(f)); hd.normalize(); aim(bones.head, B0.set(0, 0, 0), V().copy(up).lerp(UP, .5), hd); bones.head.position.copy(chest).addScaledVector(up, .19).addScaledVector(UP, .04).addScaledVector(f, .03);
  const hands = {}, elbows = {}, shoulders = {};
  for (const K of ['L', 'R']) {
    const l = L[K], sh = V().copy(chest).addScaledVector(right, l.s * .185).addScaledVector(up, -.04), el = sh.clone().addScaledVector(l.u, .28), ha = el.clone().addScaledVector(l.w, .27); shoulders[K] = sh; elbows[K] = el; hands[K] = ha; l.f = f;
    const hp = V().copy(pel).addScaledVector(hr, l.s * .095).addScaledVector(UP, -.03), kn = hp.clone().addScaledVector(l.t, .43), an = kn.clone().addScaledVector(l.c, .43), th = hintOf(down, l.t, hf), ch = hintOf(l.t, l.c, th);
    aim(bones['thigh' + K], hp, kn, th); aim(bones['shin' + K], kn, an, ch); const tf = J.toe?.[K] ? V(...J.toe[K]) : hf.clone(); tf.y = 0; if (tf.lengthSq() < .01) tf.copy(hf); tf.normalize();
    bones['foot' + K].position.copy(an); bones['foot' + K].quaternion.setFromAxisAngle(UP, Math.atan2(-tf.x, -tf.z));
  }
  o.pel = pel; o.chest = chest; o.hands = hands; o.elbows = elbows; o.shoulders = shoulders; return o;
}
// Bones of one arm, once shoulder, elbow and hand are known.
export function setArm(bones, K, sh, el, ha, o) {
  const s = K === 'L' ? -1 : 1, rest = V().copy(o.right).multiplyScalar(s * .55).addScaledVector(o.up, -.83).normalize(), u = V().subVectors(el, sh).normalize(), w = V().subVectors(ha, el).normalize(), hu = hintOf(rest, u, o.f), hw = hintOf(u, w, hu);
  aim(bones['arm' + K], sh, el, hu); aim(bones['fore' + K], el, ha, hw); bones['hand' + K].position.copy(ha); bones['hand' + K].quaternion.copy(bones['fore' + K].quaternion);
}
