// Glow, colour and particles.
import * as THREE from '../lib/three.module.min.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// Draws the scene to a texture, adds contact shading and a softly focused background, spreads the bright parts,
// then grades it like a TV picture. Layer 1 (ball halo, timing ring, name tags) goes on top, always sharp.
export class Glow {
  constructor(renderer) {
    this.r = renderer; this.fine = true; this.soft = 1; const o = { type: THREE.HalfFloatType, depthBuffer: false }, RT = o => new THREE.WebGLRenderTarget(4, 4, o);
    this.a = RT({ type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(4, 4) }); this.t = [0, 1, 2, 3].map(() => RT(o)); this.ao = RT({ depthBuffer: false, type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); this.f = [RT(o), RT(o)];
    this.s = new THREE.Scene(); this.c = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.s.add(this.q);
    const vs = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', U = v => ({ value: v }), M = (fs, un, tm) => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: un, depthTest: false, depthWrite: false, toneMapped: !!tm }), V2 = () => new THREE.Vector2();
    const Z = 'uniform sampler2D z;uniform vec2 nf;float dist(vec2 u){float d=texture2D(z,u).x;return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}';
    this.occ = M(`varying vec2 u;uniform vec2 k,px;${Z}vec3 P(vec2 u){float d=dist(u);return vec3((u*2.-1.)*k*d,-d);}
      void main(){vec3 p=P(u);float d=-p.z;if(d>34.){gl_FragColor=vec4(1.,d,0.,1.);return;}vec3 n=normalize(cross(dFdx(p),dFdy(p)));float a=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))*6.283,R=.42,o=0.;
      for(int i=0;i<11;i++){float r=(float(i)+.6)/11.,t=a+float(i)*2.4;vec2 s=vec2(cos(t),sin(t))*r*min(R/d/k,vec2(.16));vec3 v=P(u+s)-p;float l=dot(v,v);o+=max(0.,dot(v,n)-.012-.004*d)/(l+.02)*step(l,R*R*1.6);}
      gl_FragColor=vec4(clamp(1.-o*.052*mix(1.,.0,smoothstep(20.,34.,d))*3.2/11.*4.,.28,1.),d,0.,1.);}`, { z: U(null), nf: U(V2()), k: U(V2()), px: U(V2()) });
    this.far = M(`varying vec2 u;uniform sampler2D t;uniform vec2 px;${Z}void main(){vec4 c=vec4(0.);for(int i=0;i<4;i++){vec2 o=u+vec2(i==0||i==3?-1.:1.,i<2?-1.:1.)*px;float w=smoothstep(38.,70.,dist(o))+.0001;c+=vec4(min(texture2D(t,o).rgb,vec3(6.))*w,w);}gl_FragColor=c*.25;}`, { t: U(null), z: U(null), nf: U(V2()), px: U(V2()) });
    this.wide = M('varying vec2 u;uniform sampler2D t;uniform vec2 d;void main(){vec4 c=vec4(0.);for(int i=0;i<8;i++){float a=float(i)*.7854+.2;c+=texture2D(t,u+vec2(cos(a),sin(a))*d*(i%2==0?1.:1.9));}gl_FragColor=(c+texture2D(t,u))/9.;}', { t: U(null), d: U(V2()) });
    this.bright = M('varying vec2 u;uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i==0||i==3?-1.:1.,i<2?-1.:1.);c+=min(texture2D(t,u+o*px).rgb,vec3(8.));}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.,2.,l),1.);}', { t: U(null), px: U(V2()) });
    this.blur = M('varying vec2 u;uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,u).rgb*.227;c+=(texture2D(t,u+d*1.385).rgb+texture2D(t,u-d*1.385).rgb)*.316;c+=(texture2D(t,u+d*3.231).rgb+texture2D(t,u-d*3.231).rgb)*.07;gl_FragColor=vec4(c,1.);}', { t: U(null), d: U(V2()) });
    this.mixer = M(`varying vec2 u;uniform sampler2D t,b1,b2,ao,fr;uniform vec2 ap;uniform float fine,soft;${Z}
      void main(){vec3 c=texture2D(t,u).rgb;if(fine>.5){float d=dist(u),s=0.,w=.0001;for(int i=0;i<9;i++){vec2 q=texture2D(ao,u+vec2(float(i%3)-1.,float(i/3)-1.)*ap).xy;float k=exp(-abs(q.y-d)*(6./(1.+d*.2)));s+=q.x*k;w+=k;}float o=w>.01?s/w:1.;c*=mix(vec3(o*o*.5+o*.5)*vec3(1.),vec3(o),.4);
        vec4 f=texture2D(fr,u);c=mix(c,f.rgb/max(f.a,.0001),smoothstep(44.,84.,d)*soft*step(.002,f.a));}
      c+=texture2D(b1,u).rgb*.34+texture2D(b2,u).rgb*.46;vec2 q=u-.5;c*=1.-dot(q,q)*.62;float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,.98);c*=mix(vec3(.93,.98,1.08),vec3(1.05,1.,.95),smoothstep(.02,.6,l));gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`, { t: U(null), b1: U(null), b2: U(null), ao: U(null), fr: U(null), z: U(null), nf: U(V2()), ap: U(V2()), fine: U(1), soft: U(1) }, true);
  }
  size(w, h) { this.a.setSize(w, h); this.w = w; this.h = h; const S = (t, k) => t.setSize(Math.max(2, Math.round(w / k)), Math.max(2, Math.round(h / k))); this.t.forEach((t, i) => S(t, i < 2 ? 4 : 10)); S(this.ao, 2); this.f.forEach(t => S(t, 3)); }
  pass(m, to) { this.q.material = m; this.r.setRenderTarget(to); this.r.render(this.s, this.c); }
  render(scene, cam) {
    const r = this.r, [a, b, c, d] = this.t, B = this.blur.uniforms, sh = (src, dst, x, y) => { B.t.value = src.texture; B.d.value.set(x / dst.width, y / dst.height); this.pass(this.blur, dst); }, z = this.a.depthTexture, m = this.mixer.uniforms;
    cam.layers.set(0); r.setRenderTarget(this.a); r.render(scene, cam);
    if (this.fine) {
      const ty = Math.tan(cam.fov * Math.PI / 360); for (const q of [this.occ, this.far, this.mixer]) { q.uniforms.z.value = z; q.uniforms.nf.value.set(cam.near, cam.far); }
      this.occ.uniforms.k.value.set(ty * cam.aspect, ty); this.pass(this.occ, this.ao); const f = this.far.uniforms, w = this.wide.uniforms; f.t.value = this.a.texture; f.px.value.set(.75 / this.w, .75 / this.h); this.pass(this.far, this.f[0]);
      w.t.value = this.f[0].texture; w.d.value.set(.62 / this.f[0].width, .62 / this.f[0].height); this.pass(this.wide, this.f[1]); m.ao.value = this.ao.texture; m.fr.value = this.f[1].texture; m.ap.value.set(1 / this.ao.width, 1 / this.ao.height);
    }
    this.bright.uniforms.t.value = this.a.texture; this.bright.uniforms.px.value.set(1.5 / this.w, 1.5 / this.h); this.pass(this.bright, a);
    sh(a, b, 1, 0); sh(b, a, 0, 1); sh(a, c, 1, 0); sh(c, d, 0, 1); sh(d, c, 1.6, 0); sh(c, d, 0, 1.6);
    m.t.value = this.a.texture; m.b1.value = a.texture; m.b2.value = d.texture; m.fine.value = this.fine ? 1 : 0; m.soft.value = this.soft; this.pass(this.mixer, null);
    const au = r.autoClear, su = r.shadowMap.autoUpdate; r.autoClear = false; r.shadowMap.autoUpdate = false; cam.layers.set(1); r.render(scene, cam); r.autoClear = au; r.shadowMap.autoUpdate = su; cam.layers.enable(0);
  }
}

// One pool of coloured points for sparks, dust, fireworks and confetti.
export class Particles {
  constructor(scene, n = 1400) {
    this.n = n; this.i = 0; this.p = new Float32Array(n * 3); this.c = new Float32Array(n * 4); this.z = new Float32Array(n); this.v = new Float32Array(n * 3); this.m = Array.from({ length: n }, () => ({ life: 0 }));
    const g = this.g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('col', new THREE.BufferAttribute(this.c, 4)); g.setAttribute('sz', new THREE.BufferAttribute(this.z, 1));
    this.o = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'attribute vec4 col;attribute float sz;varying vec4 k;void main(){k=col;vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;gl_PointSize=min(sz*projectionMatrix[1][1]*600./-v.z,90.);}', fragmentShader: 'varying vec4 k;void main(){float d=length(gl_PointCoord-.5);float a=k.a*smoothstep(.5,.12,d);if(a<.01)discard;gl_FragColor=vec4(k.rgb,a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' })); this.o.frustumCulled = false; scene.add(this.o);
  }
  add(x, y, z, vx, vy, vz, col, size, life, g = 9.8, drag = 0, grow = 0) { const i = this.i = (this.i + 1) % this.n; this.p.set([x, y, z], i * 3); this.v.set([vx, vy, vz], i * 3); this.c.set([col[0], col[1], col[2], 1], i * 4); this.z[i] = size; this.m[i] = { life, max: life, g, drag, grow, size }; }
  sparks(p, k) { for (let i = 0; i < 46; i++) { const a = Math.random() * 6.28, r = (.6 + Math.random() * 3.6) * k; this.add(p.x, p.y, p.z, Math.cos(a) * r, Math.sin(a) * r + 1, -Math.random() * 3.5 * k, [2.6, 1.7, .7], .035, .3 + Math.random() * .3, 7); } }
  dust(p, k = 1, col = [.72, .58, .36]) { for (let i = 0; i < 16 * k; i++) { const a = Math.random() * 6.28, r = Math.random() * .9; this.add(p.x, p.y + .02, p.z, Math.cos(a) * r, .3 + Math.random() * .7, Math.sin(a) * r + .5, col, .06, .5 + Math.random() * .4, .6, 2.5, .32); this.c[this.i * 4 + 3] = .5; } }
  firework(x, y, z) { const h = Math.random(), c = new THREE.Color().setHSL(h, 1, .6), q = [c.r * 2.6, c.g * 2.6, c.b * 2.6]; for (let i = 0; i < 90; i++) { const u = Math.random() * 2 - 1, a = Math.random() * 6.28, r = Math.sqrt(1 - u * u), s = 15 + Math.random() * 4; this.add(x, y, z, Math.cos(a) * r * s, u * s, Math.sin(a) * r * s, i % 5 ? q : [3, 2.8, 2.2], .75, 1.3 + Math.random() * .7, 5, 1.1); } }
  confetti(c) { for (let i = 0; i < 260; i++) { const k = new THREE.Color().setHSL([.02, .12, .6, .45][i % 4], .9, .55); this.add(c.x + (Math.random() - .5) * 9, c.y + 3 + Math.random() * 4, c.z - 3 - Math.random() * 8, (Math.random() - .5) * 2, -.4, (Math.random() - .5) * 2, [k.r, k.g, k.b], .07, 4 + Math.random() * 2, .9, .8); } }
  step(dt) {
    for (let i = 0; i < this.n; i++) {
      const m = this.m[i]; if (m.life <= 0) { if (this.c[i * 4 + 3]) this.c[i * 4 + 3] = 0; continue; }
      m.life -= dt; const k = Math.exp(-m.drag * dt), j = i * 3; this.v[j] *= k; this.v[j + 2] *= k; this.v[j + 1] = this.v[j + 1] * k - m.g * dt; for (let a = 0; a < 3; a++) this.p[j + a] += this.v[j + a] * dt; if (this.p[j + 1] < .02) { this.p[j + 1] = .02; this.v[j + 1] *= -.2; }
      if (m.grow) this.z[i] = m.size + m.grow * (1 - m.life / m.max); const u = m.life / m.max; this.c[i * 4 + 3] = Math.max(0, m.grow ? u * .45 : Math.min(1, u * 1.8));
    }
    for (const n in this.g.attributes) this.g.attributes[n].needsUpdate = true;
  }
}

