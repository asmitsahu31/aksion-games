// Start-up, the frame loop, and keeping the picture smooth.
import {G,settings,saveSettings,isTouch,clamp,damp,TAU,R} from './core.js';
import * as Rn from './render.js';
import * as City from './city.js';
import * as Ppl from './people.js';
import * as Veh from './vehicles.js';
import * as Npc from './npc.js';
import * as World from './world.js';
import * as FX from './fx.js';
import * as Grass from './grass.js';
import * as UI from './ui.js';
import * as In from './input.js';
import * as Pl from './player.js';
import * as Aud from './audio.js';
import * as Game from './game.js';
import * as Mis from './mission.js';
import {CREDITS} from './story.js';
import {loadVoice,prefetch} from './voice.js';
const $=id=>document.getElementById(id),gl=$('gl'),hud=$('hud'),wrapEl=$('wrap');
const setLoad=(k,t)=>{const b=$('lb'),l=$('lt');if(b)b.style.width=Math.round(k*100)+'%';if(l&&t)l.textContent=t};
export const errText=e=>String(e&&e.message||e);
function fatal(e){console.error(e);const l=$('load');if(l){l.style.display='flex';l.style.opacity=1}const t=$('lt');if(t)t.textContent=/webgl/i.test(errText(e))?'Is device pe 3D (WebGL 2) nahi chal raha. Chrome update karke dekho.':'Kuch gadbad: '+errText(e)}
function layout(){const w=window.innerWidth,h=window.innerHeight,S=settings.screen;G.touchDev=isTouch;// the picked shape wins over how the phone is held
  const rot=isTouch||S==='land'?(S==='land'&&h>w?1:S==='port'&&w>h&&isTouch?-1:0):0;G.rot=rot;const box=!rot&&S==='port'&&w>h;const W=rot?h:box?Math.round(Math.min(w,h*.6)):w,H=rot?w:h;if(wrapEl){wrapEl.style.width=W+'px';wrapEl.style.height=H+'px';wrapEl.style.transform=rot===1?`translate(${w}px,0) rotate(90deg)`:rot===-1?`translate(0,${h}px) rotate(-90deg)`:box?`translate(${Math.round((w-W)/2)}px,0)`:'none'}const cs=(typeof getComputedStyle==='function'&&$('safe'))?getComputedStyle($('safe')):null;const n=k=>cs?parseFloat(cs[k])||0:0;let s={l:n('paddingLeft'),r:n('paddingRight'),t:n('paddingTop'),b:n('paddingBottom')};if(rot===1)s={l:s.t,r:s.b,t:s.r,b:s.l};else if(rot===-1)s={l:s.b,r:s.t,t:s.l,b:s.r};Rn.resize(W,H);UI.resize(W,H,s)}
