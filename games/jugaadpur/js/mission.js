// The mission engine: steps written as plain async stories, talk, short films, checkpoints, retries and clean-up.
import {play,dur,hushVoice,prefetch} from './voice.js';
import * as THREE from '../lib/three.module.min.js';
import {G,settings,clamp,lerp,sat,damp,wrap,dist2,fmt,mmss,TAU,R} from './core.js';
import {cars,Car,SPEC} from './vehicles.js';
import {npcs,NPC,later,clearTimers,say as bub} from './npc.js';
import {Player,cam,snapCam} from './player.js';
import * as City from './city.js';
import * as FX from './fx.js';
import {sfx,speak,hush,A} from './audio.js';
import {W,herd,beast,setWanted,clearCops,roadPath,P as POL,clearAround,chase} from './world.js';
import {I} from './input.js';
import {fade,clearTips,resetTouch,waypoint} from './ui.js';
import {camera} from './render.js';
import {CAST,ensure,ready} from './people.js';
export const M={cur:null,c:null,seq:0};
let waiters=[],watchers=[];
const until=(run,fn)=>new Promise(res=>waiters.push({run,fn,res}));
export function tick(dt){for(let i=0;i<watchers.length;i++){const w=watchers[i];if(w.run!==M.seq||w.off){watchers.splice(i--,1);continue}try{if(w.fn(dt)===true){w.off=true}}catch(e){report(e)}}
  const L=waiters;waiters=[];for(const w of L){if(w.run!==M.seq)continue;let v=false;try{v=w.fn(dt)}catch(e){report(e);continue}if(v)w.res(v);else waiters.push(w)}
  if(G.sub){G.sub.age=(G.sub.age||0)+dt;G.sub.t-=dt;if(G.sub.t<=0){G.sub=null;G.talking=false}}}
