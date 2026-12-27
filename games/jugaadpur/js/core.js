// Small shared helpers: maths, random numbers, saved data, settings.
export const TAU=Math.PI*2, D2R=Math.PI/180;
export const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, sat=v=>v<0?0:v>1?1:v;
export const smooth=(a,b,x)=>{const t=sat((x-a)/(b-a));return t*t*(3-2*t)};
export const damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
export const wrap=a=>{a=(a+Math.PI)%TAU;return a<0?a+Math.PI:a-Math.PI};
export const dampAng=(a,b,k,dt)=>a+wrap(b-a)*(1-Math.exp(-k*dt));
export const hyp=Math.hypot, dist2=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function rng(seed){let s=seed>>>0||1;const f=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};f.r=(a,b)=>a+f()*(b-a);f.i=(a,b)=>Math.floor(a+f()*(b-a+1));f.pick=a=>a[Math.floor(f()*a.length)];f.chance=p=>f()<p;return f}
export const R=rng(Date.now()&0xffffff);
export const fmt=n=>{n=Math.round(n);const s=String(Math.abs(n));let o=s.length>3?s.slice(0,-3).replace(/\B(?=(\d\d)+$)/g,',')+','+s.slice(-3):s;return(n<0?'-':'')+'₹'+o};
export const mmss=t=>{t=Math.max(0,t);return Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')};
const KEY='jugaadpur-save-v1',SKEY='jugaadpur-settings-v1';
const read=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
export const store={load:()=>read(KEY),save:s=>write(KEY,s),wipe:()=>{try{localStorage.removeItem(KEY)}catch(e){}}};
const touch=typeof navigator!=='undefined'&&(navigator.maxTouchPoints>0||/Android|iPhone|iPad/i.test(navigator.userAgent||''));
export const settings=Object.assign({quality:touch?'medium':'high',sound:.8,music:.5,sens:1,invertY:false,rotate:false,subs:true,aimAssist:true,leftHanded:false,voice:'mumble',autoQ:true},read(SKEY)||{});
if(settings.rotate){settings.screen??='land';settings.rotate=false}if(settings.voice==='mumble'&&!settings.v2)settings.voice='real';settings.v2=1;settings.voice??='real';
export const saveSettings=()=>write(SKEY,settings);
export const isTouch=touch;
// Shared mutable game state; filled in by the other modules at start.
export const G={frame:0,wanted:0,time:0,dt:0,paused:false,mode:'load',clock:9.5,day:1,weather:'clear',wet:0,night:0};
if(typeof window!=='undefined')window.G=G;
export const b64=s=>{const b=atob(s),n=b.length,u=new Uint8Array(n);for(let i=0;i<n;i++)u[i]=b.charCodeAt(i);return u};
