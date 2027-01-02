// Puts a street together: instanced models, houses, wires, ground, sky, light and weather, and the solid shapes the ball can hit.
import { THREE, PROPS, U, material, surface, signSheet } from './assets.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), C = c => new THREE.Color(c);
export const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// sky from the horizon upwards, sun direction and colour, how much light the sky gives, and how bright the lamps are
export const TIMES = {
  morning:   { name: 'Morning', sky: ['#f3dcbc', '#b9d3e6', '#6ea6d8', '#3a78bd'], sun: [-.72, .42, .55], col: '#ffe0b0', key: 3.3, hemi: ['#cfe0f2', '#b39c7c', 1.35], fog: '#dcd3c2', far: 120, lamp: 0, expo: 1.0, shaft: .5, env: .55 },
  afternoon: { name: 'Afternoon', sky: ['#d5e4ec', '#9cc6e8', '#4f95d6', '#2768b4'], sun: [.5, .86, .36], col: '#fff3dc', key: 3.9, hemi: ['#d6e8fb', '#b8a07c', 1.45], fog: '#cfdbe2', far: 150, lamp: 0, expo: .96, shaft: .18, env: .6 },
  sunset:    { name: 'Sunset', sky: ['#ffab5c', '#f0785a', '#8a5f96', '#2f3f78'], sun: [-.55, .2, -.82], col: '#ffa45e', key: 3.5, hemi: ['#f2b8a8', '#9a7460', 1.5], fog: '#e09a72', far: 105, lamp: .35, expo: 1.16, shaft: 1, env: .5 },
  evening:   { name: 'Evening', sky: ['#c9738a', '#6a5a9a', '#2f3a78', '#141d4a'], sun: [.5, .6, .5], col: '#a9b4f0', key: 1.25, hemi: ['#b0a8de', '#7d6a72', 2.1], fog: '#5a4f78', far: 95, lamp: .9, expo: 1.3, shaft: 0, env: .42 },
  night:     { name: 'Night', sky: ['#33406e', '#1a2450', '#0c1434', '#050a1e'], sun: [-.45, .7, .45], col: '#b9c8ff', key: 1.15, hemi: ['#94a6de', '#585266', 1.9], fog: '#1c2444', far: 80, lamp: 1, expo: 1.36, shaft: 0, env: .34 },
};
export const WEATHER = {
  sunny:  { name: 'Sunny', cloud: .45, key: 1, grey: 0, wet: 0, rain: 0, far: 1 },
  cloudy: { name: 'Cloudy', cloud: 1, key: .42, grey: .62, wet: 0, rain: 0, far: .9 },
  light:  { name: 'Light rain', cloud: 1, key: .3, grey: .8, wet: .75, rain: .4, far: .7 },
  heavy:  { name: 'Heavy rain', cloud: 1, key: .2, grey: .95, wet: 1, rain: 1, far: .5 },
  dusty:  { name: 'Dusty', cloud: .3, key: .7, grey: .1, wet: 0, rain: 0, far: .48, dust: 1 },
};

export class Street {
  constructor(scene, renderer, q, seed = 1) { this.scene = scene; this.r = renderer; this.q = q; this.g = new THREE.Group(); scene.add(this.g); this.items = {}; this.solids = []; this.lamps = []; this.movers = []; this.windows = []; this.rand = rng(seed); this.posts = []; this.signs = null; this.spots = []; this.owners = 0; this.home = this.owner = null; this.balconies = []; }
  R(a, b) { return a + this.rand() * (b - a); }
  pick(a) { return a[Math.floor(this.rand() * a.length)]; }

