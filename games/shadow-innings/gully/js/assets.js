// Loads the Blender-made models and the surface textures, and builds the materials they share.
import * as THREE from '../../lib/three.module.min.js';
const here = p => new URL('../' + p, import.meta.url);
export async function unzip(path) { const r = await fetch(here(path)); if (!r.ok) throw new Error('Could not load ' + path); const s = r.body.pipeThrough(new DecompressionStream('gzip')); return new Response(s).arrayBuffer(); }
const open = b => { const n = new Uint32Array(b, 0, 1)[0]; return [JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), 4 + n]; };

/* ---------- models ---------- */
export const PROPS = {};
export async function loadProps() {
  const b = await unzip('art/props.gz'), [D, o] = open(b);
  for (const k in D) {
    const e = D[k], n = e.n, p = new Uint16Array(b, o + e.p, n * 3), N = new Int8Array(b, o + e.N, n * 4), u = new Int16Array(b, o + e.u, n * 2), c = new Uint8Array(b, o + e.c, n * 4), pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), tint = new Float32Array(n), uv = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) { for (let a = 0; a < 3; a++) { pos[i * 3 + a] = e.lo[a] + p[i * 3 + a] / 65535 * e.s; nor[i * 3 + a] = N[i * 4 + a] / 127; } tint[i] = N[i * 4 + 3] / 127; uv[i * 2] = u[i * 2] / 32767 * e.us; uv[i * 2 + 1] = u[i * 2 + 1] / 32767 * e.us; }
    const at = { position: new THREE.BufferAttribute(pos, 3), normal: new THREE.BufferAttribute(nor, 3), uv: new THREE.BufferAttribute(uv, 2), tint: new THREE.BufferAttribute(tint, 1), col: new THREE.BufferAttribute(c, 4, true) };
    PROPS[k] = { box: e.box, parts: e.g.map(([m, off, cnt]) => { const g = new THREE.BufferGeometry(); for (const a in at) g.setAttribute(a, at[a]); g.setIndex(new THREE.BufferAttribute(new Uint16Array(b, o + off, cnt), 1)); return { m, g, tris: cnt / 3 }; }) };
  }
}
export const PIECES = {};
export async function loadPieces() {
  const b = await unzip('art/people.gz'), [D, o] = open(b);
  for (const k in D) { const [nv, ni, p, n, u, i, w, t] = D[k]; PIECES[k] = { nv, ni, p: new Int16Array(b, o + p, nv * 3), n: new Int8Array(b, o + n, nv * 4), u: new Uint16Array(b, o + u, nv * 2), i: new Uint8Array(b, o + i, nv * 4), w: new Uint8Array(b, o + w, nv * 4), t: new Uint16Array(b, o + t, ni) }; }
}

