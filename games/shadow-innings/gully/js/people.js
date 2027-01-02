// The people of the gully: bodies put together from clothes, hair and hats, and everything they do besides batting.
import * as THREE from '../../lib/three.module.min.js';
import { Player, kitMaterial, bodies, mix, smooth, V } from '../../js/players.js';
import { PIECES, compose } from '../../js/parts.js';
const pick = a => a[Math.floor(Math.random() * a.length)], S = Math.sin, CO = Math.cos;
export const SKINS = ['#e0b48c', '#c9956b', '#b07a50', '#96623e', '#7a4c30', '#5f3a26'], HAIRCOL = ['#15100d', '#2a1a10', '#4a2c18', '#7a4a22', '#b5b0a8', '#a8342a'];
export const HAIR = { h_short: 'Side part', h_side: 'Fringe', h_spike: 'Messy', h_curl: 'Curly', h_slick: 'Combed back', h_long: 'Long', h_tail: 'Ponytail', h_bun: 'Bun', none: 'Shaved' }, FACES = { 1: 'Face 1', 2: 'Face 2', 3: 'Face 3', 4: 'Face 4' };
export const HATS = { none: 'No hat', cap: 'Cap', capback: 'Cap, backwards', beanie: 'Beanie', turban: 'Turban', band: 'Headband', helmet: 'Helmet' }, EYES = { none: 'None', glasses: 'Glasses', shades: 'Sunglasses' };
export const TOPS = { tee: 'T-shirt', full: 'Full sleeves', vest: 'Vest', kurta: 'Kurta' }, PRINTS = { jersey: 'Team jersey', plain: 'Plain', stripe: 'Stripes', check: 'Checks', burst: 'Burst', fade: 'Fade' }, LEGS = { jeans: 'Jeans', shorts: 'Shorts' }, FEET = { shoe: 'Sports shoes', sandal: 'Chappals' };
export const COLOURS = ['#e0721c', '#c92a1e', '#f2c21a', '#2f7d4f', '#0f7f8a', '#1d54b8', '#5a3f8a', '#c9417a', '#f4f2ea', '#8a9499', '#26292d', '#7a4a26'];

// Shirt pictures, in metres: x across, y up from the ground.
function print(kind) {
  return (g, R, back, k, name, num) => {
    R(k.shirt, -.5, .7, 1, 1); const t = k.trim, text = (s, y, h, w, f) => { g.save(); g.translate(0, y); g.scale(1 / 1000, -1 / 1000); g.fillStyle = f; g.textAlign = 'center'; g.font = `700 ${h * 1000}px Teko,sans-serif`; g.fillText(s, 0, 0, w * 1000); g.restore(); };
    if (kind === 'stripe') for (let i = 0; i < 9; i++) R(t, -.5, .8 + i * .075, 1, .03);
    if (kind === 'check') { g.globalAlpha = .45; for (let i = 0; i < 9; i++) R(t, -.5, .78 + i * .08, 1, .034); for (let i = -6; i < 7; i++) R(t, i * .07 - .015, .7, .03, .8); g.globalAlpha = 1; }
    if (kind === 'fade') { const q = g.createLinearGradient(0, .78, 0, 1.3); q.addColorStop(0, t); q.addColorStop(1, t + '00'); g.fillStyle = q; g.fillRect(-.5, .7, 1, .7); }
    if (kind === 'burst') { g.fillStyle = t; for (let i = 0; i < 11; i++) { const a = i / 11 * 6.28; g.beginPath(); g.moveTo(0, 1.15); g.lineTo(CO(a) * .7, 1.15 + S(a) * .7); g.lineTo(CO(a + .28) * .7, 1.15 + S(a + .28) * .7); g.fill(); } g.fillStyle = k.shirt; g.beginPath(); g.arc(0, 1.15, .11, 0, 7); g.fill(); }
    if (kind === 'jersey') { for (const s of [-1, 1]) { R(t, s > 0 ? .205 : -.5, .7, .295, .8); R(k.shirt, s > 0 ? .222 : -.5, .7, .278, .8); } g.globalAlpha = .9; g.fillStyle = t; for (let i = 0; i < 3; i++) { g.beginPath(); const y = 1.02 - i * .045; g.moveTo(-.2, y + .05); g.lineTo(0, y - .01); g.lineTo(.2, y + .05); g.lineTo(.2, y + .05 - .016 + i * .003); g.lineTo(0, y - .026 + i * .003); g.lineTo(-.2, y + .034 + i * .003); g.fill(); } g.globalAlpha = 1; }
    if (kind === 'kurta') { R(t, -.012, 1.16, .024, .27); for (let i = 0; i < 4; i++) { g.fillStyle = '#f6e6b8'; g.beginPath(); g.arc(0, 1.2 + i * .06, .006, 0, 7); g.fill(); } R(t, -.5, .745, 1, .03); }
    g.globalAlpha = .05; for (let i = -20; i < 21; i++) for (let j = 0; j < 46; j++) R((i + j) % 2 ? '#000' : '#fff', i * .013, .76 + j * .0145, .006, .007); g.globalAlpha = 1; if (kind !== 'kurta') R(t, -.1, 1.452, .2, .05);
    if (kind !== 'kurta' && kind !== 'check') { const ink = k.ink; if (back) { if (name) text(name.toUpperCase().slice(0, 11), 1.27, .07, .25, ink); if (num != null && num !== '') text(String(num), 1.03, .26, .24, ink); } else if (kind === 'jersey' || kind === 'fade') { text(k.team || 'GULLY', 1.14, .058, .22, ink); } }
  };
}
const light = c => { const k = new THREE.Color(c); return k.r * .3 + k.g * .59 + k.b * .11 > .22; };
export const DEFAULT = { name: 'You', num: '7', skin: '#b07a50', face: '1', hair: 'h_short', hairCol: '#15100d', beard: .3, top: 'tee', topCol: '#e0721c', trim: '#17181c', print: 'jersey', legs: 'jeans', legCol: '#2b3f5f', feet: 'shoe', feetCol: '#f4f2ea', hat: 'none', hatCol: '#26292d', eyes: 'none', height: 1, build: 1, pads: false, gloves: false, girl: false };

