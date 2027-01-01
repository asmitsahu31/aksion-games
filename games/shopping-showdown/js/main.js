// Boot: load the save, build the menu backdrop, run the frame loop.
import {loadSave,P,save} from './save.js';
import {World,gfxSettings} from './game/world.js';
import {S,tick,bindActions} from './game/session.js';
import {initInput,I} from './game/input.js';
import {nav} from './game/modes.js';
import {mainMenu} from './ui/menus.js';
import {applyUI} from './ui/settings.js';
import {inRoom} from './ui/online.js';
import {loading,prog,$,toast} from './ui/dom.js';
import {anims} from './world/people.js';
import {pickPool,matchPrices} from './core/products.js';
window.__ok=1;loadSave();applyUI();
const touch=matchMedia('(pointer:coarse)').matches||'ontouchstart' in window&&innerWidth<1000;document.body.classList.toggle('touch',touch);
addEventListener('touchstart',()=>document.body.classList.add('touch'),{once:true,passive:true});
let world;
async function backdrop(){if(S.cfg)return;const w=world;if(w.bg&&w.place===w.bg){orbit();return}loading(true,'Stocking the shelves');const pool=pickPool({count:w.q?110:60,seed:'menu'+new Date().getDate()});await w.enter({shop:'supermarket',size:'medium',pool,prices:matchPrices(pool,'menu',0),npc:.9},prog);w.bg=w.place;w.active=false;if(w.me){w.me.g.visible=false}w.pl.x=0;w.pl.z=-30;w.blob.visible=false;orbit();loading(false)}
function orbit(){const w=world;let t=0;const D=w.store.D,W=w.store.W;w.cinePos={x:0,y:0,z:D/2-8};w.cine=(c,dt)=>{t+=dt*(P.set.motion?.1:1);const a=Math.sin(t*.07)*.5;c.position.set(Math.sin(t*.05)*W*.2-.5,1.95+Math.sin(t*.11)*.3,D/2-6.3-Math.abs(Math.sin(t*.045))*1.6);const wide=innerWidth>820;c.lookAt(c.position.x+Math.sin(a)*6-(wide?1.6:0),wide?1.2:.9,c.position.z-8)}}
nav.home=()=>{I.enabled=false;mainMenu();if(world.place!==world.bg||!world.bg)backdrop().catch(e=>toast('The 3D view could not start',e.message,'bad'));else orbit()};
let last=0;function frame(t){requestAnimationFrame(frame);const dt=Math.min(.05,(t-last)/1000||.016);last=t;if(document.hidden)return;const full=$('#ui').querySelector('.screen,.quiz')&&!S.cfg;if(full&&!S.world.cine?.keep){return}world.blob.visible=!!S.cfg;world.frameStep(dt);tick(dt)}
async function boot(){try{await Promise.all([600,700,800].map(w=>document.fonts.load(w+' 40px "Baloo 2"','A₹')).concat([400,600,700].map(w=>document.fonts.load(w+' 40px "Mukta"','A₹'))))}catch{}prog(.1);
  try{world=S.world=new World($('#view'))}catch(e){$('#lmsg').textContent='This device could not start WebGL 3D graphics. Try another browser, or turn on hardware acceleration.';return}
  world.settings();initInput($('#view'),$('#pad'));bindActions();prog(.2);await anims().catch(e=>{throw e});window.__world=world;window.__S=S;window.__P=P;requestAnimationFrame(frame);
  $('#view').addEventListener('webglcontextlost',e=>{e.preventDefault();save(true);$('#load').classList.remove('off');$('#lmsg').textContent='The graphics driver reset. Reload the page to carry on. Your progress is saved.'});
  nav.home()}
addEventListener('beforeunload',e=>{save(true);if(inRoom()){e.preventDefault()}});document.addEventListener('visibilitychange',()=>{if(document.hidden){save(true);if(S.cfg&&!S.cfg.live&&S.world.active)I.on.pause()}});
boot().catch(e=>{console.error(e);$('#lmsg').textContent='The game files did not load ('+e.message+'). Check your connection and reload.'});