G.relayout=layout;
// Landscape, Portrait or as the phone is held. Where the browser allows it the phone itself is locked too, else the page turns.
G.setScreen=v=>{settings.screen=v;saveSettings();layout();try{const so=window.screen&&window.screen.orientation,el=document.documentElement;if(!isTouch||!so||!so.lock)return;if(v==='auto'){so.unlock&&so.unlock();return}const go=()=>{try{const p=so.lock(v==='land'?'landscape':'portrait');p&&p.then&&p.then(()=>layout(),()=>{})}catch(e){}};if(!document.fullscreenElement&&el.requestFullscreen&&document.fullscreenEnabled){const f=el.requestFullscreen({navigationUI:'hide'});f&&f.then&&f.then(go,()=>{})}else go()}catch(e){}};
export async function boot(){try{setLoad(.02,'Sheher jaag raha hai...');Rn.init(gl);UI.init(hud);layout();const fonts=document.fonts;if(fonts&&fonts.load)Promise.all(['700 20px Khand','500 20px "Baloo 2"','400 20px "Yatra One"'].map(f=>fonts.load(f))).catch(()=>{});
  let a=0,b=0,c=0;const up=t=>setLoad(.05+.75*(a*.35+b*.4+c*.25),t);await Promise.all([Rn.loadCity(k=>{a=k;up('Imaaratein khadi ho rahi hain...')}),Ppl.loadPeople(['aman','lungi','kurta','tee','office','salwar','saree1','kid'],k=>{b=k;up('Log chai pee ke aa rahe hain...')}).then(()=>Ppl.loadAnimals()),Veh.loadVehicles(k=>{c=k;up('Autowala meter se chalne ko maan raha hai...')}),loadVoice(),Rn.loadImg('assets/tex/faces.webp').then(UI.setFaces).catch(()=>{})]);
  setLoad(.86,'Gaay road pe baith rahi hai...');await new Promise(r=>setTimeout(r,20));Rn.buildCity();Grass.init();Ppl.initBlobs();FX.init();World.init();UI.buildMap();G.collide=h=>Veh.collide(h,Game.bump);G.creditLines=CREDITS;if(!Game.loadSave())Game.newSave();setLoad(.95,'Bas ho gaya...');await new Promise(r=>setTimeout(r,20));Game.enterWorld();Game.setup();Game.refreshGivers();In.init(hud,UI);
  window.addEventListener('resize',()=>{layout()});window.addEventListener('orientationchange',()=>setTimeout(layout,250));document.addEventListener('visibilitychange',()=>{if(document.hidden){if(G.mode==='play')G.open('pause');G.doSave();Aud.A.suspend(true)}else Aud.A.suspend(false)});window.addEventListener('pagehide',()=>G.doSave());
  gl.addEventListener('webglcontextlost',e=>{e.preventDefault();G.lost=true;const l=$('load');if(l){l.style.display='flex';l.style.opacity=1}setLoad(1,'Phone ki memory bhar gayi thi. Page dobara kholo, tumhara khel save hai.');G.doSave()});
  menuCam();G.mode='menu';setTimeout(()=>Ppl.ensure(['cop','goon1','goon2','saree2','jeansg','dhoti']),1500);const l=$('load');if(l){l.style.opacity=0;setTimeout(()=>{l.style.display='none'},600)}last=performance.now();requestAnimationFrame(loop)}catch(e){fatal(e)}}