const GIRL_HAIR = ['h_long', 'h_tail', 'h_bun'];
export function bodyOf(L, o = {}) {                       // o.bat: hands closed round a bat, o.lo: light version for people far away
  const lo = o.lo ? '_lo' : '', f = L.girl ? '_f' : '', has = a => a.find(n => PIECES[n]), p = n => has([n + f + lo, n + lo, n + f, n]), long = L.top === 'full' || L.top === 'kurta', face = L.girl ? '' : L.face && L.face !== '1' ? L.face : '', list = [o.lo ? has(['head' + face + f + lo, 'head' + f + lo, 'head_lo']) : has(['head' + face + f, 'head' + f, 'head']), p('neck'), o.bat && L.gloves ? 'glove' : p(o.bat ? 'fist' : 'hand')];
  if (L.saree) list.push(p('arms'), p('blouse'), p('skirt'), p('pallu'), p('foot'), p('sandal')); else { list.push(p(L.top)); if (!long) list.push(p(L.top === 'vest' ? 'armsv' : 'arms')); list.push(p(L.legs)); if (L.legs === 'shorts') list.push(p('legs')); if (L.feet === 'sandal') list.push(p('foot')); list.push(p(L.feet)); if (L.pads && !o.lo) list.push('pad'); }
  const helm = L.hat === 'helmet', capd = ['cap', 'capback', 'beanie', 'turban'].includes(L.hat), tail = GIRL_HAIR.includes(L.hair); if (helm) list.push('helmet', ...(o.site ? [] : ['grille'])); else { if (L.hat !== 'none' && L.hat) list.push(p(L.hat)); if (L.hair !== 'none') list.push(capd && !tail ? has(['h_cap' + lo, 'h_cap']) : tail ? has([L.hair + '_f' + lo, L.hair + '_f']) : p(L.hair)); } if (capd && tail && !o.lo) list.push(p('h_cap')); if (L.eyes && L.eyes !== 'none' && !helm) list.push(L.eyes);
  return compose(list, `${!!L.saree}${L.top === 'kurta'}${capd}${!!L.pads}`, (n, P, N) => {
    if (n.startsWith('blouse') && P[1] < 1.06) { P[0] *= .88; P[2] *= .84; } else if (L.top === 'kurta' && n.startsWith('jeans') && P[1] > .5) { const k = 1 - .42 * Math.min(1, (P[1] - .5) / .12), c = .105 * Math.sign(P[0]), z = -.06 * Math.max(0, .9 - P[1]) / .4; P[0] = c + (P[0] - c) * k; P[2] = z + (P[2] - z) * k; } else if (L.pads && !L.saree && n.startsWith('jeans') && P[1] < .62) for (let a = 0; a < 3; a++) P[a] -= N[a] * .022; else if (capd && tail && n.startsWith('h_') && P[1] > 1.62) { P[0] *= .9; P[1] = 1.62 + (P[1] - 1.62) * .55; P[2] = -.03 + (P[2] + .03) * .9; }
  });
}
const skins = {}; export function skinOf(L, low, team) { const k = JSON.stringify([L, low, team]); if (skins[k]) return skins[k]; const K = { cloth: L.hat !== 'helmet', saree: !!L.saree, skin: L.skin, shirt: L.topCol, trim: L.trim, pants: L.saree ? L.sareeCol : L.legCol, shoe: L.feetCol, hat: L.hatCol, dark: L.trim, hair: L.hairCol, wire: L.eyes === 'shades' ? '#15171a' : '#3a3d42', beard: L.girl ? 0 : L.beard, ink: light(L.topCol) ? '#17181c' : '#ffffff', team, print: print(L.top === 'kurta' ? 'kurta' : L.saree ? 'plain' : L.print) }; const m = kitMaterial(K, L.saree || L.top === 'kurta' || L.noName ? '' : L.name, L.num, 0, low); return skins[k] = m; }
export const dropSkins = () => { for (const k in skins) { skins[k].map?.dispose(); skins[k].dispose(); delete skins[k]; } };

