// Character art (player, 30 rivals, staff) and the cast list. One drawing system, data-driven looks.
import { Pen, INK, TAU, tint, alpha, canvas, comicShade, PATTERNS, HD } from '../core/draw.js';

export const HAIRS = ['messy', 'short', 'bob', 'pony', 'curly', 'spike', 'long', 'bun', 'mohawk', 'braids', 'bald', 'wave'];
export const TOPS = ['hoodie', 'tee', 'jacket', 'stripe', 'suit', 'overall', 'kurta', 'jersey', 'dress', 'star'];
export const HATS = ['', 'cap', 'beanie', 'crown', 'headset', 'party', 'cat', 'top', 'visor', 'bow', 'halo'];
export const GLASS = ['', 'round', 'shade', 'star', 'goggle'];
export const BAGS = ['', 'pack', 'claw', 'wings', 'cape'];
export const WALKS = ['bounce', 'cool', 'march', 'glide'];
export const EMOTES = ['wave', 'cheer', 'dance', 'think', 'heart'];

function hair(p, L, dir, back) {
  const c = L.hairC, h = L.hair, d = tint(c, 10); if (h === 'bald') return; const s = dir === 's';
  if (back) { // drawn behind the head
    if (h === 'long') p.b([-20, -72, -22, -44, -17, -30, 17, -30, 22, -44, 20, -72], c);
    if (h === 'pony' && dir !== 'u') p.b(s ? [-12, -78, -32, -76, -34, -52, -24, -46, -16, -62] : [12, -84, 30, -80, 30, -56, 22, -52, 16, -66], c);
    if (h === 'braids') for (const q of s ? [-1] : [-1, 1]) { p.e(q * 20, -52, 5.5, 8, c); p.e(q * 21, -40, 5, 7, c); p.c(q * 21, -33, 3, L.topC); }
    if (h === 'bun') p.c(s ? -8 : 0, -89, 9, c); return;
  }
  if (dir === 'u') {
    if (h === 'curly') { for (let i = 0; i < 7; i++) p.c(-18 + i * 6, -66 + (i % 2) * 6 - Math.sin(i / 6 * Math.PI) * 14, 9, c); p.b([-19, -62, -16, -78, 16, -78, 19, -62, 12, -50, -12, -50], c, null, 0); return; }
    p.b([-20, -52, -21, -72, -10, -84, 10, -84, 21, -72, 20, -52, 10, h === 'long' || h === 'wave' ? -38 : -48, -10, h === 'long' || h === 'wave' ? -38 : -48], c);
    if (h === 'pony') p.b([-5, -76, 5, -76, 9, -50, 0, -38, -9, -50], c); if (h === 'spike') for (let i = -1; i < 2; i++) p.p([i * 10 - 7, -78, i * 12, -95, i * 10 + 7, -78], c); if (h === 'mohawk') p.b([-5, -56, -6, -90, 0, -96, 6, -90, 5, -56], d); return;
  }
  const f = s ? 1 : 0; // side view pushes the hair toward the back of the head
  ({
    messy: () => p.p([-20, -58, -23, -74, -15, -78, -14, -88, -4, -82, 4, -90, 8, -81, 18, -83, 17, -74, 22, -66, 18 - f * 2, -62, 12, -70, 4, -66, -4, -71, -12, -65 + f * 8], c),
    short: () => p.b([-20, -58, -21, -76, -6, -85, 10, -85, 21, -74, 19, -66, 6, -73, -10, -70, -17, -60 + f * 6], c),
    bob: () => p.b([-19, -44, -24, -66, -12, -85, 12, -85, 24, -68, s ? 10 : 20, s ? -70 : -44, s ? 2 : 15, -56, 12, -69, -10, -69, -14, -56], c),
    pony: () => p.b([-19, -58, -20, -78, 0, -87, 20, -78, 19, -60, 13, -70, -4, -74, -15, -62], c),
    curly: () => { for (const [x, y, r] of [[-18, -62, 8], [-17, -74, 9], [-6, -82, 9], [6, -82, 9], [16, -75, 9], [18 - f * 8, -64, 8 - f * 3]]) p.c(x, y, r, c); p.b([-14, -70, -8, -80, 8, -80, 14, -72, 0, -68], c, null, 0); },
    spike: () => p.p([-19, -58, -28, -72, -17, -76, -18, -92, -6, -82, 2, -98, 8, -83, 20, -91, 18, -76, 27, -72, 19, -62, 10, -71, -2, -68, -12, -64], c),
    long: () => p.b([-20, -46, -22, -74, -8, -86, 10, -86, 22, -74, 20 - f * 6, f ? -66 : -48, 14, -66, 0, -75, -14, -64], c),
    bun: () => p.b([-19, -58, -20, -76, 0, -85, 20, -76, 19, -60, 10, -73, -10, -73], c),
    mohawk: () => { p.b([-18, -60, -18, -74, 0, -80, 18, -74, 18, -64, 0, -72], alpha(tint(c, 14), .7), null, 0); p.p([-9, -74, -9, -88, -3, -86, 0, -100, 4, -88, 10, -90, 8, -72], c); },
    braids: () => { p.b([-19, -56, -20, -76, 0, -85, 20, -76, 19, -58, 12, -70, 0, -78, -12, -70], c); p.s([0, -84, 0, -76], 2, d); },
    wave: () => p.b([-18, -42, -25, -60, -16, -84, 8, -88, 24, -74, 20 - f * 8, -58, 12, -70, -4, -72, -14, -58], c)
  }[h] || (() => { }))();
  p.s([-9, -80, 0, -82, 8, -79], 2, alpha('#ffffff', .4));
}
function hat(p, L, dir) {
  const c = L.hatC || L.topC, s = dir === 's', u = dir === 'u';
  ({
    cap: () => { p.b([-21, -68, -19, -86, 0, -93, 19, -86, 21, -68, 0, -72], c); if (!u) p.r(s ? 8 : -14, -73, s ? 24 : 28, 7, 4, tint(c, -12)); p.c(0, -91, 2.6, '#fff', null, 2); },
    beanie: () => { p.b([-21, -66, -20, -86, 0, -96, 20, -86, 21, -66, 0, -68], c, PATTERNS.none); p.r(-22, -73, 44, 9, 4, tint(c, 14)); p.c(0, -96, 6, '#fff'); },
    crown: () => { p.p([-16, -76, -19, -96, -8, -87, 0, -100, 8, -87, 19, -96, 16, -76], '#ffc933'); p.c(0, -83, 3, '#ff4d5e', null, 2); },
    headset: () => { p.x.beginPath(); p.x.arc(0, -62, 23, Math.PI, 0); p.x.lineWidth = 9; p.x.strokeStyle = INK; p.x.stroke(); p.x.lineWidth = 4.4; p.x.strokeStyle = c; p.x.stroke(); for (const q of s ? [0] : [-1, 1]) p.r(q * 22 - 5, -66, 10, 15, 4, c); },
    party: () => { p.p([-12, -78, 2, -106, 13, -78], c, PATTERNS.none); p.s([-5, -84, 8, -88], 3, '#fff'); p.c(2, -106, 4.5, '#ffc933'); },
    cat: () => { for (const q of [-1, 1]) { p.p([q * 20, -72, q * 20, -95, q * 6, -82], c); p.p([q * 17, -77, q * 17, -88, q * 10, -81], '#ffb8cc', null, 0); } },
    top: () => { p.r(-13, -108, 26, 28, 2, c); p.r(-13, -88, 26, 6, 0, '#ff4d5e'); p.r(-23, -82, 46, 7, 3, c); },
    visor: () => { p.r(-20, -78, 40, 7, 3, c); if (!u) p.r(s ? 6 : -17, -74, s ? 26 : 34, 7, 4, alpha(c, .8)); },
    bow: () => { p.p([10, -80, -4, -90, -2, -72], c); p.p([10, -80, 24, -90, 23, -72], c); p.c(10, -80, 4, tint(c, -12)); },
    halo: () => { p.e(0, -98, 17, 5.5, null, 0, null, 8); p.x.strokeStyle = '#ffe26a'; p.x.lineWidth = 4; p.x.stroke(); }
  }[L.hat] || (() => { }))();
}
// Origin at the feet, about 95 units tall. dir: d(own), u(p), s(ide, facing right). t: walk phase 0..1
export function drawPerson(ctx, L, { dir = 'd', t = 0, walk = false, act = '', mood = '', headOnly = false } = {}) {
  const p = new Pen(ctx, 3), s = dir === 's', u = dir === 'u', w = L.walk || 'bounce', sw = walk ? Math.sin(t * TAU) : 0;
  const amp = { bounce: 9, cool: 6, march: 12, glide: 3 }[w], bob = walk ? Math.abs(Math.sin(t * TAU)) * { bounce: 4, cool: 2, march: 3, glide: 0 }[w] : Math.sin(t * TAU) * .8;
  const top = L.topC, dk = tint(top, -12), leg = L.leg, skin = L.skin, y0 = -bob;
  const body = !headOnly;
  // legs
  const lx = s ? 0 : 7, st = sw * amp;
  if (body) for (const q of [-1, 1]) { const o = q * st, fx = s ? o : q * lx, fy = s ? -Math.max(0, q * sw) * 3 : Math.min(0, o * .5); p.l([s ? q * 2 : q * lx, -24 + y0, fx, -6 + fy], 8, q < 0 ? tint(leg, -6) : leg); p.e(fx + (s ? 3 : 0), -3 + fy, s ? 8 : 6.5, 4.6, L.shoe); }
  ctx.save(); ctx.translate(0, y0); if (w === 'cool' && walk) ctx.rotate(sw * .05);
  if (!u && body) bag(p, L, dir, true); hair(p, L, dir, true);
  // arms
  const arm = (q, back) => {
    let a = [q * 14, -40, q * 20, -30, q * 19, -20]; if (s) a = [0, -40, -sw * q * 7, -31, sw * q * -13 + 2, -22];
    if (act === 'cheer') a = [q * 14, -40, q * 26, -50, q * 24, -66]; if (act === 'wave' && q > 0) a = [14, -40, 28, -46, 27 + Math.sin(t * TAU * 2) * 5, -64]; if (act === 'play') a = s ? [2, -40, 14, -38, 20, -34] : [q * 13, -40, q * 16, u ? -40 : -30, q * 8, u ? -44 : -28];
    if (act === 'dance') a = [q * 14, -40, q * 26, -40 + q * Math.sin(t * TAU) * 12, q * 28, -46 + q * Math.sin(t * TAU) * 22]; if (act === 'think' && q > 0) a = [14, -38, 20, -34, 8, -47];
    p.l(a, 7.5, ['tee', 'jersey', 'star', 'stripe'].includes(L.top) ? skin : (back ? dk : top)); if (['tee', 'jersey', 'star', 'stripe'].includes(L.top)) p.l([a[0], a[1], (a[0] + a[2]) / 2, (a[1] + a[3]) / 2], 8, back ? dk : top); p.c(a[4], a[5], 4.6, skin);
  };
  if (s && body) arm(-1, true);
  // body
  const bw = s ? 11 : 14.5;
  if (!body) { } else if (L.top === 'dress') p.b([-bw + 2, -46, bw - 2, -46, bw + 7, -14, 0, -11, -bw - 7, -14], top, PATTERNS.none);
  else if (L.top === 'kurta') p.b([-bw + 1, -47, bw - 1, -47, bw + 3, -14, 0, -13, -bw - 3, -14], top); else p.b([-bw, -46, bw, -46, bw + 1, -22, 0, -19, -bw - 1, -22], top, L.top === 'stripe' ? q => { for (let y = -46; y < -18; y += 8) q.r(-20, y, 40, 4, 0, '#fff', null, 0); } : null);
  if (!u && body) ({
    hoodie: () => { p.b([-9, -48, 9, -48, 6, -40, -6, -40], dk); if (!s) { p.r(-8, -30, 16, 8, 3, dk, null, 2); p.s([-3, -41, -3, -35], 1.8, '#fff'); p.s([3, -41, 3, -35], 1.8, '#fff'); } },
    tee: () => p.c(s ? 4 : 0, -33, 4, '#fff', null, 0), jacket: () => { p.p([-5, -47, 5, -47, 4, -20, -4, -20], '#fff6df', null, 2); p.s([-8, -32, -12, -32], 2); }, suit: () => { p.p([-6, -47, 6, -47, 0, -30], '#fff', null, 2); p.p([-2, -44, 2, -44, 3, -32, 0, -28, -3, -32], '#ff4d5e', null, 1.4); },
    overall: () => { p.r(-9, -38, 18, 18, 3, leg); p.s([-8, -37, -9, -46], 3.6, leg); p.s([8, -37, 9, -46], 3.6, leg); }, kurta: () => { p.s([0, -46, 0, -30], 2, '#fff'); p.c(0, -40, 1.2, '#ffc933', null, 0); p.c(0, -34, 1.2, '#ffc933', null, 0); }, jersey: () => p.t(L.num || '7', s ? 3 : 0, -32, 13, '#fff', { lw: 2.5 }), dress: () => p.r(-bw, -32, bw * 2, 4, 1, '#fff', null, 1.6), star: () => p.star(s ? 3 : 0, -33, 8, '#ffc933', 5, .48, -1.57, 2)
  }[L.top] || (() => { }))();
  if (!s && body) { arm(-1); arm(1); }
  if ((u || s) && body) bag(p, L, dir, false);
  // head
  p.e(0, -62, 20, 19, skin); if (s) p.e(-3, -60, 3.6, 5, tint(skin, -8), 0, null, 2); else for (const q of [-1, 1]) if (!['bob', 'long', 'curly'].includes(L.hair)) p.e(q * 20, -60, 3.4, 5, skin, 0, null, 2);
  if (!u) {
    const ox = s ? 8 : 0, sp = s ? 6 : 8, ey = -60;
    for (const q of [-1, 1]) { const x = ox + q * sp; if (mood === 'happy') p.s([x - 3.5, ey + 1, x, ey - 4, x + 3.5, ey + 1], 2.4); else { p.e(x, ey, 3, mood === 'wow' ? 4.8 : 3.9, INK, 0, null, 0); p.c(x + 1, ey - 1.6, 1.1, '#fff', null, 0); } if (mood === 'angry') p.s([x - q * 4, ey - 5, x + q * 3, ey - 9], 2.6); else p.s([x - 3, ey - 8, x + 3, ey - 8.6], 1.8, L.hair === 'bald' ? '#5b4636' : L.hairC); }
    if (mood === 'wow') p.e(ox, -49, 3.6, 4.6, '#7a1f3a', 0, null, 1.8); else if (mood === 'happy') p.b([ox - 6, -53, ox + 6, -53, ox + 3, -46, ox - 3, -46], '#7a1f3a', null, 1.8); else if (mood === 'sad') p.s([ox - 4, -48, ox, -51, ox + 4, -48], 2); else p.s([ox - 4, -52, ox, -49, ox + 4, -52], 2);
    p.e(ox - sp - 4, -54, 3, 1.8, alpha('#ff6b6b', .45), 0, null, 0); if (!s) p.e(ox + sp + 4, -54, 3, 1.8, alpha('#ff6b6b', .45), 0, null, 0);
    if (L.beard) p.b([ox - 13, -54, ox - 8, -50, ox, -53, ox + 8, -50, ox + 13, -54, ox + 9, -42, ox - 9, -42], L.hairC);
  }
  hair(p, L, dir, false);
  if (L.glass && !u) { const ox = s ? 8 : 0, sp = s ? 6 : 8; if (L.glass === 'goggle') { p.r(ox - 16, -67, 32, 12, 6, alpha('#3df0e0', .75)); } else for (const q of [-1, 1]) L.glass === 'round' ? p.c(ox + q * sp, -60, 6, alpha('#fff', .3), null, 2.2) : L.glass === 'shade' ? p.r(ox + q * sp - 6.5, -65, 13, 9, 3, INK, null, 1.5) : p.star(ox + q * sp, -60, 9, '#ff5fb8', 5, .55, -1.57, 2); if (L.glass !== 'goggle') p.s([ox - 3, -61, ox + 3, -61], 2.2); }
  hat(p, L, dir); if (s && body) arm(1); ctx.restore();
}
function bag(p, L, dir, behind) {
  if (!L.bag) return; const s = dir === 's'; if (!behind && s) return; const c = L.bagC || '#ffc933';
  ({ pack: () => s ? p.r(-22, -46, 14, 24, 6, c) : behind ? (p.r(-17, -45, 34, 22, 8, c)) : (p.r(-12, -47, 24, 27, 7, c), p.r(-7, -34, 14, 11, 3, tint(c, -12))), claw: () => { const x = s ? -16 : 0; p.l([x, -44, x, -64], 4, '#8a94a6'); p.l([x, -64, x - 14, -78, x - 10, -90], 4, '#dfe8f2'); p.l([x, -64, x + 14, -78, x + 10, -90], 4, '#dfe8f2'); if (!behind) p.r(-9, -46, 18, 20, 5, '#ff4d5e'); }, wings: () => { for (const q of s ? [-1] : [-1, 1]) p.b([q * 8, -36, q * 22, -58, q * 36, -54, q * 32, -38, q * 34, -28, q * 16, -24], '#fff'); }, cape: () => p.b(s ? [-4, -47, -20, -40, -24, -12, -8, -14] : [-13, -47, 13, -47, 22, -10, 0, -6, -22, -10], c) }[L.bag] || (() => { }))();
}