// opening screen: five places, each with some of the cast standing in front of the camera
// [cam x,y,z, look x,y,z, clock, [[who, ahead, right, pose, turn],...]]
const slimV=()=>Rn.camera.aspect<1;let menuT=0;const SHOTS=[
[-36,1.5,-14,-64,1.95,-60,8.6,[['aman',3.1,1.05,'idle',-.15],['kavya',3.9,2.05,'folded',-.4],['ishan',3.8,.05,'talk',.25],['dadi',4.4,2.95,'idle',-.5],['ira',4.6,-.85,'folded',.4]]],
[66,1.5,263,34,2.3,190,17.7,[['vera',3.0,1.15,'folded',-.2],['rohan',3.8,2.15,'folded',-.4],['karan',3.9,.15,'idle',.3],['bunty',4.7,2.9,'idle',-.4],['adil',4.6,-.7,'idle',.4]]],
[-262,1.5,34,-206,2.1,-40,9.6,[['ira',3.1,1.05,'folded',-.2],['aman',3.8,2.05,'idle',-.35],['neil',3.9,.1,'talk',.3]]],
[17,1.5,58,3,2.4,-120,20.2,[['aman',3.1,1.05,'idle',-.15],['naina',3.9,2.05,'talk',-.4],['rohan',3.9,.1,'folded',.3]]]];let shot=0,crew=[],crewId=0;
const crewOff=()=>{crewId++;for(const n of crew)n.gone||n.remove();crew=[]};G.crewOff=crewOff;
function crewOn(){crewOff();const id=crewId,s=SHOTS[shot],L=Math.hypot(s[3]-s[0],s[5]-s[2]),fx=(s[3]-s[0])/L,fz=(s[5]-s[2])/L,slim=slimV();Ppl.ensure([...new Set(s[7].map(q=>q[0]))]).then(()=>{if(id!==crewId||G.mode==='play'||G.mode==='scene')return;for(const[k,a,r,act,t]of s[7]){const o=slim?(r-1.05)*.62:r,d=slim?a+1.6:a,x=s[0]+fx*d-fz*o,z=s[2]+fz*d+fx*o,n=new Npc.NPC(k,x,z,{keep:true,state:'idle',yaw:Math.atan2(s[0]-x,s[2]-z)+t*.6});n.god=n.untouch=true;n.p.play(act);crew.push(n)}}).catch(()=>{})}
function menuCam(i){menuT=0;shot=(i??(Math.random()*2|0))%SHOTS.length;G.menuClock=SHOTS[shot][6];crewOn()}
G.toMenu=()=>{if(Mis.M.cur)Mis.cleanup();G.wanted=0;World.clearCops();G.mode='menu';menuCam();UI.resetTouch()};
G.begin=fresh=>{Aud.A.start();setTimeout(()=>['b_aman','b_civ','b_civf','b_goon','b_cop'].forEach((t,i)=>setTimeout(()=>prefetch(t),i*2500)),5000);if(fresh)Game.newSave();else Game.loadSave();Mis.cleanup();crewOff();Game.clearPeople();G.mode='play';G.wanted=0;Pl.cam.fix=null;World.clearAround(0,0,2000);World.W.fill=fresh?0:2;Game.enterWorld();UI.fade.v=1;UI.fade.to=0;UI.fade.k=1.4;G.setWeather('clear',true);UI.waypoint.on=false;if(fresh){Game.nextMain()&&Game.begin(Game.nextMain())}else{G.showCard('Jugaadpur','Swagat hai wapas',2.4)}};
let last=0,acc=0,fpsT=0,fpsN=0,slow=0,fast=0,hudN=0;G.adapt=d=>adapt(d);
export function frame(dtRaw){const rdt=Math.min(.1,Math.max(.001,dtRaw));let dt=Math.min(.045,rdt);G.rdt=rdt;G.frame++;const m=G.mode,run=m==='play'||m==='scene';if(G.hitStop>0){G.hitStop-=rdt;dt*=.12}if(G.slowmo>0){G.slowmo-=rdt;dt*=.3}G.dt=run?dt:rdt;In.poll();const p=G.player;
  if(run){G.time+=dt;G.sceneT=(G.sceneT||0)+dt;Npc.runTimers(dt);if(m==='play')Game.update(dt);p.update(dt);World.update(dt);Mis.tick(dt);FX.update(dt);G.moneyShow=G.moneyShow==null?G.save.money:Math.abs(G.moneyShow-G.save.money)<2?G.save.money:damp(G.moneyShow,G.save.money,7,dt);Pl.updateCam(dt,p)}
  else if(m==='menu'||m==='set0'||m==='credits'){G.time+=rdt;menuT+=rdt;const s=SHOTS[shot],k=menuT*.12;G.clock=G.menuClock;p.p.mesh.visible=false;World.update(Math.min(.045,rdt));FX.update(rdt);const cx=s[0]+Math.sin(k*2)*.22,cz=s[2]+Math.sin(k*1.4)*.12;Pl.cam.fix={x:cx,y:s[1]+Math.sin(k)*.05,z:cz,tx:s[3],ty:s[4],tz:s[5],fov:slimV()?62:48,k:2,snap:menuT<.2};Pl.updateCam(rdt,p);if(menuT>16){menuCam(shot+1);UI.fade.v=1;UI.fade.to=0;UI.fade.k=1.2}}
  G.camYawNow=camYaw();UI.menuKeys();const c=Rn.camera.position;Aud.listener(c.x,c.z,G.camYawNow);Game.tickMusicChoice();Aud.tickMusic();if(G.frame%30===0)Aud.sweep();
  if(m!=='pause'||G.frame%3===0||!G.drewPause){render3d();G.drewPause=m==='pause'}
  const every=isTouch&&run?2:1;if(G.frame%every===0){const k=G.dt;G.dt=k*every;G.rdt=rdt*every;UI.draw();G.dt=k}In.endFrame()}
