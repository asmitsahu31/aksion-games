/* AKSION Stick Adventures - engine
   Canvas renderer, stickman animation, props, camera, effects, voice + subtitles, sound + music.
   Everything lives on window.AK so chapter files can add scenes, props and backgrounds. */
(function(){
'use strict';
const AK=window.AK={};
const $=id=>document.getElementById(id);
AK.$=$;
const W=360,H=480,INK='#141018',PI=Math.PI;
Object.assign(AK,{W,H,INK,PI});

/* ---------------- canvas ---------------- */
const cv=$('cv'),box=$('box'),stage=$('stage');
const main=cv.getContext('2d');
let c=main,K=1;
AK.ctx=()=>c;
function fit(){
  const r=stage.getBoundingClientRect();
  const s=Math.max(.3,Math.min((r.width-4)/W,(r.height-8)/H));
  box.style.width=W*s+'px';box.style.height=H*s+'px';box.style.setProperty('--k',s);
  const d=Math.min(window.devicePixelRatio||1,2.5);
  cv.width=Math.round(W*s*d);cv.height=Math.round(H*s*d);K=cv.width/W;
}
const ro=new ResizeObserver(fit);ro.observe(stage);fit();
AK.fit=fit;

/* ---------------- draw helpers ---------------- */
function path(){c.beginPath()}
function paint(f,s,lw){if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=lw;c.stroke()}}
function rr(x,y,w,h,r,f,s,lw=3){path();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);paint(f,s,lw)}
function ci(x,y,r,f,s,lw=3){path();c.arc(x,y,Math.max(.1,r),0,PI*2);paint(f,s,lw)}
function el(x,y,rx,ry,f,s,lw=3){path();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,PI*2);paint(f,s,lw)}
function pl(p,f,s,lw=3,close=true){path();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);if(close)c.closePath();paint(f,s,lw)}
function ln(p,s=INK,lw=3){c.lineCap='round';c.lineJoin='round';pl(p,null,s,lw,false)}
function tx(t,x,y,sz,f,st,al='center',font='Bangers, Impact, sans-serif'){c.font=sz+'px '+font;c.textAlign=al;c.textBaseline='middle';if(st){c.lineWidth=Math.max(3,sz/5);c.strokeStyle=st;c.lineJoin='round';c.strokeText(t,x,y)}c.fillStyle=f;c.fillText(t,x,y)}
function star(x,y,r,f){path();for(let i=0;i<10;i++){const a=i*PI/5-PI/2,q=i%2?r*.45:r;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}c.closePath();paint(f,INK,1.5)}
function sky(a,b){const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(-80,-80,W+160,H+160)}
function fill(col){c.fillStyle=col;c.fillRect(-80,-80,W+160,H+160)}
function cloud(x,y,s,f='#fff'){ci(x,y,14*s,f);ci(x+16*s,y-7*s,18*s,f);ci(x+34*s,y,14*s,f);rr(x-8*s,y,50*s,12*s,6*s,f)}
function save(){c.save()}function restore(){c.restore()}
function at(x,y,s,fn,rot=0){c.save();c.translate(x,y);if(rot)c.rotate(rot);c.scale(s,s);fn();c.restore()}
const rad=d=>d*PI/180;
Object.assign(AK,{path,paint,rr,ci,el,pl,ln,tx,star,sky,fill,cloud,save,restore,at,rad});

/* ---------------- props ---------------- */
const D=AK.D={};
const ICON=AK.ICON={};
D.stache=function(){c.fillStyle=INK;path();c.moveTo(0,0);c.bezierCurveTo(-8,-6,-18,-2,-21,-6);c.bezierCurveTo(-22,4,-8,6,0,3);c.bezierCurveTo(8,6,22,4,21,-6);c.bezierCurveTo(18,-2,8,-6,0,0);c.fill()};
function drawProp(o){
  c.save();c.translate(o.x,o.y-(o.jy||0));c.rotate(o.rot||0);c.scale(o.s*(o.f||1)*(o.sx||1),o.s*(o.sy||1));c.globalAlpha=Math.max(0,Math.min(1,o.a));
  if(D[o.k])D[o.k](o);c.restore();
}
AK.drawIcon=function(canvas,k){
  const ic=ICON[k]||[1,0];const old=c;c=canvas.getContext('2d');c.setTransform(canvas.width/56,0,0,canvas.width/56,0,0);c.clearRect(0,0,56,56);
  c.translate(28,28+ic[1]*ic[0]*.9);c.scale(ic[0]*.95,ic[0]*.95);try{D[k]&&D[k]({icon:1})}catch(e){}c=old;
};