// cached walk frames: 3 directions x 4 steps + idle, plus poses
const cache = new Map(); let uid = 1;
export function frame(L, o, scale = 2) {
  const id = L._id || (L._id = uid++), n = o.walk ? Math.floor(o.t * 12) % 12 / 12 : o.act ? Math.floor((o.t % 1) * 10) / 10 : 0;
  const k = [id, L._v || 0, o.dir, o.walk ? 1 : 0, n, o.act || '', o.mood || '', scale].join(); let c = cache.get(k);
  if (!c) { c = canvas(90 * scale, 130 * scale); const x = c.getContext('2d'); x.scale(scale, scale); x.translate(45, 122); drawPerson(x, L, { ...o, t: n }); comicShade(c, .12); cache.set(k, c); if (cache.size > 270) cache.delete(cache.keys().next().value); }
  return c;
}
export function person(ctx, L, x, y, o = {}, size = 1) { const c = frame(L, { dir: 'd', t: 0, ...o }, o.hd || size > 1.8 ? 4 : HD), b = o.walk || o.act ? 0 : Math.sin(performance.now() / 430 + (L._id || 0) * 1.7) * .011; ctx.save(); let sq = 0; if (o.walk) { const f = (o.t || 0) * TAU * 2; sq = Math.cos(f) * .022; y -= Math.abs(Math.sin(f / 2)) * 3.2 * size; } ctx.translate(x, y); if (o.walk) ctx.rotate(o.dir === 's' ? (o.flip ? -.055 : .055) : Math.sin((o.t || 0) * TAU) * .022); ctx.scale((o.flip ? -size : size) * (1 - b * .6 + sq * .7), size * (1 + b - sq)); ctx.drawImage(c, -45, -122, 90, 130); ctx.restore(); }
export function portrait(L, size = 96, mood = '', bg = '#ffc933') { const c = canvas(size, size), x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, size, size); x.fillStyle = 'rgba(255,255,255,.35)'; for (let y = 0; y < size; y += size / 10) for (let i = 0; i < size; i += size / 10) { x.beginPath(); x.arc(i, y, size / 45 * (y / size + .3), 0, TAU); x.fill(); } x.scale(size / 62, size / 62); x.translate(31, 96); drawPerson(x, L, { mood }); return c; }

