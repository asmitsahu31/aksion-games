// The ground: outfield, pitch, stands, crowd, lights, sky and the big screen.
import * as THREE from '../lib/three.module.min.js';
import { ROPE, CENTRE_Z, STUMPS_Z } from './match.js';
const tex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const R = (a, b) => a + Math.random() * (b - a);

// The three looks of the ground. a to d: sky from the horizon upwards.
export const TIMES = {
  night:   { a: '#4a3a5e', b: '#22264c', c: '#0d1535', d: '#050a1e', cloud: '#5a5a86', cloudy: .38, stars: 1, fog: '#1a2140', hemi: ['#a9bbf0', '#2c5a2c', .62], key: ['#f6f8ff', 3.1], warm: ['#ffbd8a', .7], cool: ['#cfdcff', 1.7], twin: true, env: ['#2a3158', '#070b1c', 9, .5], expo: 1.08, house: .68, pool: .66, beam: 1.15, lamp: 1, shade: .36, sight: '#0b0e14' },
  evening: { a: '#ff9a52', b: '#d9505a', c: '#4a3a7c', d: '#101a42', cloud: '#ffa07a', cloudy: .62, stars: .5, fog: '#a8646c', hemi: ['#ffcdbd', '#35612f', .72], key: ['#fff1dc', 2.7], warm: ['#ff9d62', 1.5], cool: ['#c3d2ff', .8], twin: false, env: ['#f2744a', '#141a40', 8, .5], expo: 1.02, house: .74, pool: .86, beam: .55, lamp: .8, shade: .42, sight: '#fbfaf5' },
  day:     { a: '#cfe6f5', b: '#8cc4ef', c: '#4f9be2', d: '#1f63b8', cloud: '#ffffff', cloudy: .85, stars: 0, fog: '#b9d6ea', hemi: ['#d3e8ff', '#4a7a3a', 1.0], key: ['#fff3d6', 3.5], warm: ['#ffe2b8', .5], cool: ['#dbe8ff', .5], twin: false, env: ['#b5d8f5', '#3f86d0', 1.5, .6], expo: 1.02, house: 1.15, pool: 1, beam: 0, lamp: .12, shade: .5, sight: '#fbfaf5' },
};
let made = 0;
// Things in the stands: dimmer than the field, darker the deeper under the roof.
function inside(m, S, more) {
  const id = 'house' + made++; m.customProgramCacheKey = () => id;
  m.onBeforeCompile = s => {
    s.uniforms.uHouse = S.house; s.uniforms.uT = S.time; s.uniforms.uC = S.cheer; more?.(s);
    s.vertexShader = 'varying vec3 vWp;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\n#endif\nvWp=(modelMatrix*wq).xyz;');
    s.fragmentShader = 'uniform float uHouse;varying vec3 vWp;\n' + s.fragmentShader.replace('#include <opaque_fragment>', 'float deep=length(vWp.xz-vec2(0.,' + CENTRE_Z.toFixed(1) + '))-68.;outgoingLight*=uHouse*mix(1.35,.6,smoothstep(0.,20.,deep-(vWp.y>12.5?21.:0.)));\n#include <opaque_fragment>');
  };
  return m;
}