/* ---------------- stickmen ---------------- */
const POSE=AK.POSE={
  stand:{fa:[12,10],ba:[-12,-10],fl:[6,0],bl:[-6,0]},
  idle2:{fa:[14,14],ba:[-10,-14],fl:[8,0],bl:[-4,0]},
  hold:{fa:[70,30],ba:[60,35],fl:[6,0],bl:[-6,0]},
  point:{fa:[92,0],ba:[-15,-10],fl:[8,0],bl:[-8,0]},
  cheer:{fa:[160,15],ba:[-160,-15],fl:[14,0],bl:[-14,0]},
  scared:{fa:[130,60],ba:[-130,-60],fl:[22,0],bl:[-22,0]},
  think:{fa:[35,135],ba:[-10,15],fl:[5,0],bl:[-5,0]},
  sit:{fa:[55,30],ba:[45,30],fl:[88,-88],bl:[84,-84]},
  ride:{fa:[75,15],ba:[70,20],fl:[80,-70],bl:[76,-74]},
  throw:{fa:[170,-10],ba:[-50,-10],fl:[25,0],bl:[-25,0]},
  swing:{fa:[100,10],ba:[85,20],fl:[22,0],bl:[-22,0]},
  punch:{fa:[95,0],ba:[30,100],fl:[30,0],bl:[-25,0]},
  kick:{fa:[-40,40],ba:[60,40],fl:[95,0],bl:[-10,0]},
  dodge:{fa:[60,90],ba:[-60,-90],fl:[35,-40],bl:[-30,-40]},
  up:{fa:[165,5],ba:[150,5],fl:[6,0],bl:[-6,0]},
  hang:{fa:[175,0],ba:[170,0],fl:[10,10],bl:[-12,15]},
  climb:{fa:[160,10],ba:[120,40],fl:[60,-80],bl:[0,0]},
  sneak:{fa:[70,70],ba:[-25,90],fl:[45,-75],bl:[-15,-45]},
  kneel:{fa:[80,10],ba:[-20,20],fl:[85,-85],bl:[-5,-90]},
  cry:{fa:[45,135],ba:[35,135],fl:[6,0],bl:[-6,0]},
  shrug:{fa:[50,-100],ba:[-50,100],fl:[6,0],bl:[-6,0]},
  splat:{fa:[120,20],ba:[-110,-30],fl:[40,10],bl:[-35,-10]},
  lift:{fa:[175,-30],ba:[170,-30],fl:[18,0],bl:[-18,0]},
  salute:{fa:[150,-150],ba:[-8,-6],fl:[3,0],bl:[-3,0]},
  jump:{fa:[150,30],ba:[-140,-30],fl:[40,-80],bl:[-20,-40]},
  fall:{fa:[150,40],ba:[-150,-40],fl:[30,30],bl:[-40,30]},
  vib:{fa:[110,60],ba:[-110,-60],fl:[25,0],bl:[-25,0]},
  type:{fa:[80,60],ba:[70,65],fl:[88,-88],bl:[84,-84]},
  d1:{fa:[150,40],ba:[-30,-90],fl:[25,0],bl:[-30,20]},
  d2:{fa:[30,90],ba:[-150,-40],fl:[30,-20],bl:[-20,0]}
};
const KEYS=['fa','ba','fl','bl'];
function target(a){
  if(a.walk){const sp=a.walk,s=Math.sin(AK.now*.013*sp),run=sp>1.4;
    if(run)return{fa:[-s*55+20,-80],ba:[s*55+20,-80],fl:[s*45+10,Math.max(0,-s)*70+10],bl:[-s*45+10,Math.max(0,s)*70+10]};
    return{fa:[-s*30,20],ba:[s*30,20],fl:[s*30,Math.max(0,-s)*40+4],bl:[-s*30,Math.max(0,s)*40+4]}}
  if(a.pose==='dance')return POSE[Math.floor(AK.now/240)%2?'d1':'d2'];
  if(a.pose==='stand'&&a.idle&&Math.floor(AK.now/900+a.idle)%2)return POSE.idle2;
  return POSE[a.pose]||POSE.stand;
}
/* hand-drawn line boil: tiny offsets that change a few times a second */
function nz(i){const b=Math.floor(AK.now/120);const v=Math.sin(b*12.9898+i*78.233)*43758.5453;return (v-Math.floor(v))*2-1}
function wob(p,col,lw,seed=0){c.lineCap='round';c.lineJoin='round';path();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2){const x0=p[i-2],y0=p[i-1],x1=p[i],y1=p[i+1],dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy)||1,o=nz(seed+i)*Math.min(1.3,L*.06);c.quadraticCurveTo((x0+x1)/2-dy/L*o,(y0+y1)/2+dx/L*o,x1,y1)}c.strokeStyle=col;c.lineWidth=lw;c.stroke()}
function wobCircle(r,f,s,lw,seed=0){path();for(let i=0;i<=18;i++){const a=i/18*PI*2,q=r+nz(seed+i%18)*.35;i?c.lineTo(Math.cos(a)*q,Math.sin(a)*q):c.moveTo(Math.cos(a)*q,Math.sin(a)*q)}c.closePath();paint(f,s,lw)}
AK.wob=wob;
/* clean vector limbs: one smooth curve that passes through the knee or elbow, with a rounded end */
function limb(p,ang,l1,l2){const a1=rad(ang[0]),a2=rad(ang[0]+ang[1]);const k=[p[0]+Math.sin(a1)*l1,p[1]+Math.cos(a1)*l1];const e=[k[0]+Math.sin(a2)*l2,k[1]+Math.cos(a2)*l2];
  const cx=2*k[0]-(p[0]+e[0])/2,cy=2*k[1]-(p[1]+e[1])/2;c.lineCap='round';c.lineJoin='round';path();c.moveTo(p[0],p[1]);c.quadraticCurveTo(cx,cy,e[0],e[1]);c.stroke();
  const col=c.strokeStyle;path();c.arc(e[0],e[1],c.lineWidth*.62,0,PI*2);c.fillStyle=col;c.fill();return e}
function headShape(r,f,s,lw){path();c.arc(0,0,r,0,PI*2);c.fillStyle=f;c.fill();
  c.save();path();c.arc(0,0,r,0,PI*2);c.clip();path();c.arc(0,0,r+1,0,PI*2);c.arc(3.2,-3.4,r*.98,0,PI*2,true);c.fillStyle='rgba(40,30,70,.10)';c.fill('evenodd');
  el(4,-5.5,3,1.6,'rgba(255,255,255,.9)');c.restore();path();c.arc(0,0,r,0,PI*2);c.strokeStyle=s;c.lineWidth=lw;c.stroke()}
