// Pro shots: complete cricket strokes from backlift to finish. The player's swing decides when, which way and how hard;
// everything else (feet, head, elbows, wrists, bat) is played like a trained batter.
import { V } from './rig.js';
import { SHOTS, STYLES, LEG, OFF, suits, clamp } from './strokes.js';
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
  S(-.13, { pel: [-.03, .88, .1], lean: [.07, .475, -.05], yaw: 62, h: [.26, 1.32, -.02], b: [.72, .35, .6], fl: [-.18, 0, -.3], fr: [.08, 0, .4], hy: 2, hp: .1, el: [.35, -.45, -.8], er: [.5, -.7, .3] }),
  S(0, { pel: [-.04, .88, .1], lean: [.05, .475, -.07], yaw: 30, b: [.78, -.1, -.62], fl: [-.22, 0, -.32], fr: [.08, .01, .4], hy: 0, hp: .15, el: [.15, -.75, -.6], er: [.5, -.8, .0] }),
  S(.08, { pel: [-.05, .88, .08], lean: [.03, .475, -.06], yaw: 2, h: [-.04, 1.33, -.48], b: [-.72, .04, -.69], fl: [-.22, 0, -.32], fr: [.08, .03, .38], hy: -20, hp: .05, el: [-.2, -.35, -.85], er: [.5, -.6, -.3] }),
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
// ---------- the signature strokes ----------
const from = (a, n, f) => a.slice(0, n).map(k => ({ ...k, ...f(k) })), at = (v, x = 0, y = 0, z = 0) => [v[0] + x, v[1] + y, v[2] + z];
const OPEN = { fl: [-.2, 0, -.5], fr: [.02, 0, .26] };   // front leg cleared out of the way
const helicopter = [                                     // a straight bat under the ball, then the wrists carry it right round over the head
  ...from(drive, 3, k => ({ pel: at(k.pel, -.05, 0, .1), fl: [k.fl[0] - .2, k.fl[1], k.fl[2] * .72] })),
  S(0, { pel: [.05, .79, -.22], lean: [.14, .455, -.16], yaw: 62, b: [.02, -.985, -.14], fl: [-.04, 0, -.56], fr: [0, 0, .24], hy: -2, hp: .5, el: EL, er: ER }),
  S(.07, { pel: [.04, .81, -.22], lean: [.1, .465, -.13], yaw: 40, h: [.17, 1.16, -.64], b: [-.42, -.2, -.88], fl: [-.04, 0, -.56], fr: [0, .01, .24], hy: -10, hp: .25, el: [.3, .3, -.7], er: [.4, -.7, .1] }),
  S(.15, { pel: [.03, .84, -.2], lean: [.04, .475, -.06], yaw: 16, h: [.04, 1.52, -.5], b: [-.86, .46, -.1], fl: [-.04, 0, -.56], fr: [.02, .03, .22], hy: -22, hp: 0, el: [.3, .5, -.5], er: [.5, -.2, -.5] }),
  S(.23, { pel: [.02, .87, -.17], lean: [.0, .48, .01], yaw: 2, h: [-.02, 1.76, -.3], b: [-.34, .62, .7], fl: [-.04, 0, -.56], fr: [.04, .06, .18], hy: -28, hp: -.2, el: [.5, .5, -.3], er: [.6, .2, -.4] }),
  S(.31, { pel: [.02, .88, -.16], lean: [-.01, .48, .03], yaw: 4, h: [.03, 1.8, -.22], b: [.62, .6, .5], fl: [-.04, 0, -.56], fr: [.05, .07, .16], hy: -28, hp: -.25, el: [.6, .5, -.2], er: [.7, .2, -.2] }),
  S(.41, { pel: [.02, .87, -.17], lean: [.02, .48, .0], yaw: 14, h: [.1, 1.7, -.34], b: [.66, .55, -.51], fl: [-.04, 0, -.56], fr: [.05, .06, .17], hy: -28, hp: -.2, el: [.6, .4, -.3], er: [.7, -.1, -.1] }),
  S(.54, { pel: [.02, .87, -.17], lean: [.03, .48, -.02], yaw: 6, h: [.0, 1.58, -.42], b: [-.3, .82, -.48], fl: [-.04, 0, -.56], fr: [.04, .05, .18], hy: -28, hp: -.15, el: [.5, .2, -.5], er: [.6, -.3, -.3] }),
];
const whip = [...from(flick, 4, k => ({ fl: [.04, k.fl[1], k.fl[2]] })),
  S(.08, { pel: [.03, .83, -.25], lean: [.08, .47, -.1], yaw: 38, h: [.12, 1.2, -.62], b: [-.66, -.05, -.75], fl: [.04, 0, -.62], fr: [0, .02, .23], hy: -18, hp: .15, el: [.3, .4, -.6], er: [.4, -.7, -.1] }),
  S(.18, { pel: [.02, .86, -.23], lean: [.03, .478, -.04], yaw: 10, h: [-.04, 1.55, -.48], b: [-.78, .6, .05], fl: [.04, 0, -.62], fr: [.02, .05, .2], hy: -38, hp: -.1, el: [.3, .5, -.5], er: [.5, -.3, -.5] }),
  S(.34, { pel: [.02, .88, -.21], lean: [.0, .48, .0], yaw: -14, h: [-.12, 1.7, -.3], b: [-.2, .5, .84], fl: [.04, 0, -.62], fr: [.03, .08, .17], hy: -46, hp: -.2, el: [.3, .5, -.4], er: [.5, .1, -.7] })];