// looks for the computer's players and the neighbours
export function lookFor(c, team, i = 0) { const h = (c.look * 7 + 3) % 13; return { ...DEFAULT, name: c.name, num: String((c.look * 17 + 4) % 98 + 1), girl: !!c.girl, face: String(c.look * 5 % 3 + 1), skin: SKINS[(c.look * 5 + 1) % 6], hair: c.girl ? ['h_tail', 'h_long', 'h_bun', 'h_tail'][c.look % 4] : ['h_short', 'h_side', 'h_spike', 'h_curl', 'h_short', 'h_slick'][c.look % 6], hairCol: h === 5 ? '#7a4a22' : '#15100d', beard: [0, .15, .5, .85, 0, .3][c.look % 6], top: c.look % 7 === 3 ? 'full' : 'tee', topCol: team.col, trim: team.trim, print: 'jersey', legs: c.look % 3 === 1 ? 'shorts' : 'jeans', legCol: ['#2b3f5f', '#3a3d42', '#6b5a42', '#1f2a3a', '#4a5a4a'][c.look % 5], feet: c.look % 4 === 2 ? 'sandal' : 'shoe', feetCol: ['#f4f2ea', '#26292d', '#c92a1e', '#1d54b8'][c.look % 4], hat: ['none', 'none', 'cap', 'none', 'capback', 'none', 'band', 'none', 'beanie', 'none', 'turban', 'none'][c.look % 12], hatCol: team.trim === '#ffffff' ? team.col : team.trim, eyes: c.look % 9 === 4 ? 'glasses' : 'none', height: .9 + (c.look % 5) * .03, build: .95 + (c.look % 4) * .04, short: team.name.split(' ').at(-1).toUpperCase() }; }
export function neighbour(r, kind) {
  const P = a => a[Math.floor(r() * a.length)], old = kind === 'uncle' || kind === 'aunty', kid = kind === 'kid', L = { ...DEFAULT, noName: true, face: old ? '4' : String(1 + Math.floor(r() * 3)), skin: P(SKINS), hairCol: old && r() < .5 ? '#b5b0a8' : '#15100d', beard: kid ? 0 : r() < .5 ? .5 : .05, hair: P(['h_short', 'h_side', 'h_slick', 'h_curl']), topCol: P(COLOURS), trim: P(COLOURS), print: P(['plain', 'check', 'stripe', 'plain']), legCol: P(['#2b3f5f', '#3a3d42', '#6b5a42', '#8a7f6a']), feet: P(['sandal', 'shoe', 'sandal']), feetCol: P(['#7a4a26', '#26292d', '#f4f2ea']), eyes: old && r() < .5 ? 'glasses' : 'none', height: kid ? .68 + r() * .12 : .94 + r() * .1, build: old ? 1.12 : 1 };
  if (kind === 'aunty') Object.assign(L, { girl: true, saree: true, sareeCol: P(COLOURS.slice(0, 8)), hair: P(['h_bun', 'h_tail', 'h_bun']), feet: 'sandal', print: 'plain', height: .92 + r() * .05 }); if (kind === 'uncle' && r() < .6) { L.top = 'kurta'; L.topCol = P(['#f4f2ea', '#d9c9a8', '#8fa9b9', '#c98a5a']); L.trim = '#b9a688'; } if (kind === 'uncle' && r() < .25) { L.hat = 'turban'; L.hatCol = P(COLOURS); L.beard = .9; } if (kid) L.legs = 'shorts'; if (kind === 'worker') { L.hat = 'helmet'; L.hatCol = '#f2b01e'; L.top = 'tee'; L.topCol = '#e0721c'; L.print = 'stripe'; L.trim = '#f2f26a'; } if (kid && r() < .4) { L.girl = true; L.hair = 'h_tail'; } return L;
}