/* character looks: under (behind body), torso (over body), head (over head circle) */
const KIND=AK.KIND={
  bun:{under(a,g){if(!a.dis)rr(-16+g.lean*.5,g.hy-27,10,16,3,'#3a86ff',INK,2)},
       torso(a,g){if(a.dis)pl([g.sh[0]-6,g.sh[1]-1,g.sh[0]+7,g.sh[1]-1,9,g.hy+4,-8,g.hy+4],'#7a4b2a',INK,2);else if(a.suit)pl([g.sh[0]-6,g.sh[1]-1,g.sh[0]+7,g.sh[1]-1,9,g.hy+4,-8,g.hy+4],'#222',INK,2);else ln([g.nk[0]+2,g.nk[1]+3,g.nk[0]+3,g.nk[1]+14],'#e63946',3)},
       hair(a){if(!a.dis&&!a.mask)[[-9,-9],[-4,-12],[1,-13]].forEach(([x,y])=>ln([x,y+3,x-3,y-5],INK,3))},
       head(a){if(a.dis){ci(3,-3,3.8,null,INK,1.5);ci(10,-3,3.8,null,INK,1.5)}if(a.mask){rr(-12,-7,25,7,3,'#222');ci(4,-3.5,2,'#fff');ci(10,-3.5,2,'#fff')}if(a.shades)rr(0,-6,14,5,2,INK)}},
  gol:{torso(a,g){ci(g.lean*.5+4,g.hy-14,11,'#fff',INK,3)},
       head(a){path();c.arc(0,-2,12.5,PI*1.05,PI*1.95);c.closePath();paint('#2a9d48',INK,2);rr(-17,-5,9,4,2,'#2a9d48',INK,1.5);ci(3,-3,3.6,null,INK,1.3);ci(10,-3,3.6,null,INK,1.3)}},
  pri:{torso(a,g){if(a.vest)pl([g.sh[0]-5,g.sh[1],g.sh[0]+6,g.sh[1],6,g.hy+2,-6,g.hy+2],'#fff',INK,2);else pl([g.sh[0]-6,g.sh[1]-1,g.sh[0]+7,g.sh[1]-1,9,g.hy+4,-8,g.hy+4],'#7a4b2a',INK,2)},
       head(a){ci(3,-3,3.8,null,INK,1.5);ci(10,-3,3.8,null,INK,1.5);ln([-9,-8,-2,-12,6,-11],INK,1.5);ln([0,-9,6,-8],INK,2.2);ln([8,-8,13,-9],INK,2.2);at(7,4,.5,()=>D.stache())}},
  grd:{torso(a,g){pl([g.sh[0]-6,g.sh[1]-1,g.sh[0]+7,g.sh[1]-1,8,g.hy+3,-7,g.hy+3],a.col||'#c2a35a',INK,2)},
       head(a){path();c.arc(0,-3,12.5,PI,PI*2);c.closePath();paint(a.cap||'#8a6d2b',INK,2);rr(2,-6,15,4,2,'#3d3216',INK,1.5)}},
  tc:{head(a){path();c.arc(0,-3,12.5,PI,PI*2);c.closePath();paint('#1d3557',INK,2);rr(2,-6,14,4,2,'#1d3557',INK,1.5)}},
  stu:{head(a){ln([-8,-10,-2,-13,3,-11],INK,2.5)}},
  plain:{}
};
function drawMan(a){
  if(!a.att&&!a.noShadow&&a.a>.3&&!a.ghost)el(a.x,a.y+1,18*a.s,4.5*a.s,'rgba(0,0,0,.22)');
  const P=a.P,L=19,AR=15,AL=14,kd=KIND[a.kind]||KIND.plain;
  const ext=l=>L*Math.cos(rad(l[0]))+L*Math.cos(rad(l[0]+l[1]));
  let hy=-Math.max(ext(P.fl),ext(P.bl),6);
  if(a.walk)hy-=Math.abs(Math.sin(AK.now*.013*a.walk))*3;
  c.save();c.translate(a.x,a.y-(a.jy||0));c.rotate(a.rot||0);const MS=a.att?1:(AK.MANS||1.1);c.scale(a.s*MS*a.f*(a.sx||1),a.s*MS*(a.sy||1));c.globalAlpha=Math.max(0,Math.min(1,a.a));
  const lean=a.pose==='sneak'?8:(a.walk>1.4?9:0);
  const g={hy,lean,nk:[lean,hy-30],sh:[lean*.9,hy-26],hd:[lean+1,hy-45]};
  const body=a.soot?'#2a2a2a':(a.col2||INK),lw=4.4;
  c.lineCap='round';c.lineJoin='round';
  kd.under&&kd.under(a,g);
  c.strokeStyle=a.soot?'#333':'#2b2733';c.lineWidth=lw;
  limb([0,hy],P.bl,L,L,3);const bh=limb(g.sh,P.ba,AR,AL,7);
  if(a.hold2){c.save();c.translate(bh[0],bh[1]);c.scale(a.hold2S||.6,a.hold2S||.6);D[a.hold2]&&D[a.hold2]({});c.restore()}
  ln([0,hy,g.nk[0],g.nk[1]],body,lw);
  kd.torso&&kd.torso(a,g);
  c.strokeStyle=body;c.lineWidth=lw;
  limb([0,hy],P.fl,L,L,15);
  const hand=limb(g.sh,P.fa,AR,AL,19);
  c.save();c.translate(g.hd[0],g.hd[1]);c.scale(1.3,1.3);
  const hf=a.soot?'#3a3a3a':(a.red?'#ff8a8a':(a.skin||'#fff'));
  if(a.spiky){for(let i=-3;i<=3;i++){const an=-PI/2+i*.38;ln([Math.cos(an)*11,Math.sin(an)*11,Math.cos(an)*20,Math.sin(an)*20],INK,2.2)}}
  else kd.hair&&kd.hair(a);
  headShape(12,hf,INK,3.3);
  face(a.face,a);
  kd.head&&kd.head(a);
  if(a.tom)[[-5,-4,4],[6,4,3],[-2,6,2.5]].forEach(([x,y,r])=>ci(x,y,r,'#e63946'));
  if(a.dizzy)for(let i=0;i<3;i++){const an=AK.now/220+i*2.1;star(Math.cos(an)*17,-17+Math.sin(an)*4,4.5,'#ffd23f')}
  if(a.sweat&&Math.floor(AK.now/400)%2)el(-10,-6,2,3,'#7cc4ff',INK,1);
  c.restore();
  if(a.hold){c.save();c.translate(hand[0],hand[1]);c.scale(a.holdS||.6,a.holdS||.6);const dy=(AK.HOLDY[a.hold]||0);c.translate(0,dy);D[a.hold]&&D[a.hold](a.holdO||{});c.restore()}
  c.restore();
}
AK.HOLDY={};
function eye(x,y,r,px,py){el(x,y,r*.78,r*1.05,'#fff',INK,1.35);ci(x+px,y+py,r*.5,INK);ci(x+px+r*.18,y+py-r*.2,r*.15,'#fff')}
function brow(x,y,ang,w=2.8){c.save();c.translate(x,y);c.rotate(ang);path();c.moveTo(-w,.6);c.quadraticCurveTo(0,-1.2,w,.6);c.strokeStyle=INK;c.lineWidth=2.4;c.lineCap='round';c.stroke();c.restore()}
function closed(x,y,up){path();up?c.arc(x,y+1,2.4,PI,0):c.arc(x,y-1,2.4,0,PI);c.strokeStyle=INK;c.lineWidth=1.8;c.stroke()}
function face(f,a){
  c.lineCap='round';c.lineJoin='round';const e1=2.2,e2=8.8,ey=-3;
  const blink=((AK.now+(a.blinkO||0))%3400)<110;const lx=a.look||.6;
  switch(f){
  case 'dizzy':[e1,e2].forEach(x=>{ln([x-2.4,ey-2.4,x+2.4,ey+2.4],INK,1.8);ln([x-2.4,ey+2.4,x+2.4,ey-2.4],INK,1.8)});ln([1,6,3,5,5,7,7,5,9,6,11,5],INK,1.6);return;
  case 'sleep':closed(e1,ey,false);closed(e2,ey,false);el(6.5,6,1.6,1.3,INK);return;
  case 'shock':eye(e1,ey-.5,3.7,.4,0);eye(e2,ey-.5,3.7,.4,0);brow(e1,ey-6.5,-.15);brow(e2,ey-6.5,.15);el(6.5,6.5,2.6,3.4,INK);return;
  case 'angry':eye(e1,ey,3,.8,.6);eye(e2,ey,3,.8,.6);brow(e1+.4,ey-4,.5);brow(e2-.4,ey-4,-.5);path();c.arc(6.5,9.5,3.5,PI+.5,-.5);c.strokeStyle=INK;c.lineWidth=1.9;c.stroke();return;
  case 'happy':closed(e1,ey,true);closed(e2,ey,true);brow(e1,ey-5,-.1,2.2);brow(e2,ey-5,.1,2.2);path();c.arc(6.5,3.2,4.6,0,PI);c.closePath();paint(INK);el(6.5,6.2,2.2,1.2,'#ff6b81');return;
  case 'cry':eye(e1,ey,3,.3,.8);eye(e2,ey,3,.3,.8);brow(e1,ey-4.6,-.45);brow(e2,ey-4.6,.45);path();c.arc(6.5,9.5,3.4,PI+.3,-.3);c.strokeStyle=INK;c.lineWidth=1.8;c.stroke();const t=(AK.now/40)%10;ln([e1-1,ey+3,e1-1.5,ey+5+t],'#4cc9f0',1.8);ln([e2+1,ey+3,e2+1.5,ey+5+t],'#4cc9f0',1.8);return;
  case 'smug':eye(e1,ey,2.8,lx,.3);eye(e2,ey,2.8,lx,.3);ln([e1-2.6,ey-1,e1+2.6,ey-1.6],INK,1.8);ln([e2-2.6,ey-1.6,e2+2.6,ey-1],INK,1.8);brow(e2,ey-5.4,.35);ln([2,6,7,7,11,3.5],INK,1.8);return;
  case 'wink':closed(e1,ey,true);eye(e2,ey,3,.6,0);brow(e2,ey-5,.2);ln([2,5.5,7,7,11,3.5],INK,1.8);return;
  case 'crazy':eye(e1,ey,3,Math.sin(AK.now/40)*1.2,Math.cos(AK.now/40)*1.2);eye(e2,ey-1,4.2,Math.cos(AK.now/50)*1.5,Math.sin(AK.now/50)*1.5);path();c.arc(6.5,4,5,0,PI);c.closePath();paint(INK);return;
  case 'full':eye(e1,ey,2.8,.5,0);eye(e2,ey,2.8,.5,0);el(7,6.5,5,4,'#d9a62e',INK,1.5);return;
  case 'grit':eye(e1,ey,2.8,.9,.3);eye(e2,ey,2.8,.9,.3);brow(e1+.4,ey-3.8,.4);brow(e2-.4,ey-3.8,-.4);rr(2,4,9,4,1,'#fff',INK,1.4);ln([5,4,5,8],INK,1);ln([8,4,8,8],INK,1);return;
  }
  if(blink){ln([e1-2.4,ey,e1+2.4,ey],INK,1.8);ln([e2-2.4,ey,e2+2.4,ey],INK,1.8)}else{eye(e1,ey,3.3,lx,.3);eye(e2,ey,3.3,lx,.3)}
  brow(e1,ey-5,-.08,2.3);brow(e2,ey-5,.08,2.3);
  path();c.arc(6.5,3.5,3,.25,PI-.25);c.strokeStyle=INK;c.lineWidth=1.8;c.stroke();
}