const slog = [
  S(-.3, { pel: [0, .84, .02], lean: [.1, .47, -.05], yaw: 82, h: [.17, 1.3, .14], b: [.22, .9, .38], fl: [-.04, .05, -.34], fr: [.02, 0, .26], hy: 8, hp: .05, el: [.3, -.2, -.8], er: [.5, -.5, .6] }),
  S(-.13, { pel: [-.01, .8, -.08], lean: [.12, .46, -.09], yaw: 72, h: [.28, 1.1, -.0], b: [.5, .15, .85], ...OPEN, hy: 2, hp: .25, el: EL, er: ER }),
  S(0, { pel: [-.02, .79, -.14], lean: [.12, .455, -.13], yaw: 44, b: [.42, -.8, -.42], ...OPEN, hy: -4, hp: .4, el: [.3, .3, -.8], er: [.5, -.8, .1] }),
  S(.08, { pel: [-.03, .81, -.14], lean: [.07, .47, -.11], yaw: 12, h: [.06, 1.2, -.62], b: [-.72, .0, -.69], ...OPEN, hy: -18, hp: .15, el: [0, .4, -.8], er: [.5, -.6, -.3] }),
  S(.18, { pel: [-.03, .85, -.12], lean: [.02, .478, -.05], yaw: -22, h: [-.16, 1.5, -.42], b: [-.8, .58, .15], ...OPEN, hy: -36, hp: -.1, el: [-.2, .4, -.7], er: [.4, -.2, -.7] }),
  S(.36, { pel: [-.02, .88, -.1], lean: [-.02, .48, .0], yaw: -50, h: [-.24, 1.66, -.14], b: [.1, .1, .99], fl: [-.2, 0, -.5], fr: [.0, .09, .18], hy: -46, hp: -.25, el: [-.5, .4, -.4], er: [.2, .3, -.9] }),
];
const slogsweep = [...from(sweep, 3, () => ({})),
  S(.09, { pel: [.03, .49, -.2], lean: [.09, .45, -.13], yaw: 14, h: [.05, .96, -.62], b: [-.72, .08, -.69], ...KNEE, hy: -24, hp: .05, el: [0, .4, -.8], er: [.5, -.5, -.3] }),
  S(.2, { pel: [.03, .53, -.18], lean: [.03, .465, -.06], yaw: -16, h: [-.16, 1.25, -.42], b: [-.76, .62, .2], ...KNEE, hy: -44, hp: -.15, el: [-.3, .4, -.6], er: [.4, -.2, -.7] }),
  S(.38, { pel: [.03, .57, -.16], lean: [-.01, .475, .0], yaw: -42, h: [-.24, 1.4, -.14], b: [.05, .12, .99], ...KNEE, hy: -56, hp: -.3, el: [-.5, .4, -.4], er: [.2, .3, -.9] }),
];
const paddle = [
  S(-.3, { pel: [.04, .7, -.12], lean: [.11, .46, -.09], yaw: 70, h: [.18, 1.0, -.04], b: [.35, .5, .79], fl: [.12, .04, -.5], fr: [0, .02, .36], hy: 2, hp: .15, el: [.4, 0, -.8], er: ER }),
  S(-.11, { pel: [.05, .5, -.2], lean: [.14, .44, -.15], yaw: 58, h: [.28, .86, -.3], b: [.5, -.45, -.5], ...KNEE, hy: 0, hp: .35, el: EL, er: ER }),
  S(0, { pel: [.05, .47, -.21], lean: [.15, .43, -.18], yaw: 50, b: [.2, -.62, -.76], ...KNEE, hy: -6, hp: .45, el: [.4, .3, -.7], er: ER }),
  S(.1, { pel: [.05, .47, -.21], lean: [.13, .435, -.17], yaw: 36, h: [.16, .8, -.64], b: [-.5, -.45, -.74], ...KNEE, hy: -36, hp: .3, el: [.2, .3, -.8], er: [.5, -.7, -.1] }),
  S(.24, { pel: [.04, .48, -.2], lean: [.1, .44, -.15], yaw: 16, h: [.0, .86, -.54], b: [-.95, -.18, -.24], ...KNEE, hy: -80, hp: .15, el: [-.1, .3, -.8], er: [.5, -.6, -.3] }),
  S(.4, { pel: [.04, .49, -.2], lean: [.08, .445, -.14], yaw: 8, h: [-.08, .92, -.46], b: [-.94, .02, .32], ...KNEE, hy: -98, hp: .1, el: [-.3, .3, -.7], er: [.5, -.5, -.4] }),
];
const glance = [...from(flick, 2, k => ({ fl: [.04, k.fl[1], k.fl[2] * .8] })),
  S(-.05, { pel: [.03, .83, -.16], lean: [.14, .455, -.14], yaw: 72, h: [.16, 1.0, -.22], b: [.1, -.85, .5], fl: [.03, 0, -.48], fr: [0, 0, .24], hy: -4, hp: .4, el: EL, er: ER }),
  S(0, { pel: [.03, .83, -.17], lean: [.14, .455, -.15], yaw: 66, b: [.06, -.95, -.3], fl: [.03, 0, -.48], fr: [0, 0, .24], hy: -10, hp: .45, el: [.4, .4, -.6], er: ER }),
  S(.1, { pel: [.03, .84, -.17], lean: [.12, .46, -.14], yaw: 52, h: [.14, 1.1, -.58], b: [-.42, -.72, -.55], fl: [.03, 0, -.48], fr: [0, .01, .24], hy: -44, hp: .3, el: [.4, .3, -.7], er: [.4, -.7, 0] }),
  S(.24, { pel: [.02, .85, -.16], lean: [.1, .465, -.12], yaw: 32, h: [.04, 1.18, -.5], b: [-.82, -.45, -.35], fl: [.03, 0, -.48], fr: [.01, .02, .23], hy: -80, hp: .2, el: [.2, .3, -.8], er: [.4, -.7, -.2] }),
  S(.4, { pel: [.02, .85, -.16], lean: [.09, .467, -.11], yaw: 22, h: [-.02, 1.24, -.46], b: [-.93, -.12, -.1], fl: [.03, 0, -.48], fr: [.01, .03, .22], hy: -98, hp: .15, el: [.1, .3, -.8], er: [.4, -.6, -.3] })];
