// Every body movement in the game, as joint angles in degrees. Forward is positive. Shared by the 2D and 3D characters.
const S = Math.sin, C = Math.cos, PI = Math.PI, TAU = PI * 2, abs = Math.abs, max = Math.max, min = Math.min;
const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, ease = t => t * t * (3 - 2 * t), out = t => 1 - (1 - t) ** 3;
/** Joint list: r = whole body turn, y = lift (in body heights), t torso, h head, n* near side, f* far side (s shoulder, e elbow, h hip, k knee), sx/sy squash, z = arms spread (3D), p = pack. */
export const REST = { r: 0, x: 0, y: 0, t: 0, h: 0, ns: 0, ne: 6, fs: 0, fe: 6, nh: 0, nk: 0, fh: 0, fk: 0, sx: 1, sy: 1, z: 0, p: 0, tw: 0 };
const mk = o => Object.assign({}, REST, o);
/** t = seconds in this state, sp = speed 0..1+, o = {vy, flair (0-1), dir} */
export const POSES = {
  idle(t, sp, o) { const b = S(t * 2.2), f = o.flair ?? .5; return mk({ y: b * .004, sy: 1 + b * .012, sx: 1 - b * .008, h: S(t * 1.1) * 2.5 * (.6 + f), t: S(t * 1.1 + 1) * 1.2, ns: -3 + b * 3, ne: 12 + b * 4, fs: 4 - b * 3, fe: 12 + b * 3 }); },
  hero(t) { const b = S(t * 2.4); return mk({ sy: 1 + b * .012, ns: -26, ne: 82, fs: -26, fe: 82, h: S(t * .9) * 4, t: -2, z: 26 }); },
  walk(t, sp) { const a = t * 7.4, s = S(a), c = C(a); return mk({ y: abs(c) * .018 - .008, t: 3, h: S(a * 2) * 1.6 - 1, ns: -s * 28, ne: 16 + max(0, -s) * 14, fs: s * 28, fe: 16 + max(0, s) * 14, nh: s * 27, nk: -(max(0, C(a)) * 38 + 4), fh: -s * 27, fk: -(max(0, -C(a)) * 38 + 4), tw: s * 6 }); },
  run(t, sp = 1) { const a = t * (10.2 + sp * 2.4), s = S(a), c = C(a), k = 1 + (sp - 1) * .35; return mk({ y: abs(c) * .05 - .02, t: 11 + sp * 3, h: -6 + S(a * 2) * 2.5, ns: -s * 62 * k + 6, ne: 78 + s * 12, fs: s * 62 * k + 6, fe: 78 - s * 12, nh: s * 52 * k + 8, nk: -(max(0, C(a - .25)) * 92 + 10), fh: -s * 52 * k + 8, fk: -(max(0, -C(a - .25)) * 92 + 10), sy: 1 + abs(c) * .035 - .015, sx: 1 - abs(c) * .02 + .01, p: S(a * 2) * 6, tw: s * 11 }); },
  jump(t, sp, o) { const k = cl(t * 6); return mk({ t: 6, h: -8, ns: 128 * k, ne: 34, fs: -48 * k, fe: 46, nh: 62 * k, nk: -88 * k, fh: -20 * k, fk: -34 * k, sy: 1.09 - .06 * k, sx: .94 + .04 * k, p: -8 }); },
  djump(t) { const k = cl(t / .42), e = ease(k); return mk({ r: 360 * e, t: 26 * (1 - abs(k * 2 - 1)), h: 14, ns: 62, ne: 88, fs: 62, fe: 88, nh: 84, nk: -118, fh: 84, fk: -118, sy: .95, y: .05 }); },
  fall(t, sp, o) { const f = S(t * 17) * 16; return mk({ t: -3, h: 7, ns: 142 + f, ne: 26, fs: 128 - f, fe: 26, nh: 26 + S(t * 12) * 9, nk: -34, fh: -13 - S(t * 12) * 9, fk: -26, sy: 1.04, sx: .97, z: 34, p: 10 }); },
  land(t) { const k = 1 - cl(t / .22); return mk({ y: -.07 * k, t: 16 * k, h: 6 * k, ns: -34 * k, ne: 36 * k, fs: 34 * k, fe: 36 * k, nh: 46 * k, nk: -76 * k, fh: 40 * k, fk: -70 * k, sy: 1 - .17 * k, sx: 1 + .13 * k, z: 30 * k }); },
  slide(t) { const w = S(t * 26) * 1.2; return mk({ r: -62, y: -.27, t: 20 + w, h: 34, ns: -62, ne: 22, fs: 36, fe: 74, nh: 34, nk: -10, fh: 60, fk: -72, sx: 1.03, p: 8 }); },
  crouch(t) { return mk({ y: -.13, t: 30, h: -14, ns: 24, ne: 62, fs: 14, fe: 62, nh: 82, nk: -112, fh: 64, fk: -104 }); },
  sneak(t) { const a = t * 6, s = S(a); return mk({ y: -.1, t: 27, h: -15, ns: 46 - s * 20, ne: 70, fs: 40 + s * 20, fe: 74, nh: 52 + s * 26, nk: -72 - max(0, C(a)) * 26, fh: 52 - s * 26, fk: -72 - max(0, -C(a)) * 26 }); },
  roll(t) { return mk({ r: 760 * t, y: -.2, t: 48, h: 40, ns: 78, ne: 96, fs: 78, fe: 96, nh: 104, nk: -128, fh: 104, fk: -128, sx: .92, sy: .9 }); },
  climb(t, sp) { const a = t * 7.5, s = S(a); return mk({ y: abs(S(a)) * .012, ns: 158 + s * 20, ne: 12 + max(0, -s) * 36, fs: 158 - s * 20, fe: 12 + max(0, s) * 36, nh: 20 - s * 22, nk: -42 + s * 26, fh: 20 + s * 22, fk: -42 - s * 26, h: s * 3, sway: s * 4 }); },
  rope(t, sp, o) { const k = S(t * 3) * 4; return mk({ t: -7, h: -10, ns: 172, ne: 14, fs: 160, fe: 24, nh: 34 + k, nk: -66, fh: 14 - k, fk: -44 }); },
  wall(t) { return mk({ t: -5, h: -14, ns: 128, ne: 24, fs: 62, fe: 58, nh: 48, nk: -84, fh: -8, fk: -24, y: S(t * 40) * .002 }); },
  hang(t) { return mk({ ns: 176, ne: 4, fs: 172, fe: 4, nh: S(t * 2.6) * 10, nk: -14, fh: -S(t * 2.6) * 10, fk: -14, h: -14 }); },
  swim(t, sp) { const a = t * 5.4, k = cl(sp); return mk({ r: 74 * k + 8, y: -.1 * k + S(a) * .012, t: S(a) * 5, h: -40 * k - 4, ns: 88 + S(a) * 92, ne: 22, fs: 88 + S(a + PI) * 92, fe: 22, nh: S(a * 2) * 25, nk: -18 - S(a * 2 + 1) * 13, fh: -S(a * 2) * 25, fk: -18 + S(a * 2 + 1) * 13 }); },
  tread(t) { const a = t * 4; return mk({ y: S(a * .7) * .018, ns: 62 + S(a) * 24, ne: 30, fs: 62 - S(a) * 24, fe: 30, nh: S(a) * 32 + 14, nk: -46, fh: -S(a) * 32 + 14, fk: -46, z: 40, h: -4 }); },
  dive(t) { const a = t * 9; return mk({ r: 128, h: -26, ns: 172, ne: 0, fs: 172, fe: 0, nh: S(a) * 22, nk: -14, fh: -S(a) * 22, fk: -14 }); },
  dig(t) { const a = (t * 1.9) % 1, k = a < .55 ? ease(a / .55) : 1 - out((a - .55) / .45); return mk({ y: -.05 - .03 * (1 - k), t: 34 - 30 * k, h: -10 + 8 * k, ns: 34 + 92 * k, ne: 26 + 44 * k, fs: 56 + 78 * k, fe: 34 + 40 * k, nh: 38 - 14 * k, nk: -50 + 20 * k, fh: 8, fk: -26, sy: .96 + .06 * k }); },
  atk1(t) { const k = cl(t / .26), a = k < .3 ? -ease(k / .3) : out((k - .3) / .7) * 2 - 1; return mk({ t: 8 + 12 * a, h: -4 - 5 * a, ns: 62 + a * 82, ne: 46 - 34 * a, fs: -30 * a, fe: 62, nh: 24 + 16 * a, nk: -24, fh: -22 - 8 * a, fk: -18, tw: a * 26, x: max(0, a) * .05 }); },
  atk2(t) { const k = cl(t / .26), a = k < .28 ? -ease(k / .28) : out((k - .28) / .72) * 2 - 1; return mk({ t: 7 + 10 * a, h: -4, fs: 60 + a * 60, fe: 58 - 46 * a, ns: -44 * a, ne: 72, nh: -16, nk: -20, fh: 32 + 10 * a, fk: -26, tw: -a * 26, x: max(0, a) * .05 }); },
  atk3(t) { const k = cl(t / .42), a = k < .4 ? ease(k / .4) : 1 - out((k - .4) / .6); return mk({ y: S(k * PI) * .13, t: -14 + 54 * (1 - a) * (k > .4 ? 1 : .4), h: -6, ns: 60 + 116 * a, ne: 18, fs: 56 + 112 * a, fe: 22, nh: 44 * a + 16, nk: -64 * a - 10, fh: -14, fk: -34 * a, sy: 1 + (k > .4 && k < .7 ? -.08 : .03) }); },
  kick(t) { const k = cl(t / .34), a = S(k * PI); return mk({ t: -18 * a, h: 8 * a, nh: 104 * a, nk: -70 * (k < .4 ? 1 : 0) * a, fh: -6, fk: -14, ns: -34 * a, ne: 62, fs: 44 * a, fe: 62 }); },
  throw(t) { const k = cl(t / .36), a = k < .42 ? -ease(k / .42) : out((k - .42) / .58) * 2 - 1; return mk({ t: 6 + 13 * a, ns: 110 + a * 54, ne: 62 - 50 * a, fs: 40 - 62 * a, fe: 42, nh: -14 + 6 * a, nk: -14, fh: 24, fk: -22, tw: a * 24 }); },
  shoot(t) { const k = max(0, 1 - t * 6); return mk({ t: -3 - 4 * k, ns: 88 + 14 * k, ne: 4, fs: 80, fe: 50, nh: 14, nk: -8, fh: -14, fk: -6 }); },
  block(t) { return mk({ y: -.04, t: 8, ns: 70, ne: 92, fs: 76, fe: 82, nh: 22, nk: -34, fh: -14, fk: -26 }); },
  dodge(t) { const k = cl(t / .34); return mk({ r: 360 * ease(k), y: -.13 * S(k * PI) - .02, t: 42, h: 30, ns: 78, ne: 92, fs: 78, fe: 92, nh: 98, nk: -122, fh: 98, fk: -122 }); },
  hurt(t) { const k = max(0, 1 - t / .4); return mk({ t: -22 * k - 4, h: -18 * k, ns: 60 * k + 34, ne: 26, fs: 84 * k + 24, fe: 18, nh: 34 * k, nk: -34 * k, fh: -10, fk: -20 * k, x: -.03 * k, sx: 1 + .06 * k, sy: 1 - .06 * k }); },
  faint(t) { const k = ease(cl(t / .6)), w = S(min(t, 1.2) * 26) * max(0, 1 - t); return mk({ r: -88 * k, y: -.43 * k + S(k * PI) * .08, h: -6 + w * 8, ns: 86 * k + w * 20, ne: 10, fs: -46 * k, fe: 10, nh: 12 * k, nk: -12, fh: -8 * k, fk: -4 }); },
  celebrate(t) { const a = t * 8.5, j = abs(S(a)); return mk({ y: j * .12, sy: 1 + j * .06 - .04, sx: 1 - j * .04 + .03, ns: 162 + S(a * 2) * 13, ne: 12, fs: 162 - S(a * 2) * 13, fe: 12, nh: 26 * j, nk: -56 * j, fh: -14 * j, fk: -30 * j, h: S(a) * 7, z: 24 }); },
  victory(t) { const k = out(cl(t / .35)), b = S(t * 3); return mk({ t: -5 * k, h: -7 * k + b * 1.5, ns: 170 * k, ne: 6, fs: -32 * k, fe: 82 * k, nh: 16 * k, nk: -8, fh: -14 * k, fk: -4, sy: 1 + b * .012, y: 0 }); },
  dance(t, sp, o) { const a = t * 7.2, st = o.style ?? 0, s = S(a), c = C(a); if (st === 1) return mk({ y: abs(s) * .04, t: s * 9, h: -s * 11, ns: 88 + s * 74, ne: 62, fs: 88 - s * 74, fe: 62, nh: s * 18, nk: -max(0, s) * 44, fh: -s * 18, fk: -max(0, -s) * 44, tw: s * 26 }); if (st === 2) return mk({ r: s * 6, y: abs(c) * .06, t: 9, h: S(a * 2) * 10, ns: 150, ne: 20 + 50 * abs(s), fs: 30, fe: 96, nh: 46 * max(0, s), nk: -88 * max(0, s), fh: 46 * max(0, -s), fk: -88 * max(0, -s) }); if (st === 3) return mk({ y: -.05 + abs(s) * .03, t: 14 * s, h: 12 * c, ns: 48 + 30 * s, ne: 104, fs: 48 - 30 * s, fe: 104, nh: 26, nk: -46, fh: -14, fk: -26, tw: 34 * c }); return mk({ y: abs(s) * .05, t: s * 6, h: s * 9, ns: 126 + s * 40, ne: 32, fs: 126 - s * 40, fe: 32, nh: s * 28, nk: -max(0, s) * 52, fh: -s * 28, fk: -max(0, -s) * 52, tw: s * 14 }); },
  laugh(t) { const a = t * 17; return mk({ y: abs(S(a)) * .008, t: 9 + S(a) * 3.5, h: -9 + S(a) * 6, ns: 52, ne: 96, fs: 48, fe: 100, sy: 1 + S(a) * .013, nk: -10, nh: 6 }); },
  cry(t) { const a = t * 11; return mk({ y: -.02, t: 15 + S(a) * 1.6, h: 19 + S(a) * 2.2, ns: 78, ne: 122, fs: 78, fe: 122, nk: -14, nh: 8, fk: -14, fh: 6 }); },
  shock(t) { const k = max(0, 1 - t * 3.4), w = S(t * 44) * 1.4; return mk({ y: S(cl(t * 3.4) * PI) * .13, t: -7 + w, h: -9, ns: 112 + w * 3, ne: 58, fs: 112 - w * 3, fe: 58, nh: 14 * k, fh: -14 * k, sy: 1 + .13 * k, sx: 1 - .08 * k, z: 30 }); },
  panic(t) { const a = t * 21, s = S(a); return mk({ y: abs(S(a * .5)) * .03, h: S(a * .7) * 11, ns: 160 + s * 24, ne: 26, fs: 160 - s * 24, fe: 26, nh: s * 32, nk: -max(0, s) * 52, fh: -s * 32, fk: -max(0, -s) * 52, z: 26 }); },
  sleep(t) { const b = S(t * 1.6); return mk({ r: -84, y: -.41, sy: 1, sx: 1 + b * .022, h: 10, ns: 26, ne: 84, fs: -16, fe: 8, nh: 22, nk: -36, fh: 0, fk: -4 }); },
  talk(t, sp, o) { const a = t * 5.2, k = S(a) * S(t * 2.3), f = o.flair ?? .5; return mk({ y: abs(S(a)) * .007, h: k * (4 + 5 * f), t: S(t * 2.3) * 2.2, ns: 20 + (k + .6) * 26 * (.6 + f), ne: 62 + k * 28, fs: 6 - k * 9, fe: 20, sy: 1 + abs(S(a)) * .014 }); },
  wave(t) { const a = t * 11; return mk({ h: S(t * 3) * 4, t: -2, ns: 158, ne: 14 + S(a) * 28, fs: -4, fe: 14, z: 12 }); },
  point(t) { const k = out(cl(t * 5)); return mk({ t: 5 * k, ns: 90 * k, ne: 2, fs: -28 * k, fe: 70 * k, nh: 10 * k, nk: -12 * k, fh: -10 * k, h: -4 }); },
  think(t) { return mk({ t: 3, h: 8 + S(t * 1.4) * 3, ns: 48, ne: 128, fs: 30, fe: 92 }); },
  shrug(t) { const k = S(cl(t / .8) * PI); return mk({ y: .01 * k, h: 13 * k, ns: 34 + 14 * k, ne: 84, fs: 34 + 14 * k, fe: 84, z: 44 }); },
  facepalm(t) { const k = out(cl(t * 4)); return mk({ t: 9 * k, h: 17 * k + S(t * 3) * 3, ns: 92 * k, ne: 126 * k, fs: 8, fe: 14 }); },
  push(t) { const a = t * 6, s = S(a); return mk({ t: 25, h: -15, ns: 84, ne: 14, fs: 84, fe: 14, nh: 20 + s * 26, nk: -26 - max(0, C(a)) * 24, fh: 20 - s * 26, fk: -26 - max(0, -C(a)) * 24, x: .02 }); },
  pull(t) { const s = S(t * 5); return mk({ t: -17 + s * 5, h: 7, ns: 88, ne: 16 + s * 16, fs: 88, fe: 16 + s * 16, nh: 34, nk: -26, fh: 6, fk: -24 }); },
  hold(t, sp) { const s = sp > .1 ? S(t * 9) : 0; return mk({ y: abs(s) * .02, t: -3, ns: 172, ne: 4, fs: 172, fe: 4, nh: s * 30, nk: -max(0, s) * 36, fh: -s * 30, fk: -max(0, -s) * 36 }); },
  sit(t) { return mk({ y: -.21, t: -4 + S(t * 2) * 1.2, h: S(t * 1.3) * 3, ns: 34, ne: 34, fs: 34, fe: 34, nh: 84, nk: -84, fh: 80, fk: -84 }); },
  ride(t) { const b = S(t * 13) * .6; return mk({ y: -.19 + b * .006, t: 7 + b, h: -4, ns: 66, ne: 22, fs: 64, fe: 22, nh: 78, nk: -78, fh: 76, fk: -78 }); },
  fly(t) { return mk({ r: 72, h: -34, ns: 172, ne: 0, fs: -8, fe: 8, nh: -5 + S(t * 14) * 4, fh: 5 - S(t * 14) * 4, nk: -8, fk: -8 }); },
  spin(t) { return mk({ r: t * 900, ns: 96, ne: 20, fs: -82, fe: 20, nh: 52, nk: -40, fh: -46, fk: -40, z: 50 }); },
  stuck(t) { const s = S(t * 14) * 7; return mk({ r: 180, y: .1, ns: 20 + s, fs: -20 - s, nh: 30 + s * 3, nk: -50 + s * 3, fh: -26 - s * 3, fk: -30 - s * 3 }); },
  drum(t) { const s = S(t * 16); return mk({ t: 10, ns: 66 + s * 26, ne: 58, fs: 66 - s * 26, fe: 58, h: s * 5, nh: 20, nk: -30, fh: 10, fk: -24, y: -.02 }); },
};
/** Which looping states a character settles into. */
export function pose(name, t, sp = 1, o = {}) { return (POSES[name] || POSES.idle)(t, sp, o); }
export const KEYS = Object.keys(REST);
/** Ease one pose toward another. Whole-body turns follow the shortest way unless a spin is going on. */
export function blend(cur, to, k) { for (const i of KEYS) { if (i === 'r') { let d = (to.r - cur.r) % 360; if (d > 180) d -= 360; if (d < -180) d += 360; cur.r += d * Math.min(1, k * 1.6); } else cur[i] += (to[i] - cur[i]) * k; } return cur; }