/* ---------------- world ---------------- */
AK.now=0;
let tweens=[],waits=[],talk=null,shakeT=0,shakeA=0,flashA=0,flashC='#fff',realFreeze=0;
AK.things=[];AK.parts=[];AK.F={};AK.A={};AK.bg=null;AK.slowmo=1;AK.SPEED=1;AK.iris=0;
const cam=AK.cam={x:W/2,y:H/2,z:1};
const E=AK.E={lin:p=>p,io:p=>p<.5?2*p*p:1-(-2*p+2)**2/2,out:p=>1-(1-p)**3,in:p=>p*p*p,back:p=>{const s=1.7;return 1+(s+1)*(p-1)**3+s*(p-1)**2},
  bounce:p=>{const n=7.5625,d=2.75;if(p<1/d)return n*p*p;if(p<2/d){p-=1.5/d;return n*p*p+.75}if(p<2.5/d){p-=2.25/d;return n*p*p+.9375}p-=2.625/d;return n*p*p+.984375}};
AK.clearWorld=function(){AK.post=null;AK.things=[];AK.parts=[];tweens=[];waits=[];talk=null;shakeT=0;flashA=0;for(const k in AK.F)delete AK.F[k];for(const k in AK.A)delete AK.A[k];cam.x=W/2;cam.y=H/2;cam.z=1;AK.slowmo=1;stopVoice();showSub(null)};
const wait=AK.wait=ms=>new Promise(r=>waits.push({t:AK.now+ms,r}));
const tw=AK.tw=(o,to,ms=500,e=E.io)=>new Promise(r=>{const f={};for(const k in to)f[k]=o[k];tweens.push({o,f,to,ms,t0:AK.now,e,r})});
const anim=AK.anim=(ms,fn,e=E.lin)=>new Promise(r=>tweens.push({fn,ms,t0:AK.now,e,r}));
AK.man=function(id,o){const a=Object.assign({id,isMan:1,x:0,y:400,s:1,f:1,rot:0,a:1,pose:'stand',face:'ok',walk:0,kind:'plain',z:10,blinkO:Math.random()*3000,idle:Math.random(),hist:[]},o);a.P=JSON.parse(JSON.stringify(POSE[a.pose]||POSE.stand));AK.A[id]=a;AK.things.push(a);return a};
AK.prop=function(k,o){const p=Object.assign({k,x:0,y:0,s:1,f:1,rot:0,a:1,z:5},o);AK.things.push(p);if(o&&o.id)AK.A[o.id]=p;return p};
AK.rm=o=>{AK.things=AK.things.filter(x=>x!==o)};
AK.walkTo=async function(a,x,ms,sp=1){if(x!==a.x)a.f=x<a.x?-1:1;a.walk=sp;await tw(a,{x},ms,E.lin);a.walk=0};
AK.arc=(o,x,y,h,ms,e=E.lin)=>{const x0=o.x,y0=o.y;return anim(ms,p=>{o.x=x0+(x-x0)*p;o.y=y0+(y-y0)*p-Math.sin(PI*p)*h},e)};
AK.jitter=(o,ms,amt=3)=>{const x0=o.x;return anim(ms,p=>{o.x=p<1?x0+(Math.random()-.5)*amt*2:x0})};
AK.spin=(o,ms,turns=1)=>{const r0=o.rot||0;return anim(ms,p=>{o.rot=r0+p*turns*PI*2})};
AK.shake=(ms=400,a=6)=>{shakeT=AK.now+ms;shakeA=a};
AK.flash=(col='#fff',a=1)=>{flashC=col;flashA=a};
AK.freeze=(ms=90)=>{realFreeze=performance.now()+ms};
AK.camTo=(x,y,z,ms=600)=>tw(cam,{x,y,z},ms,E.io);
AK.headAt=a=>{const m=a.att?1:(AK.MANS||1.1);return [a.x+a.f*4*a.s*m,a.y-(a.jy||0)-82*a.s*m]};
AK.burst=(x,y,col,n=12,sp=3,g=.15)=>{for(let i=0;i<n;i++)AK.parts.push({t:'d',x,y,vx:(Math.random()-.5)*sp*2,vy:-Math.random()*sp*1.6,g,l:800,l0:800,r:2+Math.random()*3,col})};
AK.smoke=(x,y,n=6,col='rgba(225,225,235,.85)',sp=1)=>{for(let i=0;i<n;i++)AK.parts.push({t:'s',x:x+(Math.random()-.5)*14,y,vx:(Math.random()-.5)*sp,vy:-.4-Math.random()*.8,g:0,l:900,l0:900,r:6+Math.random()*6,col})};
AK.word=(x,y,s,col='#ffd23f',sz=28)=>{AK.parts.push({t:'w',x,y,vx:0,vy:-.15,g:0,l:1300,l0:1300,s,col,sz,rot:(Math.random()-.5)*.4})};
AK.notes=(x,y)=>{AK.parts.push({t:'n',x,y,vx:(Math.random()-.3)*.6,vy:-.6,g:0,l:1400,l0:1400})};
AK.boom=(x,y,s=1)=>{sfx('boom');AK.freeze(120);AK.shake(700,10*s);AK.flash('#fff3b0',.8);for(let i=0;i<16;i++){const a=i/16*PI*2;AK.parts.push({t:'s',x,y,vx:Math.cos(a)*3*s,vy:Math.sin(a)*3*s-1,g:0,l:900,l0:900,r:10*s,col:i%2?'rgba(255,159,28,.9)':'rgba(255,80,30,.9)'})}AK.smoke(x,y-10,12,'rgba(60,60,60,.7)',2)};
AK.impact=(x,y,w,col)=>{sfx('thud');AK.freeze(110);AK.shake(300,7);AK.flash('#fff',.55);for(let i=0;i<6;i++)AK.parts.push({t:'st',x,y,vx:Math.cos(i)*2.6,vy:Math.sin(i)*2.6-1,g:.08,l:700,l0:700});if(w)AK.word(x,y-40,w,col||'#ffd23f',32)};
AK.flop=async function(a,dir=1,dist=40){a.pose='splat';a.face='dizzy';a.walk=0;
  await Promise.all([anim(650,p=>{a.rot=dir*PI/2*E.bounce(p)}),tw(a,{x:a.x+dir*dist},650,E.out)]);a.dizzy=1;AK.smoke(a.x+dir*30,a.y,4)};