const insideout = loft.map((k, i) => ({ ...k, pel: at(k.pel, i ? -.13 : -.04), fl: i ? [-.12, k.fl[1], k.fl[2]] : k.fl, lean: at(k.lean, .02), yaw: k.yaw + (i > 3 ? 16 : 0) }));
const DOWN = { fl: [.26, 0, -.8], fr: [-.02, .05, .44] };
const kneedrive = [
  S(-.3, drive[0]), S(-.15, { pel: [.09, .66, -.22], lean: [.16, .45, -.14], yaw: 80, h: [.26, .98, -.04], b: [.3, .3, .9], ...DOWN, hy: 14, hp: .3, el: EL, er: ER }),
  S(-.05, { pel: [.12, .55, -.27], lean: [.18, .43, -.19], yaw: 74, h: [.32, .8, -.28], b: [.24, -.7, .66], ...DOWN, hy: 16, hp: .45, el: EL, er: ER }),
  S(0, { pel: [.12, .53, -.28], lean: [.18, .43, -.2], yaw: 68, b: [.2, -.9, -.34], ...DOWN, hy: 18, hp: .5, el: [.35, .4, -.7], er: ER }),
  S(.08, { pel: [.12, .53, -.28], lean: [.17, .44, -.18], yaw: 58, h: [.34, .96, -.74], b: [.05, -.08, -.99], ...DOWN, hy: 20, hp: .35, el: [.4, .4, -.5], er: ER }),
  S(.18, { pel: [.12, .54, -.28], lean: [.15, .45, -.15], yaw: 46, h: [.3, 1.2, -.66], b: [-.02, .68, -.73], ...DOWN, hy: 20, hp: .1, el: [.5, .3, -.4], er: [.4, -.6, .1] }),
  S(.36, { pel: [.11, .56, -.27], lean: [.12, .46, -.12], yaw: 34, h: [.16, 1.36, -.52], b: [-.24, .72, .65], ...DOWN, hy: 20, hp: 0, el: [.6, .1, -.3], er: [.6, -.5, -.1] }),
].map((k, i) => (i ? k : { ...k, t: -.3 }));
const charge = [                                         // two quick steps towards the bowler, then straight through the line
  S(-.3, { pel: [0, .86, -.12], lean: [.13, .46, -.09], yaw: 82, h: [.19, 1.2, .0], b: [.16, .9, .4], fl: [.05, .06, -.46], fr: [.06, .02, .0], hy: 6, hp: .1, el: [.3, -.2, -.8], er: [.35, -.6, .6] }),
  S(-.15, { pel: [.03, .84, -.3], lean: [.15, .455, -.12], yaw: 80, h: [.2, 1.1, -.12], b: [.2, .4, .9], fl: [.08, .03, -.72], fr: [.16, .05, -.3], hy: 4, hp: .25, el: EL, er: ER }),
  S(-.05, { pel: [.06, .82, -.42], lean: [.15, .455, -.12], yaw: 74, h: [.24, .94, -.32], b: [.1, -.74, .66], fl: [.1, 0, -.86], fr: [.12, .01, -.2], hy: 0, hp: .4, el: EL, er: ER }),
  S(0, { pel: [.06, .82, -.44], lean: [.13, .46, -.1], yaw: 66, b: [.04, -.98, -.18], fl: [.1, 0, -.86], fr: [.12, 0, -.18], hy: 0, hp: .45, el: [.3, .4, -.7], er: ER }),
  S(.07, { pel: [.06, .83, -.45], lean: [.1, .47, -.08], yaw: 52, h: [.3, 1.16, -.9], b: [.02, -.2, -.98], fl: [.1, 0, -.86], fr: [.12, .01, -.18], hy: 0, hp: .25, el: [.4, .5, -.5], er: ER }),
  S(.16, { pel: [.06, .86, -.45], lean: [.05, .478, -.02], yaw: 30, h: [.2, 1.56, -.8], b: [-.05, .82, -.57], fl: [.1, 0, -.86], fr: [.12, .03, -.2], hy: 0, hp: -.15, el: [.5, .5, -.3], er: [.5, -.4, .1] }),
  S(.34, { pel: [.05, .88, -.45], lean: [.02, .48, .0], yaw: 8, h: [.0, 1.76, -.52], b: [-.42, .1, .9], fl: [.1, 0, -.86], fr: [.12, .07, -.24], hy: 0, hp: -.3, el: [.7, .3, -.2], er: [.7, -.1, -.2] }),
];
const latecut = [
  S(-.3, cut[0]), S(-.1, { pel: [.08, .8, .04], lean: [.16, .45, -.06], yaw: 94, h: [.28, 1.3, .0], b: [.55, .6, .58], fl: [.06, 0, -.28], fr: [.3, 0, .28], hy: 34, hp: .25, el: [.5, .1, -.6], er: [.6, -.6, .3] }),
  S(0, { pel: [.1, .77, .0], lean: [.19, .44, -.09], yaw: 92, b: [.86, -.42, .2], fl: [.06, 0, -.28], fr: [.32, 0, .28], hy: 60, hp: .45, el: [.5, .3, -.6], er: [.5, -.8, .2] }),
  S(.1, { pel: [.1, .76, .02], lean: [.2, .435, -.08], yaw: 102, h: [.46, .98, -.42], b: [.8, -.45, .4], fl: [.06, 0, -.28], fr: [.32, 0, .28], hy: 94, hp: .5, el: [.6, .2, -.5], er: [.5, -.8, .3] }),
  S(.24, { pel: [.1, .77, .03], lean: [.19, .44, -.06], yaw: 112, h: [.5, .96, -.26], b: [.6, -.42, .68], fl: [.06, 0, -.28], fr: [.32, 0, .28], hy: 118, hp: .35, el: [.7, .1, -.4], er: [.5, -.7, .4] }),
  S(.42, { pel: [.1, .79, .03], lean: [.17, .45, -.05], yaw: 108, h: [.48, 1.02, -.24], b: [.62, -.3, .72], fl: [.06, 0, -.28], fr: [.32, 0, .28], hy: 128, hp: .25, el: [.7, .1, -.4], er: [.5, -.7, .4] }),
].map((k, i) => (i ? k : { ...k, t: -.3 }));
const smash = [
  S(-.3, { pel: [-.02, .87, .06], lean: [.08, .475, -.03], yaw: 84, h: [.18, 1.3, .14], b: [.4, .8, .45], fl: [-.06, .04, -.3], fr: [.06, 0, .34], hy: 6, hp: 0, el: [.4, -.2, -.7], er: [.6, -.5, .5] }),
  S(-.11, { pel: [-.04, .86, .04], lean: [.08, .472, -.06], yaw: 66, h: [.34, 1.24, -.06], b: [.86, .1, .5], ...OPEN, hy: 2, hp: .1, el: [.5, .1, -.7], er: [.5, -.7, .2] }),
  S(0, { pel: [-.04, .86, .0], lean: [.06, .473, -.09], yaw: 36, b: [.58, -.12, -.8], ...OPEN, hy: 0, hp: .15, el: [.4, .3, -.8], er: [.5, -.8, 0] }),
  S(.08, { pel: [-.04, .87, -.03], lean: [.04, .474, -.1], yaw: 14, h: [.16, 1.32, -.66], b: [-.12, .08, -.99], ...OPEN, hy: 0, hp: .08, el: [.2, .5, -.7], er: [.6, -.5, -.1] }),
  S(.18, { pel: [-.04, .88, -.04], lean: [.02, .476, -.07], yaw: -8, h: [-.06, 1.46, -.58], b: [-.84, .3, -.45], ...OPEN, hy: -4, hp: -.02, el: [-.1, .4, -.8], er: [.5, -.3, -.6] }),
  S(.36, { pel: [-.04, .89, -.03], lean: [.0, .478, -.03], yaw: -34, h: [-.22, 1.56, -.3], b: [-.55, .5, .67], fl: [-.2, 0, -.5], fr: [.04, .07, .22], hy: -6, hp: -.1, el: [-.5, .3, -.5], er: [.3, 0, -.9] }),
];
const shortarm = [pull[0], pull[1],
  S(0, { pel: [-.04, .87, .06], lean: [.06, .474, -.07], yaw: 40, b: [.62, -.3, -.72], fl: [-.2, 0, -.34], fr: [.08, 0, .36], hy: 0, hp: .15, el: [.4, .1, -.9], er: [.5, -.8, .1] }),
  S(.08, { pel: [-.04, .87, .04], lean: [.05, .474, -.07], yaw: 22, h: [.1, 1.24, -.52], b: [-.42, .2, -.89], fl: [-.2, 0, -.34], fr: [.08, .01, .36], hy: -14, hp: .05, el: [.3, .0, -.9], er: [.6, -.7, 0] }),
  S(.18, { pel: [-.04, .88, .03], lean: [.04, .476, -.05], yaw: 4, h: [.02, 1.36, -.44], b: [-.72, .66, -.2], fl: [-.2, 0, -.34], fr: [.08, .02, .35], hy: -30, hp: -.05, el: [.2, -.1, -.9], er: [.6, -.7, -.2] }),
  S(.36, { pel: [-.04, .88, .03], lean: [.03, .477, -.04], yaw: -6, h: [-.02, 1.42, -.38], b: [-.5, .84, .2], fl: [-.2, 0, -.34], fr: [.08, .03, .34], hy: -36, hp: -.1, el: [.2, -.2, -.9], er: [.6, -.7, -.3] })];