  // one model. s: scale or [x, y, z]. solid: what the ball feels there ('wall', 'car', 'soft', 'tree', ...), or nothing
  put(name, x, y, z, ry = 0, s = 1, tint = '#ffffff', solid, seed) {
    if (!PROPS[name]) { console.warn('no model', name); return; } const k = Array.isArray(s) ? s : [s, s, s], m = new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), ry), V(...k));
    if (this.frame) m.premultiply(this.frame); (this.items[name] ||= []).push([m, C(tint), seed ?? Math.floor(this.rand() * 1000)]); if (solid) this.solid(m, PROPS[name].box, solid, name); return m;
  }
  solid(m, b, tag, name, shrink = 1) {                     // an upright box in the world
    const p = V(), q = new THREE.Quaternion(), k = V(); m.decompose(p, q, k); const ry = 2 * Math.atan2(q.y, q.w), cx = (b[0] + b[3]) / 2 * k.x, cz = (b[2] + b[5]) / 2 * k.z, c = Math.cos(ry), s = Math.sin(ry);
    const o = { x: p.x + cx * c + cz * s, z: p.z - cx * s + cz * c, y0: p.y + b[1] * k.y, y1: p.y + b[4] * k.y, hx: (b[3] - b[0]) / 2 * k.x * shrink, hz: (b[5] - b[2]) / 2 * k.z * shrink, c, s, tag, name, owner: this.home ? this.home.id : -1 }; this.solids.push(o); return o;
  }
  box(x, y, z, w, h, d, tag, ry = 0) { const c = Math.cos(ry), s = Math.sin(ry); this.solids.push({ x, z, y0: y, y1: y + h, hx: w / 2, hz: d / 2, c, s, tag, owner: this.home ? this.home.id : -1 }); }
  // a wall, floor or block of one material
  wall(mat, x, y, z, w, h, d, tint = '#ffffff', tag = 'wall', ry = 0) { return this.put({ plaster: 'block', brick: 'bricks', concrete: 'conc', mud: 'mudwall', stone: 'stonewall' }[mat], x, y, z, ry, [w, h, d], tint, tag); }
  at(x, z, ry, f, y = 0) { const o = this.frame, m = new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z); this.frame = o ? o.clone().multiply(m) : m; f(); this.frame = o; }
  world(x, y, z) { const v = V(x, y, z); return this.frame ? v.applyMatrix4(this.frame) : v; }

  // A house. x, z: middle of its front, ry: turn (0 faces the bowler, +90 deg faces left). Everything else has a default.
  house(o) {
    const R = (a, b) => this.R(a, b), w = o.w || 7, d = o.d || 7, n = o.floors || 2, fh = o.fh || 3, H = n * fh, mat = o.mat || 'plaster', col = o.col || '#e8d9bf', trim = o.trim || '#f4ecdd', id = ++this.owners;
    this.home = { id, name: o.name }; const inf = { id, name: o.name || null, door: null, roof: H, balcony: [], w, d };
    this.at(o.x, o.z, o.ry || 0, () => {
      this.wall(mat, 0, 0, d / 2, w, H, d, col, 'house'); inf.top = this.world(0, H, d / 2); inf.door = this.world(o.doorX ?? w * .28, 0, -.6);
      if (o.base !== 0) this.wall('concrete', 0, 0, d / 2, w + .1, .45, d + .1, '#a39c90', null);
      for (let f = 1; f < n; f++) if (o.band !== 0) this.wall('concrete', 0, f * fh - .08, d / 2, w + .18, .16, d + .18, trim, null);
      // roof edge
      const ph = o.parapet ?? .9; if (ph) { for (const [x, z, a, b] of [[0, .08, w, .16], [0, d - .08, w, .16], [-w / 2 + .08, d / 2, .16, d], [w / 2 - .08, d / 2, .16, d]]) this.wall(mat, x, H, z, a, ph, b, col, 'house'); this.wall('concrete', 0, H + ph, .06, w + .16, .08, .3, trim, null); }
      // openings
      const win = o.win || 'win_grille', sp = o.gap || 2.3, c = Math.max(1, Math.floor((w - .6) / sp));
      for (let f = 0; f < n; f++) {
        const y = f * fh, bal = f > 0 && o.balcony && (o.balconyAll || f === 1 || R(0, 1) < .5);
        if (f === 0 && o.shop) { this.shop(o.shop, w, fh, inf); continue; }
        for (let i = 0; i < c; i++) {
          const x = (i - (c - 1) / 2) * (w - .8) / c, doorHere = (f === 0 && i === (o.doorAt ?? c - 1)) || (bal && i === Math.floor(c / 2));
          if (doorHere) { this.put(o.door || 'door_wood', x, y + (f ? .02 : .06), -.02, 0, f ? .92 : 1, o.doorCol || '#8a5a33'); if (f === 0) { inf.door = this.world(x, 0, -.8); this.wall('concrete', x, 0, -.35, 1.5, .16, .8, '#a39c90', null); } continue; }
          this.window(win, x, y + 1.55, -.03, o.winCol, id);
        }
        if (bal) { const B = o.balcony; if (B === 'jharokha') { this.put('jharokha', 0, y + 1.3, -.02, 0, 1.15, o.stone || '#e6c79a', 'house'); } else { this.put(B, 0, y + .05, 0, 0, [Math.min(1.5, (w - 1) / 2.6), 1, 1], '#ffffff', 'house'); inf.balcony.push(this.world(R(-.7, .7), y + .06, -.62)); this.balconies.push(this.world(R(-.8, .8), y + .06, -.66)); if (R(0, 1) < .6) this.put('pots', -w * .2, y + .03, -.8, 0, .6); if (R(0, 1) < .4) this.hang(0, y + .95, -1.1, 1.6); } }
        for (const s of [-1, 1]) if (o.sides !== 0) for (const z of [d * .3, d * .72]) { const th = s * Math.PI / 2; this.window(win, s * (w / 2 + .03), y + 1.55, z, o.winCol, id, s > 0 ? -Math.PI / 2 : Math.PI / 2); }
        if (f && R(0, 1) < (o.ac ?? .3)) this.put('ac', w / 2 - .55, y + 2.55, -.18, 0, .85);
      }
      // roof life
      for (const t of o.roof || []) { const x = R(-w / 2 + 1, w / 2 - 1), z = R(1.6, d - 1); if (t === 'stairhead') this.put(t, w / 2 - 1.5, H, d - 1.6, 0, 1, col, 'house'); else if (t === 'tank') this.put('tank', -w / 2 + 1.2, H, d - 1.4, 0, 1, this.pick(['#23262b', '#23262b', '#e9e6dc', '#2b62a8']), 'house'); else if (t === 'clothesline') this.put(t, 0, H, d * .5, R(-.3, .3), Math.min(1, (w - 1) / 5.4)); else this.put(t, x, H, z, R(-.4, .4), 1, '#ffffff', t === 'solar' ? 'house' : null); }
    });
    this.home = null; this.houses ||= []; this.houses.push(inf); return inf;
  }
  window(n, x, y, z, tint, id, ry = 0) {
    this.put(n, x, y, z, ry, 1, tint || '#6b4a2c'); if (n !== 'win_shutter' && this.rand() < .8) this.put('win_lit', x, y, z + (ry ? 0 : .0), ry, n === 'win_slide' ? [1.6, 1.15, 1] : 1, this.pick(['#ffffff', '#ffe9c4', '#d6e6ff']));
    const c = this.world(x, y, z), big = n === 'win_slide' ? .9 : .55; this.windows.push({ p: c, r: big, id, ry }); }
  hang(x, y, z, w) { this.cloths ||= []; const C0 = ['#c42b46', '#1f7a8c', '#e0a11b', '#6b3fa0', '#2f8f5b', '#e0662a', '#f1eee6']; let u = -w / 2; while (u < w / 2 - .3) { const cw = this.R(.35, .6); this.wall('plaster', x + u + cw / 2, y - .62, z, cw * .9, .62, .025, this.pick(C0), null); u += cw; } }
  shop(kind, w, fh, inf) {
    const S = typeof kind === 'string' ? { kind } : kind, sign = (x, i, k = 1) => this.put('signboard', x, fh - .32, -.16, 0, [k, 1, 1], '#ffffff', 'wall', i);
    const cut = (x, ww) => { this.wall('plaster', x, .02, -.005, ww, 2.5, .03, '#2b241d', null); };
    if (S.kind === 'grocery') { const x = -w * .18; this.at(x, -1.02, 0, () => this.put('shop_grocery', 0, 0, 0, 0, 1, '#9a6a3c', 'soft')); this.wall('plaster', x - 1.45, 0, -.5, .12, 2.6, 1.05, '#c9b394', 'wall'); this.wall('plaster', x + 1.45, 0, -.5, .12, 2.6, 1.05, '#c9b394', 'wall'); this.at(x, -1.0, 0, () => { this.put('awning', 0, 2.95, 0, 0, 1, S.awning || '#d23b2a', 'soft'); this.put('signboard', 0, 3.2, -.02, 0, 1, '#ffffff', 'wall', S.sign ?? 0); }); if (w > 5) this.put('door_wood', w * .32, .06, -.02, 0, 1, '#7a4a26'); }
    else if (S.kind === 'shutter') { const c = Math.max(1, Math.floor(w / 3.1)); for (let i = 0; i < c; i++) { const x = (i - (c - 1) / 2) * 3.1; this.put('shutter', x, 0, -.06, 0, 1, this.pick(S.cols || ['#4f8fa8', '#9aa0a5', '#b08a3c', '#5f8f6a']), 'metal'); sign(x, (S.sign ?? 0) + i); } }
    else if (S.kind === 'cloth') { cut(0, w * .8); this.put('stall_cloth', -w * .2, 0, -.9, 0, 1, '#ffffff', 'soft'); this.at(0, -.05, 0, () => this.put('awning', 0, 2.95, 0, 0, [w / 3.2, 1, 1], S.awning || '#1f7a8c', 'soft')); this.put('signboard', 0, 3.2, -.1, 0, [w / 3.4, 1, 1], '#ffffff', 'wall', S.sign ?? 1); }
    else if (S.kind === 'cafe') { this.put('shopglass', 0, 0, -.02, 0, [w / 4.3, 1, 1], '#ffffff', 'window'); this.put('win_lit', 0, 1.4, -.0, 0, [w / 1.3, 1.9, 1], '#ffdca8'); sign(0, S.sign ?? 8, 1.1); this.put('planter', -w * .33, 0, -.7, 0, .9); }
    else if (S.kind === 'gate') { this.put('gate', 0, 0, -.1, 0, 1, '#e8d9bf', 'metal'); }
  }
  // electric wires between points, sagging
  wire(a, b, sag = .5, col = '#17181a', r = .012) { (this.cables ||= []).push([a, b, sag, col, r]); }
  lampAt(x, y, z, col = '#ffc98a', power = 1) { this.lamps.push([this.world(x, y, z), C(col), power]); }

  /* ---------- turn it all into meshes ---------- */
  async build(D) {
    this.D = D; const hi = this.q.shadows, names = Object.keys(this.items); this.signs = signSheet(D.signs || []); this.meshes = [];
    for (const n of names) {
      const L = this.items[n], P = PROPS[n]; for (const p of P.parts) {
        const g = p.g.clone(); g.boundingSphere = null; const m = new THREE.InstancedMesh(g, await material(p.m, false, p.m === 'sign' ? this.signs : null), L.length), ti = new Float32Array(L.length * 3), se = new Float32Array(L.length); L.forEach(([mx, c, s], i) => { m.setMatrixAt(i, mx); c.toArray(ti, i * 3); se[i] = s; });
        g.setAttribute('itint', new THREE.InstancedBufferAttribute(ti, 3)); g.setAttribute('iseed', new THREE.InstancedBufferAttribute(se, 1)); m.castShadow = hi && p.m !== 'lit' && p.m !== 'sign' && !['rangoli', 'win_lit', 'rubble'].includes(n); m.receiveShadow = hi; if (p.m === 'leaf') m.customDepthMaterial = leafDepth(await surface('leaf', true)); m.computeBoundingSphere(); this.g.add(m); this.meshes.push(m);
      }
    }
    if (this.cables) { const pts = []; for (const [a, b, sag] of this.cables) { const N = 10; let p = a; for (let i = 1; i <= N; i++) { const t = i / N, q = a.clone().lerp(b, t); q.y -= sag * 4 * t * (1 - t); pts.push(p.x, p.y, p.z, q.x, q.y, q.z); p = q; } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); this.g.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#15161a' }))); }
    await this.floor(D); this.light(); this.weatherFx(); this.grid();
  }
  // moving things: one group each, so that they can drive, walk or wag
  async mover(name, tint = '#ffffff') {
    const o = new THREE.Group(); for (const p of PROPS[name].parts) { const g = p.g.clone(); const c = C(tint), n = g.attributes.position.count, src = p.g.attributes.col, t = p.g.attributes.tint, col = new Uint8Array(n * 4), k = C(); for (let i = 0; i < n; i++) { k.setRGB(src.getX(i), src.getY(i), src.getZ(i), THREE.SRGBColorSpace); if (t.getX(i) > .5) k.multiply(c); k.getRGB(k, THREE.SRGBColorSpace); col[i * 4] = k.r * 255; col[i * 4 + 1] = k.g * 255; col[i * 4 + 2] = k.b * 255; col[i * 4 + 3] = src.getW(i) * 255; } g.setAttribute('col', new THREE.BufferAttribute(col, 4, true)); const m = new THREE.Mesh(g, await material(p.m, true)); m.castShadow = this.q.shadows; m.receiveShadow = this.q.shadows; o.add(m); }
    this.g.add(o); return o;
  }

  /* ---------- ground ---------- */
  async floor(D) {
    const S = 140, N = this.q.low ? 1024 : 2048, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), k = N / S; g.fillStyle = '#000'; g.fillRect(0, 0, N, N); g.translate(N / 2, N / 2 + 18 * k); g.scale(k, k);
    // the mask: red is the second surface, green is wear and dust, blue is paint and chalk
    const api = { road: (x, z, w, d, v = 255) => { g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgb(${v},0,0)`; g.fillRect(x - w / 2, z - d / 2, w, d); }, path: (pts, w, soft = 0) => { g.globalCompositeOperation = 'lighter'; g.strokeStyle = '#f00'; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; if (soft) g.filter = `blur(${soft * k}px)`; g.beginPath(); pts.forEach(p => g.lineTo(...p)); g.stroke(); g.filter = 'none'; }, wear: (x, z, rx, rz, a = 1) => { g.globalCompositeOperation = 'lighter'; g.save(); g.translate(x, z); g.scale(rx, rz); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, `rgba(0,255,0,${a})`); q.addColorStop(.6, `rgba(0,255,0,${a * .6})`); q.addColorStop(1, 'rgba(0,255,0,0)'); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); }, line: (x0, z0, x1, z1, w = .07) => { g.globalCompositeOperation = 'lighter'; g.strokeStyle = '#00f'; g.lineWidth = w; for (let i = 0; i < 3; i++) { g.globalAlpha = .5; g.beginPath(); g.moveTo(x0 + (Math.random() - .5) * .05, z0 + (Math.random() - .5) * .05); g.lineTo(x1 + (Math.random() - .5) * .05, z1 + (Math.random() - .5) * .05); g.stroke(); } g.globalAlpha = 1; } };
    D.paint?.(api); api.wear(0, D.len / -2, 1.7, -D.len / 2 - 1.2 > 0 ? 1 : D.len / 2 + 2.4, .75); api.wear(.35, -.2, .8, .8, .8);
    for (const z of [0, -D.len]) { const s = z ? 1 : -1; api.line(-1.25, z + (z ? 1.2 : 0), 1.25, z + (z ? 1.2 : 0)); api.line(-1.25, z + (z ? 1.2 : 0), -1.25, z + (z ? -.2 : 1.5)); api.line(1.25, z + (z ? 1.2 : 0), 1.25, z + (z ? -.2 : 1.5)); }
    const mask = new THREE.CanvasTexture(c); mask.anisotropy = 8; mask.flipY = false; const A = await surface(D.ground[0], true), An = await surface(D.ground[0], false), B = await surface(D.ground[1], true), Bn = await surface(D.ground[1], false), T = D.tints || ['#ffffff', '#ffffff'];
    const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0 }); this.ground = m; this.refl = { value: null }; this.reflK = { value: 0 }; this.reflM = { value: new THREE.Matrix4() };
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, { uT: U.time, uWet: U.wet, uRain: U.rain, mk: { value: mask }, A: { value: A }, An: { value: An }, B: { value: B }, Bn: { value: Bn }, ta: { value: C(T[0]) }, tb: { value: C(T[1]) }, chalk: { value: C(D.chalk || '#f4f1e6') }, rT: this.refl, rK: this.reflK, rM: this.reflM });
      s.vertexShader = 'varying vec3 vP;varying vec4 vR;uniform mat4 rM;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=(modelMatrix*vec4(position,1.)).xyz;vR=rM*vec4(vP,1.);');
      s.fragmentShader = `uniform float uT,uWet,uRain,rK;uniform sampler2D mk,A,An,B,Bn,rT;uniform vec3 ta,tb,chalk;varying vec3 vP;varying vec4 vR;float hs(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}vec3 gN;float gR,pud;vec2 rip(vec2 p,float t){vec2 i=floor(p),f=fract(p)-.5;float h=hs(i),k=fract(t*1.3+h);vec2 o=f-(vec2(hs(i+3.),hs(i+7.))-.5)*.5;float d=length(o),w=sin((d-k*.45)*60.)*exp(-abs(d-k*.45)*24.)*(1.-k);return normalize(o+1e-4)*w;}\n` + s.fragmentShader
        .replace('#include <color_fragment>', `#include <color_fragment>
          vec4 k4=texture2D(mk,vec2(vP.x,vP.z+18.)/${S.toFixed(1)}+.5);float e=ns(vP.xz*2.6)*.6+ns(vP.xz*9.)*.4,mB=smoothstep(.32,.68,k4.r+(e-.5)*.5*step(.02,k4.r)*step(k4.r,.98)),far=smoothstep(8.,40.,length(vP-cameraPosition));
          vec2 ua=vP.xz*${(D.scale?.[0] || .3).toFixed(3)},ub=vP.xz*${(D.scale?.[1] || .3).toFixed(3)};vec3 a=texture2D(A,ua).rgb*ta,b=texture2D(B,ub).rgb*tb;a=mix(a,texture2D(A,ua*.27).rgb*ta,.35+.3*far);b=mix(b,texture2D(B,ub*.27).rgb*tb,.2+.25*far);
          vec3 na=texture2D(An,ua).xyz,nb=texture2D(Bn,ub).xyz;diffuseColor.rgb=mix(a,b,mB);gN=mix(na,nb,mB);gR=gN.z;
          float big=ns(vP.xz*.16)*.6+ns(vP.xz*.5)*.4;diffuseColor.rgb*=.8+.4*big;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.12+vec3(.05,.035,.018),k4.g*.55*(.6+.5*e));
          float ch=k4.b*smoothstep(.25,.6,e+.12);diffuseColor.rgb=mix(diffuseColor.rgb,chalk,ch*.85);
          pud=smoothstep(.62-.22*uWet,.7-.16*uWet,ns(vP.xz*.33+7.)*.65+ns(vP.xz*1.1)*.35)*uWet*(1.-k4.g*.5);diffuseColor.rgb*=1.-.45*uWet;diffuseColor.rgb*=1.-.35*pud;`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(mix(gR,.34,uWet*.8),.03,pud);')
        .replace('#include <normal_fragment_maps>', `{vec2 q=(gN.xy*2.-1.)*(1.-.5*uWet)*(1.-pud);if(uRain>.01&&far<.9){vec2 r=rip(vP.xz*3.,uT)+rip(vP.xz*4.3+9.,uT+.4);q+=r*.22*uRain*(.35+pud);}normal=normalize((viewMatrix*vec4(q.x,1.,q.y,0.)).xyz);}`)
        .replace('#include <opaque_fragment>', `if(rK>.01){vec3 vd=normalize(cameraPosition-vP);float fr=.05+.95*pow(1.-max(vd.y,0.),4.);vec2 o=(gN.xy-.5)*.05*(1.-pud)+(inverse(mat3(viewMatrix))*normal).xz*.06;vec3 rr=texture2D(rT,vR.xy/vR.w*.5+.5+o).rgb;outgoingLight=mix(outgoingLight,rr,fr*rK*mix(.28*uWet,.95,pud));}\n#include <opaque_fragment>`);
    };
    const o = this.field = new THREE.Mesh(new THREE.PlaneGeometry(D.size?.[0] || S, D.size?.[1] || S).rotateX(-Math.PI / 2), m); o.position.set(D.size?.[2] || 0, 0, D.size?.[3] ?? -18); o.receiveShadow = this.q.shadows; this.g.add(o);
  }

  /* ---------- sky, sun and lamps ---------- */
  light() {
    const u = this.sky = { a: { value: C('#fff') }, b: { value: C('#fff') }, c: { value: C('#fff') }, d: { value: C('#fff') }, sun: { value: V(0, 1, 0) }, sc: { value: C('#fff') }, cloud: { value: .5 }, grey: { value: 0 }, star: { value: 0 }, uT: U.time };
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: u, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 p;uniform vec3 a,b,c,d,sun,sc;uniform float cloud,grey,star,uT;float h(vec2 q){return fract(sin(dot(q,vec2(12.9,78.2)))*43758.5);}float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 q){return n(q)*.5+n(q*2.1+3.)*.27+n(q*4.3)*.14+n(q*9.)*.09;}
      void main(){vec3 q0=normalize(p);float y=max(q0.y,0.);vec3 k=mix(a,b,smoothstep(0.,.18,y));k=mix(k,c,smoothstep(.12,.45,y));k=mix(k,d,smoothstep(.4,.95,y));float s=max(dot(q0,sun),0.);k+=sc*(pow(s,900.)*6.+pow(s,24.)*.28+pow(s,4.)*.1)*(1.-grey);
      vec2 q=q0.xz/(y+.16)*1.3+vec2(uT*.008,0.);float m=fb(q),m2=fb(q+sun.xz*.16),v=smoothstep(.5-.3*grey,.78-.2*grey,m)*smoothstep(.0,.2,y);vec3 cl=mix(mix(b,vec3(1.),.55)*(.75+.9*clamp(m-m2+.2,0.,.6))+sc*.12,mix(a,c,.5)*(.62+.5*m),grey);k=mix(k,mix(a,c,.55)*.9,grey*.8);k=mix(k,cl,v*cloud);
      vec2 g=q0.xz/(y+.3)*220.;k+=step(.9975,h(floor(g)))*smoothstep(.5,.1,length(fract(g)-.5))*smoothstep(.15,.5,y)*(1.-v)*star*(.7+.4*sin(uT*3.+h(floor(g))*50.));gl_FragColor=vec4(k,1.);\n#include <colorspace_fragment>\n}` })); this.dome.renderOrder = -5; this.g.add(this.dome);
    this.hemi = new THREE.HemisphereLight('#fff', '#888', 1); this.key = new THREE.DirectionalLight('#fff', 3); this.key.target.position.set(0, 0, -9); this.g.add(this.hemi, this.key, this.key.target); const k = this.key; k.castShadow = true; k.shadow.mapSize.setScalar(this.q.low ? 1024 : this.q.ultra ? 4096 : 2048); Object.assign(k.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 90 }); k.shadow.bias = -.0004; k.shadow.normalBias = .03; k.shadow.radius = 3;
    // the nearest lamps are real lights, the rest just glow
    const L = [...this.lamps].sort((a, b) => Math.hypot(a[0].x, a[0].z + 6) - Math.hypot(b[0].x, b[0].z + 6)).slice(0, this.q.low ? 2 : 5); this.bulbs = L.map(([p, c, w]) => { const l = new THREE.PointLight(c, 0, 17, 1.6); l.position.copy(p); l.userData.w = w; this.g.add(l); return l; });
    this.pm = new THREE.PMREMGenerator(this.r); this.pools = []; const t = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.3, 'rgba(255,255,255,.35)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })(); this.glowT = t;
    for (const [p, c, w] of this.lamps) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, color: c, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); s.position.copy(p); s.scale.setScalar(1.3 * w + .3); this.g.add(s); this.pools.push(s); }
  }
  set(time, weather) {
    const T = TIMES[time], W = WEATHER[weather], u = this.sky, grey = W.grey, mixg = (c, k) => C(c).lerp(C('#8f98a2').multiplyScalar(time === 'night' ? .18 : time === 'evening' ? .4 : 1), grey * k); this.now = { time, weather, T, W };
    ['a', 'b', 'c', 'd'].forEach((n, i) => u[n].value.copy(mixg(T.sky[i], .55))); if (W.dust) { u.a.value.lerp(C('#d6b489'), .7); u.b.value.lerp(C('#c9a87c'), .5); }
    u.sun.value.set(...T.sun).normalize(); u.sc.value.set(T.col).multiplyScalar(T.lamp > .8 ? .15 : 1); u.cloud.value = W.cloud; u.grey.value = grey; u.star.value = T.lamp > .8 ? 1 - grey : 0;
    this.key.color.set(T.col).lerp(C('#dfe6ee'), grey * .8); this.key.intensity = T.key * W.key; this.key.position.set(...T.sun).normalize().multiplyScalar(44).add(V(0, 0, -7)); this.key.target.position.set(0, 0, -7); this.hemi.color.set(T.hemi[0]); this.hemi.groundColor.set(T.hemi[1]); this.hemi.intensity = T.hemi[2] * (1 + grey * .5);
    const fog = mixg(T.fog, .7); if (W.dust) fog.lerp(C('#c9a273').multiplyScalar(T.lamp > .8 ? .3 : 1), .8); this.scene.fog = new THREE.Fog(fog, 14, T.far * W.far * (this.D.clear || 1)); this.r.toneMappingExposure = T.expo * (1 + grey * .12);
    U.wet.value = W.wet; U.rain.value = W.rain; U.lamp.value = Math.max(T.lamp, grey > .7 ? .35 : 0); U.dust.value = W.dust || 0; U.wind.value = 1 + W.rain * 2 + (W.dust || 0) * 2.5;
    for (const l of this.bulbs) l.intensity = 26 * l.userData.w * Math.max(0, T.lamp - .1); for (const s of this.pools) { s.material.opacity = T.lamp * .8; s.visible = T.lamp > .1; }
    const e = new THREE.Scene(), dm = this.dome.clone(); dm.material = this.dome.material; dm.scale.setScalar(.2); e.add(dm); const fl = new THREE.Mesh(new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: C(T.hemi[1]).multiplyScalar(T.lamp > .5 ? .35 : .8) })); fl.position.y = -3; e.add(fl); for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.BoxGeometry(1, 9, 90), new THREE.MeshBasicMaterial({ color: C(this.D.wallTone || '#b9a688').multiplyScalar(T.lamp > .5 ? .16 : .55) })); w.position.set(s * 12, 0, -10); e.add(w); } this.env?.dispose(); this.env = this.pm.fromScene(e, .04, .1, 200); this.scene.environment = this.env.texture; this.scene.environmentIntensity = T.env;
    this.rainO.visible = W.rain > 0; this.rainO.geometry.setDrawRange(0, Math.floor(this.rainN * W.rain) * 2); this.shaft = T.shaft * (1 - grey) * (1 + (W.dust || 0)); this.reflK.value = this.q.reflect && W.wet > .3 ? 1 : 0; this.motes.visible = (T.shaft > .3 && !grey) || !!W.dust; this.motes.material.opacity = W.dust ? .5 : .35;
  }

  /* ---------- rain and dust in the air ---------- */
  weatherFx() {
    const n = this.rainN = this.q.low ? 700 : 2200, p = new Float32Array(n * 6), a = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const x = Math.random() * 30 - 15, y = Math.random() * 12, z = Math.random() * 34 - 26; p.set([x, y, z, x, y, z], i * 6); a[i * 2 + 1] = 1; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('e', new THREE.BufferAttribute(a, 1));
    this.rainO = new THREE.LineSegments(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: U.time, o: { value: V() } }, vertexShader: 'attribute float e;uniform float uT;uniform vec3 o;varying float k;void main(){vec3 p=position;p.y=mod(p.y-uT*11.,12.)+e*.34;p.x+=e*.03+p.y*.05;p.xz=mod(p.xz-o.xz+vec2(15.,17.),vec2(30.,34.))-vec2(15.,17.)+o.xz;k=e;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}', fragmentShader: 'varying float k;void main(){gl_FragColor=vec4(.78,.85,.95,.05+.3*k);}' })); this.rainO.frustumCulled = false; this.g.add(this.rainO);
    const m = this.q.low ? 120 : 420, mp = new Float32Array(m * 3); for (let i = 0; i < m; i++) mp.set([Math.random() * 24 - 12, Math.random() * 6, Math.random() * 30 - 24], i * 3); const mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.BufferAttribute(mp, 3)); this.motes = new THREE.Points(mg, new THREE.PointsMaterial({ color: '#ffe6bd', size: .018, transparent: true, opacity: .4, depthWrite: false })); this.motes.frustumCulled = false; this.g.add(this.motes);
  }
  step(dt, cam) { U.time.value += dt; this.rainO.material.uniforms.o.value.set(cam.position.x, 0, cam.position.z - 4); const a = this.motes.geometry.attributes.position, w = .15 + U.dust.value * 2.2; if (this.motes.visible) { for (let i = 0; i < a.count; i++) { let x = a.getX(i) + dt * w * (1 + (i % 5) * .2); if (x > 12) x -= 24; a.setX(i, x); a.setY(i, (a.getY(i) + dt * .06 * ((i % 3) - .7) + 6) % 6); } a.needsUpdate = true; } this.dome.position.set(cam.position.x, 0, cam.position.z); for (const m of this.movers) m(dt, U.time.value); }

  /* ---------- finding what the ball hits ---------- */
  grid() { const G = this.cells = new Map(), S = 3; for (const o of this.solids) { const ex = Math.abs(o.hx * o.c) + Math.abs(o.hz * o.s), ez = Math.abs(o.hx * o.s) + Math.abs(o.hz * o.c); for (let i = Math.floor((o.x - ex) / S); i <= Math.floor((o.x + ex) / S); i++) for (let j = Math.floor((o.z - ez) / S); j <= Math.floor((o.z + ez) / S); j++) { const k = i * 1000 + j; if (!G.has(k)) G.set(k, []); G.get(k).push(o); } } }
  near(x, z) { return this.cells.get(Math.floor(x / 3) * 1000 + Math.floor(z / 3)) || []; }
  dispose() { this.scene.remove(this.g); this.g.traverse(o => { if (o.isInstancedMesh) { o.geometry.dispose(); o.dispose(); } else if (o.geometry && o !== this.dome) o.geometry.dispose(); }); this.env?.dispose(); this.key.shadow.map?.dispose(); }
}
let ld; const leafDepth = t => ld ||= new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: .42 });
export { V, C };