// A ribbon through recent points: the ball's tail and the sweep of the bat.
export class Ribbon {
  constructor(scene, n, col) { this.n = n; this.pos = new Float32Array(n * 6); this.col = new Float32Array(n * 8); const ix = []; for (let i = 0; i < n - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); const g = this.g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(this.col, 4)); g.setIndex(ix); this.o = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false })); this.o.frustumCulled = false; scene.add(this.o); this.tint = col; this.h = []; }
  clear() { this.h.length = 0; this.o.visible = false; }
  // edges: [a, b] pairs, newest first
  edge(a, b) { this.h.unshift([a.clone(), b.clone()]); if (this.h.length > this.n) this.h.length = this.n; }
  draw(alpha = 1, fade) { const H = this.h; this.o.visible = H.length > 2 && alpha > .01; if (!this.o.visible) return; for (let i = 0; i < this.n; i++) { const e = H[Math.min(i, H.length - 1)]; e[0].toArray(this.pos, i * 6); e[1].toArray(this.pos, i * 6 + 3); const k = i < H.length ? alpha * Math.pow(1 - i / H.length, fade || 1) : 0; for (let j = 0; j < 2; j++) { this.col.set(this.tint, i * 8 + j * 4); this.col[i * 8 + j * 4 + 3] = k * (j || !this.soft ? 1 : 0); } } this.g.attributes.position.needsUpdate = this.g.attributes.color.needsUpdate = true; }
}