const oneleg = [pull[0], pull[1],
  S(0, { pel: [-.02, .89, .14], lean: [.05, .476, -.06], yaw: 30, b: [.78, -.08, -.62], fl: [-.1, .16, -.24], fr: [.04, .0, .3], hy: 0, hp: .1, el: [.4, .2, -.8], er: [.5, -.8, 0] }),
  S(.08, { pel: [-.02, .9, .14], lean: [.02, .478, -.04], yaw: 0, h: [-.05, 1.36, -.44], b: [-.74, .06, -.67], fl: [-.1, .34, -.2], fr: [.04, .01, .3], hy: -22, hp: .02, el: [-.1, .3, -.8], er: [.5, -.6, -.3] }),
  S(.18, { pel: [-.02, .9, .15], lean: [.0, .48, -.01], yaw: -36, h: [-.26, 1.46, -.24], b: [-.88, .32, .35], fl: [-.14, .46, -.12], fr: [.04, .02, .28], hy: -56, hp: 0, el: [-.5, .1, -.6], er: [.3, -.3, -.7] }),
  S(.38, { pel: [-.02, .9, .16], lean: [-.02, .48, .02], yaw: -72, h: [-.32, 1.56, .02], b: [.05, .3, .95], fl: [-.2, .48, -.02], fr: [.03, .03, .26], hy: -92, hp: -.05, el: [-.7, 0, -.1], er: [0, .1, -1] })];
