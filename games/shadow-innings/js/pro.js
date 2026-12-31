// Pro shots: complete cricket strokes from backlift to finish. The player's swing decides when, which way and how hard;
// everything else (feet, head, elbows, wrists, bat) is played like a trained batter.
import { V } from './rig.js';
import { SHOTS, clamp } from './strokes.js';
const BX = -.37, rad = Math.PI / 180;

// Each stage: t seconds from contact; pel: hips; lean: chest from the hips; yaw: chest turn (0 faces the bowler, 90 side-on);
// h: hands; b: bat, from the hands to the toe; fl, fr: front and back foot; hy, hp: head turn and nod; el, er: elbows.
// x is towards the off side, z negative is towards the bowler. The hands at contact come from where the ball is.
const S = (t, o) => ({ t, ...o });
const FRONT = { fl: [.16, 0, -.8], fr: [0, 0, .24] }, EL = [.3, .2, -.8], ER = [.2, -.8, .45];
const drive = [
  S(-.3, { pel: [.02, .85, -.05], lean: [.12, .465, -.07], yaw: 82, h: [.19, 1.2, .1], b: [.16, .9, .4], fl: [.05, .05, -.4], fr: [0, 0, .24], hy: 8, hp: .12, el: [.3, -.2, -.8], er: [.35, -.6, .6] }),
  S(-.16, { pel: [.07, .81, -.22], lean: [.14, .46, -.12], yaw: 80, h: [.2, 1.08, .0], b: [.2, .35, .92], ...FRONT, hy: 4, hp: .25, el: EL, er: ER }),
  S(-.06, { pel: [.1, .79, -.32], lean: [.155, .45, -.17], yaw: 75, h: [.24, .92, -.26], b: [.1, -.72, .68], ...FRONT, hy: 0, hp: .4, el: EL, er: ER }),
  S(0, { pel: [.11, .785, -.35], lean: [.16, .45, -.18], yaw: 70, b: [.04, -.985, -.1], ...FRONT, hy: 0, hp: .5, el: EL, er: ER }),
  S(.07, { pel: [.11, .79, -.36], lean: [.155, .455, -.17], yaw: 60, h: [.32, 1.12, -.76], b: [.03, -.3, -.95], ...FRONT, hy: 0, hp: .42, el: [.35, .35, -.6], er: ER }),
  S(.16, { pel: [.11, .8, -.36], lean: [.14, .46, -.15], yaw: 46, h: [.28, 1.42, -.72], b: [-.02, .62, -.78], fl: [.16, 0, -.8], fr: [0, .02, .24], hy: 0, hp: .15, el: [.5, .3, -.4], er: [.4, -.6, .1] }),
  S(.32, { pel: [.1, .82, -.34], lean: [.1, .47, -.11], yaw: 30, h: [.12, 1.62, -.52], b: [-.28, .62, .73], fl: [.16, 0, -.8], fr: [.02, .06, .2], hy: 0, hp: 0, el: [.6, .1, -.3], er: [.6, -.5, -.1] }),
];
const back = [                                           // a straight or off-side punch from the crease to a short ball
  S(-.3, { pel: [.01, .87, .08], lean: [.11, .475, -.05], yaw: 84, h: [.17, 1.24, .16], b: [.14, .92, .36], fl: [.03, .04, -.2], fr: [.05, 0, .42], hy: 8, hp: .08, el: [.3, -.2, -.8], er: [.35, -.6, .6] }),
  S(-.14, { pel: [.02, .88, .13], lean: [.12, .47, -.07], yaw: 82, h: [.2, 1.18, .06], b: [.2, .2, .95], fl: [.05, .02, -.12], fr: [.06, 0, .42], hy: 4, hp: .2, el: EL, er: ER }),
  S(0, { pel: [.03, .89, .13], lean: [.13, .465, -.1], yaw: 74, b: [.05, -.97, -.16], fl: [.06, .03, -.12], fr: [.06, 0, .42], hy: 0, hp: .3, el: [.35, .4, -.6], er: ER }),
  S(.08, { pel: [.03, .9, .1], lean: [.13, .47, -.09], yaw: 62, h: [.28, 1.3, -.55], b: [.03, -.25, -.96], fl: [.06, .02, -.14], fr: [.06, .01, .42], hy: 0, hp: .2, el: [.45, .4, -.4], er: ER }),
  S(.26, { pel: [.03, .9, .06], lean: [.11, .475, -.07], yaw: 50, h: [.24, 1.48, -.52], b: [.0, .55, -.83], fl: [.06, 0, -.16], fr: [.06, .03, .4], hy: 0, hp: .05, el: [.5, .2, -.4], er: [.4, -.6, .1] }),
];
const loft = [...drive.slice(0, 5).map(k => ({ ...k, lean: [k.lean[0] - .03, k.lean[1], k.lean[2] + .05], fl: [.08, k.fl[1], k.fl[2] * .82] })),
  S(.15, { pel: [.08, .83, -.3], lean: [.08, .475, -.02], yaw: 40, h: [.22, 1.55, -.66], b: [-.05, .8, -.6], fl: [.08, 0, -.66], fr: [.02, .02, .22], hy: 0, hp: -.2, el: [.5, .4, -.3], er: [.5, -.4, .1] }),
  S(.32, { pel: [.06, .86, -.27], lean: [.04, .48, .0], yaw: 18, h: [.02, 1.78, -.36], b: [-.42, .1, .9], fl: [.08, 0, -.66], fr: [.05, .08, .16], hy: 0, hp: -.3, el: [.7, .2, -.2], er: [.7, -.2, -.2] })];
