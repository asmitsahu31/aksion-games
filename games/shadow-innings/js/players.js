// Cricketers: sculpted bodies on a 15-bone skeleton, posed every frame.
import * as THREE from '../lib/three.module.min.js';
import { V, BONES, solve, aim } from './rig.js';
import { loadParts, compose, skeletonOf, SHEET } from './parts.js';
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };

/* ---------- body meshes: lists of parts (see parts.js) ---------- */
export const bodies = {};
export async function loadBodies(onStep) {
  await loadParts(onStep); const man = ['neck', 'arms', 'tee', 'trouser', 'shoe'];
  const under = (n, P, N) => { if (n === 'trouser' && P[1] < .62) for (let a = 0; a < 3; a++) P[a] -= N[a] * .022; };                // the pads go over the trousers
  bodies.batter = compose(['head', ...man, 'glove', 'pad', 'helmet', 'grille'], 'p', under);  bodies.fielder = compose(['head2', ...man, 'hand', 'cap', 'h_cap']); bodies.keeper = compose(['head3', ...man, 'glove', 'pad', 'cap', 'h_cap'], 'p', under); bodies.bowler = compose(['head', ...man, 'hand', 'h_short']);
}
const frames = () => Object.fromEntries(BONES.map(n => [n, new THREE.Bone()]));

