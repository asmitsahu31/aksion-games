// Spoken lines. Clips sit joined together in a few files; an index says where each one starts.
import {G,settings,clamp,sat} from './core.js';
import {FEMALE} from './people.js';
import {A,listenerPos} from './audio.js';
let ix=null,H=null,V=null,T={};const packs={},bufs=new Map();
const h=s=>{let x=0x811c9dc5;for(let i=0;i<s.length;i++)x=Math.imul(x^s.charCodeAt(i),16777619);return x>>>0};
export async function loadVoice(){try{const d=await fetch('assets/voice/i.json').then(r=>r.json());H=Uint32Array.from(d.h,a=>parseInt(a,16));V=d.v;T=d.t;ix=1}catch(e){ix=null}}
const find=(k,t)=>{if(!ix)return-1;const q=h(k+'|'+t);let a=0,b=H.length-1;while(a<=b){const m=(a+b)>>1;if(H[m]===q)return m;if(H[m]<q)a=m+1;else b=m-1}return-1};
const on=()=>settings.voice==='real';
export const has=(k,t)=>on()&&find(k,t)>=0;
// seconds the line lasts, or 0 when it has no recording
export const dur=(k,t)=>{if(!on())return 0;const i=find(k,t);return i<0?0:V[i*4+3]/100};
const pack=n=>packs[n]??=fetch('assets/voice/v'+n+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).catch(()=>{delete packs[n];return null});
export const prefetchLine=(k,t)=>{if(!on())return;const i=find(k,t);if(i>=0)pack(V[i*4])};
export const prefetch=tag=>{if(on()&&ix)for(const n of T[tag]||[])pack(n)};
async function clip(i){if(bufs.has(i)){const b=bufs.get(i);bufs.delete(i);bufs.set(i,b);return b}const n=V[i*4],p=await pack(n);if(!p||!A.ac)return null;const s=V[i*4+1],d=await A.ac.decodeAudioData(p.slice(s,s+V[i*4+2]));const x=d.getChannelData(0),w=Math.round(d.sampleRate/30),e=new Float32Array(Math.ceil(x.length/w));let m=1e-4;for(let k=0;k<e.length;k++){let a=0;for(let j=k*w,z=Math.min(x.length,j+w);j<z;j+=3)a+=x[j]*x[j];e[k]=Math.sqrt(a/(w/3));m=Math.max(m,e[k])}for(let k=0;k<e.length;k++)e[k]=Math.min(1,Math.pow(e[k]/m,.7)*1.15);const o={d,e};bufs.set(i,o);if(bufs.size>40)bufs.delete(bufs.keys().next().value);return o}
let main=null;const stop=c=>{if(!c)return;c.over=true;try{c.s&&c.s.stop()}catch(e){}};export const hushVoice=()=>{stop(main);main=null};
// starts a line and gives back a handle whose level() moves the speaker's mouth
export function play(k,t,o={}){const i=find(k,t);if(i<0||!on())return null;const c={over:false,t0:null,made:performance.now(),len:V[i*4+3]/100,level(){if(this.over)return-1;if(this.t0==null)return performance.now()-this.made>1800?-1:0;const u=(A.ac.currentTime-this.t0);if(u>this.len+.15)return-1;return this.e?this.e[Math.floor(Math.max(0,u)*30)]||0:0}};if(!o.bark){hushVoice();main=c;const n=V[i*4];if(o.next!==false)for(const g in T){const l=T[g],q=l.indexOf(n);if(q>=0&&q<l.length-1){pack(l[q+1]);break}}}
  if(!A.ready){c.over=true;return c}clip(i).then(b=>{if(c.over||!b||performance.now()-c.made>1700){c.over=true;return}const a=A.ac,s=a.createBufferSource(),g=a.createGain();s.buffer=b.d;s.playbackRate.value=o.rate||1;g.gain.value=(o.gain??1)*1.25;s.connect(g);let out=g;if(o.pan&&a.createStereoPanner){const p=a.createStereoPanner();p.pan.value=o.pan;g.connect(p);out=p}out.connect(A.vBus);s.start();c.s=s;c.e=b.e;c.t0=a.currentTime}).catch(()=>{c.over=true});return c}
// lines shouted in the street: nearest ones only, never over the story
const M=['tee','office','dhoti'],F=['saree1','salwar','saree2'],GN=['goon1','goon2'];let busy=0;
export function bark(n,t){if(!on()||!ix||G.mute)return;const now=performance.now();const L=listenerPos(),dx=n.x-L.x,dz=n.z-L.z,d=Math.hypot(dx,dz);if(d>24)return;const k=n.kind,fem=FEMALE.has(k),seed=Math.floor((n.p?.seed||0)*7);const goon=n.team==='goon';let q=null;for(const c of[k,...(goon&&!fem?[GN[seed%2]]:[]),fem?F[seed%3]:M[seed%3],fem?F[0]:GN[seed%2]])if(find(c,t)>=0){q=c;break}if(!q||now<busy)return;busy=now+650;const v=play(q,t,{bark:1,gain:(G.talking?.3:.95)*Math.pow(1-d/24,1.4),pan:d>1.5?-Math.sin(Math.atan2(dx,dz)-L.yaw)*.7:0});if(v&&n.p){n.p.vo=v}}