const pull = [
  S(-.3, { pel: [-.02, .87, .06], lean: [.08, .475, -.03], yaw: 80, h: [.14, 1.34, .14], b: [.2, .92, .34], fl: [-.02, .04, -.24], fr: [.08, 0, .4], hy: 6, hp: 0, el: [.4, -.2, -.7], er: [.6, -.5, .5] }),
  S(-.13, { pel: [-.03, .88, .1], lean: [.07, .475, -.05], yaw: 62, h: [.26, 1.32, -.02], b: [.72, .35, .6], fl: [-.18, 0, -.3], fr: [.08, 0, .4], hy: 2, hp: .1, el: [.5, .1, -.7], er: [.5, -.7, .3] }),
  S(0, { pel: [-.04, .88, .1], lean: [.05, .475, -.07], yaw: 30, b: [.78, -.1, -.62], fl: [-.22, 0, -.32], fr: [.08, .01, .4], hy: 0, hp: .15, el: [.4, .2, -.8], er: [.5, -.8, .0] }),
  S(.08, { pel: [-.05, .88, .08], lean: [.03, .475, -.06], yaw: 2, h: [-.04, 1.33, -.48], b: [-.72, .04, -.69], fl: [-.22, 0, -.32], fr: [.08, .03, .38], hy: -20, hp: .05, el: [-.1, .3, -.8], er: [.5, -.6, -.3] }),
  S(.17, { pel: [-.05, .89, .06], lean: [.01, .475, -.04], yaw: -28, h: [-.24, 1.44, -.3], b: [-.92, .3, .25], fl: [-.22, 0, -.32], fr: [.06, .06, .34], hy: -50, hp: 0, el: [-.5, .1, -.6], er: [.3, -.3, -.7] }),
  S(.34, { pel: [-.05, .9, .04], lean: [.0, .475, -.02], yaw: -56, h: [-.3, 1.56, -.06], b: [-.12, .3, .95], fl: [-.22, 0, -.32], fr: [.02, .09, .26], hy: -72, hp: -.05, el: [-.7, .0, -.2], er: [.0, .1, -1] }),
];
const cut = [
  S(-.3, { pel: [.04, .86, .08], lean: [.1, .47, -.03], yaw: 92, h: [.08, 1.34, .16], b: [.05, .93, .36], fl: [.04, .02, -.24], fr: [.22, .04, .34], hy: 14, hp: .05, el: [.3, -.2, -.8], er: [.5, -.4, .7] }),
  S(-.12, { pel: [.09, .84, .1], lean: [.15, .455, -.04], yaw: 98, h: [.28, 1.32, .06], b: [.5, .45, .74], fl: [.06, 0, -.22], fr: [.34, 0, .3], hy: 30, hp: .15, el: [.5, .1, -.6], er: [.6, -.6, .4] }),
  S(0, { pel: [.1, .83, .1], lean: [.18, .445, -.06], yaw: 96, b: [.97, -.2, -.05], fl: [.06, 0, -.22], fr: [.34, 0, .3], hy: 45, hp: .25, el: [.5, .3, -.6], er: [.5, -.8, .2] }),
  S(.08, { pel: [.1, .83, .08], lean: [.17, .45, -.07], yaw: 82, h: [.54, 1.22, -.34], b: [.5, -.02, -.86], fl: [.06, 0, -.22], fr: [.34, 0, .3], hy: 60, hp: .12, el: [.5, .4, -.5], er: [.4, -.7, .1] }),
  S(.18, { pel: [.09, .84, .06], lean: [.15, .46, -.07], yaw: 62, h: [.42, 1.38, -.46], b: [-.4, .5, -.76], fl: [.06, 0, -.22], fr: [.34, .02, .3], hy: 62, hp: .05, el: [.6, .3, -.4], er: [.5, -.5, -.1] }),
  S(.34, { pel: [.08, .85, .05], lean: [.12, .465, -.06], yaw: 48, h: [.24, 1.54, -.36], b: [-.62, .6, .5], fl: [.06, 0, -.22], fr: [.33, .04, .28], hy: 60, hp: 0, el: [.6, .1, -.3], er: [.6, -.4, -.2] }),
];
const flick = [...drive.slice(0, 2).map(k => ({ ...k, fl: [.1, k.fl[1], k.fl[2] * .78], pel: [k.pel[0] - .03, k.pel[1] + .01, k.pel[2] * .8] })),
  S(-.05, { pel: [.05, .81, -.24], lean: [.13, .455, -.14], yaw: 72, h: [.16, .94, -.22], b: [.16, -.76, .62], fl: [.1, 0, -.62], fr: [0, 0, .24], hy: 0, hp: .4, el: EL, er: ER }),
  S(0, { pel: [.05, .81, -.26], lean: [.13, .455, -.15], yaw: 62, b: [.12, -.93, -.3], fl: [.1, 0, -.62], fr: [0, 0, .24], hy: -4, hp: .45, el: EL, er: ER }),
  S(.08, { pel: [.04, .82, -.27], lean: [.11, .46, -.14], yaw: 44, h: [.14, 1.12, -.62], b: [-.62, -.22, -.75], fl: [.1, 0, -.62], fr: [0, .01, .24], hy: -20, hp: .3, el: [.3, .3, -.7], er: [.4, -.7, -.1] }),
  S(.18, { pel: [.03, .83, -.27], lean: [.08, .47, -.11], yaw: 22, h: [.0, 1.36, -.54], b: [-.86, .42, -.28], fl: [.1, 0, -.62], fr: [.01, .03, .22], hy: -40, hp: .1, el: [.2, .4, -.7], er: [.4, -.5, -.4] }),
  S(.34, { pel: [.03, .84, -.26], lean: [.06, .47, -.09], yaw: 4, h: [-.08, 1.5, -.42], b: [-.5, .72, .48], fl: [.1, 0, -.62], fr: [.02, .06, .2], hy: -50, hp: .02, el: [.1, .3, -.8], er: [.4, -.3, -.6] })];
