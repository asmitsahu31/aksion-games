// The kit room: bats, stickers, grips and balls. Everything here is drawn in code.
import * as THREE from '../lib/three.module.min.js';

export const COLOURS = ['#d8331a', '#ff8a00', '#ffc933', '#1f9d55', '#12a5b8', '#1d54b8', '#7a35c9', '#e6397f', '#15181d', '#f7f3e8'];
export const BATS = {
  classic: { name: 'Classic willow', wood: '#ecd09b', grain: '#a8713a', h: .030, e: .018 },
  power:   { name: 'Power hitter', wood: '#f0d8aa', grain: '#b07c42', h: .046, e: .027, edge: 'col' },
  vintage: { name: 'Old school', wood: '#bd8747', grain: '#6e4420', h: .022, e: .016 },
  shadow:  { name: 'Blackout', wood: '#24252b', grain: '#3b3d46', h: .036, e: .022, edge: 'col', rough: .32 },
  gold:    { name: 'Golden', wood: '#e2a72c', grain: '#fff0b8', h: .036, e: .022, edge: '#b87b12', metal: .75, rough: .28 },
  neon:    { name: 'Neon', wood: '#10183a', grain: '#1d2a5e', h: .034, e: .022, edge: 'col', glow: true, rough: .35 },
  ice:     { name: 'Ice', wood: '#d9eef7', grain: '#93c4dc', h: .034, e: .020, edge: '#69b7dd', rough: .2 },
  plank:   { name: 'Gully plank', wood: '#b9844c', grain: '#5f3c1c', h: 0, e: .026, edge: '#8f6233', rough: .95 },
};
// Your own bat: a photo taken from the camera when it was scanned. It stays on this device.
const photos = {};
export const havePhoto = K => !!K.photo;
export function loadPhoto(url) { return photos[url]?.ok ? Promise.resolve() : new Promise(r => { const i = photos[url] = new Image(); i.onload = () => { i.ok = true; r(); }; i.onerror = r; i.src = url; }); }
export function photoOf(video, q) {                      // q: where the scanner found the bat
  const c = document.createElement('canvas'); c.width = 256; c.height = 1024; const g = c.getContext('2d'), h = video.videoHeight, w = video.videoWidth, T = q.T * h, top = Math.min(q.start, q.len - .6), L = (q.len - top) * T, W = q.hw * 2 * .92 * T;
  g.filter = 'saturate(1.12) contrast(1.05)'; g.imageSmoothingQuality = 'high'; g.translate(128, 0); g.scale(256 / W, 1024 / L); g.rotate(-q.a + Math.PI / 2); g.translate(-(q.x * w + Math.cos(q.a) * top * T), -(q.y * h + Math.sin(q.a) * top * T)); g.drawImage(video, 0, 0, w, h); return c.toDataURL('image/jpeg', .86);
}
const MINE = { name: 'My bat', wood: '#d9b77c', grain: '#a8713a', h: .034, e: .024, rough: .5 };
export const shapeOf = K => K.bat === 'mine' ? MINE : BATS[K.bat] || BATS.classic;
export const STICKERS = { word: 'Wordmark', flames: 'Flames', bolt: 'Thunder', tiger: 'Tiger', stripes: 'Stripes', stars: 'Stars', mandala: 'Mandala', splash: 'Splash', tape: 'Taped up', none: 'No sticker' };
export const BALLS = {
  white:  { name: 'White', base: '#fdfcf6', mark: '#5f7f6d', line: '#0c2118', trail: [1.3, 1.25, 1.1], kind: 'seam' },
  red:    { name: 'Red', base: '#b3141a', mark: '#f6efe2', line: '#ffffff', trail: [1.9, .35, .25], kind: 'seam' },
  pink:   { name: 'Pink', base: '#ff3f93', mark: '#17171d', line: '#ffffff', trail: [2, .5, 1.15], kind: 'seam' },
  orange: { name: 'Orange', base: '#ff7410', mark: '#fff3df', line: '#1a0d02', trail: [2.1, .8, .15], kind: 'seam' },
  tennis: { name: 'Tennis', base: '#d3ee2c', mark: '#ffffff', line: '#14230a', trail: [1.3, 1.7, .3], kind: 'curve' },
  tape:   { name: 'Tape ball', base: '#f2f2ee', mark: '#d8231c', line: '#101010', trail: [1.5, 1.1, 1.05], kind: 'tape' },
  glow:   { name: 'Night glow', base: '#22e4ff', mark: '#04485a', line: '#032733', trail: [.3, 1.8, 2.3], kind: 'seam', lit: 1.5 },
  fire:   { name: 'Fireball', base: '#ff4a10', mark: '#ffd84a', line: '#2a0500', trail: [2.5, .9, .1], kind: 'fire', lit: 1.4 },
};
export const SIZES = { normal: 13, big: 21, huge: 32 };   // smallest the ball ever gets on screen, in pixels across
export const DEFAULT_KIT = [{ bat: 'classic', sticker: 'flames', text: '', col: '#d8331a', grip: '#1f9d55' }, { bat: 'shadow', sticker: 'bolt', text: '', col: '#12a5b8', grip: '#ffc933' }];

