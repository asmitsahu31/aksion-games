// The camera lens of the gully: soft contact shading, depth of field around a chosen distance, glow, sun shafts and colour grading.
import * as THREE from '../../lib/three.module.min.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// Draws the scene to a texture, adds contact shading and a softly focused background, spreads the bright parts,
// then grades it like a TV picture. Layer 1 (ball halo, timing ring, name tags) goes on top, always sharp.
export class Lens {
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
    this.far = M(`varying vec2 u;uniform sampler2D t;uniform vec2 px,fo;${Z}void main(){vec4 c=vec4(0.);for(int i=0;i<4;i++){vec2 o=u+vec2(i==0||i==3?-1.:1.,i<2?-1.:1.)*px;float dd=dist(o),w=max(smoothstep(fo.y*.86,fo.y*1.6,dd),1.-smoothstep(fo.x*.5,fo.x*1.1,dd))+.0001;c+=vec4(min(texture2D(t,o).rgb,vec3(6.))*w,w);}gl_FragColor=c*.25;}`, { t: U(null), z: U(null), nf: U(V2()), px: U(V2()), fo: U(new THREE.Vector2(.2, 60)) });
    this.wide = M('varying vec2 u;uniform sampler2D t;uniform vec2 d;void main(){vec4 c=vec4(0.);for(int i=0;i<8;i++){float a=float(i)*.7854+.2;c+=texture2D(t,u+vec2(cos(a),sin(a))*d*(i%2==0?1.:1.9));}gl_FragColor=(c+texture2D(t,u))/9.;}', { t: U(null), d: U(V2()) });
    this.bright = M('varying vec2 u;uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i==0||i==3?-1.:1.,i<2?-1.:1.);c+=min(texture2D(t,u+o*px).rgb,vec3(8.));}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.,2.,l),1.);}', { t: U(null), px: U(V2()) });
    this.blur = M('varying vec2 u;uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,u).rgb*.227;c+=(texture2D(t,u+d*1.385).rgb+texture2D(t,u-d*1.385).rgb)*.316;c+=(texture2D(t,u+d*3.231).rgb+texture2D(t,u-d*3.231).rgb)*.07;gl_FragColor=vec4(c,1.);}', { t: U(null), d: U(V2()) });
    this.mixer = M(`varying vec2 u;uniform sampler2D t,b1,b2,ao,fr;uniform sampler2D ry;uniform vec3 rc,tint;uniform vec2 ap,fo;uniform float fine,soft,sat,warm;${Z}
      void main(){vec3 c=texture2D(t,u).rgb;if(fine>.5){float d=dist(u),s=0.,w=.0001;for(int i=0;i<9;i++){vec2 q=texture2D(ao,u+vec2(float(i%3)-1.,float(i/3)-1.)*ap).xy;float k=exp(-abs(q.y-d)*(6./(1.+d*.2)));s+=q.x*k;w+=k;}float o=w>.01?s/w:1.;c*=mix(vec3(o*o*.5+o*.5)*vec3(1.),vec3(o),.4);
        vec4 f=texture2D(fr,u);c=mix(c,f.rgb/max(f.a,.0001),max(smoothstep(fo.y,fo.y*2.1,d),1.-smoothstep(fo.x*.55,fo.x,d))*soft*step(.002,f.a));}
      c+=texture2D(b1,u).rgb*.34+texture2D(b2,u).rgb*.46;c+=texture2D(ry,u).r*rc;vec2 q=u-.5;c*=1.-dot(q,q)*.55;float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,sat);c*=mix(mix(vec3(1.),vec3(.9,.97,1.12),warm),mix(vec3(1.),vec3(1.08,1.,.9),warm),smoothstep(.02,.6,l))*tint;gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`, { t: U(null), b1: U(null), b2: U(null), ao: U(null), fr: U(null), z: U(null), nf: U(V2()), ap: U(V2()), fine: U(1), soft: U(1), fo: U(new THREE.Vector2(.2, 60)), ry: U(null), rc: U(new THREE.Vector3()), tint: U(new THREE.Vector3(1, 1, 1)), sat: U(1.02), warm: U(.6) }, true);
    // light shafts: smear the open sky away from the sun
    this.sunm = M(`varying vec2 u;uniform vec2 s;uniform float asp;${Z}void main(){float a=0.;vec2 d=(u-s)/26.,p=u;float n=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.067,.0058))));p-=d*n;float w=1.;for(int i=0;i<26;i++){float k=smoothstep(60.,160.,dist(clamp(p,0.,1.)))*step(0.,p.y);vec2 q=(p-s)*vec2(asp,1.);a+=k*exp(-dot(q,q)*5.)*w;w*=.965;p-=d;}gl_FragColor=vec4(vec3(a/16.),1.);}`, { z: U(null), nf: U(V2()), s: U(V2()), asp: U(1) });
    this.ray = RT(o); this.black = new THREE.DataTexture(new Uint8Array(4), 1, 1); this.black.needsUpdate = true; this.shaft = 0; this.sun = new THREE.Vector3(0, 1, 0); this.sunCol = new THREE.Color('#fff'); this.focus = new THREE.Vector2(.2, 46);
  }
  size(w, h) { this.a.setSize(w, h); this.w = w; this.h = h; const S = (t, k) => t.setSize(Math.max(2, Math.round(w / k)), Math.max(2, Math.round(h / k))); this.t.forEach((t, i) => S(t, i < 2 ? 4 : 10)); S(this.ao, 2); S(this.ray, 4); this.f.forEach(t => S(t, 3)); }
  pass(m, to) { this.q.material = m; this.r.setRenderTarget(to); this.r.render(this.s, this.c); }
  render(scene, cam) {
    const r = this.r, [a, b, c, d] = this.t, B = this.blur.uniforms, sh = (src, dst, x, y) => { B.t.value = src.texture; B.d.value.set(x / dst.width, y / dst.height); this.pass(this.blur, dst); }, z = this.a.depthTexture, m = this.mixer.uniforms;
    cam.layers.set(0); r.setRenderTarget(this.a); r.render(scene, cam);
    if (this.fine) {
      const ty = Math.tan(cam.fov * Math.PI / 360); this.far.uniforms.fo.value.copy(this.focus); m.fo.value.copy(this.focus); for (const q of [this.occ, this.far, this.mixer]) { q.uniforms.z.value = z; q.uniforms.nf.value.set(cam.near, cam.far); }
      this.occ.uniforms.k.value.set(ty * cam.aspect, ty); this.pass(this.occ, this.ao); const f = this.far.uniforms, w = this.wide.uniforms; f.t.value = this.a.texture; f.px.value.set(.75 / this.w, .75 / this.h); this.pass(this.far, this.f[0]);
      w.t.value = this.f[0].texture; w.d.value.set(.62 / this.f[0].width, .62 / this.f[0].height); this.pass(this.wide, this.f[1]); m.ao.value = this.ao.texture; m.fr.value = this.f[1].texture; m.ap.value.set(1 / this.ao.width, 1 / this.ao.height);
    }
    this.bright.uniforms.t.value = this.a.texture; this.bright.uniforms.px.value.set(1.5 / this.w, 1.5 / this.h); this.pass(this.bright, a);
    sh(a, b, 1, 0); sh(b, a, 0, 1); sh(a, c, 1, 0); sh(c, d, 0, 1); sh(d, c, 1.6, 0); sh(c, d, 0, 1.6);
    // sun shafts only while the sun is in front of the camera
    const p = this.sun.clone().multiplyScalar(200).add(cam.position).project(cam), vis = this.shaft > .02 && p.z < 1 && Math.abs(p.x) < 1.5 && Math.abs(p.y) < 1.5; if (vis) { const q = this.sunm.uniforms; q.z.value = z; q.nf.value.set(cam.near, cam.far); q.s.value.set(p.x * .5 + .5, p.y * .5 + .5); q.asp.value = cam.aspect; this.pass(this.sunm, this.ray); m.ry.value = this.ray.texture; const k = this.shaft * .5 * Math.max(0, 1 - Math.max(0, Math.hypot(p.x, p.y) - .7)); m.rc.value.set(this.sunCol.r * k, this.sunCol.g * k, this.sunCol.b * k); } else { m.ry.value = this.black; m.rc.value.set(0, 0, 0); }
    m.t.value = this.a.texture; m.b1.value = a.texture; m.b2.value = d.texture; m.fine.value = this.fine ? 1 : 0; m.soft.value = this.soft; this.pass(this.mixer, null);
    const au = r.autoClear, su = r.shadowMap.autoUpdate; r.autoClear = false; r.shadowMap.autoUpdate = false; cam.layers.set(1); r.render(scene, cam); r.autoClear = au; r.shadowMap.autoUpdate = su; cam.layers.enable(0);
  }
}


// What the wet street mirrors: the same scene drawn from below the ground.
export class Mirror {
  constructor() { this.t = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType }); this.c = new THREE.PerspectiveCamera(); this.m = new THREE.Matrix4(); this.pl = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0); }
  size(w, h) { this.t.setSize(Math.round(w / 2), Math.round(h / 2)); }
  render(r, scene, cam, ground) {
    const c = this.c, d = new THREE.Vector3(); cam.getWorldDirection(d); c.fov = cam.fov; c.aspect = cam.aspect; c.near = cam.near; c.far = 90; c.position.set(cam.position.x, -cam.position.y, cam.position.z); c.up.set(0, -1, 0); c.lookAt(cam.position.x + d.x, -cam.position.y - d.y, cam.position.z + d.z); c.updateProjectionMatrix(); c.updateMatrixWorld();
    const was = ground.visible, su = r.shadowMap.autoUpdate, cl = r.clippingPlanes; ground.visible = false; r.shadowMap.autoUpdate = false; r.clippingPlanes = [this.pl]; r.setRenderTarget(this.t); r.clear(); r.render(scene, c); r.setRenderTarget(null); r.clippingPlanes = cl; r.shadowMap.autoUpdate = su; ground.visible = was; this.m.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); return this.m;
  }
}