const KNEE = { fl: [.16, 0, -.76], fr: [-.04, .05, .48] };
const sweep = [
  S(-.3, { pel: [.03, .72, -.12], lean: [.12, .46, -.08], yaw: 78, h: [.18, 1.12, .08], b: [.3, .85, .42], fl: [.1, .04, -.5], fr: [0, .02, .36], hy: 4, hp: .15, el: [.4, 0, -.8], er: [.5, -.6, .5] }),
  S(-.12, { pel: [.04, .5, -.2], lean: [.14, .44, -.14], yaw: 66, h: [.3, .92, -.08], b: [.82, .2, .5], ...KNEE, hy: 0, hp: .3, el: [.5, .1, -.7], er: [.5, -.7, .3] }),
  S(0, { pel: [.04, .47, -.21], lean: [.14, .43, -.17], yaw: 42, b: [.8, -.4, -.46], ...KNEE, hy: -4, hp: .35, el: [.4, .2, -.8], er: [.5, -.8, 0] }),
  S(.09, { pel: [.03, .47, -.21], lean: [.11, .44, -.16], yaw: 16, h: [.06, .84, -.62], b: [-.68, -.2, -.7], ...KNEE, hy: -30, hp: .2, el: [0, .3, -.8], er: [.5, -.6, -.3] }),
  S(.2, { pel: [.03, .48, -.2], lean: [.07, .45, -.13], yaw: -8, h: [-.14, 1.0, -.48], b: [-.93, .3, .2], ...KNEE, hy: -60, hp: .1, el: [-.3, .2, -.7], er: [.4, -.4, -.6] }),
  S(.36, { pel: [.03, .5, -.19], lean: [.04, .46, -.1], yaw: -26, h: [-.2, 1.16, -.3], b: [-.35, .5, .79], ...KNEE, hy: -76, hp: 0, el: [-.5, .2, -.5], er: [.2, -.1, -.9] }),
];
const reverse = [                                        // starts from the leg side
  S(-.3, { pel: [.03, .7, -.12], lean: [.1, .46, -.08], yaw: 62, h: [.0, 1.06, -.1], b: [-.3, .85, .42], fl: [.1, .04, -.5], fr: [0, .02, .36], hy: 4, hp: .15, el: [.2, 0, -.8], er: [.5, -.6, .3] }),
  S(-.12, { pel: [.04, .5, -.2], lean: [.12, .44, -.14], yaw: 52, h: [.02, .9, -.3], b: [-.78, .15, .6], ...KNEE, hy: 6, hp: .3, el: [0, .1, -.8], er: [.5, -.7, .1] }),
  S(0, { pel: [.04, .47, -.21], lean: [.14, .43, -.17], yaw: 62, b: [-.58, -.42, -.7], ...KNEE, hy: 14, hp: .35, el: [.2, .2, -.8], er: [.5, -.8, .1] }),
  S(.09, { pel: [.05, .47, -.21], lean: [.15, .43, -.16], yaw: 78, h: [.42, .84, -.6], b: [.72, -.15, -.68], ...KNEE, hy: 40, hp: .2, el: [.5, .3, -.6], er: [.4, -.7, .3] }),
  S(.34, { pel: [.05, .49, -.2], lean: [.15, .44, -.12], yaw: 98, h: [.5, 1.08, -.22], b: [.6, .62, .5], ...KNEE, hy: 80, hp: .05, el: [.7, .1, -.3], er: [.6, -.4, .4] }),
];
const scoop = [
  S(-.3, { pel: [.05, .7, -.1], lean: [.1, .46, -.08], yaw: 66, h: [.16, .96, -.12], b: [.3, -.2, .93], fl: [.12, .03, -.5], fr: [0, .02, .36], hy: 0, hp: .1, el: EL, er: ER }),
  S(-.1, { pel: [.06, .52, -.18], lean: [.12, .45, -.12], yaw: 54, h: [.22, .8, -.42], b: [.24, -.7, -.67], fl: [.15, 0, -.66], fr: [0, .03, .4], hy: 0, hp: .25, el: EL, er: ER }),
  S(0, { pel: [.06, .51, -.18], lean: [.11, .45, -.12], yaw: 46, b: [.2, -.42, -.88], fl: [.15, 0, -.66], fr: [0, .03, .4], hy: 0, hp: .15, el: [.4, .3, -.7], er: ER }),
  S(.1, { pel: [.06, .53, -.17], lean: [.08, .465, -.07], yaw: 36, h: [.3, 1.16, -.6], b: [.0, .55, -.83], fl: [.15, 0, -.66], fr: [0, .03, .4], hy: 0, hp: -.2, el: [.5, .4, -.4], er: [.5, -.5, 0] }),
  S(.32, { pel: [.06, .58, -.15], lean: [.05, .475, -.02], yaw: 26, h: [.14, 1.5, -.34], b: [-.15, .8, .58], fl: [.15, 0, -.66], fr: [0, .03, .38], hy: 0, hp: -.5, el: [.7, .2, -.2], er: [.6, -.3, -.1] }),
];
const defend = [
  S(-.3, drive[0]), S(-.12, { ...drive[1], h: [.22, 1.0, -.16], b: [.12, -.5, .86] }),
  S(0, { pel: [.11, .775, -.35], lean: [.17, .445, -.2], yaw: 76, b: [.03, -.95, .3], ...FRONT, hy: 0, hp: .55, el: [.45, .5, -.5], er: ER }),
  S(.5, { pel: [.11, .775, -.35], lean: [.17, .445, -.2], yaw: 76, h: [.36, 1.0, -.6], b: [.03, -.95, .3], ...FRONT, hy: 0, hp: .5, el: [.45, .5, -.5], er: ER }),
].map((k, i) => (i ? k : { ...k, t: -.3 }));
const PLAN = { straight: drive, cover: drive, square: drive, on: drive, loft, flick, pull, hook: pull, cut, uppercut: cut, sweep, reverse, scoop, defend, back };
const lift = { hook: .3, uppercut: .34 };                // the same stroke played higher

