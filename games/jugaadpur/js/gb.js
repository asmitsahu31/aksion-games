// GeoBuilder: collects boxes, tubes and quads into one buffer that is drawn in a single call.
// Every vertex carries a texture layer number and a tint, so a whole street shares one material.
import * as THREE from '../lib/three.module.min.js';
export const LAYERS='asphalt,asphaltOld,paver,dirt,grass,sand,stone,concrete,ballast,plaster,peel,brick,tin,shutter,wood,rooftile,roof,carved,apt,aptdoor,haveli,office,glass,godown,shopA,shopB,container,awning,hazard,plain,metal,aptB,aptC,poster,slab,shopC'.split(',');
export const L={};LAYERS.forEach((n,i)=>L[n]=i);
// metres covered by one texture tile
const TS={asphalt:6,asphaltOld:7,paver:1.5,dirt:6,grass:5,sand:7,stone:3,concrete:4,ballast:2,plaster:3.2,peel:4,brick:2,tin:2,shutter:3,wood:1.6,rooftile:2,roof:5,carved:3,apt:3.2,aptdoor:3.2,haveli:3.2,office:3.2,glass:3.2,godown:5,shopA:3,shopB:3,container:2.4,awning:2,hazard:2,plain:3,metal:3,aptB:3.2,aptC:3.2,poster:3.2,slab:2.4,shopC:3};
export const tile=LAYERS.map(n=>TS[n]);
const lin=v=>Math.pow(v/255,2.2)*255;
const cc=new Map();
export function col(c){let o=cc.get(c);if(!o){o=[lin(c>>16&255),lin(c>>8&255),lin(c&255)];cc.set(c,o)}return o}
export class GB{
  constructor(){this.p=[];this.n=[];this.u=[];this.l=[];this.c=[];this.i=[];this.st=[];this.t=null}
  get count(){return this.p.length/3}
  push(x,y,z,r=0,s=1){this.st.push(this.t);const c=Math.cos(r)*s,q=Math.sin(r)*s,o=this.t;let a={x,y,z,c,q,s};
    if(o)a={x:o.x+x*o.c+z*o.q,y:o.y+y*o.s,z:o.z-x*o.q+z*o.c,c:o.c*c-o.q*q,q:o.c*q+o.q*c,s:o.s*s};this.t=a;return this}
  pop(){this.t=this.st.pop();return this}
  v(x,y,z,nx,ny,nz,u,v,l,c,a=255){const t=this.t;if(t){const X=t.x+x*t.c+z*t.q,Z=t.z-x*t.q+z*t.c;x=X;z=Z;y=t.y+y*t.s;const k=1/t.s,NX=(nx*t.c+nz*t.q)*k,NZ=(-nx*t.q+nz*t.c)*k;nx=NX;nz=NZ}
    this.p.push(x,y,z);this.n.push(nx,ny,nz);this.u.push(u,v);this.l.push(l);this.c.push(c[0],c[1],c[2],a);return this.p.length/3-1}
  // corners a b c d counter-clockwise seen from the front; uv given per corner
  quad(a,b,c,d,uv,l,k=0xffffff,ao=[1,1,1,1]){
    const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const m=Math.hypot(nx,ny,nz)||1;nx/=m;ny/=m;nz/=m;
    const C=col(k),A=[a,b,c,d],s=this.count;for(let i=0;i<4;i++){const w=ao[i];this.v(A[i][0],A[i][1],A[i][2],nx,ny,nz,uv[i*2],uv[i*2+1],l,[C[0]*w,C[1]*w,C[2]*w])}
    this.i.push(s,s+1,s+2,s,s+2,s+3)}
  // flat ground rectangle, world-aligned texture
  floor(x0,z0,x1,z1,y,l,k,ao){const t=tile[l];this.quad([x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],[x0/t,z1/t,x1/t,z1/t,x1/t,z0/t,x0/t,z0/t],l,k,ao)}
  // wall from (x0,z0) to (x1,z1); outward side is to the right when walking from start to end
  wall(x0,z0,x1,z1,y0,y1,l,k,un,vn,ao0=.62){const w=Math.hypot(x1-x0,z1-z0),t=tile[l],U=un??w/t,V=vn??(y1-y0)/t;this.quad([x0,y0,z0],[x1,y0,z1],[x1,y1,z1],[x0,y1,z0],[0,V,U,V,U,0,0,0],l,k,[ao0,ao0,1,1])}
  // axis box. f: which faces, string of any of  x X y Y z Z (capital = positive side)
  box(x0,y0,z0,x1,y1,z1,l,k=0xffffff,f='xXYzZ',ao=.8,lt){const T=lt??l,q=(s)=>f.includes(s);
    if(q('Z'))this.wall(x0,z1,x1,z1,y0,y1,l,k,null,null,ao);if(q('X'))this.wall(x1,z1,x1,z0,y0,y1,l,k,null,null,ao);
    if(q('z'))this.wall(x1,z0,x0,z0,y0,y1,l,k,null,null,ao);if(q('x'))this.wall(x0,z0,x0,z1,y0,y1,l,k,null,null,ao);
    if(q('Y'))this.floor(x0,z0,x1,z1,y1,T,k);if(q('y')){const t=tile[T];this.quad([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[x0/t,z0/t,x1/t,z0/t,x1/t,z1/t,x0/t,z1/t],T,k,[.55,.55,.55,.55])}}
  cbox(x,y,z,w,h,d,l,k,f,ao){this.box(x-w/2,y,z-d/2,x+w/2,y+h,z+d/2,l,k,f,ao)}
  // tube along points
  tube(pts,r,l,k,n=6,cap=true){const C=col(k),t=tile[l];let base=this.count,len=0;const rr=i=>typeof r==='number'?r:r[i];
    for(let i=0;i<pts.length;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)];let dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],m=Math.hypot(dx,dy,dz)||1;dx/=m;dy/=m;dz/=m;
      let ux,uy,uz;if(Math.abs(dy)>.9){ux=1;uy=0;uz=0}else{ux=dz;uy=0;uz=-dx}const d=ux*dx+uy*dy+uz*dz;ux-=d*dx;uy-=d*dy;uz-=d*dz;m=Math.hypot(ux,uy,uz)||1;ux/=m;uy/=m;uz/=m;const vx=dy*uz-dz*uy,vy=dz*ux-dx*uz,vz=dx*uy-dy*ux;
      if(i)len+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1],pts[i][2]-pts[i-1][2]);
      for(let j=0;j<=n;j++){const q=j/n*Math.PI*2,c=Math.cos(q),s=Math.sin(q),X=ux*c+vx*s,Y=uy*c+vy*s,Z=uz*c+vz*s;this.v(pts[i][0]+X*rr(i),pts[i][1]+Y*rr(i),pts[i][2]+Z*rr(i),X,Y,Z,j/n*Math.max(1,Math.round(rr(i)*6.28/t)),-len/t,l,C)}}
    const w=n+1;for(let i=0;i<pts.length-1;i++)for(let j=0;j<n;j++){const a=base+i*w+j,b=a+1,c=a+w,d=c+1;this.i.push(a,b,d,a,d,c)}
    if(cap)for(const e of [0,pts.length-1]){const o=pts[e],q=pts[e?e-1:1];let dx=o[0]-q[0],dy=o[1]-q[1],dz=o[2]-q[2];const m=Math.hypot(dx,dy,dz)||1;const ce=this.v(o[0],o[1],o[2],dx/m,dy/m,dz/m,0,0,l,C),s=base+e*w,f=this.count;
      this.u[ce*2]=this.p[ce*3]/t;this.u[ce*2+1]=this.p[ce*3+2]/t;const T=this.t;this.t=null;for(let j=0;j<=n;j++){const i3=(s+j)*3;this.v(this.p[i3],this.p[i3+1],this.p[i3+2],this.n[ce*3],this.n[ce*3+1],this.n[ce*3+2],this.p[i3]/t,this.p[i3+2]/t,l,C)}this.t=T;for(let j=0;j<n;j++)e?this.i.push(ce,f+j,f+j+1):this.i.push(ce,f+j+1,f+j)}}
  cyl(x,y,z,r,h,l,k,n=10,r2){this.tube([[x,y,z],[x,y+h,z]],[r,r2??r],l,k,n)}
  ball(x,y,z,rx,ry,rz,l,k,n=8,m=5){const C=col(k),b=this.count;for(let i=0;i<=m;i++){const a=Math.PI*i/m-Math.PI/2,cy=Math.sin(a),cr=Math.cos(a);for(let j=0;j<=n;j++){const q=j/n*Math.PI*2,X=Math.cos(q)*cr,Z=Math.sin(q)*cr,w=.7+.3*(cy*.5+.5);this.v(x+X*rx,y+cy*ry,z+Z*rz,X,cy,Z,j/n*2,i/m,l,[C[0]*w,C[1]*w,C[2]*w])}}
    const w=n+1;for(let i=0;i<m;i++)for(let j=0;j<n;j++){const a=b+i*w+j;this.i.push(a,a+w,a+w+1,a,a+w+1,a+1)}}
  // lathe profile [[r,y],...] around a vertical axis
  lathe(x,z,pr,l,k,n=12,sq=0){const C=col(k),b=this.count,t=tile[l];let len=0;for(let i=0;i<pr.length;i++){const a=pr[Math.max(0,i-1)],c=pr[Math.min(pr.length-1,i+1)];let ny=a[0]-c[0],nr=c[1]-a[1];const m=Math.hypot(ny,nr)||1;ny/=m;nr/=m;if(i)len+=Math.hypot(pr[i][0]-pr[i-1][0],pr[i][1]-pr[i-1][1]);
      for(let j=0;j<=n;j++){const q=j/n*Math.PI*2+(sq?Math.PI/4:0);this.v(x+Math.cos(q)*pr[i][0],pr[i][1],z+Math.sin(q)*pr[i][0],Math.cos(q)*nr,ny,Math.sin(q)*nr,j/n*Math.max(1,Math.round(pr[0][0]*6.28/t)),-len/t,l,C)}}
    const w=n+1;for(let i=0;i<pr.length-1;i++)for(let j=0;j<n;j++){const a=b+i*w+j;this.i.push(a,a+w,a+w+1,a,a+w+1,a+1)}}
  gable(x0,z0,x1,z1,y,h,l,k,ax='x',ov=.4,wl=L.plaster,wk=0xffffff){const t=tile[l];if(ax==='x'){const zm=(z0+z1)/2,s=Math.hypot((z1-z0)/2+ov,h),W=(x1-x0+ov*2)/t,o=h*ov/((z1-z0)/2);
      this.quad([x0-ov,y-o,z1+ov],[x1+ov,y-o,z1+ov],[x1+ov,y+h,zm],[x0-ov,y+h,zm],[0,s/t,W,s/t,W,0,0,0],l,k);this.quad([x1+ov,y-o,z0-ov],[x0-ov,y-o,z0-ov],[x0-ov,y+h,zm],[x1+ov,y+h,zm],[0,s/t,W,s/t,W,0,0,0],l,k);
      for(const[x,a,b]of[[x1,z1,z0],[x0,z0,z1]])this.quad([x,y,a],[x,y,b],[x,y+h,zm],[x,y+h,zm],[0,1,2,1,1,0,1,0],wl,wk)}
    else{const xm=(x0+x1)/2,s=Math.hypot((x1-x0)/2+ov,h),W=(z1-z0+ov*2)/t,o=h*ov/((x1-x0)/2);
      this.quad([x1+ov,y-o,z1+ov],[x1+ov,y-o,z0-ov],[xm,y+h,z0-ov],[xm,y+h,z1+ov],[0,s/t,W,s/t,W,0,0,0],l,k);this.quad([x0-ov,y-o,z0-ov],[x0-ov,y-o,z1+ov],[xm,y+h,z1+ov],[xm,y+h,z0-ov],[0,s/t,W,s/t,W,0,0,0],l,k);
      for(const[z,a,b]of[[z1,x0,x1],[z0,x1,x0]])this.quad([a,y,z],[b,y,z],[xm,y+h,z],[xm,y+h,z],[0,1,2,1,1,0,1,0],wl,wk)}}
  wire(a,b,sag=.8,w=.018,k=0x15151a){const n=6;let pr=null;for(let i=0;i<=n;i++){const t=i/n,y=a[1]+(b[1]-a[1])*t-sag*4*t*(1-t),q=[a[0]+(b[0]-a[0])*t,y,a[2]+(b[2]-a[2])*t];if(pr){const o=[0,w,0];this.quad([pr[0],pr[1]-w,pr[2]],[q[0],q[1]-w,q[2]],[q[0],q[1]+w,q[2]],[pr[0],pr[1]+w,pr[2]],[0,0,1,0,1,1,0,1],L.plain,k);this.quad([q[0],q[1]-w,q[2]],[pr[0],pr[1]-w,pr[2]],[pr[0],pr[1]+w,pr[2]],[q[0],q[1]+w,q[2]],[0,0,1,0,1,1,0,1],L.plain,k)}pr=q}}
  // turn the last n corners to face away from a centre, so leaves shade like a round crown
  round(n,dx,dy,dz){const m=Math.hypot(dx,dy,dz)||1;for(let i=this.count-n;i<this.count;i++){this.n[i*3]=dx/m;this.n[i*3+1]=dy/m;this.n[i*3+2]=dz/m}}
  // textured quad facing out, for sign boards and leaves (uv in 0..1 atlas space)
  card(a,b,c,d,u0,v0,u1,v1,k=0xffffff){this.quad(a,b,c,d,[u0,v1,u1,v1,u1,v0,u0,v0],0,k)}
  build(){if(!this.i.length)return null;const g=new THREE.BufferGeometry(),n=this.count;g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(this.p),3));
    const N=new Int8Array(n*4);for(let i=0;i<n;i++){N[i*4]=this.n[i*3]*127;N[i*4+1]=this.n[i*3+1]*127;N[i*4+2]=this.n[i*3+2]*127}g.setAttribute('normal',new THREE.BufferAttribute(N,4,true));
    g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(this.u),2));g.setAttribute('aL',new THREE.BufferAttribute(new Uint8Array(this.l),1));g.setAttribute('aC',new THREE.BufferAttribute(new Uint8Array(this.c.map(v=>v<0?0:v>255?255:v)),4,true));
    g.setIndex(n>65535?new THREE.BufferAttribute(new Uint32Array(this.i),1):new THREE.BufferAttribute(new Uint16Array(this.i),1));g.computeBoundingSphere();g.computeBoundingBox();this.p=this.n=this.u=this.l=this.c=this.i=null;return g}
}