AK.land=async function(a){a.sy=.68;a.sx=1.3;await tw(a,{sy:1,sx:1},260,E.back)};
AK.hop=async function(a,x,y,h,ms){a.pose='jump';await AK.arc(a,x,y,h,ms);a.pose='stand';await AK.land(a)};
AK.grab=async function(by,who,dy=340){by.pose='lift';await tw(who,{y:dy},300,E.out);who.pose='splat'};

/* ---------------- settings ---------------- */
const S=AK.settings={voice:true,subs:true,sfx:.8,music:.35,timer:true};
try{Object.assign(S,JSON.parse(localStorage.getItem('aksion-sa-settings')||'{}'))}catch(e){}
AK.saveSettings=()=>{try{localStorage.setItem('aksion-sa-settings',JSON.stringify(S))}catch(e){}};

/* ---------------- voice + subtitles ---------------- */
const VO=AK.VO={nar:{n:'Narrator',c:'#ffd23f',p:.95,r:1}};
const synth=AK.synth=window.speechSynthesis||null;
let voice=null;
function pickVoice(){try{const v=synth.getVoices();voice=v.find(x=>/en[-_]IN/i.test(x.lang))||v.find(x=>/^en[-_](GB|US)/i.test(x.lang))||v.find(x=>/^en/i.test(x.lang))||v[0]||null}catch(e){voice=null}}
if(synth){pickVoice();try{synth.addEventListener('voiceschanged',pickVoice)}catch(e){synth.onvoiceschanged=pickVoice}}
function speak(who,txt){
  if(!S.voice||AK.muted||!synth)return null;
  try{const u=new SpeechSynthesisUtterance(txt);if(voice){u.voice=voice;u.lang=voice.lang}else u.lang='en-IN';u.pitch=VO[who].p;u.rate=VO[who].r;window.__u=u;synth.speak(u);return u}catch(e){return null}
}
AK.unlockVoice=function(line){AC();try{ac&&ac.resume()}catch(e){}if(synth&&S.voice&&!AK.muted){try{synth.cancel();const u=new SpeechSynthesisUtterance(line||' ');if(voice){u.voice=voice;u.lang=voice.lang}u.rate=1.05;window.__u=u;synth.speak(u)}catch(e){}}};
function stopVoice(){try{synth&&synth.cancel()}catch(e){}}
AK.stopVoice=stopVoice;
function showSub(who,txt){const s=$('sub');if(!who){s.hidden=true;return}$('who').textContent=VO[who].n;$('who').style.color=VO[who].c;$('say').textContent=txt;s.hidden=!S.subs}
AK.showSub=showSub;
AK.say=function(who,txt){
  return new Promise(r=>{
    const v=VO[who]||VO.nar,words=txt.split(/\s+/).length,est=Math.max(1200,words*330/v.r+400)/AK.SPEED;
    showSub(VO[who]?who:'nar',txt);
    const tk={r,end:AK.now+est,min:AK.now+300};talk=tk;
    const sp=AK.A[who];const busy=tweens.some(w=>w.ms<1e8&&w.o!==cam);
    if(AK.closeups!==false&&sp&&sp.isMan&&!sp.att&&!sp.walk&&sp.a>.5&&!busy&&!AK.frozen){const h=AK.headAt(sp);tk.cam={x:cam.x,y:cam.y,z:cam.z};cam.x=h[0]+sp.f*10;cam.y=h[1]+40;cam.z=Math.max(cam.z,1.75);cam._cut=tk}
    const u=speak(VO[who]?who:'nar',txt);
    if(u){tk.end=AK.now+est*2.6+3000;let started=false;u.onstart=()=>{started=true};u.onend=u.onerror=()=>{if(talk===tk)tk.end=Math.min(tk.end,AK.now+150)};
      setTimeout(()=>{if(talk===tk&&!started&&!(synth.speaking||synth.pending))tk.end=Math.min(tk.end,AK.now+est)},1500)}
  });
};
AK.skipLine=()=>{if(talk&&AK.now>talk.min){stopVoice();talk.end=AK.now}};
AK.talking=()=>!!talk;