const STANCE = { pel: [-.03, .8, 0], lean: [.17, .445, -.075], yaw: 78, h: [.26, .84, -.13], b: [.06, -.99, .1], fl: [.03, 0, -.27], fr: [0, 0, .25], hy: 4, hp: .06, el: [.22, -.75, -.6], er: [.2, -.8, .5] };
const VEC = ['pel', 'lean', 'h', 'b', 'fl', 'fr', 'el', 'er'], NUM = ['yaw', 'hy', 'hp'];

// smooth curve through the stages, for numbers and points alike
function curve(K, name, t) {
  let i = 0; while (i < K.length - 2 && t > K[i + 1].t) i++; const a = K[i], b = K[i + 1], z = K[i - 1], c = K[i + 2], d = b.t - a.t, u = clamp((t - a.t) / d, 0, 1), u2 = u * u, u3 = u2 * u;
  const one = f => { const A = f(a), B = f(b), m0 = z ? (B - f(z)) / (b.t - z.t) * d : 0, m1 = c ? (f(c) - A) / (c.t - a.t) * d : 0; return (2 * u3 - 3 * u2 + 1) * A + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * B + (u3 - u2) * m1; };
  return typeof a[name] === 'number' ? one(k => k[name]) : [0, 1, 2].map(j => one(k => k[name][j]));
}
const pack = o => ({ pel: V(BX + o.pel[0], o.pel[1], o.pel[2]), chest: V(BX + o.pel[0] + o.lean[0], o.pel[1] + o.lean[1], o.pel[2] + o.lean[2]), yaw: o.yaw * rad, hipYaw: (o.yaw * .55 + 34) * rad, headYaw: o.hy * rad, headPitch: -o.hp, tilt: 0, h: V(BX + o.h[0], o.h[1], o.h[2]), bat: V(...o.b).normalize(), open: 0, fl: V(BX + o.fl[0], o.fl[1], o.fl[2]), fr: V(BX + o.fr[0], o.fr[1], o.fr[2]), e0: V(...o.el), e1: V(...o.er), face: V(o.face?.[0] ?? .1, 0, o.face?.[2] ?? -1) });
export const stance = () => pack(STANCE);
export const plan = (id, deep) => (deep && (id === 'straight' || id === 'cover' || id === 'on' || id === 'square') ? back : PLAN[id] || drive);