// Turf: the mown picture plus fine noise up close, so it never looks flat.
function grassy(map, S) {
  const m = new THREE.MeshLambertMaterial({ map });
  m.onBeforeCompile = s => {
    s.uniforms.uPool = S.pool;
    s.vertexShader = 'varying vec3 vW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = 'uniform float uPool;varying vec3 vW;float gh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5);}float gn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(gh(i),gh(i+vec2(1,0)),f.x),mix(gh(i+vec2(0,1)),gh(i+vec2(1,1)),f.x),f.y);}\n' + s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      float gd=length(vW-cameraPosition),near=smoothstep(26.,2.,gd),mid=smoothstep(90.,8.,gd);float g1=gn(vW.xz*vec2(60.,28.)),g2=gn(vW.xz*5.),g3=gn(vW.xz*.22);
      vec2 eye=normalize(vW.xz-cameraPosition.xz+1e-4);float bz=sin(vW.x*.698),band=smoothstep(-.12,.12,bz)*2.-1.,bx=smoothstep(-.12,.12,sin(vW.z*.698))*2.-1.;
      diffuseColor.rgb*=1.+band*eye.y*.17+bx*eye.x*.13;                     // mown stripes: light or dark depending on where you look from
      float pool=smoothstep(78.,14.,length(vW.xz-vec2(0.,${CENTRE_Z.toFixed(1)})));diffuseColor.rgb*=mix(uPool,1.08,pool);
      diffuseColor.rgb*=1.+(g1-.5)*.75*near+(g2-.5)*.22*mid+(g3-.5)*.22;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.16,1.02,.8),g3*.4);`);
  };
  return m;
}

export function buildStadium(scene, renderer, low, when) {
  const S = { time: { value: 0 }, cheer: { value: 0 }, house: { value: 1 }, pool: { value: 1 } }, C = CENTRE_Z;
  // sky at dusk
  const sk = { a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, c: { value: new THREE.Color() }, d: { value: new THREE.Color() }, cl: { value: new THREE.Color() }, cloudy: { value: 0 }, stars: { value: 0 }, uT: S.time };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: sk,
    vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 p;uniform vec3 a,b,c,d,cl;uniform float cloudy,stars,uT;float h(vec2 q){return fract(sin(dot(q,vec2(12.9,78.2)))*43758.5);}float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    float fb(vec2 q){return ${low ? 'n(q)*.62+n(q*2.6+3.)*.38' : 'n(q)*.5+n(q*2.1+3.)*.27+n(q*4.3)*.14+n(q*9.)*.09'};}
    void main(){float y=max(p.y,0.);vec3 k=mix(a,b,smoothstep(0.,.16,y));k=mix(k,c,smoothstep(.12,.42,y));k=mix(k,d,smoothstep(.4,.95,y));
    vec2 q=p.xz/(y+.14)*1.5+vec2(uT*.006,0.);float m=fb(q),m2=fb(q+vec2(.12,.2)),v=smoothstep(.46,.74,m)*smoothstep(.02,.2,y)*smoothstep(1.,.3,y);
    k=mix(k,cl*(.72+.9*clamp(m-m2+.25,0.,.6)),v*cloudy);vec2 g=p.xz/(y+.3)*230.;float st=step(.9972,h(floor(g)))*smoothstep(.5,.1,length(fract(g)-.5))*smoothstep(.2,.6,y)*(1.-v);k+=st*stars*(.8+.4*sin(uT*3.+h(floor(g)+3.)*50.));gl_FragColor=vec4(k,1.);
    #include <colorspace_fragment>
    }` })); scene.add(sky);
  scene.fog = new THREE.Fog('#b06a68', 90, 420);
  // light: floodlights from four corners, one of them casting shadows; the sky fills in
  const hemi = new THREE.HemisphereLight('#ffd2c4', '#3c6a34', .85); scene.add(hemi);
  const key = new THREE.DirectionalLight('#fff6e6', 2.7); key.position.set(11, 19, 6); key.target.position.set(0, 0, -8); scene.add(key, key.target);
  key.castShadow = true; key.shadow.mapSize.setScalar(low ? 1024 : 2048); Object.assign(key.shadow.camera, low ? { left: -5, right: 5, top: 9, bottom: -5, near: 5, far: 50 } : { left: -13, right: 13, top: 13, bottom: -13, near: 4, far: 50 }); key.shadow.bias = -.0005; key.shadow.normalBias = .025; key.shadow.radius = 3; S.key = key;
  const [warm, cool] = [[-22, 9, -30], [-15, 17, 9]].map(([x, y, z]) => { const l = new THREE.DirectionalLight('#fff', 1); l.position.set(x, y, z); l.target.position.set(0, 0, -4); scene.add(l, l.target); return l; });
  if (!low) { cool.shadow.mapSize.setScalar(1024); Object.assign(cool.shadow.camera, { left: -9, right: 9, top: 10, bottom: -9, near: 4, far: 50 }); cool.shadow.bias = -.0006; cool.shadow.normalBias = .03; cool.shadow.radius = 4; }
  const pm = new THREE.PMREMGenerator(renderer); let env = null;
  const reflect = T => {                                  // soft reflections of the sky, the grass and the lights
    const m = new THREE.Scene(), box = (c, x, y, z, w, h, k) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); o.position.set(x, y, z); o.lookAt(0, 0, 0); m.add(o); };
    m.add(new THREE.Mesh(new THREE.SphereGeometry(50, 24, 12), new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { a: { value: new THREE.Color(T.env[0]) }, b: { value: new THREE.Color(T.env[1]) } }, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;uniform vec3 a,b;void main(){vec3 k=p.y<0.?vec3(.06,.16,.05):mix(a,b,smoothstep(0.,.6,p.y));gl_FragColor=vec4(k,1.);}' })));
    for (const [x, z] of [[30, 30], [-30, 30], [30, -30], [-30, -30]]) box('#fff8ea', x, 22, z, 13, 9, T.env[2]);
    env?.dispose(); env = pm.fromScene(m, .03); scene.environment = env.texture; scene.environmentIntensity = T.env[3];
  };

  // outfield with mown bands
  const field = tex(2048, 2048, (g, w) => {
    const m = w / 2, k = w / 180; g.fillStyle = '#477a3c'; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 500; i++) { const x = R(0, w), y = R(0, w), q = R(20, 120), r = g.createRadialGradient(x, y, 0, x, y, q), c = i % 2 ? '120,150,50' : '14,70,30'; r.addColorStop(0, `rgba(${c},.12)`); r.addColorStop(1, `rgba(${c},0)`); g.fillStyle = r; g.fillRect(x - q, y - q, q * 2, q * 2); }
    g.globalAlpha = .07; for (let i = 0; i < 26000; i++) { g.fillStyle = Math.random() < .5 ? '#123d14' : '#c9ee8a'; g.fillRect(R(0, w), R(0, w), 2, R(2, 6)); }
    g.globalAlpha = 1; g.strokeStyle = 'rgba(255,255,255,.7)'; g.setLineDash([9, 13]); g.lineWidth = 3; g.beginPath(); g.ellipse(m, m, 27 * k, 32 * k, 0, 0, 7); g.stroke();
    g.setLineDash([]); const r = g.createRadialGradient(m, m, 4 * k, m, m, 20 * k); r.addColorStop(0, 'rgba(150,150,70,.42)'); r.addColorStop(1, 'rgba(150,150,70,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w);
  });
  const ground = new THREE.Mesh(new THREE.CircleGeometry(90, 64).rotateX(-Math.PI / 2), grassy(field, S)); ground.position.z = C; scene.add(ground);
  // the ground's own name, painted on the grass for the cameras
  const paint = tex(1024, 512, (g, w, h) => { g.textAlign = 'center'; g.fillStyle = '#fffdf2'; g.font = '700 250px Teko,sans-serif'; g.fillText('SHADOW', w / 2, 230, w - 60); g.fillStyle = '#ffb02e'; g.fillText('INNINGS', w / 2, 440, w - 60); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(0,0,0,${R(.1, .5)})`; g.fillRect(R(0, w), R(0, h), 2, R(3, 9)); } });
  for (const [x, z, a, k] of [[0, -45, 0, 1.5], [36, -8, -Math.PI / 2, 1], [-36, -8, Math.PI / 2, 1]]) { const o = new THREE.Mesh(new THREE.PlaneGeometry(17 * k, 15 * k).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: paint, transparent: true, opacity: .82, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); o.position.set(x, .01, z); o.rotation.y = a; scene.add(o); }
  // pitch
  const pitch = tex(512, 2048, (g, w, h) => {
    g.fillStyle = '#bf9f69'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { const x = R(0, w), y = R(0, h), q = R(20, 110), r = g.createRadialGradient(x, y, 0, x, y, q), c = ['236,212,158', '120,92,54', '96,112,58'][i % 3]; r.addColorStop(0, `rgba(${c},.17)`); r.addColorStop(1, `rgba(${c},0)`); g.fillStyle = r; g.fillRect(x - q, y - q, q * 2, q * 2); }
    for (let i = 0; i < 9000; i++) { g.fillStyle = ['rgba(120,92,50,.16)', 'rgba(245,226,176,.2)', 'rgba(104,122,60,.13)'][i % 3]; g.fillRect(R(0, w), R(0, h), R(1, 5), R(4, 36)); }
    for (const y of [.27, .73]) { const r = g.createRadialGradient(w / 2, h * y, 5, w / 2, h * y, 210); r.addColorStop(0, 'rgba(120,88,46,.4)'); r.addColorStop(1, 'rgba(120,88,46,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); }
    for (const [x, y] of [[.36, .1], [.6, .13], [.42, .9], [.66, .87], [.5, .06], [.5, .94]]) for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '92,66,36' : '226,204,160'},${R(.06, .2)})`; g.beginPath(); g.ellipse(x * w + R(-40, 40), y * h + R(-60, 60), R(4, 13), R(8, 26), R(-.4, .4), 0, 7); g.fill(); }   // worn footmarks
    g.strokeStyle = 'rgba(80,58,30,.3)'; for (let i = 0; i < 90; i++) { let x = R(0, w), y = Math.random() < .5 ? R(0, h * .2) : R(h * .8, h); g.lineWidth = R(.6, 1.8); g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 4; j++) g.lineTo(x += R(-7, 7), y += R(-9, 9)); g.stroke(); }
    g.fillStyle = '#fffdf4'; const Y = z => (z + 21.6) / 23.2 * h, Xp = x => (x + 1.6) / 3.2 * w;
    for (const [pop, bowlz, d] of [[0, 1.22, 1], [-20, -21.2, -1]]) { g.fillRect(0, Y(pop) - 3, w, 6); g.fillRect(Xp(-1.32), Y(bowlz) - 3, Xp(1.32) - Xp(-1.32), 6); for (const x of [-1.32, 1.32]) g.fillRect(Xp(x) - 3, Math.min(Y(pop), Y(pop + d * 1.7)), 6, Math.abs(Y(pop + 1.7) - Y(pop))); }
  });
  const strip = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 23.2).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: pitch, roughness: .95, envMapIntensity: .4, bumpMap: pitch, bumpScale: 1.4 })); strip.position.set(0, .012, -10); strip.receiveShadow = true; scene.add(strip);
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(26, 34).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: .42 })); sg.position.set(0, .008, -8); sg.receiveShadow = true; scene.add(sg);
  // rope and boards
  const ads = tex(4096, 128, (g, w, h) => {
    const A = [['#d8331a', '#fff', 'SHADOW INNINGS'], ['#fff', '#124a34', 'AKSION GAMING'], ['#0f5f43', '#fff', 'HAWA MEIN BALLA'], ['#ffc933', '#2a1606', 'NO BAT, NO BALL, NO PROBLEM'], ['#1b3f8f', '#fff', 'SWING IT']];
    let x = 0, i = 0; g.textAlign = 'center'; g.textBaseline = 'middle'; while (x < w) { const a = A[i++ % A.length], q = w / 10; g.fillStyle = a[0]; g.fillRect(x, 0, q, h); g.fillStyle = a[1]; g.font = '700 92px Teko,sans-serif'; g.fillText(a[2], x + q / 2, h / 2 + 10, q - 30); x += q; }
  }, true); ads.repeat.set(-3, 1);
  const bd = new THREE.Mesh(new THREE.CylinderGeometry(ROPE + 3.5, ROPE + 3.5, 1.1, 120, 1, true), new THREE.MeshBasicMaterial({ map: ads, side: THREE.BackSide, fog: false, color: new THREE.Color(1.3, 1.3, 1.3) })); bd.position.set(0, .55, C); scene.add(bd);
  { // the boards glow on the grass in front of them
    const fade = tex(4, 64, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#999'); q.addColorStop(.35, '#333'); q.addColorStop(1, '#000'); g.fillStyle = q; g.fillRect(0, 0, w, h); });
    const o = new THREE.Mesh(new THREE.CylinderGeometry(ROPE + 3.45, ROPE - 3, .001, 120, 1, true), new THREE.MeshBasicMaterial({ map: ads, alphaMap: fade, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false, color: new THREE.Color(.5, .5, .5) })); o.position.set(0, .03, C); scene.add(o);
    // padded cushions along the boundary
    const pad = tex(1024, 64, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = ['#f4f1e8', '#d8331a', '#f4f1e8', '#1b3f8f'][i % 4]; g.fillRect(i * 128, 0, 128, h); g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(i * 128, 0, 3, h); g.fillStyle = i % 2 ? '#fff' : '#124a34'; g.font = '700 46px Teko,sans-serif'; g.textAlign = 'center'; g.fillText('AKSION', i * 128 + 64, 50, 112); } }, true); pad.repeat.set(30, 1);
    const c = new THREE.Mesh(new THREE.LatheGeometry([[ROPE + .42, .02], [ROPE + .1, .46], [ROPE - .34, .02]].map(q => new THREE.Vector2(...q)), 160), new THREE.MeshLambertMaterial({ map: pad, side: THREE.DoubleSide })); c.position.z = C; scene.add(c);
  }
  // stands
  const tiers = [[69, 1.2, 88, 11], [90, 13.2, 108, 21.5]], ROWS = 16, GATE = 12, SEATS = 66;   // twelve blocks of 66 seats, an aisle in the middle of each
  const conc = inside(new THREE.MeshLambertMaterial({ color: '#6f6a78', side: THREE.DoubleSide }), S), wall = inside(new THREE.MeshLambertMaterial({ color: '#d9d4cb', side: THREE.DoubleSide }), S);
  const ring = (pts, m) => { const o = new THREE.Mesh(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), 96), m); o.position.z = C; scene.add(o); return o; };
  const seats = t => { const k = tex(low ? 1024 : 2048, low ? 512 : 1024, (g, W, H) => {
    g.scale(W / 2112, H / 1024); g.fillStyle = '#4c4b57'; g.fillRect(0, 0, 2112, 1024);
    for (let r = 0; r < ROWS; r++) { const y = r * 64; g.fillStyle = '#23232c'; g.fillRect(0, y + 44, 2112, 20); g.fillStyle = '#6a6875'; g.fillRect(0, y + 40, 2112, 4);
      for (let i = 0; i < SEATS; i++) { const x = i * 32, edge = Math.abs(i - 32.5) > 24; g.fillStyle = t ? (edge ? '#e0582a' : '#25408f') : (edge ? '#25408f' : '#d9481f'); g.beginPath(); g.roundRect(x + 4, y + 6, 24, 30, 6); g.fill(); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x + 4, y + 26, 24, 10); } }
    g.fillStyle = '#8d8a94'; g.fillRect(1016, 0, 80, 1024); for (let y = 0; y < 1024; y += 32) { g.fillStyle = '#5b5964'; g.fillRect(1016, y, 80, 12); } g.fillStyle = '#ffc933'; g.fillRect(1016, 0, 5, 1024); g.fillRect(1091, 0, 5, 1024);
    g.fillStyle = '#8d8a94'; g.fillRect(930, 400, 252, 230); g.fillStyle = '#0b0b10'; g.fillRect(944, 440, 224, 190); const q = g.createLinearGradient(0, 440, 0, 630); q.addColorStop(0, 'rgba(255,226,170,.75)'); q.addColorStop(1, 'rgba(255,226,170,.1)'); g.fillStyle = q; g.fillRect(944, 440, 224, 190);
  }, true); k.repeat.set(GATE, 1); return inside(new THREE.MeshLambertMaterial({ map: k, side: THREE.DoubleSide }), S); };
  ring([[68.5, 0], [68.5, 1.4]], wall); tiers.forEach(([a, b, c, d], i) => ring([[a, b], [c, d]], seats(i)));
  ring([[88, 11], [88.4, 11.3]], wall); ring([[88.4, 13.1], [90, 13.2]], wall); ring([[109, 20], [109, 25]], wall);
  const band = ads.clone(); band.repeat.set(-4, 1); band.needsUpdate = true; S.band = band; ring([[88.3, 11.25], [88.3, 13.15]], new THREE.MeshBasicMaterial({ map: band, side: THREE.DoubleSide, fog: false, color: new THREE.Color(.95, .95, .95) }));
  // the roof: pale panels on dark ribs, with a line of lamps along the edge
  ring([[91, 26.8], [112, 24.8]], inside(new THREE.MeshLambertMaterial({ color: '#b9b7bd', side: THREE.DoubleSide, emissive: '#6d6a72', emissiveIntensity: .55 }), S)); ring([[91, 27.1], [91, 25.7]], new THREE.MeshLambertMaterial({ color: '#d8331a', side: THREE.DoubleSide, emissive: '#d8331a', emissiveIntensity: .45 }));
  {
    const dark = inside(new THREE.MeshLambertMaterial({ color: '#3a3d48' }), S), N = 72, m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1), put = (o, i, a, r, y, tilt) => { q.setFromEuler(e.set(0, -a, tilt || 0, 'YXZ')); m.compose(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r + C), q, one); o.setMatrixAt(i, m); };
    const rib = new THREE.InstancedMesh(new THREE.BoxGeometry(20.5, .75, .3), dark, N), post = new THREE.InstancedMesh(new THREE.CylinderGeometry(.22, .26, 13, 6), dark, 36), bar = new THREE.InstancedMesh(new THREE.BoxGeometry(.5, .16, 2.6), new THREE.MeshBasicMaterial({ fog: false }), 144); S.bars = bar.material;
    for (let i = 0; i < N; i++) put(rib, i, i / N * 6.2832, 101.4, 25.35, -.095); for (let i = 0; i < 36; i++) put(post, i, (i + .5) / 36 * 6.2832, 107.6, 19.5); for (let i = 0; i < 144; i++) put(bar, i, (i + .5) / 144 * 6.2832, 92.6, 26.0);
    for (const o of [rib, post, bar]) { o.frustumCulled = false; scene.add(o); }
    const hoop = (r, y, w) => { const o = new THREE.Mesh(new THREE.TorusGeometry(r, w, 5, 120).rotateX(Math.PI / 2), dark); o.position.set(0, y, C); scene.add(o); }; hoop(97.5, 25.7, .16); hoop(104, 25.1, .16); hoop(68.7, 2.05, .05); hoop(88.6, 14.2, .05);
  }
  const wide = low ? 1.75 : 1, every = low ? 2 : 1, spots = [];
  tiers.forEach((t, k) => { for (let r = 0; r < ROWS; r++) for (let i = 0; i < GATE * SEATS; i += every) { const f = (i % SEATS + .5) / SEATS, gate = Math.abs(f - .5); if (gate < .024 || (gate < .066 && r > 5.5 && r < 9.8) || Math.random() < .1) continue; spots.push([k, r, (i + .5) / (GATE * SEATS)]); } });
  const n = spots.length, geo = new THREE.PlaneGeometry(1.0, 1.35).translate(0, .6, 0), kinds = 16;
  // sixteen kinds of supporter in one picture: seated, waving, arms up, flags, scarves, caps, phone lights
  const face = tex(2048, 176, (g, w, h) => {
    for (let i = 0; i < kinds; i++) {
      g.save(); g.beginPath(); g.rect(i * 128, 0, 128, h); g.clip(); g.translate(i * 128 + 64, 0); const sk = ['#8d5a3b', '#a9704a', '#6f452c', '#c08a62', '#7d4f33'][i % 5], up = [0, 0, 1, 0, 2, 0, 3, 0, 1, 0, 0, 2, 0, 3, 0, 0][i];
      g.strokeStyle = sk; g.lineWidth = 13; g.lineCap = 'round'; const arm = (...p) => { g.beginPath(); g.moveTo(p[0], p[1]); for (let k = 2; k < p.length; k += 2) g.lineTo(p[k], p[k + 1]); g.stroke(); };
      if (up === 1) { arm(-28, 94, -42, 62, -34, 28); arm(28, 94, 44, 62, 36, 26); } else if (up === 2) { arm(28, 94, 46, 66, 38, 32); arm(-28, 98, -36, 132); } else if (up === 3) { arm(-28, 94, -10, 62, 0, 78); arm(28, 94, 10, 62, 2, 78); } else { arm(-28, 100, -37, 134, -12, 150); arm(28, 100, 37, 134, 12, 150); }
      const q = g.createLinearGradient(-34, 0, 34, 0); q.addColorStop(0, '#a9a9a9'); q.addColorStop(.42, '#ffffff'); q.addColorStop(1, '#8c8c8c'); g.fillStyle = q; g.beginPath(); g.moveTo(-14, 80); g.quadraticCurveTo(-36, 84, -36, 104); g.lineTo(-33, 176); g.lineTo(33, 176); g.lineTo(36, 104); g.quadraticCurveTo(36, 84, 14, 80); g.fill(); g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(-4, 84, 8, 92);
      g.fillStyle = sk; g.fillRect(-9, 66, 18, 20); g.beginPath(); g.ellipse(0, 52, 18, 22, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(9, 56, 9, 18, 0, 0, 7); g.fill(); g.fillStyle = '#1a120d'; g.beginPath(); g.ellipse(0, 43, 19.5, i % 3 ? 16 : 19, 0, Math.PI, 0); g.fill(); if (i % 4 === 3) { g.fillRect(-20, 42, 7, 30); g.fillRect(13, 42, 7, 30); }
      if (i === 5 || i === 9) { g.fillStyle = '#d8331a'; g.fillRect(-20, 34, 40, 9); g.fillRect(-20, 42, 26, 4); } if (i === 7 || i === 12) { g.fillStyle = '#2453b8'; g.fillRect(-15, 74, 30, 11); g.fillRect(4, 78, 11, 40); }
      if (i === 4 || i === 11) { g.fillStyle = '#4b3a2a'; g.fillRect(36, 0, 3, 40); g.fillStyle = i === 4 ? '#d8331a' : '#2453b8'; g.fillRect(39, 0, 24, 28); g.fillStyle = '#ffc933'; g.fillRect(39, 10, 24, 8); }
      g.restore();
    }
  });
  const kind = new Float32Array(n), cm = inside(new THREE.MeshLambertMaterial({ map: face, alphaTest: .5, side: THREE.DoubleSide }), S, s => {
    s.vertexShader = 'uniform float uT,uC;attribute float kind;\n' + s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv.x=(vMapUv.x+kind)/16.;').replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat ph=instanceMatrix[3][0]*3.1+instanceMatrix[3][2]*1.7,wv=atan(instanceMatrix[3][2],instanceMatrix[3][0]);transformed.y+=abs(sin(uT*(4.+fract(ph)*4.)+ph))*(.04+uC*.7);transformed.x+=sin(uT*2.+ph)*.04*position.y;transformed.y+=max(0.,sin(wv*1.-uT*.9)-.965)*9.;');
    s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', 'vec3 tc=diffuseColor.rgb;float sat=max(tc.r,max(tc.g,tc.b))-min(tc.r,min(tc.g,tc.b));diffuseColor.rgb*=mix(vColor.rgb,vec3(1.),smoothstep(.02,.07,sat));');
  });
  const crowd = new THREE.InstancedMesh(geo, cm, n), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), col = new THREE.Color(), P = ['#e8431f', '#f06a35', '#e6e2d6', '#f2c447', '#c92f18', '#2453b8', '#d98f7c', '#3f8f80', '#26325c', '#7c2f50', '#3a3a44', '#8fa9c9'];
  spots.forEach(([k, r, u], i) => {
    const t = tiers[k], v = (r + .42) / ROWS, a = Math.PI / 2 - u * 6.2832, d = t[0] + (t[2] - t[0]) * v, y = t[1] + (t[3] - t[1]) * v;
    q.setFromEuler(e.set(0, -a - Math.PI / 2, 0)); m.compose(new THREE.Vector3(Math.cos(a) * d, y, Math.sin(a) * d + C), q, new THREE.Vector3(wide * R(.94, 1.06), (low ? 1.12 : 1) * R(.9, 1.12), 1)); crowd.setMatrixAt(i, m); kind[i] = Math.floor(R(0, kinds));
    const red = Math.sin(a * 2 + 1) > 0; crowd.setColorAt(i, col.set(Math.random() < .5 ? (red ? P[Math.floor(R(0, 2))] : P[5]) : P[Math.floor(R(0, P.length))]).multiplyScalar(R(.7, 1.1)));
  }); geo.setAttribute('kind', new THREE.InstancedBufferAttribute(kind, 1)); crowd.frustumCulled = false; scene.add(crowd);
  { // phone cameras flashing in the stands
    const k = 420, pos = new Float32Array(k * 3), ph = new Float32Array(k); for (let i = 0; i < k; i++) { const t = tiers[i % 2], u = R(.05, .95), a = R(0, 6.2832), r = t[0] + (t[2] - t[0]) * u - .6; pos.set([Math.cos(a) * r, t[1] + (t[3] - t[1]) * u + 1.1, Math.sin(a) * r + C], i * 3); ph[i] = Math.random(); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('ph', new THREE.BufferAttribute(ph, 1));
    const p = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: S.time, uC: S.cheer }, vertexShader: 'attribute float ph;uniform float uT,uC;varying float a;void main(){float c=fract(uT*(.09+ph*.12+uC*.35)+ph*17.);a=smoothstep(.03,0.,c)*(.8+uC);vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;gl_PointSize=a>0.?900./-v.z:0.;}', fragmentShader: 'varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.97,.9)*2.*a*smoothstep(.5,0.,d)*smoothstep(.5,0.,d),1.);}' })); p.frustumCulled = false; scene.add(p);
  }
  // floodlights
  const glow = tex(128, 128, g => { const r = g.createRadialGradient(64, 64, 2, 64, 64, 64); for (let i = 0; i <= 12; i++) { const u = i / 12; r.addColorStop(u, `rgba(236,241,255,${(Math.pow(1 - u, 3.4) * .95).toFixed(3)})`); } g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  const lamp = tex(128, 96, (g, w, h) => { g.fillStyle = '#4b4b55'; g.fillRect(0, 0, w, h); g.fillStyle = '#fffbe8'; for (let x = 0; x < 6; x++) for (let y = 0; y < 4; y++) { g.beginPath(); g.arc(12 + x * 21, 14 + y * 23, 8.5, 0, 7); g.fill(); } });
  S.lamps = []; S.beams = [];
  for (const a of [.62, 2.52, 3.9, 5.5]) {
    const x = Math.cos(a) * 118, z = Math.sin(a) * -118 + C, pole = new THREE.Mesh(new THREE.CylinderGeometry(.8, 1.6, 62, 8), conc); pole.position.set(x, 31, z); scene.add(pole);
    const pan = new THREE.Mesh(new THREE.PlaneGeometry(17, 12), new THREE.MeshBasicMaterial({ map: lamp, side: THREE.DoubleSide, fog: false, color: new THREE.Color(2.4, 2.35, 2.2) })); pan.position.set(x * .985, 64, (z - C) * .985 + C); pan.lookAt(0, 0, C); scene.add(pan);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); s.scale.setScalar(82);
    { const len = 120, cg = new THREE.ConeGeometry(34, len, 28, 1, true).translate(0, -len / 2, 0), b = new THREE.Mesh(cg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'varying float h;varying vec3 n,v;void main(){h=-position.y/120.;n=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(position,1.);v=normalize(-q.xyz);gl_Position=projectionMatrix*q;}', uniforms: { k: { value: 1 } }, fragmentShader: 'varying float h;varying vec3 n,v;uniform float k;void main(){float e=pow(abs(dot(n,v)),2.2);gl_FragColor=vec4(vec3(.95,.96,1.)*e*pow(1.-h,2.2)*.12*k,1.);}' })); S.beams.push(b.material.uniforms.k); b.position.set(x * .97, 63, (z - C) * .97 + C); b.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), new THREE.Vector3(-x * .8, -63, -(z - C) * .8).normalize()); scene.add(b); } s.position.set(x * .95, 64, (z - C) * .95 + C); scene.add(s); S.lamps.push([pan.material, s.material]);
  }
  // big screen behind the bowler
  const sc = document.createElement('canvas'); sc.width = 640; sc.height = 320; const st = new THREE.CanvasTexture(sc); st.colorSpace = THREE.SRGBColorSpace;
  const scr = new THREE.Group(); scr.position.set(0, 22.5, C - 88); scene.add(scr);
  const fr = new THREE.Mesh(new THREE.BoxGeometry(35, 18.6, 1.2), new THREE.MeshLambertMaterial({ color: '#22252c' })); scr.add(fr);
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(33.4, 16.7), new THREE.MeshBasicMaterial({ map: st, fog: false, color: new THREE.Color(1.15, 1.15, 1.15) })); pl.position.z = .7; scr.add(pl);
  S.screen = { canvas: sc, ctx: sc.getContext('2d'), tex: st };
  const sight = new THREE.Mesh(new THREE.BoxGeometry(13, 6.6, .4), new THREE.MeshLambertMaterial({ color: '#fbfaf5' })); sight.position.set(0, 3.6, C - ROPE - 4.6); scene.add(sight); S.sight = sight.material;
  // real blades of grass around the batting end
  {
    const k = low ? 9000 : 30000, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-.011, 0, 0, .011, 0, 0, .004, .055, .012, .03, 0, .015, .046, 0, .003, .036, .042, -.01]), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(18).map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array([.95, .95, .92, .95, .95, .92, 1.14, 1.14, 1.0, .95, .95, .92, .95, .95, .92, 1.1, 1.1, .98]), 3));
    const gm = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }); gm.onBeforeCompile = s => { s.uniforms.uT = S.time; s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat wp=instanceMatrix[3][0]*2.+instanceMatrix[3][2];transformed.x+=sin(uT*1.7+wp)*position.y*.22;'); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;'); };
    const im = new THREE.InstancedMesh(g, gm, k), m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), c = new THREE.Color();
    for (let i = 0; i < k; i++) { const far = Math.pow(Math.random(), 1.7); let x = (Math.random() < .5 ? -1 : 1) * (1.62 + Math.pow(Math.random(), 1.6) * 9), z = 4.8 - far * 24; if (Math.random() < .12) { x = R(-1.6, 1.6); z = R(1.66, 4.4); } q.setFromAxisAngle(up, R(0, 6.28)); const s = R(.55, 1.05) * (1 - .55 * far); m.compose(new THREE.Vector3(x, .004, z), q, new THREE.Vector3(s, s * R(.7, 1.2), s)); im.setMatrixAt(i, m); const band = Math.floor((x + 90) / 4.5) % 2 ? 1.1 : .92; im.setColorAt(i, c.set('#4b8040').multiplyScalar(band * R(.84, 1.1))); }
    im.frustumCulled = false; im.receiveShadow = !low; scene.add(im);
  }
  // stumps
  const wood = new THREE.MeshStandardMaterial({ color: '#f2d9a6', roughness: .35 }), led = new THREE.MeshStandardMaterial({ color: '#ff3b1f', emissive: '#ff2a10', emissiveIntensity: 0 });
  S.sets = [STUMPS_Z, -21.15].map(z => {
    const g = new THREE.Group(); g.position.z = z; scene.add(g); g.userData.parts = [];
    for (const x of [-.09, 0, .09]) { const p = new THREE.Group(); p.position.set(x, 0, 0); const s = new THREE.Mesh(new THREE.CylinderGeometry(.019, .019, .71, 10), wood); s.position.y = .355; s.castShadow = true; const b = new THREE.Mesh(new THREE.CylinderGeometry(.0205, .0205, .09, 10), led); b.position.y = .66; p.add(s, b); g.add(p); g.userData.parts.push(p); }
    for (const x of [-.045, .045]) { const b = new THREE.Mesh(new THREE.CapsuleGeometry(.012, .075, 3, 6).rotateZ(Math.PI / 2), led); b.position.set(x, .722, 0); g.add(b); g.userData.parts.push(b); }
    g.userData.home = g.userData.parts.map(p => p.position.clone()); return g;
  });
  S.led = led; S.fall = 0;
  // night, evening or day. white: a white ball needs a black sight screen
  S.setTime = (name, pale) => {
    const T = TIMES[name] || TIMES.night; S.T = T; for (const k of 'abcd') sk[k].value.set(T[k]); sk.cl.value.set(T.cloud); sk.cloudy.value = T.cloudy; sk.stars.value = T.stars; scene.fog.color.set(T.fog);
    hemi.color.set(T.hemi[0]); hemi.groundColor.set(T.hemi[1]); hemi.intensity = T.hemi[2]; for (const [l, v] of [[key, T.key], [warm, T.warm], [cool, T.cool]]) { l.color.set(v[0]); l.intensity = v[1]; } cool.castShadow = T.twin && !low;
    reflect(T); renderer.toneMappingExposure = T.expo; S.house.value = T.house; S.pool.value = T.pool; sg.material.opacity = T.shade; S.beams.forEach(b => { b.value = T.beam; }); for (const [p, s] of S.lamps) { p.color.setRGB(2.6, 2.6, 2.5).multiplyScalar(.35 + .65 * T.lamp); s.opacity = T.lamp; } S.bars.color.setRGB(2.4, 2.3, 2.1).multiplyScalar(.3 + .7 * T.lamp); S.pale(pale);
  };
  S.pale = pale => { S.isPale = pale; S.sight.color.set(pale && S.T !== TIMES.day ? '#0b0e14' : pale ? '#1c2028' : '#fbfaf5'); };
  S.setTime(when, true);
  S.break = (k = 0) => { S.fall = .001; S.hit = k; led.emissiveIntensity = 3; S.sets[k].userData.vel = S.sets[k].userData.parts.map((p, i) => [R(-1.4, 1.4), i > 2 ? R(2.5, 4) : R(.3, 1), R(1, 3.4), R(3, 8)]); };
  S.reset = () => { S.fall = 0; led.emissiveIntensity = 0; for (const { userData: u } of S.sets) u.parts.forEach((p, i) => { p.position.copy(u.home[i]); p.rotation.set(0, 0, 0); }); };
  S.update = (dt, t) => {
    S.time.value = t; S.band.offset.x = -t * .012; S.cheer.value += ((S.want || 0) - S.cheer.value) * Math.min(1, dt * 3); S.want = Math.max(0, (S.want || 0) - dt * .28);
    if (S.fall) { S.fall += dt; const u = S.sets[S.hit || 0].userData; u.parts.forEach((p, i) => { const v = u.vel[i]; if (i < 3) { if (p.rotation.x < 1.45) { p.rotation.x += v[3] * .5 * dt; p.rotation.z += v[0] * .4 * dt; p.position.z += v[2] * .25 * dt; } } else if (p.position.y > .02) { v[1] -= 9.8 * dt; p.position.x += v[0] * dt; p.position.y += v[1] * dt; p.position.z += v[2] * dt; p.rotation.x += 9 * dt; } }); }
  };
  return S;
}