/* ---------------- sound effects + music ---------------- */
let ac=null,sfxGain=null,musGain=null;
function AC(){if(!ac){try{ac=new(window.AudioContext||window.webkitAudioContext)();sfxGain=ac.createGain();musGain=ac.createGain();sfxGain.connect(ac.destination);musGain.connect(ac.destination);AK.applyVolumes()}catch(e){}}return ac}
AK.AC=AC;
AK.applyVolumes=()=>{if(!ac)return;sfxGain.gain.value=AK.muted?0:S.sfx;musGain.gain.value=AK.muted?0:S.music*.5};
function tone(f,d,type='square',f2=null,vol=.15,delay=0,out){const a=AC();if(!a)return;const t0=a.currentTime+delay;const o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t0);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t0+d);g.gain.setValueAtTime(vol,t0);g.gain.exponentialRampToValueAtTime(.001,t0+d);o.connect(g);g.connect(out||sfxGain);o.start(t0);o.stop(t0+d+.05)}
function noise(d,vol=.3,fq=800,delay=0){const a=AC();if(!a)return;const t0=a.currentTime+delay;const b=a.createBuffer(1,Math.ceil(a.sampleRate*d),a.sampleRate),ch=b.getChannelData(0);for(let i=0;i<ch.length;i++)ch[i]=Math.random()*2-1;const s=a.createBufferSource();s.buffer=b;const fl=a.createBiquadFilter();fl.type='lowpass';fl.frequency.value=fq;const g=a.createGain();g.gain.setValueAtTime(vol,t0);g.gain.exponentialRampToValueAtTime(.001,t0+d);s.connect(fl);fl.connect(g);g.connect(sfxGain);s.start(t0)}
const SFX=AK.SFX={
  click:()=>tone(700,.06,'square',null,.07),hover:()=>tone(1200,.03,'sine',null,.04),boing:()=>tone(160,.4,'sine',650,.28),slide:()=>tone(900,.5,'sine',300,.12),
  zap:()=>{tone(1300,.3,'sawtooth',80,.12);noise(.25,.15,3000)},boom:()=>{noise(.9,.5,500);tone(90,.6,'sine',30,.4)},
  clang:()=>{tone(820,.45,'triangle',780,.22);tone(1230,.45,'triangle',1190,.14)},thud:()=>{tone(130,.22,'sine',45,.5);noise(.12,.25,500)},
  whoosh:()=>noise(.45,.25,1800),pop:()=>tone(400,.08,'sine',950,.2),squeak:()=>tone(1800,.18,'square',2500,.07),
  slam:()=>{noise(.3,.5,700);tone(80,.3,'sine',40,.4)},click2:()=>{tone(2200,.03,'square',null,.08);tone(1800,.03,'square',null,.08,.06)},
  fail:()=>[392,370,349,262].forEach((f,i)=>tone(f,.3,'triangle',null,.16,i*.2)),win:()=>[523,659,784,1047,1319].forEach((f,i)=>tone(f,.25,'square',null,.08,i*.11)),
  vroom:()=>{tone(70,.9,'sawtooth',220,.09);noise(.9,.05,900)},skid:()=>noise(.6,.2,4000),whistle:()=>{tone(2900,.7,'square',2700,.06);tone(2950,.7,'square',2750,.05)},
  bark:()=>{tone(420,.08,'square',300,.12);tone(420,.08,'square',300,.12,.18)},moo:()=>tone(160,.9,'sawtooth',120,.1),
  sneeze:()=>{noise(.12,.15,1500);noise(.45,.45,3500,.15)},splat:()=>{noise(.25,.45,1200);tone(200,.2,'sine',60,.3)},
  magic:()=>[880,1175,1568].forEach((f,i)=>tone(f,.15,'sine',null,.1,i*.07)),bell:()=>{for(let i=0;i<10;i++)tone(1900+(i%2)*120,.1,'square',null,.06,i*.1)},
  crash:()=>{noise(.7,.45,2200);tone(300,.3,'square',90,.06)},drum:()=>{tone(120,.22,'sine',50,.5);noise(.07,.2,1400)},cymbal:()=>noise(1.2,.25,9000),
  jingle:()=>[2600,3100,2800].forEach((f,i)=>tone(f,.08,'triangle',null,.05,i*.06)),gulp:()=>[300,260,320].forEach((f,i)=>tone(f,.1,'sine',f*1.4,.15,i*.18)),
  train:()=>{tone(440,.7,'sawtooth',null,.05);tone(554,.7,'sawtooth',null,.05)},tick:()=>tone(1500,.03,'square',null,.05),zoom:()=>tone(200,.6,'sawtooth',1600,.08),
  creak:()=>tone(240,.6,'sawtooth',180,.05),alarm:()=>{for(let i=0;i<4;i++){tone(880,.18,'square',null,.06,i*.4);tone(620,.18,'square',null,.06,i*.4+.2)}},
  laser:()=>tone(2400,.25,'sawtooth',400,.07),beep:()=>tone(1000,.08,'square',null,.06),achieve:()=>[784,988,1175,1568].forEach((f,i)=>tone(f,.18,'triangle',null,.1,i*.08)),
  punch:()=>{noise(.12,.4,900);tone(160,.12,'square',70,.15)},heli:()=>{for(let i=0;i<8;i++)noise(.06,.15,600,i*.09)},glass:()=>{noise(.4,.3,6000);[2600,3100,2200].forEach((f,i)=>tone(f,.15,'sine',null,.06,i*.05))},
  swoosh:()=>tone(500,.25,'sine',1600,.08),honk:()=>{tone(400,.3,'square',null,.08);tone(500,.3,'square',null,.08)},dhol:()=>{tone(90,.25,'sine',45,.5);tone(180,.12,'square',90,.12,.12)},fizz:()=>noise(1,.08,5000),freeze:()=>{tone(1600,.08,'sine',400,.12);noise(.15,.12,3000)},splash:()=>noise(.5,.3,2600),bonk:()=>tone(500,.12,'square',200,.12),snore:()=>tone(85,.7,'sawtooth',55,.05)
};
const sfx=AK.sfx=n=>{try{if(!AK.muted&&SFX[n])SFX[n]()}catch(e){}};
/* tiny music loop: bass + arp, mood picks notes and tempo */
const MOODS={
  menu:{bpm:112,bass:[45,45,52,50],arp:[69,72,76,72,69,74,77,74]},
  calm:{bpm:96,bass:[48,48,53,55],arp:[72,76,79,76,74,77,81,77]},
  tense:{bpm:124,bass:[40,40,43,41],arp:[64,67,70,67,63,66,69,66]},
  chase:{bpm:150,bass:[45,48,50,52],arp:[69,72,74,76,74,72,69,67]},
  win:{bpm:120,bass:[48,53,55,48],arp:[72,76,79,84,79,76,72,79]}
};
let mood=null,step=0,nextT=0,musTimer=null;
const mtof=m=>440*Math.pow(2,(m-69)/12);
function musTick(){if(!ac||!mood||document.hidden)return;const M=MOODS[mood],sp=60/M.bpm/2;
  while(nextT<ac.currentTime+.2){const t=nextT-ac.currentTime;const bar=Math.floor(step/8)%4;
    if(step%4===0)tone(mtof(M.bass[bar]),sp*3.5,'triangle',null,.22,Math.max(0,t),musGain);
    if(step%2===0||mood==='chase')tone(mtof(M.arp[step%8]),sp*.9,'square',null,.05,Math.max(0,t),musGain);
    if(step%4===2&&mood!=='calm')(function(d){const a=ac,t0=a.currentTime+Math.max(0,d);const b=a.createBuffer(1,a.sampleRate*.05,a.sampleRate),ch=b.getChannelData(0);for(let i=0;i<ch.length;i++)ch[i]=Math.random()*2-1;const s=a.createBufferSource();s.buffer=b;const g=a.createGain();g.gain.setValueAtTime(.08,t0);g.gain.exponentialRampToValueAtTime(.001,t0+.05);s.connect(g);g.connect(musGain);s.start(t0)})(t);
    nextT+=sp;step++}}