const dark = c => { const k = new THREE.Color(c), l = k.r * .3 + k.g * .59 + k.b * .11; return l < .32; };
let seed = 1; const R = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const u = seed / 2147483647; return b == null ? u * a : a + u * (b - a); };

// One face of the blade: 256 wide, 1024 long, handle at the top.
function face(g, K, back) {
  if (K.bat === 'mine' && photos[K.photo]?.ok) { g.drawImage(photos[K.photo], 0, 0, 256, 1024); return; }
  const B = shapeOf(K), c = K.col, on = dark(c) ? '#fff' : '#17120a', word = (K.text || 'AKSION').toUpperCase(), W = 256, H = 1024; seed = back ? 77 : 41;
  g.fillStyle = B.wood; g.fillRect(0, 0, W, H);
  for (let i = 0; i < (K.bat === 'plank' ? 26 : 15); i++) { g.strokeStyle = B.grain; g.globalAlpha = R(.14, .5); g.lineWidth = R(1.2, 3.6); const x = 8 + i * (W - 16) / (K.bat === 'plank' ? 25 : 14) + R(-4, 4); g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + R(-9, 9), 330, x + R(-9, 9), 690, x + R(-5, 5), H); g.stroke(); }
  g.globalAlpha = 1; if (K.bat === 'plank') for (const y of [180, 640]) { g.fillStyle = '#4b2d13'; g.beginPath(); g.ellipse(R(80, 180), y, 13, 21, 0, 0, 7); g.fill(); }
  const text = (y, size, fill, line, len = 420) => { g.save(); g.translate(W / 2, y); g.rotate(-Math.PI / 2); g.font = `700 ${size}px Teko,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; if (line) { g.strokeStyle = line; g.lineWidth = size * .16; g.strokeText(word, 0, size * .07, len); } g.fillStyle = fill; g.fillText(word, 0, size * .07, len); g.restore(); };
  const poly = (f, ...p) => { g.fillStyle = f; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); };
  const star = (x, y, r, f) => { g.fillStyle = f; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .42 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); };
  const S = K.sticker;
  if (S === 'word') { g.fillStyle = c; g.beginPath(); g.roundRect(34, 110, 188, 520, 26); g.fill(); g.strokeStyle = on; g.lineWidth = 6; g.beginPath(); g.roundRect(46, 122, 164, 496, 18); g.stroke(); text(370, 150, on, null, 440); poly(c, 34, 670, 222, 650, 222, 684, 34, 704); poly(c, 34, 722, 222, 702, 222, 718, 34, 738); }
  if (S === 'flames') {
    for (const [f, k] of [[c, 1], ['#ffb020', .72], ['#ffe98a', .42]]) { g.fillStyle = f; g.beginPath(); g.moveTo(0, H); for (let i = 0; i <= 8; i++) { const x = i * W / 8, y = H - (i % 2 ? 760 - 90 * Math.abs(i - 4) : 330 - 26 * Math.abs(i - 4)) * k; g.quadraticCurveTo(x - W / 16 + (i % 2 ? -14 : 14), y + 170 * k, x, y); } g.lineTo(W, H); g.fill(); }
    text(250, 132, c, dark(c) ? '#fff' : '#17120a');
  }
  if (S === 'bolt') { poly(c, 0, 90, W, 60, W, 660, 0, 720); poly('#ffe14a', 150, 380, 62, 566, 124, 560, 84, 780, 206, 520, 138, 530, 190, 372); g.strokeStyle = '#17120a'; g.lineWidth = 7; g.lineJoin = 'round'; g.stroke(); text(232, 128, on, null, 300); }
  if (S === 'tiger') { const q = g.createLinearGradient(0, 80, 0, 760); q.addColorStop(0, c); q.addColorStop(1, '#ff9d1e'); g.fillStyle = q; g.fillRect(0, 80, W, 690); for (let i = 0; i < 9; i++) { const y = 120 + i * 74, d = i % 2; poly('#1a1009', 0, y, d ? 122 : 92, y + 30, 0, y + 34); poly('#1a1009', W, y + 26, d ? 142 : 166, y + 50, W, y + 62); } text(420, 142, '#fff', '#1a1009', 520); }
  if (S === 'stripes') { for (const [y, h, f] of [[100, 120, c], [240, 34, '#fff'], [288, 34, c], [590, 34, c], [638, 34, '#fff'], [686, 120, c]]) poly(f, 0, y + 40, W, y, W, y + h, 0, y + h + 40); text(464, 118, c, dark(B.wood) ? '#fff' : dark(c) ? null : '#17120a', 250); }
  if (S === 'stars') { g.fillStyle = c; g.fillRect(0, 90, W, 640); for (let i = 0; i < 26; i++) star(R(14, W - 14), R(110, 715), R(7, 24), i % 3 ? '#fff' : '#ffd23f'); text(410, 140, on === '#fff' ? '#fff' : '#17120a', c, 500); star(128, 810, 54, c); }
  if (S === 'mandala') { for (const y of [230, 600]) { for (const [n, r, l, f] of [[16, 112, 30, c], [12, 84, 28, '#ffc933'], [10, 58, 24, '#fff'], [8, 32, 18, c]]) for (let i = 0; i < n; i++) { const a = i * 6.2832 / n; g.save(); g.translate(128, y); g.rotate(a); g.fillStyle = f; g.beginPath(); g.ellipse(0, -r + l / 2, l * .42, l * .8, 0, 0, 7); g.fill(); g.restore(); } g.fillStyle = '#17120a'; g.beginPath(); g.arc(128, y, 11, 0, 7); g.fill(); } text(415, 92, c, dark(B.wood) ? '#fff' : null, 120); }
  if (S === 'splash') { for (const [f, n] of [[c, 26], ['#ffc933', 11], ['#12a5b8', 11], ['#e6397f', 8]]) { g.fillStyle = f; for (let i = 0; i < n; i++) { const x = R(20, W - 20), y = R(100, 760), r = R(8, 40); g.beginPath(); for (let k = 0; k < 12; k++) { const a = k * 6.2832 / 12, q = r * R(.7, 1.35); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); } } text(420, 142, '#fff', '#17120a', 520); }
  if (S === 'tape') { for (const [y, r] of [[150, .1], [360, -.07], [560, .05], [770, -.1]]) { g.save(); g.translate(128, y); g.rotate(r); g.fillStyle = c; g.fillRect(-160, -40, 320, 80); g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(-160, -30, 320, 9); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(-160, 29, 320, 11); g.restore(); } g.save(); g.translate(128, 460); g.rotate(-Math.PI / 2 + .05); g.font = '700 74px Teko,sans-serif'; g.textAlign = 'center'; g.fillStyle = dark(B.wood) ? '#fff' : '#1c1610'; g.fillText(word, 0, 22, 130); g.restore(); }
  if (S === 'none' && K.text) text(420, 130, dark(B.wood) ? '#fff' : '#2a1a0a', null, 500);
  if (back && S !== 'none' && S !== 'flames') { g.save(); g.translate(128, 900); g.fillStyle = c; g.beginPath(); g.arc(0, 0, 42, 0, 7); g.fill(); g.fillStyle = on; g.font = '700 58px Teko,sans-serif'; g.textAlign = 'center'; g.fillText(word[0] || 'A', 0, 21); g.restore(); }
  const shade = g.createLinearGradient(0, 0, W, 0); shade.addColorStop(0, 'rgba(0,0,0,.2)'); shade.addColorStop(.14, 'rgba(0,0,0,0)'); shade.addColorStop(.86, 'rgba(0,0,0,0)'); shade.addColorStop(1, 'rgba(0,0,0,.2)'); g.fillStyle = shade; g.fillRect(0, 0, W, H);
}
const edgeOf = K => { const e = shapeOf(K).edge; return e === 'col' ? K.col : e || shapeOf(K).wood; };
export function batPicture(K) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 1024; const g = c.getContext('2d');
  for (const b of [0, 1]) { g.save(); g.beginPath(); g.rect(b * 256, 0, 256, 1024); g.clip(); g.translate(b * 256, 0); face(g, K, !!b); g.restore(); }
  g.fillStyle = edgeOf(K); g.fillRect(0, 0, 7, 1024); return c;
}

// A shaped blade: flat front, swelling spine at the back, rounded toe.
function bladeGeometry(B) {
  const pos = [], uv = [], ix = [], N = 44, L = .585, ss = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  const at = (s, x, side) => {                           // x: -1..1 across, side: 'f' front, 'b' back
    const toe = s > .94 ? Math.sqrt(Math.max(0, 1 - ((s - .94) / .06) ** 2)) : 1, w = (.019 + .035 * ss(s / .075)) * (.62 + .38 * toe), e = (B.e / 2) * (.35 + .65 * ss(s / .1)) * (.3 + .7 * toe), h = B.h * (s < .62 ? .5 + .5 * ss(s / .62) : 1 - .78 * ss((s - .62) / .38)) * ss(s / .08) * toe, a = Math.abs(x);
    return [x * w, -.145 - s * L, side === 'f' ? -e - .0035 * (1 - x * x) * toe : e + h * Math.pow(1 - a, 1.2)];
  };
  const strip = (n, p, u) => { const b = pos.length / 3; for (let i = 0; i <= N; i++) for (let j = 0; j <= n; j++) { pos.push(...p(i / N, j / n)); uv.push(u(i / N, j / n), 1 - i / N); } for (let i = 0; i < N; i++) for (let j = 0; j < n; j++) { const q = b + i * (n + 1) + j; ix.push(q, q + 1, q + n + 1, q + 1, q + n + 2, q + n + 1); } };
  strip(10, (s, t) => at(s, t * 2 - 1, 'f'), (s, t) => .25 - (t - .5) * .46); strip(14, (s, t) => at(s, 1 - t * 2, 'b'), (s, t) => .75 + (.5 - t) * .46);
  for (const k of [-1, 1]) strip(1, (s, t) => at(s, k, t === (k > 0 ? 0 : 1) ? 'f' : 'b'), () => .006);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
export function makeBat(K) {
  const B = shapeOf(K), g = new THREE.Group(), t = new THREE.CanvasTexture(batPicture(K)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.MeshStandardMaterial({ map: t, roughness: B.rough ?? .46, metalness: B.metal || 0, side: THREE.DoubleSide }); if (B.glow) { m.emissiveMap = t; m.emissive.set('#fff'); m.emissiveIntensity = .55; }
  g.add(new THREE.Mesh(bladeGeometry(B), m));
  const c = document.createElement('canvas'); c.width = 64; c.height = 256; const x = c.getContext('2d'); x.fillStyle = K.bat === 'mine' && K.mygrip || K.grip; x.fillRect(0, 0, 64, 256); x.strokeStyle = 'rgba(0,0,0,.28)'; x.lineWidth = 5; for (let i = -2; i < 20; i++) { x.beginPath(); x.moveTo(0, i * 16); x.lineTo(64, i * 16 + 16); x.stroke(); } x.fillStyle = 'rgba(255,255,255,.85)'; x.fillRect(0, 4, 64, 9);
  const gt = new THREE.CanvasTexture(c); gt.colorSpace = THREE.SRGBColorSpace; const pts = []; for (let i = 0; i <= 42; i++) pts.push(new THREE.Vector2(.0182 + .0016 * Math.abs(Math.sin(i * .95)), i * .0071)); pts.push(new THREE.Vector2(.0235, .302), new THREE.Vector2(.021, .309), new THREE.Vector2(0, .311));
  const handle = new THREE.Mesh(new THREE.LatheGeometry(pts, 16), new THREE.MeshStandardMaterial({ map: gt, roughness: .85 })); handle.position.y = -.155; g.add(handle);
  g.traverse(o => { o.castShadow = true; }); return g;
}
export function disposeBat(b) { b.traverse(o => { o.geometry?.dispose(); if (o.material) { o.material.map?.dispose(); o.material.dispose(); } }); b.removeFromParent(); }

/* ---------- balls ---------- */
function ballPicture(id) {
  const b = BALLS[id], c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'); g.fillStyle = b.base; g.fillRect(0, 0, 512, 256); seed = 9;
  if (b.kind === 'seam') { g.strokeStyle = b.mark; g.lineWidth = 5; for (const y of [119, 137]) { g.setLineDash([9, 6]); g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); } g.setLineDash([]); g.lineWidth = 3; g.beginPath(); g.moveTo(0, 128); g.lineTo(512, 128); g.stroke(); g.lineWidth = 2; g.globalAlpha = .7; for (let x = 0; x < 512; x += 13) { g.beginPath(); g.moveTo(x, 108); g.lineTo(x + 5, 148); g.stroke(); } g.globalAlpha = 1; }
  if (b.kind === 'curve') { g.strokeStyle = b.mark; g.lineWidth = 15; g.beginPath(); for (let x = 0; x <= 512; x += 8) g.lineTo(x, 128 + 66 * Math.sin(x / 512 * 4 * Math.PI)); g.stroke(); g.globalAlpha = .25; for (let i = 0; i < 700; i++) { g.fillStyle = i % 2 ? '#fff' : '#7f9a10'; g.fillRect(R(512), R(256), 2, 3); } g.globalAlpha = 1; }
  if (b.kind === 'tape') { g.fillStyle = b.mark; g.fillRect(0, 104, 512, 48); g.save(); g.translate(256, 128); for (const r of [.55, -.55]) { g.save(); g.rotate(r); g.fillStyle = r > 0 ? '#e2e2dc' : '#dcdcd6'; g.fillRect(-300, -14, 600, 28); g.restore(); } g.restore(); g.fillStyle = b.mark; for (const x of [120, 376]) g.fillRect(x, 0, 30, 256); }
  if (b.kind === 'fire') for (let i = 0; i < 90; i++) { g.fillStyle = ['#ffd84a', '#ff8a12', '#8f1500'][i % 3]; g.globalAlpha = R(.35, .9); g.beginPath(); g.ellipse(R(512), R(256), R(6, 26), R(3, 11), R(3), 0, 7); g.fill(); }
  return c;
}
const skins = {};
export function ballMaterial(id) { return skins[id] ||= (() => { const b = BALLS[id], t = new THREE.CanvasTexture(ballPicture(id)); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshStandardMaterial({ map: t, emissive: '#fff', emissiveMap: t, emissiveIntensity: b.lit || .62, roughness: b.kind === 'curve' ? .95 : .28 }); })(); }
// Outline and glow behind the ball, so it stands out on grass, pitch, crowd and sky alike.
export function haloTexture(id) {
  const b = BALLS[id], c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 30, 64, 64, 63); r.addColorStop(0, b.base); r.addColorStop(.35, b.base + '88'); r.addColorStop(1, b.base + '00'); g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  g.fillStyle = b.line; g.beginPath(); g.arc(64, 64, 38, 0, 7); g.fill(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(64, 64, 31, 0, 7); g.fill(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/* ---------- small pictures for the buttons ---------- */
export function batThumb(K, w = 56, h = 172) {
  const c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2; const g = c.getContext('2d'); g.scale(2, 2); const p = batPicture(K), bw = w * .62, x = (w - bw) / 2, top = h * .26;
  g.fillStyle = K.grip; g.beginPath(); g.roundRect(w / 2 - w * .1, 2, w * .2, top + 4, 4); g.fill(); g.save(); g.beginPath(); g.moveTo(w / 2 - w * .1, top); g.quadraticCurveTo(x, top + 3, x, top + 16); g.lineTo(x, h - 12); g.quadraticCurveTo(x, h - 2, w / 2, h - 2); g.quadraticCurveTo(x + bw, h - 2, x + bw, h - 12); g.lineTo(x + bw, top + 16); g.quadraticCurveTo(x + bw, top + 3, w / 2 + w * .1, top); g.closePath(); g.clip(); g.drawImage(p, 8, 0, 240, 1024, x, top, bw, h - top); g.restore(); return c;
}
export function ballThumb(id, s = 56) {
  const c = document.createElement('canvas'); c.width = c.height = s * 2; const g = c.getContext('2d'); g.scale(2, 2); const r = s / 2 - 3; g.save(); g.beginPath(); g.arc(s / 2, s / 2, r, 0, 7); g.clip(); g.translate(s / 2, s / 2); g.rotate(-.5); g.drawImage(ballPicture(id), 90, 30, 200, 196, -r, -r, r * 2, r * 2); g.restore();
  const q = g.createRadialGradient(s * .36, s * .32, 2, s / 2, s / 2, r); q.addColorStop(0, 'rgba(255,255,255,.55)'); q.addColorStop(.45, 'rgba(255,255,255,0)'); q.addColorStop(1, 'rgba(0,0,0,.42)'); g.fillStyle = q; g.beginPath(); g.arc(s / 2, s / 2, r, 0, 7); g.fill(); return c;
}