const ramp = [
  S(-.3, { pel: [.02, .84, .04], lean: [.1, .47, -.05], yaw: 74, h: [.2, 1.22, -.02], b: [.3, .5, .81], fl: [.06, .03, -.36], fr: [.06, 0, .36], hy: 4, hp: .02, el: EL, er: ER }),
  S(-.12, { pel: [.02, .78, .06], lean: [.08, .47, -.03], yaw: 62, h: [.24, 1.16, -.2], b: [.5, -.1, -.5], fl: [.06, 0, -.4], fr: [.06, 0, .38], hy: 0, hp: 0, el: [.5, .1, -.6], er: ER }),
  S(0, { pel: [.02, .75, .06], lean: [.05, .475, .0], yaw: 52, b: [.3, .02, -.95], fl: [.06, 0, -.4], fr: [.06, 0, .38], hy: 0, hp: -.1, el: [.5, .1, -.6], er: [.5, -.7, 0] }),
  S(.1, { pel: [.02, .75, .07], lean: [.0, .478, .05], yaw: 44, h: [.24, 1.5, -.34], b: [.12, .62, -.77], fl: [.06, 0, -.4], fr: [.06, 0, .38], hy: 0, hp: -.45, el: [.6, .3, -.4], er: [.6, -.5, 0] }),
  S(.24, { pel: [.02, .77, .07], lean: [-.03, .478, .09], yaw: 38, h: [.18, 1.68, -.2], b: [.02, .96, .26], fl: [.06, 0, -.4], fr: [.06, 0, .38], hy: 20, hp: -.75, el: [.7, .2, -.2], er: [.7, -.3, -.1] }),
  S(.42, { pel: [.02, .8, .07], lean: [-.03, .478, .08], yaw: 36, h: [.16, 1.68, -.18], b: [.0, .86, .5], fl: [.06, 0, -.4], fr: [.06, 0, .38], hy: 40, hp: -.7, el: [.7, .2, -.2], er: [.7, -.3, -.1] }),
];
const revscoop = [
  S(-.3, { pel: [.04, .7, -.1], lean: [.1, .46, -.09], yaw: 62, h: [.06, 1.0, -.14], b: [-.3, .4, .86], fl: [.1, .04, -.5], fr: [0, .02, .36], hy: 2, hp: .1, el: [.2, 0, -.8], er: [.5, -.6, .3] }),
  S(-.11, { pel: [.05, .51, -.19], lean: [.13, .44, -.14], yaw: 56, h: [.12, .78, -.36], b: [-.5, -.5, -.4], ...KNEE, hy: 4, hp: .25, el: [.2, .1, -.8], er: [.5, -.7, .1] }),
  S(0, { pel: [.05, .49, -.2], lean: [.13, .44, -.15], yaw: 62, b: [-.18, -.44, -.88], ...KNEE, hy: 10, hp: .2, el: [.3, .3, -.7], er: [.5, -.8, .1] }),
  S(.1, { pel: [.05, .5, -.19], lean: [.12, .45, -.11], yaw: 72, h: [.34, 1.02, -.6], b: [.4, .42, -.81], ...KNEE, hy: 50, hp: -.15, el: [.5, .4, -.5], er: [.5, -.6, .2] }),
  S(.24, { pel: [.05, .53, -.18], lean: [.1, .46, -.06], yaw: 90, h: [.42, 1.28, -.34], b: [.55, .82, .16], ...KNEE, hy: 96, hp: -.45, el: [.7, .2, -.3], er: [.6, -.5, .3] }),
  S(.42, { pel: [.05, .55, -.17], lean: [.09, .46, -.05], yaw: 96, h: [.42, 1.3, -.26], b: [.4, .72, .57], ...KNEE, hy: 124, hp: -.5, el: [.7, .2, -.2], er: [.6, -.5, .3] }),
];
const LEFT = { fl: [.02, 0, .34], fr: [.14, 0, -.46], sw: 1 };   // feet and hands have swapped: now a left-hander
const switchhit = [
  S(-.34, { pel: [0, .84, 0], lean: [.1, .46, -.07], yaw: 60, h: [.14, 1.08, -.08], b: [.0, .8, .6], fl: [.06, .05, -.16], fr: [.0, .05, .1], sw: 0, hy: 2, hp: .1, el: [.2, -.3, -.8], er: [.4, -.7, .3] }),
  S(-.15, { pel: [.02, .8, -.06], lean: [.04, .465, -.12], yaw: -22, h: [-.06, 1.16, -.34], b: [-.5, .72, .48], ...LEFT, hy: 0, hp: .25, el: [-.6, -.6, .1], er: [-.1, -.1, -.9] }),
  S(0, { pel: [.03, .77, -.1], lean: [.06, .455, -.17], yaw: 4, b: [-.46, -.74, -.5], ...LEFT, hy: 4, hp: .4, el: [-.5, -.8, 0], er: [-.2, .3, -.8] }),
  S(.08, { pel: [.04, .79, -.11], lean: [.08, .465, -.13], yaw: 38, h: [.24, 1.12, -.66], b: [.66, .0, -.75], ...LEFT, hy: 18, hp: .15, el: [-.3, -.7, -.3], er: [.3, .4, -.8] }),
  S(.18, { pel: [.04, .83, -.1], lean: [.08, .475, -.06], yaw: 74, h: [.46, 1.42, -.46], b: [.84, .52, .1], ...LEFT, hy: 36, hp: -.05, el: [.1, -.3, -.8], er: [.6, .4, -.4] }),
  S(.36, { pel: [.04, .86, -.08], lean: [.08, .478, -.02], yaw: 102, h: [.52, 1.6, -.14], b: [.05, .16, .98], fl: [.04, .07, .28], fr: [.14, 0, -.46], sw: 1, hy: 46, hp: -.2, el: [.5, .2, -.6], er: [.8, .4, 0] }),
];
const blockback = [back[0], S(-.12, { ...back[1], h: [.2, 1.12, -.14], b: [.1, -.5, .86] }),
  S(0, { pel: [.03, .9, .12], lean: [.14, .46, -.12], yaw: 78, b: [.03, -.96, .22], fl: [.05, .03, -.1], fr: [.06, 0, .42], hy: 0, hp: .4, el: [.5, .5, -.4], er: ER }),
  S(.5, { pel: [.03, .9, .12], lean: [.14, .46, -.12], yaw: 78, h: [.3, 1.14, -.4], b: [.03, -.96, .22], fl: [.05, .02, -.1], fr: [.06, 0, .42], hy: 0, hp: .4, el: [.5, .5, -.4], er: ER })];