// Every pose is [hips height, lean, twist, hands, feet]; see Player.local.
export class Person extends Player {
  constructor(scene, look, o = {}) { bodies.tmp = bodyOf(look, o); super(scene, 'tmp', skinOf(look, o.lo || o.low, look.short), o.cast); this.o = o; this.look = look; this.size(); this.mesh.frustumCulled = false; this.v = 0; this.t = Math.random() * 9; this.mood = 0; }
  size() { const h = this.look.height || 1, b = (this.look.build || 1) * (.5 + .5 * h); this.g.scale.set(b, h, b); }
  dress(look) { this.look = look; this.mesh.geometry = bodyOf(look, this.o); this.mesh.material = skinOf(look, this.o.lo || this.o.low, look.short); this.size(); }
  // the skeleton lives in the group's own space, so a scaled person stands at this.at and keeps pos at zero
  place(x, z, a = 0, y = 0) { this.at = V(x, y, z); this.head2 = a; this.g.position.set(x, y, z); return this; }
  do(a, sec) { this.anim = a; this.u = 0; this.till = sec ? this.t + sec : 0; return this; }
  update(dt, t) {
    this.t += dt; if (this.till && this.t > this.till) { this.till = 0; this.anim = this.idle || 'stand'; this.u = 0; } if (this.at) this.g.position.copy(this.at); const s = this.t, L = o => this.local(o), b = .012 * S(s * 1.7); this.u = (this.u || 0); const A = this.anim; this.pos.set(0, 0, 0);
    if (A === 'dive') { const u = Math.min(1, (this.u += dt) / .42), k = smooth(u), d = this.dir || 1; this.pos.y = S(u * 3.1) * .35 * (1 - k * .4); this.local({ h: mix(.85, .2, k), lean: mix(.5, 1.5, k), tilt: 0, twist: d * .5 * k, hl: [mix(-.2, d * .5 - .1, k), mix(1.0, .22, k), mix(.4, 1.0, k)], hr: [mix(.2, d * .5 + .1, k), mix(1.0, .22, k), mix(.4, 1.0, k)], fl: [-.14, mix(0, .12, k), mix(.1, -.72, k)], fr: [.14, mix(0, .2, k), mix(-.2, -.78, k)] }); }
    else if (A === 'high') { const u = Math.min(1, (this.u += dt) / .25); this.pos.y = S(Math.min(1, u) * 1.57) * .32; L({ h: .95, lean: -.04, hl: [-.08, 2.0, .12], hr: [.08, 2.0, .12], fl: [-.12, .1, -.1], fr: [.12, 0, .05] }); }
    else if (A === 'onehand') { const d = this.dir || 1; L({ h: .78, lean: .35, hl: d < 0 ? [-.6, .8, .5] : [-.3, 1.0, -.1], hr: d > 0 ? [.6, .8, .5] : [.3, 1.0, -.1], fl: [-.25, 0, .15], fr: [.25, 0, -.1] }); }
    else if (A === 'party') { const k = s * 7; this.pos.y = Math.abs(S(k)) * .16; L({ h: .9, lean: .02, twist: .35 * S(k * .5), hl: [-.35 - .1 * S(k), 1.75 + .2 * S(k), .15], hr: [.35 + .1 * S(k), 1.75 - .2 * S(k), .15], fl: [-.14, Math.max(0, S(k)) * .16, .05], fr: [.14, Math.max(0, -S(k)) * .16, 0] }); }
    else if (A === 'bhangra') { const k = s * 5.4; L({ h: .84 + .05 * Math.abs(S(k)), lean: -.03, twist: .25 * S(k), hl: [-.42, 1.72 + .12 * S(k * 2), .08], hr: [.42, 1.72 + .12 * CO(k * 2), .08], fl: [-.2, Math.max(0, S(k)) * .28, .1], fr: [.2, Math.max(0, -S(k)) * .28, .1] }); }
    else if (A === 'sad') L({ h: .88, lean: .22, hl: [-.1, 1.6, .14], hr: [.1, 1.6, .14], fl: [-.12, 0, 0], fr: [.12, 0, 0] });
    else if (A === 'argue') { const k = s * 6; L({ h: .962, lean: .1, twist: .15 * S(k * .5), hl: [-.3, 1.04, .1], hr: [.22 + .08 * S(k), 1.49 + .1 * S(k * 1.3), .5], fl: [-.14, 0, .12], fr: [.14, 0, -.06] }); }
    else if (A === 'shout') { L({ h: .962, lean: .08, hl: [-.07, 1.59, .2], hr: [.07, 1.59, .2], fl: [-.12, 0, .05], fr: [.12, 0, 0] }); }
    else if (A === 'hips') L({ h: .962 + b, lean: 0, hl: [-.2, 1.06, .06], hr: [.2, 1.06, .06], fl: [-.14, 0, 0], fr: [.14, 0, 0], look: .2 * S(s * .4 + this.phase) });
    else if (A === 'fold') L({ h: .962 + b, lean: .02, hl: [.1, 1.26, .2], hr: [-.1, 1.22, .23], fl: [-.12, 0, 0], fr: [.12, 0, .04], look: .25 * S(s * .33 + this.phase) });
    else if (A === 'clap') { const k = Math.abs(S(s * 9)); L({ h: .962, lean: .05, hl: [-.03 - .1 * k, 1.29, .34], hr: [.03 + .1 * k, 1.29, .34], fl: [-.12, 0, 0], fr: [.12, 0, 0] }); }
    else if (A === 'phone') L({ h: .962 + b, lean: .04, hl: [-.1, 1.26, .28], hr: [.1, 1.28, .28], fl: [-.11, 0, 0], fr: [.11, 0, .03] });
    else if (A === 'sit') L({ h: .5, lean: .06 + b, pz: -.05, hl: [-.18, .68, .3], hr: [.18, .68, .3], fl: [-.12, 0, .42], fr: [.12, 0, .42], look: .3 * S(s * .4 + this.phase) });
    else if (A === 'rail') L({ h: .962, lean: .3, pz: -.05, hl: [-.22, 1.06, .4], hr: [.22, 1.06, .4], fl: [-.12, 0, -.06], fr: [.12, 0, -.06], look: .35 * S(s * .3 + this.phase) });
    else if (A === 'sell') { const k = S(s * 2.3 + this.phase); L({ h: .962, lean: .08, hl: [-.28, 1.09, .32], hr: [.3, 1.34 + .22 * Math.max(0, k), .42], fl: [-.13, 0, 0], fr: [.13, 0, 0] }); }
    else if (A === 'walk') { this.phase += dt * 5.6 * (this.v || 1); const p = this.phase, f = q => [Math.max(0, .1 * CO(q)), .26 * S(q)], l = f(p), r = f(p + Math.PI); L({ h: .945 + .015 * Math.abs(S(p)), lean: .04, hl: [-.27, .93, -.2 * S(p)], hr: [.27, .93, .2 * S(p)], fl: [-.09, l[0], l[1]], fr: [.09, r[0], r[1]], twist: .08 * S(p), gait: 1 }); }
    else if (A === 'ask') { L({ h: .962, lean: .03, hl: [-.42, 1.19 + .04 * S(s * 5), .3], hr: [.42, 1.19 + .04 * S(s * 5), .3], fl: [-.13, 0, 0], fr: [.13, 0, 0] }); }
    else if (A === 'run') { const r0 = this.phase; super.update(dt, t); void r0; } else super.update(dt, t);
  }
}
