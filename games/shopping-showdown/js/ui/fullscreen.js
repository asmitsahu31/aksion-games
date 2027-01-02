// Full screen for the whole game. Buttons anywhere in the page use the data-fs attribute.
import {toast,modal} from './dom.js';
const D=document,R=D.documentElement;
export const isFull=()=>!!(D.fullscreenElement||D.webkitFullscreenElement);
const standalone=()=>matchMedia('(display-mode: fullscreen),(display-mode: standalone)').matches||navigator.standalone;
const svg=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
export const fsBtn=(cls='hb')=>`<button type="button" class="${cls} fs" data-fs aria-label="Full screen" title="Full screen"><span class="in">${svg('<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>')}</span><span class="out">${svg('<path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5"/>')}</span></button>`;
export async function toggleFull(){
  if(isFull()){(D.exitFullscreen||D.webkitExitFullscreen).call(D);return}
  const f=R.requestFullscreen||R.webkitRequestFullscreen;
  if(!f){ // iPhone browsers have no full screen for web pages, but a Home Screen app opens without the browser bars
    if(standalone())toast('You are already playing full screen.');
    else modal('<h2>Full screen on iPhone</h2><p>iPhone browsers cannot hide their bars, but the game can open like an app:</p><p>1. Tap the Share button in Safari.</p><p>2. Choose Add to Home Screen.</p><p>3. Open Shopping Showdown from its new icon.</p><p>Progress in the new app starts fresh. To bring yours along, use Copy save and Load a save in Settings.</p><div class="row"><button class="btn p" data-a="close">Got it</button></div>');
    return}
  try{await f.call(R,{navigationUI:'hide'});
    // Lets Esc keep opening the pause menu. Holding Esc still leaves full screen.
    navigator.keyboard?.lock?.(['Escape']).catch(()=>{})}
  catch{toast('Full screen was blocked here.','Open the game in its own browser tab and try again.')}}
const sync=()=>{D.body.classList.toggle('isfs',isFull());if(!isFull())navigator.keyboard?.unlock?.();setTimeout(()=>dispatchEvent(new Event('resize')),120)};
D.addEventListener('fullscreenchange',sync);D.addEventListener('webkitfullscreenchange',sync);
D.addEventListener('click',e=>{if(e.target.closest('[data-fs]')){e.stopPropagation();toggleFull()}},true);