/* ---------- surfaces ---------- */
const loader = new THREE.TextureLoader(), cache = {};
export function surface(n, colour) { const k = n + (colour ? '_c' : '_n'); return cache[k] ||= new Promise(r => loader.load(here(`tex/${n === 'leaf' ? 'leaf' : k}.webp`).href, t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; if (colour) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; r(t); }, undefined, () => r(null))); }
export const U = { time: { value: 0 }, wet: { value: 0 }, lamp: { value: 0 }, rain: { value: 0 }, dust: { value: 0 }, wind: { value: 1 } };   // shared by every material
// [surface, tiles per metre, roughness, metalness, bump]
const KIND = { paint: [null, 0, .38, .12, 0], plaster: ['plaster', .4, 1, 0, 1], brick: ['brick', 1, 1, 0, 1.1], concrete: ['concrete', .5, 1, 0, 1], wood: ['wood', 1, 1, 0, .8], metal: ['metal', .9, 1, .55, .7], corr: ['corr', .8, 1, .35, 1.3], tile: ['tile', 1, 1, 0, .6], thatch: ['thatch', .7, 1, 0, 1.3], mud: ['mud', .45, 1, 0, 1.2], fabric: ['fabric', 1.6, 1, 0, .6], bark: ['bark', 1.2, 1, 0, 1], stone: ['stone', .7, 1, 0, 1], glass: [null, 0, .06, .1, 0], lit: [null, 0, .6, 0, 0], leaf: ['leaf', 0, .8, 0, 0], sign: [null, 0, .5, 0, 0] };
const mats = {}; let fine = true; export const setFine = v => { if (v === fine) return; fine = v; for (const k in mats) { mats[k].dispose(); delete mats[k]; } };
export async function material(kind, moving, signs) {
  const key = kind + (moving ? '*' : '') + (signs ? signs.uuid : ''); if (mats[key]) return mats[key]; const [tex, scale, rough, metal, bump] = KIND[kind], c = tex ? await surface(tex, true) : null, nm = tex && tex !== 'leaf' && fine ? await surface(tex, false) : null; if (mats[key]) return mats[key];
  const m = new THREE.MeshStandardMaterial({ roughness: rough, metalness: metal, side: ['fabric', 'leaf', 'sign'].includes(kind) ? THREE.DoubleSide : THREE.FrontSide }); mats[key] = m; if (kind === 'leaf') { m.alphaTest = .42; m.map = c; } if (kind === 'sign') { m.map = signs; m.alphaTest = .3; } if (kind === 'glass') m.envMapIntensity = 1.5;
  m.customProgramCacheKey = () => 'st' + key + !!nm;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uT: U.time, uWet: U.wet, uLamp: U.lamp, uWind: U.wind, cT: { value: c }, nT: { value: nm } });
    s.vertexShader = `attribute vec4 col;attribute float tint;
      #ifdef USE_INSTANCING
      attribute vec3 itint;attribute float iseed;
      #endif
      uniform float uT,uWind;varying vec4 vC;varying vec3 vP,vN;varying float vSeed;\n` + s.vertexShader
      .replace('#include <uv_vertex>', `#include <uv_vertex>
        vC=vec4(pow(col.rgb,vec3(2.2)),col.a);vSeed=0.;
        #ifdef USE_INSTANCING
        vC.rgb=mix(vC.rgb,vC.rgb*itint,tint);vSeed=iseed;
        #endif
        ${kind === 'sign' ? 'float ix=mod(vSeed,4.),iy=floor(mod(vSeed,16.)/4.);vMapUv=(vec2(uv.x,uv.y)+vec2(ix,3.-iy))/4.;' : ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vec4 wp=vec4(transformed,1.);vec3 wn=normal;
        #ifdef USE_INSTANCING
        wp=instanceMatrix*wp;wn=mat3(instanceMatrix)*wn;
        #endif
        vP=${moving ? 'position' : '(modelMatrix*wp).xyz'};vN=${moving ? 'normal' : 'normalize(mat3(modelMatrix)*wn)'};
        ${kind === 'leaf' ? 'float sw=sin(uT*1.6+vP.x*1.3+vP.z*.9)*.5+sin(uT*3.7+vP.y*3.+vP.x*4.)*.25;transformed+=vec3(sw,sw*.3,sw*.6)*.05*uWind*smoothstep(.1,2.5,position.y+.6);' : ''}
        ${kind === 'fabric' && !moving ? 'float fw=sin(uT*2.2+vP.x*3.+vP.y*4.);transformed.z+=fw*.018*uWind*step(.3,tint+step(.0,-col.a+2.));' : ''}`);
    s.fragmentShader = `uniform float uT,uWet,uLamp;uniform sampler2D cT,nT;varying vec4 vC;varying vec3 vP,vN;varying float vSeed;vec2 bUv;vec3 bN;vec3 bS;
      float hs(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}\n` + s.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        diffuseColor.rgb*=vC.rgb;
        ${c && kind !== 'leaf' ? `vec3 an=abs(vN);bool ax=an.x>an.y&&an.x>an.z,ay=!ax&&an.y>an.z;bUv=(ax?vP.zy:ay?vP.xz:vP.xy)*${scale.toFixed(2)};diffuseColor.rgb*=texture2D(cT,bUv).rgb*${kind === 'plaster' || kind === 'concrete' ? '1.08' : '1.12'};` : ''}
        ${kind === 'plaster' || kind === 'brick' || kind === 'concrete' ? 'float gr=ns(vP.xz*.9+vP.y)*.6+ns(vP.xz*4.)*.4;diffuseColor.rgb*=mix(vec3(1.),vec3(.58,.52,.45),smoothstep(.9,.0,vP.y-gr*.7)*.7*(1.-step(.7,vN.y)));diffuseColor.rgb*=.86+.24*ns(vP.xz*.35+vP.yy*.21);' : ''}
        ${kind === 'leaf' ? 'diffuseColor.rgb*=.75+.5*hs(floor(vP.xz*.8));' : ''}
        diffuseColor.rgb*=mix(.35,1.,vC.a);`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor=roughness;${nm ? 'bS=texture2D(nT,bUv).xyz;roughnessFactor*=bS.z;' : ''}${kind === 'paint' ? 'roughnessFactor=mix(.34,.5,ns(vP.xz*7.));' : ''}float wf=uWet*smoothstep(-.2,.9,vN.y);roughnessFactor=mix(roughnessFactor,.12,wf*.85);diffuseColor.rgb*=1.-.38*uWet*${kind === 'glass' || kind === 'paint' ? '0.' : '1.'};`)
      .replace('#include <normal_fragment_maps>', nm ? `{vec2 q=(bS.xy*2.-1.)*${bump.toFixed(2)};vec3 g=ax?vec3(0.,q.y,q.x):ay?vec3(q.x,0.,q.y):vec3(q.x,q.y,0.);g-=vN*dot(g,vN);${moving ? '' : 'normal=normalize(normal+(viewMatrix*vec4(g,0.)).xyz*(gl_FrontFacing?1.:1.));'}}` : '#include <normal_fragment_maps>')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        ${kind === 'lit' ? 'float onn=step(.28,fract(vSeed*7.31+.37));totalEmissiveRadiance+=vC.rgb*(.12+uLamp*3.2*onn);diffuseColor.rgb*=.5;' : ''}${kind === 'sign' ? 'totalEmissiveRadiance+=diffuseColor.rgb*uLamp*.55;' : ''}${kind === 'leaf' ? 'totalEmissiveRadiance+=diffuseColor.rgb*.05;' : ''}`);
  }; return m;
}
// Shop names and rangoli patterns, sixteen pictures on one sheet.
export function signSheet(list, rangoli) {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 1024; const g = c.getContext('2d'); g.scale(512 / 512, 1);
  list.slice(0, 12).forEach(([big, small, bg, ink, trim], i) => {
    const x = (i % 4) * 512, y = Math.floor(i / 4) * 256; g.save(); g.translate(x, y); g.beginPath(); g.rect(0, 0, 512, 256); g.clip(); g.fillStyle = bg; g.fillRect(0, 0, 512, 256); g.strokeStyle = trim; g.lineWidth = 16; g.strokeRect(12, 12, 488, 232); g.textAlign = 'center'; g.fillStyle = ink; g.font = '700 124px Teko,sans-serif'; g.fillText(big, 256, small ? 142 : 168, 452); if (small) { g.fillStyle = trim; g.font = '700 56px Mukta,sans-serif'; g.fillText(small, 256, 208, 440); }
    g.globalAlpha = .12; g.fillStyle = '#000'; for (let k = 0; k < 40; k++) g.fillRect(Math.random() * 512, Math.random() * 256, Math.random() * 60, 2); g.restore();
  });
  const pal = [['#e0466a', '#f2b01e', '#2f8f9f', '#ffffff'], ['#e8541c', '#f6d24a', '#6b3fa0', '#ffffff'], ['#2f8f5b', '#f2b01e', '#d6294a', '#ffffff'], ['#ffffff', '#ffffff', '#ffffff', '#ffffff']];
  for (let i = 12; i < 16; i++) { const x = (i % 4) * 512 + 256, y = 768 + 128, P = pal[i - 12]; g.save(); g.translate(x, y); g.scale(1, .5); for (const [n, r, l, k] of [[16, 205, 60, 0], [12, 150, 58, 1], [8, 96, 50, 2], [6, 46, 36, 0]]) for (let j = 0; j < n; j++) { g.save(); g.rotate(j * 6.2832 / n); g.fillStyle = P[(k + (j % 2)) % 4]; g.beginPath(); g.ellipse(0, -r, l * .36, l * .75, 0, 0, 7); g.fill(); g.strokeStyle = P[3]; g.lineWidth = 5; g.stroke(); g.restore(); } g.fillStyle = P[1]; g.beginPath(); g.arc(0, 0, 22, 0, 7); g.fill(); g.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
export { THREE };