const PLAN = { punch: back, helicopter, whip, slog, slogsweep, paddle, glance, insideout, kneedrive, charge, latecut, smash, shortarm, oneleg, ramp, revscoop, switchhit,  straight: drive, cover: drive, square: drive, on: drive, loft, flick, pull, hook: pull, cut, uppercut: cut, sweep, reverse, scoop, defend, back };
const lift = { hook: .3, uppercut: .34 };                // the same stroke played higher

const STANCE = { pel: [-.03, .8, 0], lean: [.17, .445, -.075], yaw: 78, h: [.26, .84, -.13], b: [.06, -.99, .1], fl: [.03, 0, -.27], fr: [0, 0, .25], hy: 4, hp: .06, el: [.3, -.5, -.75], er: [.2, -.8, .5] };
// letting the bat down after the stroke, eyes still on the ball
const EASE = { pel: [-.01, .88, -.06], lean: [.1, .47, -.06], yaw: 52, h: [.2, 1.04, -.34], b: [-.1, -.62, -.78], fl: [.05, 0, -.36], fr: [0, 0, .22], hy: 0, hp: .04, el: [.3, -.6, -.6], er: [.4, -.8, .2] };
const VEC = ['pel', 'lean', 'h', 'b', 'fl', 'fr', 'el', 'er'], NUM = ['yaw', 'hy', 'hp', 'sw'];