const report=e=>{console.error(e);G.lastError=String(e&&e.stack||e)};
export const lineTime=t=>clamp(.95+t.length*.052,1.5,7);
// ---- what a mission step can use
export class Ctx{
  constructor(def,run){this.def=def;this.run=run;this.made=[];this.s={};this.actors={};this.retry=false}
  get p(){return G.player}
  until(fn){return until(this.run,fn)}
  wait(t){let k=t;return this.until(dt=>(k-=dt)<=0)}
  watch(fn){const w={run:this.run,fn,stage:this.stage};watchers.push(w);return()=>{w.off=true}}
  obj(t){G.objective=t||null}
  mark(pos,o={}){this.unmark();if(!pos)return;G.objPos={x:pos.x,z:pos.z,y:pos.y,i:o.i};if(o.ring!==0)this.ring=FX.marker(pos.x,City.groundAt(pos.x,pos.z,pos.y??3),pos.z,o.r||2.4,0xff3d7f,1.5)}
  unmark(){G.objPos=null;if(this.ring){this.ring.remove();this.ring=null}}
  follow(o){this.unmark();G.objPos=o;return o}
  meter(n,v,c){const m={n,v,c};(G.meters??=[]).push(m);return m}
  noMeters(){G.meters=[]}
  tip(t,d){G.tip(t,d)}
  fail(why){if(this.dead||this.run!==M.seq)return;this.dead=true;failNow(this,why)}
  npc(kind,x,z,o={}){const n=new NPC(kind,x,z,Object.assign({keep:true},o));this.made.push(n);if(o.as!==false)this.actors[o.as||kind]=n;return n}
  car(type,x,z,yaw=0,o={}){const c=new Car(type,x,z,yaw,o);c.keep=true;this.made.push(c);return c}
  item(kind,x,y,z){const i=FX.item(kind,x,y,z);this.made.push(i);return i}
  marker(x,z,r,c,h){const m=FX.marker(x,City.groundAt(x,z,3),z,r,c,h);this.made.push(m);return m}
  beast(k,x,z){const b=beast(k,x,z);b.keep=true;this.made.push(b);return b}
  add(o){this.made.push(o);return o}
  goons(pts,o={}){return pts.map((q,i)=>this.npc(q.k||(i%2?'goon2':'goon1'),q.x,q.z,{team:'goon',as:false,state:q.state||o.state||'fight',weapon:q.w||o.weapon||'fist',yaw:q.r,y:q.y,hp:q.hp||o.hp||60,...o,...q}))}
  // the friend from an earlier step, or a new one beside Aman after a retry
  ally(kind,o={}){let n=this.actors[kind];if(n&&!n.gone&&!n.dead)return Object.assign(n,o);const p=this.p;n=this.npc(kind,p.x-Math.sin(p.yaw)*1.6+1,p.z-Math.cos(p.yaw)*1.6,{team:'ally',state:'follow',y:p.y+.4});n.god=true;n.rideWith=true;Object.assign(n,o);return n}
  // get in as passenger at once
  seat(n,c,i=1){if(n.car)n.leave();n.enter(c,i)}
  put(x,z,yaw=0,y){const p=this.p;if(p.car)p.leave(true);p.stun=0;p.p.down=0;p.p.fall=0;p.p.act=null;p.act=null;p.x=x;p.z=z;p.p.y=City.groundAt(x,z,y??3);p.p.yaw=yaw;cam.yaw=yaw;cam.pitch=.15;cam.free=0;snapCam()}
  ride(c){const p=this.p;if(p.car&&p.car!==c)p.leave(true);if(p.car!==c)p.enter(c,true);cam.yaw=c.yaw;snapCam();return c}
  // make sure he has wheels: brings a vehicle beside him when none is near
  wheels(type='auto',x,z,yaw){const p=this.p;if(p.car&&!p.car.s.boat)return p.car;const c=this.car(type,x,z,yaw??0);return c}
  // leaves something to drive at the kerb when there is nothing close by
  transport(type='auto',r=26){const p=this.p;if(p.car&&!p.car.s.boat)return p.car;const n=p.nearCar(r);if(n&&!n.ai&&n.type!=='police')return n;let b=null,bd=1e9;for(const v of City.VX){for(const s of[-1,1]){const x=v+s*5,z=clamp(p.z,-262,232);const d=Math.hypot(x-p.x,z-p.z);if(d<bd&&!cars.some(c=>Math.hypot(c.x-x,c.z-z)<4.5)){bd=d;b=[x,z,s<0?0:Math.PI]}}}for(const v of City.HZ){if(v===-70&&p.x>-200&&p.x<210)continue;for(const s of[-1,1]){const z=v+s*5,x=clamp(p.x,-322,322);const d=Math.hypot(x-p.x,z-p.z);if(d<bd&&!cars.some(c=>Math.hypot(c.x-x,c.z-z)<4.5)){bd=d;b=[x,z,s<0?-Math.PI/2:Math.PI/2]}}}return this.car(type,b[0],b[1],b[2])}
  // ---- talk
  async say(who,text,o={}){const n=who==='aman'?this.p:this.actors[who];const vd=dur(o.voice||who,text),t=vd?Math.max(vd+.12,o.t||0):o.t||lineTime(text);G.sub={who:o.voice||who,text,t:t+.25,name:o.name};G.talking=true;const pp=n&&(n.p||n);const vo=speak(o.voice||who,text,t,play);if(pp){pp.talk=t*.9;pp.vo=vo&&vo.level?vo:null}let k=t;this.nextLine=false;await this.until(dt=>(k-=dt)<=0||this.nextLine);if(this.nextLine){hush();hushVoice()}G.sub=null;G.talking=false;if(pp)pp.talk=0;await this.wait(o.gap??.12)}
  async talk(L){for(const l of L)await this.say(l[0],l[1],l[2])}
  // talk that does not hold up the play
  chat(L){this.chatId=(this.chatId||0)+1;const id=this.chatId;(async()=>{for(const l of L){if(this.chatId!==id||this.dead||this.run!==M.seq)return;await this.say(l[0],l[1],l[2])}})();}
  hushChat(){this.chatId=(this.chatId||0)+1;hushVoice()}
  async phone(L,who){sfx('phone');await this.wait(1.1);const p=this.p,h=!p.car;if(h){p.p.play('phone')}this.chat(L);const id=this.chatId;this.until(()=>this.chatId!==id||!G.sub&&!G.talking&&G.time-(this._ph=G.sub?G.time:(this._ph||G.time))>.6).then(()=>{if(h&&p.p.act==='phone')p.p.play(null)})}
  // ---- short films
  async scene(fn,o={}){const p=this.p;this.hushChat();if(p.car&&!o.car){p.car.brk=1}const run=this.run;resetTouch();G.mode='scene';G.sceneT=0;G.canSkip=o.skip!==false;p.freeze=true;p.p.aim=0;p.p.guard=0;p.p.crouch=0;const was=G.noCops;G.noCops=true;let fin=false;const sc=new Film(this);G.sceneTap=()=>{this.nextLine=true};const skip=new Promise(r=>{G.skipScene=()=>{sc.skipped=true;r('skip')}});
    const body=(async()=>{await fn(sc)})();let res=await Promise.race([body,skip]);if(res==='skip'){// stop the film and set the end state
      this.run=-1;const keep=waiters;waiters=waiters.filter(w=>w.run!==run||w.keep);hush();G.sub=null;G.talking=false;this.run=run}
    if(this.run!==M.seq)return;o.end&&o.end(sc);cam.fix=null;p.freeze=false;p.p.play(null);p.act=null;if(o.yaw!=null){p.p.yaw=o.yaw}cam.yaw=o.cam??p.p.yaw;cam.pitch=.15;snapCam();G.mode='play';G.sub=null;G.talking=false;G.noCops=was;G.canSkip=false;I.hit={};if(fade.to>0)fade.to=0}
  async fadeOut(k=3){fade.k=k;fade.to=1;await this.until(()=>fade.v>.98)}
  fadeIn(k=2.5){fade.k=k;fade.to=0}
  // ---- common jobs. Each waits until it is done.
  async goto(pos,o={}){const r=o.r||3;if(o.text)this.obj(o.text);this.mark(pos,{r:Math.max(1.6,r*.8),i:o.i});const p=this.p;let warn=0;G.needFoot=!!o.foot;await this.until(dt=>{const c=p.car;const d=Math.hypot((c||p).x-pos.x,(c||p).z-pos.z);if(o.each)o.each(dt,d);if(o.foot&&c){if(d<r+3&&warn<=0){warn=6;this.tip('Gaadi se utar ke aao.')}warn-=dt;return false}if(o.car&&(!c||(typeof o.car==='string'&&c.type!==o.car)||(typeof o.car==='object'&&c!==o.car))){return false}if(pos.y!=null&&Math.abs((c||p).y-pos.y)>2.2)return false;if(d<r+(c?1.6:0)&&(!o.stop||(c?c.speed<2.5:true))&&p.stun<=0&&!p.air)return!G.wanted||!o.clean||(warn<=0&&(this.tip('Pehle police se peecha chhudao!'),warn=6),warn-=dt,false);return false});G.needFoot=false;G.noMap=false;this.unmark();if(!o.quiet)sfx('pick');if(o.brake&&p.car){p.car.vx*=.3;p.car.vz*=.3}}
  async getIn(c,text){this.obj(text||'Gaadi mein baitho');this.follow(c);await this.until(()=>c.dead?(this.fail('Gaadi hi barbaad kar di!'),false):this.p.car===c);G.objPos=null}
  // hold on to a vehicle: leaving it asks to return, losing it fails
  keepCar(c,why='Gaadi toot gayi!'){return this.watch(()=>{if(c.dead){this.fail(why);return true}})}
  async clear(list,text){if(text)this.obj(text);const alive=()=>list.filter(n=>!n.dead&&!n.gone);await this.until(()=>{const a=alive();if(a.length){let b=a[0],bd=1e9;for(const n of a){const d=dist2(n,this.p);if(d<bd){bd=d;b=n}}G.objPos=bd>22?b:null;G.count=list.length>1?`${list.length-a.length} / ${list.length}`:null}return!a.length});G.objPos=null;G.count=null}
  async lose(text='Police se peecha chhudao'){if(!G.wanted)return;this.obj(text);this.unmark();let t=0;await this.until(dt=>{t+=dt;if(t>70&&G.wanted){t=50;setWanted(G.wanted-1);G.toast('Police chai break pe gayi. Ek beacon kam!')}return!G.wanted})}
  async act(pos,label,o={}){let ok=false;if(o.text)this.obj(o.text);this.mark(pos,{r:1.6});const h=G.addPrompt({x:pos.x,z:pos.z,y:pos.y,r:o.r||2.6,t:label,i:o.i,foot:o.foot!==false,fn:()=>{ok=true}});this.made.push(h);await this.until(dt=>{o.each&&o.each(dt);return ok});h.remove();this.unmark();if(o.anim){this.p.p.play(o.anim);this.p.freeze=true;await this.wait(o.dur||1.4);this.p.freeze=false;this.p.p.play(null)}}
  timer(t,why='Time khatam!'){G.timer=t;this._tm&&this._tm();let last=99;this._tm=this.watch(dt=>{if(G.timer==null)return true;if(G.mode!=='play')return;G.timer-=dt;const s=Math.ceil(G.timer);if(s<10&&s!==last){last=s;sfx('tick')}if(G.timer<=0){G.timer=null;this.fail(why);return true}})}
  noTimer(){G.timer=null;this._tm&&this._tm()}
  wanted(n,max=5){G.maxStars=max;setWanted(n)}
  music(n){G.mood=n}
  // drive a vehicle along points. returns a handle with .done
  drive(c,pts,o={}){const h={i:0,done:false,v:o.v||12};c.ai=null;c.sleep=false;if(!c.driver)c.driver={kind:o.driver||'tee'};c.missionAI=h;h.pts=pts;let stuck=0,rev=0;h.stop=this.watch(dt=>{if(h.off||c.gone||c.dead)return true;let t=pts[h.i];const la=clamp(c.speed*.75,5,16);while(h.i<pts.length-1&&(Math.hypot(t.x-c.x,t.z-c.z)<la||((pts[h.i+1].x-t.x)*(c.x-t.x)+(pts[h.i+1].z-t.z)*(c.z-t.z)>0&&Math.hypot(t.x-c.x,t.z-c.z)<la*1.8))){h.i++;t=pts[h.i];o.onPoint&&o.onPoint(h.i)}const d=Math.hypot(t.x-c.x,t.z-c.z);if(h.i>=pts.length-1&&d<(o.end||7)){if(o.loop){h.i=0}else{h.done=true;c.thr=0;c.brk=1;c.inS=0;if(c.speed<.5||o.go)return true;return}}
      if(h.pause){c.thr=0;c.brk=1;return}const er=wrap(Math.atan2(t.x-c.x,t.z-c.z)-c.yaw);let v=typeof h.v==='function'?h.v(c):h.v;const nx=pts[h.i+1];if(nx&&d<c.speed*1.5){const tn=Math.abs(wrap(Math.atan2(nx.x-t.x,nx.z-t.z)-c.yaw));if(tn>.6)v=Math.min(v,o.corner||11)}if(Math.abs(er)>.45)v=Math.min(v,o.corner||10);if(Math.abs(er)>1.1)v=Math.min(v,6);c.inS=clamp(er*2.3,-1,1);const f=c.fwd;
      // go round things in the way
      if(!o.ram){const s=Math.sin(c.yaw),k=Math.cos(c.yaw);for(const q of cars){if(q===c)continue;const ex=q.x-c.x,ez=q.z-c.z,fw=ex*s+ez*k,l=ex*k-ez*s;if(fw>0&&fw<8+c.speed*.9&&Math.abs(l)<q.s.hw+c.s.hw+.7&&Math.abs(q.y-c.y)<2){const rel=c.speed-(q.vx*s+q.vz*k);if(rel>1){c.inS=clamp(c.inS+(l>0?-1:1)*(1-fw/(9+c.speed))*1.5,-1,1)}}}}
      if(rev>0){rev-=dt;c.thr=-1;c.brk=0;c.inS*=-1;return}c.thr=v>f?clamp((v-f)*.5,.15,1):0;c.brk=v<f-1.5?clamp((f-v)*.12,.05,1):0;if(c.thr>.1&&Math.abs(f)<.8){stuck+=dt;if(stuck>1.3){stuck=0;h.jams=(h.jams||0)+1;const pd=dist2(c,this.p);if(h.jams>1&&pd>45||h.jams>3){c.x=t.x;c.z=t.z;c.y=City.groundAt(c.x,c.z,c.y+1);c.yaw=nx?Math.atan2(nx.x-t.x,nx.z-t.z):c.yaw;c.vx=c.vz=0;h.jams=0}else rev=1}}else stuck=Math.max(0,stuck-dt*.3)});return h}
  // points down the left lane between street corners given as [i,j]
  lane(nodes,o={}){const off=o.off??3.1,out=[];const N=nodes.map(([i,j])=>({x:City.VX[i]??i,z:City.HZ[j]??j}));for(let k=0;k<N.length;k++){const a=N[k-1],b=N[k],c=N[k+1];const d1=a&&norm(b.x-a.x,b.z-a.z),d2=c&&norm(c.x-b.x,c.z-b.z);const l=d=>({x:d.z*off,z:-d.x*off});if(d1&&d2){const p1=l(d1),p2=l(d2);out.push({x:b.x+(Math.abs(d1.x)>.5&&Math.abs(d2.x)>.5?p1.x:p1.x+p2.x),z:b.z+(Math.abs(d1.x)>.5?(Math.abs(d2.x)>.5?p1.z:p1.z+p2.z):(Math.abs(d2.x)>.5?p2.z+p1.z:p1.z))})}else{const p=l(d1||d2);out.push({x:b.x+p.x,z:b.z+p.z})}}return out}
}
const norm=(x,z)=>{const l=Math.hypot(x,z)||1;return{x:x/l,z:z/l}};
// ---- a small film director
export class Film{constructor(c){this.c=c}get p(){return G.player}
  cam(x,y,z,tx,ty,tz,o={}){cam.fix={x,y,z,tx,ty,tz,snap:o.snap!==false,k:o.k||1.2,fov:o.fov||48}}
  glide(x,y,z,tx,ty,tz,k=.6,fov){cam.fix={x,y,z,tx,ty,tz,snap:false,k,fov:fov||48}}
  head(n){const p=n.p||n;return{x:p.x,y:p.y+(p.seat?.75:(p.headY||1.5)+.08)*p.sc,z:p.z,yaw:p.yaw}}
  // a clear view of one person from the front, a little to one side
  shot(n,o={}){const h=this.head(n),D=o.d||1.75;let best=null,bs=-1;for(const s of[o.side??.5,-(o.side??.5),.9,-.9,.15,1.5,-1.5]){const a=h.yaw+s,x=h.x+Math.sin(a)*D,z=h.z+Math.cos(a)*D,t=City.ray(h.x,h.y,h.z,x,h.y+.05,z);let sc=t-Math.abs(Math.abs(s)-.5)*.25;for(const q of[...npcs.map(v=>v.p),G.player.p]){if(q===(n.p||n)||!q.visible)continue;const ex=q.x-x,ez=q.z-z;const d=Math.hypot(ex,ez);if(d<.75)sc-=.8;const tt=((q.x-x)*(h.x-x)+(q.z-z)*(h.z-z))/(D*D);if(tt>.1&&tt<.85){const px=x+(h.x-x)*tt-q.x,pz=z+(h.z-z)*tt-q.z;if(Math.hypot(px,pz)<.42)sc-=.7}}if(sc>bs){bs=sc;best=[x,z]}}const[x,z]=best;const lift=o.up??.06;this.cam(x,h.y+lift,z,h.x,h.y-.10-(o.low||0),h.z,{fov:o.fov||40});cam.fix.k=.35;this.last=n}
  wide(a,b,o={}){const A0=this.head(a),B0=this.head(b||a),mx=(A0.x+B0.x)/2,mz=(A0.z+B0.z)/2,my=Math.min(A0.y,B0.y)-.25;const ax=Math.atan2(B0.x-A0.x,B0.z-A0.z)+Math.PI/2;let best=null,bs=-1;for(const q of[0,Math.PI,.5,-.5,Math.PI+.5,Math.PI-.5]){const t=City.ray(mx,my+.3,mz,mx+Math.sin(ax+q)*(o.d||3.6),my+.6,mz+Math.cos(ax+q)*(o.d||3.6));if(t>bs+.02){bs=t;best=ax+q}}const D=(o.d||3.6)*Math.min(1,bs*.95);this.cam(mx+Math.sin(best)*D,my+(o.h??.45),mz+Math.cos(best)*D,mx,my,mz,{fov:o.fov||48})}
  face(a,b){const p=a.p||a,q=b.p||b;p.yaw=Math.atan2(q.x-p.x,q.z-p.z)}
  at(n,x,z,yaw){const p=n.p||n;p.x=x;p.z=z;p.y=City.groundAt(x,z,p.y+1.2);if(yaw!=null)p.yaw=yaw;p.speed=0}
  // each line gets its own shot of the speaker, with a wide view now and then
  async talk(L){let k=0,prev=null;for(const l of L){const n=l[0]==='aman'?G.player:this.c.actors[l[0]];const o=l[2]||{};if(o.do)o.do(this);const pn=n&&(n.p||n);if(pn&&o.act)pn.play(o.act);else if(pn&&!pn.act&&!o.still)pn.play('talk'),pn._t=1;if(n&&!o.keep){if(o.wide&&prev)this.wide(prev,n);else if(prev!==n||k>2){this.shot(n,{side:(k%2?-.45:.45),d:o.d,low:o.low});k=0}}k++;await this.c.say(l[0],l[1],o);if(pn&&(pn._t||o.act)&&!o.hold){pn.play(null);pn._t=0}prev=n||prev}}
  wait(t){return this.c.wait(t)}
}
// ================= running a mission
const sleep=()=>{};
export function start(def,from=0,o={}){if(M.cur)cleanup();M.seq++;const run=M.seq;M.cur=def;const c=new Ctx(def,run);M.c=c;G.mission=def;clearTips();G.noCops=true;setWanted(0);G.maxStars=5;G.mood=null;waypoint.on=false;G.easy=1;def.t0=G.time;def.deaths=o.deaths||0;W.density=1;W.peds=1;runStages(def,c,from,o)}
export const castOf=def=>def._cast??=(()=>{const t=def.stages.map(String).join('\n')+(def.who?`'${def.who}'`:'')+(/setDadi/.test(String(def.stages))?"'dadi'":'')+(/setIra/.test(String(def.stages))?"'ira'":'');return CAST.filter(k=>t.includes(`'${k}'`))})();
async function runStages(def,c,from,o){const run=c.run;try{const need=castOf(def).filter(k=>!ready(k));if(need.length){const p=G.player,f=p.freeze;p.freeze=true;await Promise.race([ensure(need),new Promise(r=>setTimeout(r,7000))]);if(run!==M.seq)return;p.freeze=f}else ensure(castOf(def));if(from===0&&!o.quiet){sfx('good');G.showCard(def.title,def.side?'Side mission':'Mission '+def.no,3)}
    for(let i=from;i<def.stages.length;i++){if(run!==M.seq)return;c.stage=i;const p=G.player;M.check={i,x:p.x,z:p.z,y:p.y,yaw:p.car?p.car.yaw:p.p.yaw,car:p.car&&!p.car.ai?{t:p.car.type,c:p.car.color,hp:Math.max(p.car.hp,p.car.s.hp*.7)}:null,w:p.weapon,hp:Math.max(70,p.hp),armor:p.armor,ammo:JSON.stringify(G.save.ammo),s:{...c.s}};c.retry=o.retry&&i===from;c.hushOK=true;await def.stages[i](c);if(run!==M.seq||c.dead)return;c.retry=false}
    finish(def,c)}catch(e){if(run===M.seq){report(e);c.fail('Kuch gadbad ho gayi. Phir se try karo.')}}}
