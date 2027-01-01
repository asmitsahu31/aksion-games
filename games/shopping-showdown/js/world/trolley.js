// Shopping trolleys and baskets: wire-frame geometry, steering, rolling wheels and visible contents.
import * as T from '../../vendor/three.js';
import {Geo,shade,shapeSize} from './shapes.js';
import {bufToGeometry,productMaterial,productMesh,disposeMesh} from './product.js';
import {PRODUCTS} from '../core/products.js';
import {clamp} from '../core/util.js';
// name, width, length, depth of basket, handle height, capacity, frame colour, accent, metal, unlock rank, special
export const TROLLEYS={
standard:['Standard trolley',.54,.84,.42,1.02,60,'#cdd2d7','#d4261c',1,0],
small:['Small trolley',.44,.62,.34,1,30,'#cdd2d7','#1f7a4a',1,0],
basket:['Hand basket',.42,.3,.22,0,14,'#d4261c','#26262b',0,0,'hand'],
compact:['Compact hand basket',.34,.25,.18,0,9,'#1f6fc2','#26262b',0,1,'hand'],
family:['Large family trolley',.62,1,.48,1.04,90,'#cdd2d7','#1f5fb8',1,2,'seat'],
mini:['Children\'s mini trolley',.34,.46,.24,.72,16,'#f2c11f','#1f9a8a',.2,2,'flag'],
premium:['Premium trolley',.56,.86,.42,1.03,60,'#3a3d44','#c9a04a',1,3,'holder'],
racing:['Racing trolley',.54,.9,.36,1,50,'#1c1c22','#ff3a2d',.7,4,'race'],
luxury:['Luxury trolley',.58,.9,.42,1.04,60,'#c9a04a','#3b1226',1,6,'lux'],
future:['Futuristic trolley',.56,.88,.4,1.02,70,'#e9f2f8','#37e0ff',.6,7,'glow'],
event:['Festival trolley',.54,.84,.42,1.02,60,'#8c1f3a','#ffc21f',.8,0,'event']};
export const SKINS={none:['Factory finish',null,null],ruby:['Ruby','#b3202f','#ffffff'],ocean:['Ocean','#1f6fa8','#8af0ff'],forest:['Forest','#2f6b45','#e8c27a'],violet:['Violet','#5b2bbf','#3dffc0'],goldrush:['Gold rush','#d9a62b','#1f2a6b'],frost:['Frost','#bfe2f2','#2f6f9c'],mango:['Mango','#f5a623','#2f8a3a'],party:['Party pink','#e8337a','#ffd21f'],marigold:['Marigold','#ff8a1f','#7a1f4a'],pumpkin:['Pumpkin','#f0731f','#2a1a3a'],blackout:['Blackout','#16161a','#ff2d3c'],sleigh:['Sleigh','#c9202f','#f5f0e6']};
export class Trolley{
  constructor(type='standard',skin='none'){const t=TROLLEYS[type]||TROLLEYS.standard;[this.name,this.w,this.l,this.d,this.hh,this.cap,this.fc,this.ac,this.met,,this.sp]=t;const s=SKINS[skin];if(s?.[1]){this.fc=s[1];this.ac=s[2]}this.type=type;this.hand=this.sp==='hand';this.g=new T.Group();this.items=[];this.x=0;this.z=0;this.y=0;this.yaw=0;this.v=0;this.cast=0;this.roll=0;this.base=this.hand?0:this.hh-this.d-.1;this.build();this.cont=new T.Group();this.g.add(this.cont);this.bed=this.hand?.012:this.base+.02;this.slots=[];this.reset()}
  build(){const g=new Geo(1),c=this.fc,m=this.met,o={c,m,r:.24},{w,l,d,hh,base:b}=this;const bar=(p,q,r=.0035,k={})=>{const a=new T.Vector3(...p),e=new T.Vector3(...q),v=e.clone().sub(a),L=v.length();const u=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()),eu=new T.Euler().setFromQuaternion(u);g.add(new T.CylinderGeometry(r,r,L,r>.008?10:5,1),{...o,...k,x:(a.x+e.x)/2,y:(a.y+e.y)/2,z:(a.z+e.z)/2,rx:eu.x,ry:eu.y,rz:eu.z})};
    if(this.hand){const pl={c,m:0,r:.5};const W=w/2,L=l/2;for(let i=0;i<4;i++){const y=.01+i*d/3.1,k=.84+i*.055;for(const s of[-1,1]){g.box(w*k,.012,.008,{...pl,y,z:s*L*k});g.box(.008,.012,l*k,{...pl,y,x:s*W*k})}}for(let i=0;i<=10;i++){const t=i/10-.5;for(const s of[-1,1])bar([t*w*.84,.01,s*L*.84],[t*w,d,s*L],.004,pl)}for(let i=0;i<=7;i++){const t=i/7-.5;for(const s of[-1,1])bar([s*W*.84,.01,t*l*.84],[s*W,d,t*l],.004,pl)}g.box(w*.84,.008,l*.84,pl);for(const s of[-1,1]){g.rbox(w*1.05,.022,.022,.006,{...pl,y:d,z:s*L*1.01});g.rbox(.022,.022,l*1.05,.006,{...pl,y:d,x:s*W*1.01})}for(const s of[-1,1])g.tube([[-W,d,s*.02],[-W*.8,d+.16,s*.02],[0,d+.2,s*.015],[W*.8,d+.16,s*.02],[W,d,s*.02]],.006,{c:'#cfd4d9',m:.9,r:.3,n:18});g.cyl(.013,.013,.12,{y:d+.2,rz:Math.PI/2,mid:1,c:this.ac,r:.7});this.finish(g);return}
    // basket narrows to the front (front = -z local; the shopper stands at +z)
    const wb=w/2,wf=w/2*.8,y0=b,y1=b+d,zb=l/2,zf=-l/2;const X=(t,s)=>s*(wf+(wb-wf)*t),Z=t=>zf+(zb-zf)*t,slope=.07;const low=t=>y0+slope*(1-t);const ny=8,nz=16,nx=10;
    for(let i=0;i<=ny;i++){const y=i/ny;for(const s of[-1,1])bar([X(0,s),low(0)+(y1-low(0))*y-.0,Z(0)-.06*y],[X(1,s),low(1)+(y1-low(1))*y,Z(1)],i===ny?.0075:.0028);bar([X(0,-1),low(0)+(y1-low(0))*y,Z(0)-.06*y],[X(0,1),low(0)+(y1-low(0))*y,Z(0)-.06*y],i===ny?.0075:.0028);if(i<ny)bar([X(1,-1),low(1)+(y1-low(1))*y,Z(1)],[X(1,1),low(1)+(y1-low(1))*y,Z(1)],.0028)}
    for(let i=0;i<=nz;i++){const t=i/nz;for(const s of[-1,1])bar([X(t,s),low(t),Z(t)],[X(t,s),y1,Z(t)-.06*(1-t)],.0028);bar([X(t,-1),low(t),Z(t)],[X(t,1),low(t),Z(t)],.0028)}for(let i=0;i<=nx;i++){const u=i/nx*2-1;bar([u*wf,low(0),zf],[u*wf,y1,zf-.06],.0028);bar([u*wb,low(1),zb],[u*wb,y1,zb],.0028);if(i%2===0)bar([u*wf,low(0),zf],[u*wb,low(1),zb],.003)}
    bar([-wb,y1,zb],[wb,y1,zb],.008);
    // chassis
    for(const s of[-1,1]){bar([s*wb*.96,y1-.03,zb+.005],[s*wb*.96,.13,zb-.03],.011);bar([s*wb*.96,.13,zb-.03],[s*wf*.9,.13,zf+.06],.011);bar([s*wf*.9,.13,zf+.06],[s*wb*.94,y0,zb-.16],.0095);bar([s*wb,y1,zb],[s*wb,hh-.015,zb+.14],.011)}
    for(let i=0;i<=7;i++){const t=.12+i/7*.8;bar([X(t,-1)*.94,.17,Z(t)],[X(t,1)*.94,.17,Z(t)],.004)}bar([-wf*.9,.13,zf+.06],[wf*.9,.13,zf+.06],.009);
    // handle
    g.cyl(.0165,.0165,w*1.06,{y:hh,z:zb+.15,rz:Math.PI/2,mid:1,c:this.ac,r:.5});for(const s of[-1,1])g.sph(.021,{x:s*w*.53,y:hh,z:zb+.15,c:'#26262b'});g.rbox(w*.44,.055,.014,.006,{y:hh-.03,z:zb+.165,rx:-.4,c:this.ac,r:.35});
    // child seat flap
    if(this.type!=='mini'){for(let i=0;i<=6;i++){const u=(i/6*2-1)*wb*.86;bar([u,y1-.02,zb-.015],[u,y0+d*.42,zb-.13],.003)}for(const k of[0,.5,1])bar([-wb*.86,y1-.02-k*(d*.56),zb-.015-k*.115],[wb*.86,y1-.02-k*(d*.56),zb-.015-k*.115],.0035);g.rbox(wb*1.5,.012,.13,.005,{y:y0+d*.44,z:zb-.075,c:this.ac,r:.5})}
    for(const s of[-1,1])g.rbox(.03,.05,.05,.01,{x:s*(wf+.005),y:y1-.045,z:zf-.06,c:this.ac,r:.5});
    if(this.sp==='seat'){g.rbox(.3,.03,.24,.01,{y:y1+.01,z:zb-.3,c:'#1f5fb8',r:.5});g.rbox(.3,.22,.03,.01,{y:y1+.02,z:zb-.42,c:'#1f5fb8',r:.5})}
    if(this.sp==='flag'){bar([wb,y1,zb],[wb,y1+.55,zb+.03],.005,{c:'#f5f5f5'});g.ext([[0,0],[.17,.055],[0,.11]],.004,{x:wb,y:y1+.43,z:zb+.03,c:'#e8337a'})}
    if(this.sp==='holder'||this.sp==='lux'){g.cyl(.042,.034,.09,{x:wb+.05,y:hh-.1,z:zb+.06,c:this.ac,m:.9,r:.25});g.rbox(.09,.17,.012,.005,{x:-wb*.3,y:hh+.012,z:zb+.13,rx:-.5,c:'#16161a',r:.1})}
    if(this.sp==='lux')for(const s of[-1,1])g.rbox(.006,d*.55,l*.72,.002,{x:s*wb*.985,y:y0+.1,c:this.ac,r:.45});
    if(this.sp==='race'){for(const s of[-1,1]){g.ext([[-.34,0],[.34,0],[.28,.1],[-.1,.14],[-.34,.06]],.012,{x:s*(wb+.016),y:y0+.07,ry:-Math.PI/2,c:this.ac,r:.2,bev:.003});g.cyl(.05,.05,.014,{x:s*(wb+.027),y:y0+.15,z:0,rz:Math.PI/2,mid:1,c:'#fff',r:.3})}g.rbox(w*1.2,.014,.13,.005,{y:hh+.2,z:zb+.1,rx:.25,c:this.ac,r:.2});for(const s of[-1,1])bar([s*w*.4,hh,zb+.15],[s*w*.4,hh+.2,zb+.1],.007);for(const s of[-1,1])g.sph(.03,{x:s*wf*.7,y:y1-.07,z:zf-.065,c:'#fff8d0',r:.05})}
    if(this.sp==='event'){for(let i=0;i<12;i++){const t=i/11;for(const s of[-1,1])g.sph(.028,{x:X(t,s)+s*.012,y:y1-.02-Math.abs(Math.sin(t*9.4))*.06,z:Z(t),c:i%2?'#ffc21f':'#ff7a1f',r:.9})}}
    this.finish(g);
    if(this.sp==='glow'){const gm=new T.MeshBasicMaterial({color:new T.Color(this.ac).multiplyScalar(2)});for(const s of[-1,1]){const a=new T.Mesh(new T.BoxGeometry(.008,.012,l*.95),gm);a.position.set(s*wb*.97,y1+.008,0);this.g.add(a);const b2=a.clone();b2.position.set(s*wb*.8,.125,0);this.g.add(b2)}}
    // wheels
    this.wheels=[];for(const[x,z,front]of[[-wf*.86,zf+.1,1],[wf*.86,zf+.1,1],[-wb*.92,zb-.05,0],[wb*.92,zb-.05,0]]){const p=new T.Group();p.position.set(x,.062,z);const k=new Geo(1);k.tor(.045,.0145,{ry:Math.PI/2,c:'#2a2c30',r:.85,n:18});k.cyl(.034,.034,.018,{rz:Math.PI/2,mid:1,c:'#b9bec4',m:.7,r:.35});for(let i=0;i<5;i++)k.box(.021,.05,.006,{rx:i*.628,y:-.025*0,c:'#7f858c',m:.5});const wm=new T.Mesh(bufToGeometry(k.solid),this.mat);wm.castShadow=true;const f=new Geo(1);for(const s of[-1,1])f.box(.004,.075,.03,{x:s*.018,y:-.005,c:'#b9bec4',m:.9,r:.3});f.cyl(.014,.014,.03,{y:.062,c:'#8f959b',m:.9,r:.3});p.add(wm,new T.Mesh(bufToGeometry(f.solid),this.mat));this.g.add(p);this.wheels.push({p,wm,front})}}
  finish(g){this.mat=productMaterial(null);const m=new T.Mesh(bufToGeometry(g.solid),this.mat);m.castShadow=true;this.g.add(m);this.frame=m}
  reset(){while(this.cont.children.length){const c=this.cont.children[0];this.cont.remove(c);disposeMesh(c)}this.items=[];this.h=null;this.grid()}
  grid(){const nx=this.hand?6:9,nz=this.hand?4:13;this.nx=nx;this.nz=nz;this.hm=new Float32Array(nx*nz)}
  get count(){return this.items.length}get full(){return this.items.length>=this.cap}
  // Heightmap packing: find the lowest spot where the item fits, so goods pile up believably.
  add(id,extra={}){const p=PRODUCTS[id],s=shapeSize(p);const mesh=productMesh(id,1,256);const iw=(this.hand?this.w*.8:this.w*.78),il=(this.hand?this.l*.78:this.l*.86);const cx=iw/this.nx,cz=il/this.nz;const k=Math.min(1,iw*.96/Math.max(s.w,.01),il*.9/Math.max(s.d,.01),.9/s.h);let best=null;const lay=s.h*k>this.d*.8;const dims=lay?[[s.w*k,s.h*k,s.d*k,1],[s.h*k,s.w*k,s.d*k,2]]:[[s.w*k,s.d*k,s.h*k,0],[s.d*k,s.w*k,s.h*k,3]];for(const[W,D,H,m]of dims){const a=Math.max(1,Math.min(this.nx,Math.ceil(W/cx-.15))),b=Math.max(1,Math.min(this.nz,Math.ceil(D/cz-.15)));for(let i=0;i<=this.nx-a;i++)for(let j=0;j<=this.nz-b;j++){let h=0;for(let u=0;u<a;u++)for(let v=0;v<b;v++)h=Math.max(h,this.hm[(j+v)*this.nx+i+u]);const sc=h*10+H*2-j*.02+Math.abs(i+a/2-this.nx/2)*.01;if(!best||sc<best.sc)best={sc,h,i,j,a,b,H,m}}}
    for(let u=0;u<best.a;u++)for(let v=0;v<best.b;v++)this.hm[(best.j+v)*this.nx+best.i+u]=best.h+best.H*.94;const x=-iw/2+(best.i+best.a/2)*cx,z=-il/2+(best.j+best.b/2)*cz;const wrap=new T.Group();mesh.scale.setScalar(k);mesh.position.set(-s.cx*k,0,-s.cz*k);const in2=new T.Group();in2.add(mesh);if(best.m===1){in2.rotation.x=-Math.PI/2;in2.position.set(0,s.d*k/2,s.h*k/2)}else if(best.m===2){in2.rotation.set(-Math.PI/2,0,Math.PI/2);in2.position.set(s.h*k/2,s.d*k/2,0)}else if(best.m===3)in2.rotation.y=Math.PI/2;wrap.add(in2);wrap.position.set(x,this.bed+best.h+(this.hand?0:.05*(.5-z/this.l)),z);wrap.rotation.y=(Math.random()-.5)*.16;this.cont.add(wrap);const it={id,mesh:wrap,...extra};this.items.push(it);return it}
  remove(i){const it=this.items[i];if(!it)return null;const keep=this.items.filter((_,k)=>k!==i);const sv=keep.map(k=>({...k,mesh:undefined}));this.reset();sv.forEach(k=>this.add(k.id,{from:k.from,price:k.price}));return it}
  total(pr){return this.items.reduce((s,i)=>s+(pr[i.id]??PRODUCTS[i.id].price),0)}
  handles(L,R){const c=Math.cos(this.yaw),s=Math.sin(this.yaw);const f=(x,y,z,o)=>o.set(this.x+x*c+z*s,this.y+y,this.z-x*s+z*c);const z=this.l/2+.15;f(-this.w*.36,this.hh+.012,z+.008,L);f(this.w*.36,this.hh+.012,z+.008,R)}
  place(x,z,yaw,y=this.y){const dx=x-this.x,dz=z-this.z;const fw=-(dx*Math.sin(this.yaw)+dz*Math.cos(this.yaw)),sd=dx*Math.cos(this.yaw)-dz*Math.sin(this.yaw);const mv=Math.hypot(dx,dz);this.x=x;this.z=z;this.y=y;let dy=yaw-this.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));this.yaw=yaw;this.roll-=fw/.06;this.speed=mv;if(this.wheels&&(mv>.0006||Math.abs(dy)>.002)){const tg=clamp(Math.atan2(-(sd+dy*-.35),Math.abs(fw)+.0008)*(fw>=-.0003?1:1),-1.4,1.4);this.cast+=(tg-this.cast)*.2;}if(this.wheels)for(const w of this.wheels){w.wm.rotation.x=this.roll;if(w.front)w.p.rotation.y=this.cast}this.g.position.set(x,y,z);this.g.rotation.y=yaw}
  dispose(){this.reset();this.g.traverse(o=>{o.geometry?.dispose()});this.mat.dispose();this.g.parent?.remove(this.g)}
}