// smooth curve through the stages, for numbers and points alike
function curve(K, name, t) {
  let i = 0; while (i < K.length - 2 && t > K[i + 1].t) i++; const a = K[i], b = K[i + 1], z = K[i - 1], c = K[i + 2], d = b.t - a.t, u = clamp((t - a.t) / d, 0, 1), u2 = u * u, u3 = u2 * u;
  const one = f => { const A = f(a), B = f(b), m0 = z ? (B - f(z)) / (b.t - z.t) * d : 0, m1 = c ? (f(c) - A) / (c.t - a.t) * d : 0; return (2 * u3 - 3 * u2 + 1) * A + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * B + (u3 - u2) * m1; };
  return name === 'sw' ? ((t > (a.t + b.t) / 2 ? b : a).sw || 0) : typeof a[name] === 'number' ? one(k => k[name]) : [0, 1, 2].map(j => one(k => k[name][j]));
}
const pack = o => ({ pel: V(BX + o.pel[0], o.pel[1], o.pel[2]), chest: V(BX + o.pel[0] + o.lean[0], o.pel[1] + o.lean[1], o.pel[2] + o.lean[2]), yaw: o.yaw * rad, hipYaw: ((o.lead ?? o.yaw) * .55 + 34) * rad, headYaw: o.hy * rad, headPitch: -o.hp, tilt: o.tilt || 0, swap: o.sw || 0, fy0: (o.fy?.[0] ?? 40) * rad, fy1: (o.fy?.[1] ?? 80) * rad, fp0: o.fp?.[0] || 0, fp1: o.fp?.[1] || 0, h: V(BX + o.h[0], o.h[1], o.h[2]), bat: V(...o.b).normalize(), open: 0, fl: V(BX + o.fl[0], o.fl[1], o.fl[2]), fr: V(BX + o.fr[0], o.fr[1], o.fr[2]), e0: V(...o.el), e1: V(...o.er), face: V(o.face?.[0] ?? .1, 0, o.face?.[2] ?? -1) });
export const stance = () => pack({ ...STANCE, tilt: -.05 });
export const easing = () => pack({ ...EASE, fy: [35, 70] });
export const finishOf = (id, deep) => plan(id, deep).at(-1).t;
export const plan = (id, deep) => (deep && id === 'defend' ? blockback : deep && (id === 'straight' || id === 'cover' || id === 'on' || id === 'square') ? back : PLAN[id] || drive);

// What a trained body adds by itself: hips that start the swing before the shoulders, a dipping front shoulder,
// a back heel that comes off the ground, and feet that point where the ball goes. tilt above 0 drops the back shoulder.
const DIP = { drive: [[-.3, -.1], [-.14, -.13], [-.05, .02], [0, .1], [.08, .2], [.18, .16], [.34, .02]], flick: [[-.3, -.1], [-.14, -.1], [0, .08], [.1, .14], [.34, 0]], pull: [[-.3, -.06], [-.12, .0], [0, .1], [.1, .02], [.34, -.1]], cut: [[-.3, -.08], [-.12, -.12], [0, -.15], [.1, -.1], [.34, .02]], sweep: [[-.3, -.05], [-.1, .04], [0, .12], [.12, .05], [.34, -.06]], other: [[-.3, -.06], [0, .05], [.34, 0]] };
const line = (a, t) => { if (t <= a[0][0]) return a[0][1]; for (let i = 1; i < a.length; i++) if (t <= a[i][0]) { const u = (t - a[i - 1][0]) / (a[i][0] - a[i - 1][0]), k = u * u * (3 - 2 * u); return a[i - 1][1] + (a[i][1] - a[i - 1][1]) * k; } return a[a.length - 1][1]; };
function body(o, K, family, deep, az, t) {
  const left = o.sw || 0, kneel = o.pel[1] < .66, e = clamp((t + .02) / .2, 0, 1), up = e * e * (3 - 2 * e); o.lead = curve(K, 'yaw', t + .05 * clamp((t + .22) / .1, 0, 1));
  o.tilt = left ? 0 : line(DIP[family] || DIP.other, t); const front = ['drive', 'flick', 'whirl'].includes(family) && !deep;
  o.fy = left ? [95, 20] : kneel ? [18, 30] : [family === 'cut' ? 62 : family === 'pull' ? 20 : clamp(38 + az * .25, 15, 60), family === 'cut' ? 96 : family === 'pull' ? 78 - 48 * up : front ? 82 - 36 * up : 80 - 14 * up];
  const step = clamp(o.fl[1] * 5, 0, .3), rise = front ? .1 + .62 * up : family === 'pull' ? .55 * up : deep && family === 'drive' ? .12 * up : 0; o.fp = left ? [.3 * up, 0] : kneel ? [0, 1.05] : [-step, rise]; if (rise > .05 && !left && !kneel) o.fr = [o.fr[0], o.fr[1] * .2, o.fr[2]]; return o;
}
// The stroke at time t. at: where the ball is met; az: which way it goes; deep: played off the back foot.
export function stroke({ id, az = 0, at, deep, power = .7, missed }, t) {
  let K; const n = plan(id, deep), i0 = n.findIndex(k => k.t === 0), up = lift[id] || 0, turn = SHOTS[id].family === 'drive' ? clamp(az, -45, 75) * rad : clamp(az - SHOTS[id].az, -16, 16) * rad;
  const ball = at || V(BX + .4, .7, -.75), d = V(...n[i0].b).normalize(), reach = .56 - clamp((ball.y - .5) * .35, 0, .14) * Math.max(0, -d.y), hit = [ball.x + (missed ? .16 : 0) - d.x * reach - BX, ball.y - d.y * reach, ball.z - d.z * reach];   // a higher ball is met higher up the blade
  const bent = clamp((.75 - ball.y) * .16, -.06, .1);
  K = n.map(k => { if (k.t === 0) return { ...k, h: hit }; if (!up || k.t < 0) return k; return { ...k, h: [k.h[0], k.h[1] + up * .7, k.h[2]] }; });
  const o = {}; for (const v of VEC) o[v] = curve(K, v, t); for (const v of NUM) o[v] = curve(K, v, t);
  if (SHOTS[id].family === 'drive') { o.pel[1] -= bent * clamp((t + .3) / .3, 0, 1); }
  if (SHOTS[id].family === 'cut') {                       // a ball close to the body: step away to make room for the arms
    const c = n[i0], room = clamp(.36 - (hit[0] - c.pel[0] - c.lean[0]), 0, .36) * clamp((t + .32) / .22, 0, 1) * clamp((1.1 - t) / .5, 0, 1); o.pel[0] -= room; o.fl[0] -= room * .8; o.fr[0] -= room * .8;
  }
  if (t > 0 && turn) {                                    // after contact everything follows the ball's direction
    const w = clamp(t / .1, 0, 1), c = Math.cos(turn * w), s = Math.sin(turn * w), r = (p, ox = 0, oz = 0) => { const x = p[0] - ox, z = p[2] - oz; return [ox + x * c - z * s, p[1], oz + z * c + x * s]; };
    o.h = r(o.h, .1, -.2); o.b = r(o.b); o.yaw += turn / rad * .4 * w;
  }
  if (t > 0) o.h[1] += (power - .7) * .16 * clamp(t / .2, 0, 1);
  o.hy += clamp(az, -90, 70) * .45 * clamp((t + .02) / .25, 0, 1) * (SHOTS[id].family === 'drive' ? 1 : 0); const fz = SHOTS[id].family === 'drive' ? turn : 0; o.face = [Math.sin(fz) + .05, 0, -Math.cos(fz)];
  return pack(body(o, K, SHOTS[id].family, deep, az, t));
}