export function cleanup(){const c=M.c;M.seq++;if(c){c.unmark();for(const m of c.made){try{if(m instanceof Car){if(m===G.player.car||m.stay&&!m.dead){m.keep=false;m.missionAI=null}else m.remove()}else m.remove&&m.remove()}catch(e){report(e)}}c.made=[]}
  waiters=[];watchers=[];clearTimers();G.objective=null;G.objPos=null;G.timer=null;G.meters=[];G.count=null;G.overlay=null;G.btnSet=null;G.btnKeep=false;G.tap=null;G.tapPass=false;G.targets=[];G.auto=null;G.autoYaw=null;G.camYaw=null;G.camOff=0;G.needFoot=false;G.blockPark=null;G.noExit=G.noEnter=G.noTouch=G.hudOff=G.quietGuns=G.noTrain=false;G.combo=null;G.dance=false;G.droneSnd=0;G.noCops=false;G.maxStars=5;G.mood=null;G.mission=null;G.sub=null;G.talking=false;G.blipFn=null;G.onAlert=G.onBlast=G.onHurt=G.onDown=G.onCarHit=null;G.noLockPause=false;G.easy=1;G.gps=true;W.noTraffic=W.noPeds=W.noAnimals=false;W.density=W.peds=1;cam.fix=null;const p=G.player;if(p){p.freeze=false;p.act=null;p.god=false;if(p.mount){p.mount=null;p.p.pitch=p.p.roll=0;p.p.y=City.groundAt(p.x,p.z,p.y)}if(!p.car&&!p.dead)p.p.play(null)}G.skipScene=null;G.canSkip=false;if(G.mode==='scene')G.mode='play';M.cur=null;M.c=null;hush();G.stopWeather=null}