// The stroke at time t. at: where the ball is met; az: which way it goes; deep: played off the back foot.
export function stroke({ id, az = 0, at, deep, power = .7, missed }, t) {
  let K; const n = plan(id, deep), i0 = n.findIndex(k => k.t === 0), up = lift[id] || 0, turn = SHOTS[id].family === 'drive' ? clamp(az, -45, 75) * rad : clamp(az - SHOTS[id].az, -16, 16) * rad;
  const ball = at || V(BX + .4, .7, -.75), d = V(...n[i0].b).normalize(), hit = [ball.x + (missed ? .16 : 0) - d.x * .56 - BX, ball.y - d.y * .56, ball.z - d.z * .56];
  const bent = clamp((.75 - ball.y) * .16, -.06, .1);
  K = n.map(k => { if (k.t === 0) return { ...k, h: hit }; if (!up || k.t < 0) return k; return { ...k, h: [k.h[0], k.h[1] + up * .7, k.h[2]] }; });
  const o = {}; for (const v of VEC) o[v] = curve(K, v, t); for (const v of NUM) o[v] = curve(K, v, t);
  if (SHOTS[id].family === 'drive') { o.pel[1] -= bent * clamp((t + .3) / .3, 0, 1); }
  if (t > 0 && turn) {                                    // after contact everything follows the ball's direction
    const w = clamp(t / .1, 0, 1), c = Math.cos(turn * w), s = Math.sin(turn * w), r = (p, ox = 0, oz = 0) => { const x = p[0] - ox, z = p[2] - oz; return [ox + x * c - z * s, p[1], oz + z * c + x * s]; };
    o.h = r(o.h, .1, -.2); o.b = r(o.b); o.yaw += turn / rad * .4 * w;
  }
  if (t > 0) o.h[1] += (power - .7) * .16 * clamp(t / .2, 0, 1);
  o.hy += clamp(az, -90, 70) * .45 * clamp((t + .02) / .25, 0, 1) * (SHOTS[id].family === 'drive' ? 1 : 0); const fz = SHOTS[id].family === 'drive' ? turn : 0; o.face = [Math.sin(fz) + .05, 0, -Math.cos(fz)];
  return pack(o);
}