// ---- cast: 30 rivals. kind drives AI: comp, friend, pro, coll, trade, champ, rookie ----
const sk = ['#ffd9b8', '#f2bd8c', '#d99a63', '#b5733f', '#8a5230', '#6b3d22'];
const N = (id, name, kind, skill, game, fams, mood, L, lines) => ({ id, name, kind, skill, game, fams: fams.split(','), about: mood, look: { skin: sk[L[0]], hair: L[1], hairC: L[2], top: L[3], topC: L[4], leg: L[5], shoe: L[6] || '#fff', hat: L[7] || '', hatC: L[8], glass: L[9] || '', bag: L[10] || '', beard: L[11], walk: L[12] || 'bounce' }, lines: lines.split('|') });
export const CAST = [
  N('alex', 'Alex', 'comp', .82, 'race', 'CAR,VEH', 'Racing rival. Counts every tenth of a second.', [1, 'spike', '#c94f2a', 'jacket', '#e23b4e', '#26262e', '#fff', '', '', 'goggle', '', 0, 'march'], 'My lap times are on the wall. Go look.|You brake too early. I can hear it from here.|First corner decides everything.'),
  N('mira', 'Mira', 'coll', .55, 'claw', 'PLU,FPL', 'Has names for all 214 of her plushies.', [2, 'bob', '#3a1f4d', 'dress', '#ff8fc0', '#5a3a6b', '#fff', 'bow', '#ff4d5e'], 'The bunny with the bent ear is always the best one.|I only trade doubles. Mostly.|Shake the claw a little before you drop. Trust me.'),
  N('kabir', 'Kabir', 'pro', .9, 'claw', 'PLU,ROB', 'Claw specialist who never looks at the prize.', [3, 'short', '#1d1333', 'hoodie', '#2f6fd0', '#26262e', '#ffc933', 'cap', '#26315f', '', '', 0, 'cool'], 'Watch the cable, not the toy.|Wait for the swing to die. Then wait one more second.|Weak grip? Go for the ones lying on top.'),
  N('juno', 'Juno', 'friend', .5, 'dance', 'ARC,FPL', 'Says hello to machines too.', [4, 'curly', '#5a2d1f', 'star', '#19c7c0', '#ff9a1f', '#fff', '', '', 'star'], 'Oh hey! I was hoping you would walk by.|The jukebox played my song twice today.|You look like someone about to win something.'),
  N('tomasz', 'Tomasz', 'pro', .86, 'pinball', 'ARC,TRO', 'Pinball mechanic. Can hear a loose flipper.', [0, 'bald', '#8a6a4a', 'overall', '#ffb02e', '#3a5fb5', '#5b3a29', '', '', 'round', '', 1], 'A machine tells you when it is tired.|Do not mash both flippers. Ever.|I fixed that one with a spoon.'),
  N('zuri', 'Zuri', 'champ', .95, 'fight', 'HER,ACT', 'Three-time city champion. Friendly until the bell.', [5, 'braids', '#1d1333', 'jersey', '#a45bf0', '#26262e', '#ffc933', '', '', '', '', 0, 'march'], 'Good. A challenge.|Block first. Then think.|You are getting faster. I noticed.'),
  N('pip', 'Pip', 'rookie', .25, 'mole', 'PLU,EVT', 'First week in the city. Excited by everything.', [1, 'messy', '#e0a94c', 'overall', '#5ac46a', '#3f6fb5', '#ff4d5e', 'party', '#ffc933', '', 'pack'], 'I got FOUR tickets! In a row!|Is that machine supposed to make that noise?|Can you show me how the claw works again?'),
  N('noor', 'Noor', 'trade', .6, 'cards', 'CRD,TRE', 'Runs the best trades in the Marketplace.', [3, 'long', '#26182e', 'kurta', '#1fa89b', '#fff3d6', '#c98a3a', '', '', 'round', 'pack'], 'Everything has a fair price. Finding it is the fun part.|I never lowball. I just start early.|Bring me cards and I will bring you smiles.'),
  N('dex', 'Dex', 'comp', .78, 'shooter', 'ROB,ARC', 'Claims every high score was his first.', [0, 'mohawk', '#3df0b0', 'jacket', '#26262e', '#5a2bd0', '#3df0b0', '', '', 'shade', '', 0, 'cool'], 'That score? I was warming up.|You blinked. I saw it.|One credit. That is all I need.'),
  N('hana', 'Hana', 'coll', .65, 'capsule', 'FPL,CRE,ROB', 'Collects capsule toys by colour.', [1, 'pony', '#1d1333', 'stripe', '#ff5a78', '#fff', '#ff5a78', '', '', '', 'pack'], 'The orange capsules open with a better pop.|I need just one more. I always need just one more.|Do not shake it! Guess first!'),
  N('bruno', 'Bruno', 'friend', .45, 'hammer', 'SPO,TRO', 'Rings the bell by accident.', [2, 'short', '#4a2a1f', 'tee', '#ff7a3d', '#5b3a29', '#fff', '', '', '', '', 1], 'Oops. Rang it again.|You want a snack? I always have a snack.|It is all in the knees, friend.'),
  N('isha', 'Isha', 'pro', .88, 'cards', 'CRD', 'Has every deck memorised, including yours.', [3, 'braids', '#3a1f2d', 'suit', '#5a2d82', '#26262e', '#fff', '', '', 'round'], 'You led with your strongest card. Interesting.|Element first. Numbers second.|Shuffle properly, please.'),
  N('otis', 'Otis', 'friend', .4, 'bowl', 'SPO,CAR', 'Has been coming here for forty years.', [5, 'bald', '#cfcfd6', 'jacket', '#8a1f3a', '#6b5a4a', '#5b3a29', 'cap', '#8a1f3a', '', '', 1, 'glide'], 'Back when this was one room and a gumball machine...|Take your time. The pins will wait.|I knew the fella who built that claw.'),
  N('lumi', 'Lumi', 'coll', .5, 'wheel', 'EVT,CRE', 'Shows up for every festival, already dressed.', [0, 'wave', '#8fd0f2', 'dress', '#6a5fb0', '#fff', '#8fd0f2', 'halo', '#ffe26a'], 'It is more fun with lanterns.|I have a good feeling about red.|Festivals should last twice as long.'),
  N('rafa', 'Rafa', 'comp', .8, 'football', 'SPO', 'Turns everything into a penalty shoot-out.', [2, 'curly', '#2a1a14', 'jersey', '#5ac46a', '#fff', '#26262e', '', '', '', '', 0, 'march'], 'Pick a corner and commit.|Best of five? Best of nine?|The keeper always moves first. Always.'),
  N('wren', 'Wren', 'rookie', .35, 'fishing', 'CRE,PLU', 'Quiet. Knows where the hidden doors are.', [1, 'bob', '#6b8f4e', 'hoodie', '#6b8f4e', '#5b3a29', '#5b3a29', '', '', 'round', 'pack'], 'Did you notice the loose panel behind the old cabinets?|Shh. The ducks are thinking.|Some machines only turn on for people who look.'),
  N('goldie', 'Goldie', 'trade', .58, 'pusher', 'TRE,TRO', 'Buys low, sells to you.', [2, 'bun', '#e0a21c', 'suit', '#c48a1e', '#5a2d1f', '#1d1333', '', '', 'shade'], 'For you? A special price. A real one this time.|Gold goes with everything. Especially gold.|I will give you tickets for that. Many tickets.'),
  N('sanjay', 'Sanjay', 'friend', .55, 'rhythm', 'ARC,CRD', 'Hums the background music slightly ahead of it.', [3, 'wave', '#1d1333', 'kurta', '#ff9a1f', '#fff3d6', '#c98a3a', 'headset', '#ff4d5e', '', '', 0, 'bounce'], 'Listen. The coin pusher is in four-four.|Tap with your foot first, then your hands.|That machine is a semitone flat.'),
  N('vex', 'Vex', 'comp', .84, 'hockey', 'HER,WPN', 'Your self-appointed nemesis.', [0, 'spike', '#5a2bd0', 'jacket', '#1d1333', '#1d1333', '#a45bf0', '', '', '', 'cape', 0, 'cool'], 'We meet again. By the snack bar. Again.|Enjoy that win. It is a rental.|I practised all night. Do not ask why.'),
  N('coco', 'Coco', 'rookie', .3, 'balloon', 'PLU,EVT', 'Will trade anything for a balloon.', [4, 'curly', '#1d1333', 'dress', '#ffc933', '#ff4d5e', '#fff', 'bow', '#ff4d5e'], 'POP! Sorry. I love that noise.|Do you have any pink ones? Anything pink?|My tickets are sticky.'),
  N('quill', 'Professor Quill', 'coll', .62, 'maze', 'TRE,CRE', 'Museum curator. Catalogues everything twice.', [0, 'messy', '#cfcfd6', 'suit', '#6b5a4a', '#4a3a2f', '#5b3a29', '', '', 'round', '', 1, 'glide'], 'Fascinating. Where exactly did you find it?|Entry one thousand and six. Slightly damp.|A gap in a collection is a question, my friend.'),
  N('pearl', 'Nana Pearl', 'champ', .92, 'skee', 'PLU,SPO', 'Holds the skee-ball record. Bakes for the losers.', [2, 'bun', '#dfe3ea', 'dress', '#8f6bff', '#fff', '#8f6bff', '', '', 'round', '', 0, 'glide'], 'Forty thousand, dear. On a bad wrist.|Roll it like you mean it, sweetheart.|Eat something first. You look like a gutter ball.'),
  N('taro', 'Taro', 'pro', .87, 'rhythm', 'HER,ARC,ACT', 'Rhythm game perfectionist.', [1, 'messy', '#2f6fd0', 'tee', '#26262e', '#3a5fb5', '#ff4d5e', 'headset', '#19c7c0', '', '', 0, 'bounce'], 'Full combo or it did not happen.|My record is on my phone. And on a poster.|Do not watch the notes. Watch the line.'),
  N('bea', 'Bea', 'friend', .48, 'ring', 'WPN,FPL', 'Wants to run a booth one day.', [1, 'pony', '#ff7a3d', 'overall', '#ff4d5e', '#fff3d6', '#fff', 'visor', '#ffc933'], 'Step right up! Sorry. Practising.|A little backspin. See?|If I ran this place, everyone would win once.'),
  N('omar', 'Omar', 'comp', .76, 'hoops', 'SPO,VEH', 'Shoots from too far away. Often scores.', [4, 'short', '#1d1333', 'jersey', '#ff9a1f', '#26262e', '#fff', '', '', '', '', 0, 'cool'], 'From here? Easy.|It is not showing off if it goes in.|Arc, not power.'),
  N('sable', 'Sable', 'coll', .7, 'dungeon', 'WPN,TRE,CRE', 'Only visits the Underground.', [0, 'long', '#1d1333', 'hoodie', '#2a2238', '#1d1333', '#5b3a5b', '', '', '', 'cape', 0, 'glide'], 'You found the stairs. Most do not.|The machines down here are older than the lights.|I will trade. Not for anything cheerful.'),
  N('kit', 'Kit', 'trade', .52, 'box', 'ROB,CAR', 'Fixes, swaps and resells anything with wheels.', [2, 'mohawk', '#ff5a78', 'overall', '#3a9be8', '#5b6b8c', '#5b3a29', '', '', 'goggle', 'claw'], 'Got any spare robots? Working order optional.|I will throw in a sticker.|Half the fun is the box.'),
  N('yuki', 'Yuki', 'pro', .89, 'tennis', 'SPO,PLU', 'Table tennis ace with a lucky otter.', [1, 'short', '#26182e', 'jersey', '#ff4d5e', '#fff', '#fff', 'visor', '#fff', '', '', 0, 'bounce'], 'Watch the paddle, not the ball.|My otter says you are ready.|Again? Yes. Always yes.'),
  N('reggie', 'Reggie', 'champ', .93, 'race', 'CAR,TRO,SPO', 'Retired racer. Not very retired.', [5, 'short', '#8f98a6', 'jacket', '#26409a', '#26262e', '#ffc933', '', '', 'shade', '', 1, 'march'], 'Smooth is fast, kid.|I only race on days ending in y.|That trophy? Had it re-plated. Twice.'),
  N('fern', 'Fern', 'friend', .42, 'duck', 'PLU,CRE,EVT', 'Waters the plastic plants. Knows they are plastic.', [3, 'braids', '#5a3a1f', 'star', '#69b85a', '#8a5a3a', '#fff', '', '', '', 'wings'], 'The plaza is lovely when the lights come on.|I left some seeds at your house. Hope that is fine.|Everyone here is a regular eventually.')
];
export const NPC = Object.fromEntries(CAST.map(c => [c.id, c]));
export const STAFF = {
  host: { name: 'Marigold', look: { skin: sk[2], hair: 'bun', hairC: '#7a2f1f', top: 'suit', topC: '#ff4d5e', leg: '#26262e', shoe: '#1d1333', hat: 'top', hatC: '#ff4d5e' }, line: 'Welcome to CLAWVERSE Arcade City! Rewards and ticket exchange are right here.' },
  prize: { name: 'Mr Tallow', look: { skin: sk[0], hair: 'bald', hairC: '#6b5a4a', top: 'jacket', topC: '#5a2d82', leg: '#26262e', shoe: '#1d1333', beard: 1, glass: 'round' }, line: 'Take a good look before you spend. Everything can be inspected.' },
  smith: { name: 'Rivet', look: { skin: sk[3], hair: 'mohawk', hairC: '#ff9a1f', top: 'overall', topC: '#8fa6bd', leg: '#5b6b8c', shoe: '#5b3a29', glass: 'goggle' }, line: 'Grip, motor, cable. Which one is annoying you?' },
  barker: { name: 'Trumpet Joe', look: { skin: sk[4], hair: 'short', hairC: '#1d1333', top: 'stripe', topC: '#e23b4e', leg: '#fff', shoe: '#1d1333', hat: 'top', hatC: '#e23b4e' }, line: 'Every booth pays tickets! Even the ones you miss!' },
  card: { name: 'Dealer Vi', look: { skin: sk[1], hair: 'wave', hairC: '#5a2d82', top: 'suit', topC: '#1fa565', leg: '#26262e', shoe: '#1d1333', hat: 'visor', hatC: '#5ac46a' }, line: 'Packs on the left, decks on the right, grudges at the door.' },
  race: { name: 'Pit Boss Lu', look: { skin: sk[2], hair: 'short', hairC: '#1d1333', top: 'jersey', topC: '#ffc933', leg: '#26262e', shoe: '#fff', hat: 'headset', hatC: '#ff4d5e' }, line: 'Pick a car, pick a track, please pick a line.' },
  vip: { name: 'Sterling', look: { skin: sk[5], hair: 'short', hairC: '#1d1333', top: 'suit', topC: '#1d1333', leg: '#1d1333', shoe: '#ffc933', glass: 'shade' }, line: 'Good evening. Your usual machine is free.' },
  auction: { name: 'Gavel Gwen', look: { skin: sk[0], hair: 'curly', hairC: '#c94f2a', top: 'suit', topC: '#26409a', leg: '#26262e', shoe: '#1d1333', glass: 'round' }, line: 'List it, bid on it, or just enjoy the shouting.' }
};