function finish(def,c){if(def.job){const b=c.bonus||0,rows=[...(c.done2!=null?[['Kamaai',fmt(c.done2)]]:b?[['Kamaai',fmt(b)]]:[]),...(c.score||[])];cleanup();G.addMoney(b,true);G._jobEnd=G.time;G.doSave&&G.doSave();G.showResult({ok:true,title:'Shabash!',sub:def.title,rows,btns:[['Theek hai',()=>G.closeResult()]]});return}const S=G.save,first=!(def.side?S.sides:S.done)[def.id];(def.side?S.sides:S.done)[def.id]=(first?0:(def.side?S.sides:S.done)[def.id])+1;const pay=Math.round(def.pay*(first?1:.35))+(c.bonus||0);const rows=[['Kamaai',fmt(pay)]];if(c.score)rows.push(...c.score);rows.push(['Samay',mmss(G.time-def.t0)]);cleanup();G.noCops=false;setWanted(0);G.addMoney(pay,true);const g=first&&def.give?def.give():null;if(g)rows.push(['Mila',g]);sfx('good');A.buzz(60);G.stats.missions++;G.doSave&&G.doSave();G.after=first&&typeof def.after==='function'?def.after:null;G.showResult({ok:true,title:def.side?'Kaam ho gaya!':'Mission poora!',sub:def.win||def.title,rows,btns:[['Chalo aage',()=>{G.closeResult();const a=G.after;G.after=null;a&&a()}]]})}
export function failNow(c,why){const def=c.def,chk=M.check;sfx('bad');hush();def.deaths=(def.deaths||0)+1;const d=def.deaths;G.mode==='scene'&&(G.mode='play');G.objective=null;G.timer=null;const p=G.player;p.freeze=true;watchers=[];waiters=[];G.failed=true;G.showResult({ok:false,title:p.dead?'Hogaya kalyaan!':'Mission fail!',sub:why,rows:[],btns:[['Yahin se phir',()=>retry(def,chk,d)],['Chhod do',()=>quit()]]})}
export function quit(){const dead=G.player.dead;cleanup();setWanted(0);G.closeResult();G.failed=false;G.revive(dead)}
export function retry(def,chk,deaths){cleanup();setWanted(0);G.failed=false;const p=G.player;if(p.car)p.leave(true);G.revivePlayer();p.x=chk.x;p.z=chk.z;p.p.y=City.groundAt(chk.x,chk.z,chk.y+.6);p.p.yaw=chk.yaw;p.hp=chk.hp;p.armor=chk.armor;G.save.ammo=JSON.parse(chk.ammo);for(const k in G.save.ammo){const a=G.save.ammo[k];if(a&&a.r!=null&&k!=='bomb')a.r=Math.max(a.r,k==='smg'?90:40)}p.equip(chk.w,true);clearAround(chk.x,chk.z,30);if(chk.car){const c=new Car(chk.car.t,chk.x,chk.z,chk.yaw,{color:chk.car.c,y:chk.y+.6});c.hp=chk.car.hp;p.enter(c,true);p.lastCar=c}cam.yaw=chk.yaw;cam.pitch=.15;snapCam();G.closeResult();fade.v=1;fade.to=0;fade.k=2;start(def,chk.i,{retry:true,quiet:true,deaths});G.easy=deaths>2?.6:deaths>1?.8:1;for(const k in chk.s)if(typeof chk.s[k]!=="object")M.c.s[k]=chk.s[k]}