const camYaw=()=>{const e=Rn.camera.matrixWorld.elements;return Math.atan2(-e[8],-e[10])};
function render3d(){const p=G.player,f=G.mode==='menu'?Rn.camera.position:p;Rn.daylight({x:f.x,y:G.mode==='menu'?0:p.y,z:f.z});const c=Rn.camera.position;Ppl.blobBegin();if(G.mode==='play'||G.mode==='scene'||G.mode==='menu'){}Veh.drawCars(c.x,c.z,Rn.q.view);World.render(c.x,c.z);if(G.drawExtra)G.drawExtra();Grass.tick(c.x,c.z);filmLight(c,p);for(const n of Npc.npcs)if(n.camD<60&&!n.car&&!n.dead)Ppl.blob(n.x,City.groundAt(n.x,n.z,n.y,.5),n.z,.95,.95);if(!p.car&&G.mode!=='menu')Ppl.blob(p.x,City.groundAt(p.x,p.z,p.y,.5),p.z,1,1);Ppl.blobEnd();Rn.draw()}
// a soft lamp so faces read against the sky and at night
const flT={x:0,y:0,z:0};function filmLight(c,p){const s=Rn.spot,f=Pl.cam.fix;if(!s)return;let k=0,up=.5,side=.7;const n=G.night;if((G.mode==='scene'||G.gup)&&f){flT.x=f.tx;flT.y=f.ty;flT.z=f.tz;k=1.75+.9*n+.5*(G.rain||0)}else if(f&&(G.mode==='menu'||G.mode==='set0')){const L=Math.hypot(f.tx-f.x,f.tz-f.z)||1;flT.x=f.x+(f.tx-f.x)/L*3.6;flT.y=1.3;flT.z=f.z+(f.tz-f.z)/L*3.6;k=1.5+2.4*n}else if((G.mode==='play'||G.mode==='result')&&(n>.2||G.dance)){flT.x=p.x;flT.y=p.y+1.1;flT.z=p.z;k=(G.dance?2.6:1.7)*Math.max(n,G.dance?.4:0);up=1.6}if(k<=0){s.intensity=0;return}const dx=flT.x-c.x,dz=flT.z-c.z,L=Math.hypot(dx,dz)||1;s.position.set(c.x-dz/L*side,c.y+up,c.z+dx/L*side);s.target.position.set(flT.x,flT.y,flT.z);s.target.updateMatrixWorld();const d=Math.max(1,Math.hypot(L,flT.y-c.y));s.intensity=k*Math.pow(Math.min(d,14),1.2);if(G.dance)s.color.setHSL((G.time*.22)%1,.55,.72);else s.color.setHex(0xffead0)}
// Keeps the game smooth by itself: a sharper picture when there is room, a smaller one within two seconds when
// there is not, and a lower graphics level if that is not enough. What it settles on is remembered for next time.
const LV=['low','medium','high','ultra'];let warm=2.5,worst=0;
function adapt(dt){if(warm>0){warm-=dt;return}fpsT+=dt;fpsN++;if(dt>.05)worst++;if(fpsT<1)return;const f=fpsN/fpsT,bad=worst;G.fps=Math.round(f)+' fps';fpsT=fpsN=worst=0;if(!settings.autoQ||document.hidden)return;const s=Rn.dynScale(),lo=settings.cap30?25:isTouch?36:42,hi=settings.cap30?28:53,at=LV.indexOf(settings.quality);
  if(f<lo||bad>9){slow+=f<lo*.65?2:1;fast=0;if(slow<2)return;if(s>.80||at===0&&s>.56||at>0&&s>.72&&f>lo*.8){slow=0;Rn.dynScale(Math.max(at===0?.55:.70,s-(f<lo*.65?.22:.12)))}else if(at>0){slow=0;warm=1.6;settings.quality=LV[at-1];saveSettings();Rn.applyQuality(settings.quality);Rn.dynScale(.85);G.tip&&G.tip('Game smooth rakhne ke liye graphics thode kam kiye.')}}
  else{slow=Math.max(0,slow-1);if(f>hi&&s<1){if(++fast>5){fast=0;Rn.dynScale(Math.min(1,s+.08))}}else fast=0}}
let errs=0;export function loop(t){if(G.lost)return;requestAnimationFrame(loop);const dt=(t-last)/1000;if(settings.cap30&&dt<.030)return;last=t;try{frame(dt);if(G.mode==='play'||G.mode==='scene'||G.mode==='menu')adapt(dt)}catch(e){console.error(e);G.lastError=String(e.stack||e);if(++errs>60)fatal(e)}}
if(!globalThis.NO_BOOT)boot();