// Which proper stroke a swing means for this ball. The player gives the direction; the ball gives the footwork.
export function choose(c, D) {
  const high = D.length === 'short' || D.length === 'bouncer', deep = high; let id = c.id, base;
  const ask = SHOTS[D.cue], low = (x, y) => ({ id: x, az: SHOTS[x].az + clamp(c.az - SHOTS[y].az, -12, 12), deep: false }); if (D.only && !ask.sig && (id === D.cue || (Math.abs(ask.az) < 10 ? ['straight', 'loft', 'cover', 'on'] : ask.az > 0 ? OFF : LEG).includes(id))) return { ...low(D.cue, id), deep };        // practising one stroke
  if (ask?.sig && (id === D.cue || ask.sig.like.includes(id))) return low(D.cue, id);             // you were asked for a signature stroke and swung that way
  if (id === 'defend') return { id, az: c.az, deep };
  const a = c.az, side = ['cut', 'uppercut', 'square'].includes(id) ? 1 : ['pull', 'hook', 'flick'].includes(id) ? -1 : 0;
  if (id === 'scoop' || id === 'reverse' || id === 'sweep') { if (high) id = id === 'reverse' ? 'cut' : 'pull'; base = SHOTS[c.id].az; }
  else if (side > 0) { id = D.length === 'bouncer' ? 'uppercut' : D.length === 'short' || D.length === 'good' ? 'cut' : 'square'; base = SHOTS[c.id].az; }
  else if (side < 0) { id = D.length === 'bouncer' ? 'hook' : D.length === 'short' ? 'pull' : 'flick'; base = SHOTS[c.id].az; }
  else if (id === 'loft') { if (high) id = D.line === 'off' ? 'uppercut' : 'pull'; base = 0; }
  else { id = a > 16 || (D.line === 'off' && a > -8) ? 'cover' : a < -14 || (D.line === 'leg' && a < 10) ? 'on' : 'straight'; base = SHOTS[id].az * .55; }
  const own = STYLES[D.style]?.make[id]; if (own && suits(own, D)) return low(own, id);                                          // your batting style has its own answer to this ball
  if (deep && id === 'cover') id = 'punch'; return { id, az: SHOTS[id].az + clamp(a - base, -14, 14), deep };
}
// The path of the hands and the toe of the bat, seen the way you see yourself on screen, in torso lengths from your shoulders.
export function swingLine(id, D, at, n = 46) {
  const deep = D.length === 'short' || D.length === 'bouncer', out = []; const end = Math.max(.28, finishOf(id, deep) - .06); for (let i = 0; i < n; i++) { const t = -.28 + (.28 + end) * i / (n - 1), p = stroke({ id, az: SHOTS[id].az, at, deep }, t), s = p.chest.clone().add(V(-.02, -.03, 0)), toe = p.h.clone().addScaledVector(p.bat, .74); out.push({ t, h: [(p.h.x - s.x) / .47, (p.h.y - s.y) / .47], b: [(toe.x - s.x) / .47, (toe.y - s.y) / .47], z: (toe.z - s.z) / .47 }); }
  return out;
}