AK.music=function(m){if(m===mood)return;mood=m;if(!AC())return;step=0;nextT=ac.currentTime+.05;if(!musTimer)musTimer=setInterval(musTick,90)};
AK.stopMusic=()=>{mood=null};

/* ---------------- loop ---------------- */
let last=performance.now();
function update(dt){
  const F=AK.F;
  for(let i=tweens.length-1;i>=0;i--){const w=tweens[i];const p=Math.min(1,(AK.now-w.t0)/Math.max(1,w.ms));const e=w.e(p);
    if(w.fn)w.fn(e);else for(const k in w.to)w.o[k]=w.f[k]+(w.to[k]-w.f[k])*e;
    if(p>=1){tweens.splice(i,1);w.r()}}
  for(let i=waits.length-1;i>=0;i--)if(AK.now>=waits[i].t){const w=waits[i];waits.splice(i,1);w.r()}
  if(talk&&AK.now>=talk.end){const tk=talk,r=talk.r;talk=null;showSub(null);if(tk.cam&&cam._cut===tk){Object.assign(cam,tk.cam);cam._cut=null}r()}
  if(F.speed)F.scroll=(F.scroll||0)+F.speed*dt;
  for(const o of AK.things){
    if(o.att){const p=o.att.to,cs=Math.cos(p.rot||0),sn=Math.sin(p.rot||0),dx=o.att.dx*(p.f||1),dy=o.att.dy;o.x=p.x+dx*cs-dy*sn;o.y=p.y-(p.jy||0)+dx*sn+dy*cs;o.rot=(p.rot||0)+(o.att.rot||0)}
    if(o.isMan){const T=target(o);for(const k of KEYS){o.P[k][0]+=(T[k][0]-o.P[k][0])*.32;o.P[k][1]+=(T[k][1]-o.P[k][1])*.32}
      const lx=o._lx??o.x,ly=o._ly??o.y,v=Math.hypot(o.x-lx,o.y-ly)/Math.max(1,dt);o._lx=o.x;o._ly=o.y;
      if(v>.45&&o.a>.5&&!o.att){o.hist.unshift({x:o.x,y:o.y,rot:o.rot,t:AK.now});if(Math.random()<.4)AK.parts.push({t:'l',x:o.x-(o.x-lx)*6,y:o.y-40-Math.random()*40,vx:0,vy:0,g:0,l:220,l0:220,dx:-(o.x-lx)*4,dy:-(o.y-ly)*4})}
      o.hist=o.hist.filter(h=>AK.now-h.t<110).slice(0,3)}
    if(o.zz&&AK.now>(o._z||0)){o._z=AK.now+800;const h=o.isMan?AK.headAt(o):[o.x+10,o.y];AK.parts.push({t:'z',x:h[0]+8,y:h[1]-10,vx:.25,vy:-.4,g:0,l:1500,l0:1500})}
    if(o.smoking&&AK.now>(o._s||0)){o._s=AK.now+260;const h=AK.headAt(o);AK.smoke(h[0],h[1]-12,1,'rgba(70,70,70,.6)')}
    if(o.exhaust&&AK.now>(o._e||0)){o._e=AK.now+70;AK.smoke(o.x-44*(o.f||1),o.y-12,1,'rgba(200,200,210,.7)',.5)}
  }
  const k=dt/16;
  for(let i=AK.parts.length-1;i>=0;i--){const p=AK.parts[i];p.x+=p.vx*k;p.y+=p.vy*k;p.vy+=p.g*k;p.l-=dt;if(p.l<=0)AK.parts.splice(i,1)}
  if(flashA>0)flashA=Math.max(0,flashA-dt/260);
}
AK.BG={};
function render(){
  c=main;c.setTransform(K,0,0,K,0,0);
  c.save();
  if(AK.now<shakeT)c.translate((Math.random()-.5)*shakeA*2,(Math.random()-.5)*shakeA*2);
  const z=Math.max(1,cam.z),hw=W/(2*z),hh=H/(2*z);
  const cx=Math.min(W-hw+60,Math.max(hw-60,cam.x)),cy=Math.min(H-hh+60,Math.max(hh-60,cam.y));
  c.translate(W/2,H/2);c.scale(z,z);c.translate(-cx,-cy);
  const B=AK.BG[AK.bg];if(B)B();else fill('#222');
  const list=AK.things.slice().sort((a,b)=>a.z-b.z);
  for(const o of list){
    if(o.hidden)continue;
    if(o.isMan){
      for(const h of o.hist){const s={x:o.x,y:o.y,rot:o.rot,a:o.a};o.x=h.x;o.y=h.y;o.rot=h.rot;o.a=o.a*.22*(1-(AK.now-h.t)/110);o.ghost=1;drawMan(o);o.ghost=0;Object.assign(o,s)}
      drawMan(o)}
    else drawProp(o);
  }
  for(const p of AK.parts){const a=Math.max(0,p.l/p.l0);c.globalAlpha=a;
    if(p.t==='d')ci(p.x,p.y,p.r,p.col);
    else if(p.t==='s')ci(p.x,p.y,p.r*(1.8-a),p.col);
    else if(p.t==='z')tx('Z',p.x,p.y,16,'#fff',INK);
    else if(p.t==='st')star(p.x,p.y,6,'#ffd23f');
    else if(p.t==='l')ln([p.x,p.y,p.x+p.dx,p.y+p.dy],'rgba(255,255,255,.9)',2);
    else if(p.t==='n'){c.save();c.translate(p.x,p.y);c.scale(.5,.5);el(-8,12,6,4.5,INK);el(10,8,6,4.5,INK);ln([-3,12,-3,-14,15,-18,15,8],INK,3);c.restore()}
    else if(p.t==='w'){const sc=Math.min(1,(p.l0-p.l)/100)*(1+.15*Math.max(0,1-(p.l0-p.l)/200));c.save();c.translate(p.x,p.y);c.rotate(p.rot);c.scale(sc,sc);tx(p.s,0,0,p.sz,p.col,'#000');c.restore()}
    c.globalAlpha=1}
  if(AK.post)AK.post();
  c.restore();
  {const g=c.createRadialGradient(W/2,H*.42,H*.3,W/2,H*.5,H*.85);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(10,0,30,.32)');c.fillStyle=g;c.fillRect(0,0,W,H);const t=c.createLinearGradient(0,0,0,H);t.addColorStop(0,'rgba(255,240,200,.08)');t.addColorStop(1,'rgba(0,0,0,.10)');c.fillStyle=t;c.fillRect(0,0,W,H)}
  const F=AK.F;
  if(F.choosing){const g=c.createRadialGradient(W/2,H/2,H*.25,W/2,H/2,H*.75);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.55)');c.fillStyle=g;c.fillRect(0,0,W,H)}
  if(F.alarm){c.fillStyle=`rgba(255,0,60,${.12+.12*Math.sin(AK.now/140)})`;c.fillRect(0,0,W,H)}
  if(F.night){c.fillStyle=`rgba(10,10,40,${F.night})`;c.fillRect(0,0,W,H)}
  if(flashA>0){c.globalAlpha=flashA;c.fillStyle=flashC;c.fillRect(0,0,W,H);c.globalAlpha=1}
  if(AK.iris>0){const r=Math.hypot(W,H)*.6*(1-AK.iris);c.fillStyle='#000';path();c.rect(0,0,W,H);c.arc(W/2,H/2-30,Math.max(0,r),0,PI*2,true);c.fill('evenodd')}
}
function frame(ts){let dt=Math.min(50,ts-last)*AK.SPEED*AK.slowmo;last=ts;if(ts<realFreeze||AK.paused||(AK.frozen&&performance.now()>(AK.thaw||0)))dt=0;AK.now+=dt;try{update(dt);render()}catch(e){console.error(e)}requestAnimationFrame(frame)}
requestAnimationFrame(frame);
/* iris uses real time so transitions do not depend on scene time */
AK.irisTo=function(v,ms=320){return new Promise(r=>{const v0=AK.iris,t0=performance.now();const st=()=>{const p=Math.min(1,(performance.now()-t0)/(ms/AK.SPEED));AK.iris=v0+(v-v0)*E.io(p);if(p<1)requestAnimationFrame(st);else r()};requestAnimationFrame(st)})};
})();