/* ---------- kit: one picture per player with the shirt print and flat colours ---------- */
const SKIN = ['#8d5a3b', '#a9704a', '#6f452c', '#c08a62'];
export function kitMaterial(kit, name, number, tone = 0, low) {
  const S = low ? 512 : 1024, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'); g.scale(S / 1024, S / 1024);
  [kit.skin || SKIN[tone % 4], kit.shirt, kit.pants, kit.shoe || '#eceae2', kit.hat || kit.dark, kit.pad || '#f3f0e6', kit.wire || '#b9c0c8', kit.hair || '#17120f'].forEach((f, i) => { g.fillStyle = f; g.fillRect(i * 128, 896, 128, 128); });
  for (const back of [0, 1]) {                           // metres: x across, y up from the ground
    g.save(); g.beginPath(); g.rect(back * 512, 0, 512, 890); g.clip(); g.translate(back ? 768 : 256, 1024 * (1 - .135) + .76 * 1199.6); g.scale(614.4, -1199.6);
    const R = (f, x, y, w, h) => { g.fillStyle = f; g.fillRect(x, y, w, h); };
    if (kit.print) { kit.print(g, R, back, kit, name, number); g.restore(); continue; }                 // street clothes draw their own
    R(kit.shirt, -.5, .7, 1, 1); const gr = g.createLinearGradient(0, .8, 0, 1.15); gr.addColorStop(0, kit.dark); gr.addColorStop(1, kit.dark + '00'); g.fillStyle = gr; g.fillRect(-.5, .7, 1, .5);
    for (let j = 0; j < 15; j++) { const y = .76 + j * .032, k = Math.max(0, 1 - j / 15); g.globalAlpha = .34 * k; g.strokeStyle = j % 3 ? kit.dark : kit.trim; g.lineWidth = .004 + .011 * k; g.beginPath(); g.moveTo(-.3, y + .11); g.lineTo(0, y); g.lineTo(.3, y + .11); g.stroke(); }
    g.globalAlpha = .05; for (let i = -20; i < 21; i++) for (let j = 0; j < 46; j++) R((i + j) % 2 ? '#000' : '#fff', i * .013, .76 + j * .0145, .006, .007); g.globalAlpha = 1;
    for (const s of [-1, 1]) {
      g.fillStyle = kit.trim; g.beginPath(); g.moveTo(s * .152, .7); g.lineTo(s * .2, .7); g.quadraticCurveTo(s * .15, 1.05, s * .19, 1.3); g.lineTo(s * .172, 1.3); g.quadraticCurveTo(s * .13, 1.05, s * .152, .7); g.fill();
      R(kit.dark, s > 0 ? .205 : -.5, .7, .295, .8); R(kit.trim, s > 0 ? .262 : -.276, .7, .014, .8); R(kit.shirt, s > 0 ? .276 : -.5, .7, .224, .8);
    }
    R(kit.trim, -.09, 1.432, .18, .06);
    const text = (t, y, h, w, f) => { g.save(); g.translate(0, y); g.scale(1 / 1000, -1 / 1000); g.fillStyle = f; g.textAlign = 'center'; g.font = `700 ${h * 1000}px Teko,sans-serif`; g.fillText(t, 0, 0, w * 1000); g.restore(); };
    if (back) { text((name || '').slice(0, 11), 1.262, .072, .25, kit.ink); text(String(number ?? ''), 1.02, .27, .24, kit.ink); }
    else { text('AKSION', 1.13, .062, .2, kit.ink); text(String(number ?? ''), 1.25, .05, .1, kit.trim); }
    g.restore();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const m = new THREE.MeshStandardMaterial({ map: t, vertexColors: true, roughness: .8, metalness: 0, side: THREE.DoubleSide });
  // One material, many stuffs. The kit picture gives the colour, the shared sheet multiplies it with pores, brows, folds, stitching and strands.
  const hair = new THREE.Color(kit.hair || (tone % 4 === 3 ? '#2a1a10' : '#120c08')), beard = kit.beard ?? [.75, .25, .9, .45][tone % 4], rich = !!kitMaterial.faces || !low; m.customProgramCacheKey = () => 'kit2' + rich + !!kit.cloth;
  m.onBeforeCompile = s => {
    s.uniforms.uHair = { value: hair }; s.uniforms.uBeard = { value: beard }; s.uniforms.uDet = SHEET.uDet; s.uniforms.uDetN = SHEET.uDetN;
    s.vertexShader = 'attribute vec2 duv;varying vec2 vD;varying vec3 vObj;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvObj=position;vD=duv;');
    s.fragmentShader = `varying vec3 vObj;varying vec2 vD;uniform vec3 uHair;uniform float uBeard;uniform sampler2D uDet,uDetN;
      float kh(vec3 p){return fract(sin(dot(p,vec3(41.3,289.1,97.7)))*45758.5);}
      float kn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(kh(i),kh(i+vec3(1,0,0)),f.x),mix(kh(i+vec3(0,1,0)),kh(i+vec3(1,1,0)),f.x),f.y),mix(mix(kh(i+vec3(0,0,1)),kh(i+vec3(1,0,1)),f.x),mix(kh(i+vec3(0,1,1)),kh(i+vec3(1,1,1)),f.x),f.y),f.z);}
      vec3 bumpy(vec3 N,vec3 vp,float h,float k){vec3 a=dFdx(vp),b=dFdy(vp),r1=cross(b,N),r2=cross(N,a);float d=dot(a,r1);vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2)*k;return normalize(abs(d)*N-g);}
      ` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      bool flatCell=vMapUv.y<.125;float cell=flatCell?floor(vMapUv.x*8.):1.,isEye=float(flatCell&&cell>.5&&cell<1.5),isSkin=float(cell<.5),isCloth=float(cell>.5&&cell<2.5)*(1.-isEye),isShoe=float(cell>2.5&&cell<3.5),isHat=float(cell>3.5&&cell<4.5),isPad=float(cell>4.5&&cell<5.5),isWire=float(cell>5.5&&cell<6.5),isHair=float(cell>6.5),near=smoothstep(11.,4.,length(vViewPosition)),plain=step(.9277,vD.x)*step(.424,vD.y)*step(vD.y,.464);
      vec4 det=texture2D(uDet,vD);vec3 dk=det.rgb*2.;dk*=dk;if(isHair>.5){diffuseColor.rgb=diffuseColor.rgb*2.+.006;dk*=dk*.9;}
      if(isHair>.5&&det.a<.36)discard;
      if(isEye>.5)diffuseColor.rgb=dk*mix(.55,1.,vColor.r);
      else{float shade=dot(diffuseColor.rgb,vec3(.3,.59,.11));dk=mix(dk,pow(dk,vec3(.8)),isSkin*smoothstep(.2,.02,shade));diffuseColor.rgb*=dk;}
      if(isSkin>.5)diffuseColor.rgb=mix(diffuseColor.rgb,uHair*(.9+.5*kn(vObj*420.)),det.a*uBeard*.86);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.5+.12*(1.-dk.g),isSkin);roughnessFactor=mix(roughnessFactor,.07,isEye);roughnessFactor=mix(roughnessFactor,.66,isHair);roughnessFactor=mix(roughnessFactor,.55,isShoe);roughnessFactor=mix(roughnessFactor,' + (kit.cloth ? '.86' : '.2') + ',isHat);roughnessFactor=mix(roughnessFactor,.46,isPad);roughnessFactor=mix(roughnessFactor,.24,isWire);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor=isWire*.85;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      {vec3 tn=texture2D(uDetN,vD).xyz*2.-1.;tn.xy*=isCloth*1.5;if(abs(tn.x)+abs(tn.y)>.015){vec3 e1=-vViewPosition,q0=dFdx(e1),q1=dFdy(e1),N=normal,a1=cross(q1,N),a0=cross(N,q0);vec2 s0=dFdx(vD),s1=dFdy(vD);vec3 T=a1*s0.x+a0*s1.x,Bt=a1*s0.y+a0*s1.y;float dd=max(dot(T,T),dot(Bt,Bt));if(dd>0.){dd=inversesqrt(dd);normal=normalize(T*dd*tn.x-Bt*dd*tn.y+N*max(tn.z,.25));}}}
      ${rich ? `if(isCloth>.5&&near>.01){float f=sin(vObj.x*2300.)*sin(vObj.y*2300.)*.00005*near;
        if(plain>.5){float w1=kn(vObj*vec3(6.,4.,6.)),w2=kn(vObj*vec3(13.,9.,13.)+5.),sx=abs(vObj.x),waist=smoothstep(.25,.02,abs(vObj.y-.95)),pit=smoothstep(.22,.05,length(vec2(sx-.17,vObj.y-1.27)));f+=(waist*.0032+.0007)*sin((vObj.y+sx*.55)*62.+w1*9.+vObj.z*16.)*(.35+w2)+pit*.003*sin((vObj.y*.75-sx*1.25)*74.+w2*7.);}
        normal=bumpy(normal,-vViewPosition,f,near);}
      if(isHair>.5)normal=bumpy(normal,-vViewPosition,det.g*.004,1.);
      if(isSkin>.5&&near>.01)normal=bumpy(normal,-vViewPosition,kn(vObj*vec3(900.))*.00012,near);` : ''}
      if(isPad>.5&&near>.01)normal=bumpy(normal,-vViewPosition,kn(vObj*vec3(240.))*.0007,near);`)
      .replace('#include <opaque_fragment>', `float nv=clamp(dot(normalize(vViewPosition),normal),0.,1.),rimL=pow(1.-nv,3.2);
      outgoingLight+=diffuseColor.rgb*rimL*vec3(.95,.97,1.1)*mix(.6,.35,isHat)*(1.-isEye);outgoingLight+=isSkin*diffuseColor.rgb*vec3(.5,.13,.06)*pow(1.-nv,1.6)*.5;   // light through skin at the edges
      #include <opaque_fragment>`);
  };
  return m;
}

