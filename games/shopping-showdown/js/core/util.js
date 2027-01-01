// Small helpers shared by the browser game and the Node server. No DOM, no Three.js.
export const clamp=(v,a,b)=>v<a?a:v>b?b:v;
export const lerp=(a,b,t)=>a+(b-a)*t;
export const inr=n=>'₹'+Math.round(n).toLocaleString('en-IN');
export function hash(str){let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
export function rng(seed){let a=(typeof seed==='string'?hash(seed):seed)>>>0;const r=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  r.int=(a,b)=>a+Math.floor(r()*(b-a+1));r.pick=l=>l[Math.floor(r()*l.length)];r.range=(a,b)=>a+r()*(b-a);
  r.shuffle=l=>{l=l.slice();for(let i=l.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l};
  r.gauss=()=>{let u=0;for(let i=0;i<6;i++)u+=r();return(u-3)/1.0};return r}
export const sample=(r,l,n)=>r.shuffle(l).slice(0,n);
// Retail-style rounding so shelf prices look like shelf prices.
export function retail(p){if(p<20)return Math.max(5,Math.round(p));if(p<100)return Math.round(p/5)*5+(Math.round(p)%2?-1:0);if(p<1000){const t=Math.round(p/10)*10;return Math.round(p)%3?t-1:t}if(p<10000)return Math.round(p/50)*50-1;return Math.round(p/500)*500-1}
export const uid=()=>Math.random().toString(36).slice(2,10);