// Which proper stroke a swing means for this ball. The player gives the direction; the ball gives the footwork.
export function choose(c, D) {
  const high = D.length === 'short' || D.length === 'bouncer', deep = high; let id = c.id, base;
  if (id === 'defend') return { id, az: c.az, deep: false };
  const a = c.az, side = ['cut', 'uppercut', 'square'].includes(id) ? 1 : ['pull', 'hook', 'flick'].includes(id) ? -1 : 0;
  if (!high && side && D.cue === (side > 0 ? 'reverse' : 'sweep')) { return { id: D.cue, az: SHOTS[D.cue].az + clamp(a - SHOTS[id].az, -14, 14), deep: false }; }     // you were asked for a sweep and swung that way
  if (id === 'scoop' || id === 'reverse' || id === 'sweep') { if (high) id = id === 'reverse' ? 'cut' : 'pull'; base = SHOTS[c.id].az; }
  else if (side > 0) { id = D.length === 'bouncer' ? 'uppercut' : D.length === 'short' || D.length === 'good' ? 'cut' : 'square'; base = SHOTS[c.id].az; }
  else if (side < 0) { id = D.length === 'bouncer' ? 'hook' : D.length === 'short' ? 'pull' : 'flick'; base = SHOTS[c.id].az; }
  else if (id === 'loft') { if (high) id = D.line === 'off' ? 'uppercut' : 'pull'; base = 0; }
  else { id = a > 16 || (D.line === 'off' && a > -8) ? 'cover' : a < -14 || (D.line === 'leg' && a < 10) ? 'on' : 'straight'; base = SHOTS[id].az * .55; }
  return { id, az: SHOTS[id].az + clamp(a - base, -14, 14), deep };
}
// The path of the hands and the toe of the bat, seen the way you see yourself on screen, in torso lengths from your shoulders.
export function swingLine(id, D, at, n = 46) {
  const deep = D.length === 'short' || D.length === 'bouncer', out = []; for (let i = 0; i < n; i++) { const t = -.28 + .56 * i / (n - 1), p = stroke({ id, az: SHOTS[id].az, at, deep }, t), s = p.chest.clone().add(V(-.02, -.03, 0)), toe = p.h.clone().addScaledVector(p.bat, .74); out.push({ t, h: [(p.h.x - s.x) / .47, (p.h.y - s.y) / .47], b: [(toe.x - s.x) / .47, (toe.y - s.y) / .47], z: (toe.z - s.z) / .47 }); }
  return out;
}