// Fielders' shadows: under floodlights everyone has four, by day just one long one.
let blob, kindNow = 'night'; const blobArt = () => { const c = blob.map.image, g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 256, 256); g.translate(128, 128);
  const drop = (a, len, w, k) => { g.save(); g.rotate(a); g.scale(len, w); const r = g.createRadialGradient(.42, 0, 0, .42, 0, .58); r.addColorStop(0, `rgba(0,14,8,${k})`); r.addColorStop(.55, `rgba(0,14,8,${k * .7})`); r.addColorStop(1, 'rgba(0,14,8,0)'); g.fillStyle = r; g.fillRect(-.3, -.6, 1.4, 1.2); g.restore(); };
  if (kindNow === 'night') [[.72, .42], [2.36, .34], [3.98, .4], [5.5, .3]].forEach(([a, k]) => drop(a, 84, 32, k)); else drop(-2.65, 104, 34, kindNow === 'day' ? .62 : .5);
  g.scale(1, 1); const r = g.createRadialGradient(0, 0, 2, 0, 0, 26); r.addColorStop(0, 'rgba(0,14,8,.62)'); r.addColorStop(1, 'rgba(0,14,8,0)'); g.fillStyle = r; g.fillRect(-30, -30, 60, 60); blob.map.needsUpdate = true; };
export function setShadows(kind) { kindNow = kind; if (blob) blobArt(); }
const shadowBlob = () => { if (!blob) { const c = document.createElement('canvas'); c.width = c.height = 256; blob = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }); blobArt(); } return blob; };
let foot; const footBlob = () => foot ||= (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 2, 32, 32, 31); r.addColorStop(0, 'rgba(0,20,8,.6)'); r.addColorStop(1, 'rgba(0,20,8,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, opacity: .55 }); })();

export class Player {
  // body: 'batter' | 'fielder' | 'keeper' | 'bowler'
  constructor(scene, body, material, cast) {
    this.g = new THREE.Group(); scene.add(this.g); this.side = 1; this.b = frames(); for (const n of BONES) this.g.add(this.b[n]);
    this.mesh = new THREE.SkinnedMesh(bodies[body], material); this.g.add(this.mesh); this.mesh.frustumCulled = false; this.mesh.castShadow = !!cast; this.mesh.receiveShadow = !!cast;
    this.mesh.bind(skeletonOf(this.b, this.g), new THREE.Matrix4());
    this.shadow = new THREE.Mesh(new THREE.PlaneGeometry(cast ? 1.5 : 4.2, cast ? 1.5 : 4.2).rotateX(-Math.PI / 2), cast ? footBlob() : shadowBlob()); this.g.add(this.shadow);
    this.pos = V(); this.head2 = 0; this.phase = Math.random() * 6; this.anim = 'ready';
  }
  apply(P) { const g = solve(P, this.b, this.side); this.shadow.position.set(P.pel.x * this.side, .022, P.pel.z); return g; }

  // Fielders, bowler, umpire: a pose around this.pos facing this.head2.
  local(o) {
    const a = this.head2, f = V(Math.sin(a), 0, -Math.cos(a)), r = V(-f.z, 0, f.x), p = this.pos;
    const w = q => V(p.x, 0, p.z).addScaledVector(r, q[0]).addScaledVector(V(0, 1, 0), q[1] + p.y).addScaledVector(f, q[2]);
    const lean = o.lean ?? 0;
    this.apply({ pel: w([0, o.h ?? .9, o.pz ?? 0]), chest: w([(o.tilt || 0), (o.h ?? .9) + .5 * Math.cos(lean), (o.pz ?? 0) + .5 * Math.sin(lean)]), yaw: a + (o.twist || 0), hipYaw: a, headYaw: a + (o.look || 0), hands: [w(o.hl), w(o.hr)], feet: [w(o.fl), w(o.fr)], gait: o.gait });
  }
  update(dt, t) {
    const s = Math.sin, c = Math.cos;
    if (this.anim === 'run') {
      this.phase += dt * 11.5; const p = this.phase, ft = q => [0, Math.max(0, .28 * c(q)), .42 * s(q)], l = ft(p), r = ft(p + Math.PI);
      this.local({ h: .86 + .03 * Math.abs(s(p)), lean: .24, hl: [-.27, 1.12 - .1 * s(p), .1 - .36 * s(p)], hr: [.27, 1.12 + .1 * s(p), .1 + .36 * s(p)], fl: [-.09, l[1], l[2]], fr: [.09, r[1], r[2]], twist: .18 * s(p), gait: 1 });
    } else if (this.anim === 'bowl') this.bowlPose();
    else if (this.anim === 'throw') { const u = smooth(Math.min(1, (this.u = (this.u || 0) + dt) / .42)), a = mix(-2.2, 1.1, u); this.local({ h: .88, lean: mix(-.1, .4, u), twist: mix(.9, -.5, u), hr: [.26, 1.42 + .5 * c(a), .5 * s(a)], hl: [-.25, mix(1.5, .95, u), mix(.45, -.1, u)], fl: [-.12, 0, .38], fr: [.12, 0, -.34] }); }
    else if (this.anim === 'catch') this.local({ h: .84, lean: .02, hl: [-.07, 1.5, .34], hr: [.07, 1.5, .34], fl: [-.18, 0, .05], fr: [.18, 0, -.05] });
    else if (this.anim === 'pick') this.local({ h: .6, lean: 1.0, hl: [-.06, .2, .5], hr: [.06, .2, .5], fl: [-.18, 0, .15], fr: [.18, 0, -.2] });
    else if (this.anim === 'cheer') { this.pos.y = Math.abs(s(t * 6 + this.phase)) * .22; this.local({ h: .962, lean: -.04, hl: [-.3, 1.99, .05], hr: [.3, 1.99, .05], fl: [-.13, 0, 0], fr: [.13, 0, 0] }); }
    else if (this.anim === 'stand') this.local({ h: .962, lean: .03, hl: [-.27, .9, .06], hr: [.27, .9, .06], fl: [-.11, 0, 0], fr: [.11, 0, 0], look: .1 * s(t * .5 + this.phase) });
    else if (this.anim === 'signal6') this.local({ h: .962, lean: 0, hl: [-.2, 2.04, .02], hr: [.2, 2.04, .02], fl: [-.11, 0, 0], fr: [.11, 0, 0] });
    else if (this.anim === 'signal4') this.local({ h: .962, lean: 0, hl: [-.27, .9, .06], hr: [.1 + .3 * s(t * 7), 1.34, .45], fl: [-.11, 0, 0], fr: [.11, 0, 0] });
    else if (this.anim === 'signalOut') this.local({ h: .962, lean: 0, hl: [-.27, .9, .06], hr: [.2, 1.9, .22], fl: [-.11, 0, 0], fr: [.11, 0, 0] });
    else if (this.anim === 'crouch') this.local({ h: .46, pz: -.1, lean: .5, hl: [-.05, .42, .42], hr: [.05, .42, .42], fl: [-.24, 0, .06], fr: [.24, 0, .06] });
    else { const b = .012 * s(t * 2 + this.phase); this.local({ h: .76 + b, pz: -.08, lean: .62, hl: [-.2, .64 + b, .34], hr: [.2, .64 + b, .34], fl: [-.24, 0, .03], fr: [.24, 0, .03] }); }
  }
  // u: seconds from release
  bowlPose() {
    const u = this.u, a = Math.max(-3.4, Math.min(2.6, u * 9.5)), k = smooth((u + .32) / .26), e = smooth((u + .02) / .3), la = Math.max(-.2, Math.min(3, (u + .3) * 9));
    this.local({
      h: .9 - .05 * e, lean: mix(-.12, .5, e), twist: mix(1.0, -.5, smooth((u + .22) / .34)), tilt: -.1 * k * (1 - e),
      hr: [.24, 1.36 + .55 * Math.cos(a), .1 + .55 * Math.sin(a)], hl: [-.22, 1.36 + .5 * Math.cos(la), .12 + .4 * Math.sin(la)],
      fl: [-.08, .3 * Math.sin(Math.PI * k) * (1 - k), mix(-.1, .62, k)], fr: [.1, .35 * Math.sin(Math.PI * e), mix(-.45, .75, e)], pz: mix(-.1, .3, k), gait: 1,
    });
  }
}

export { V, aim };
