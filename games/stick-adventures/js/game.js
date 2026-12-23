/* AKSION Stick Adventures - game flow
   Chapters, branching scenes, choices with timer, fails + retry, endings, saves, achievements, menus. */
(function(){
'use strict';
const AK=window.AK,$=AK.$;
const {W,H,PI,INK}=AK;

/* ---------------- chapter registry ---------------- */
const CH=AK.CH=[];
AK.chapter=function(def){def.ready=true;CH[def.n-1]=def;
  for(const k in def.scenes){const s=def.scenes[k];s.id=k;s.ch=def;}
  def.fails=[];for(const k in def.scenes)(def.scenes[k].opts||[]).forEach(o=>{if(o.fail)def.fails.push({id:def.id+':'+o.fail[0],t:o.fail[1],where:def.scenes[k].q})});
  def.fails.push({id:def.id+':slow',t:def.slowTitle||'Thinking Too Hard',where:'Any choice, if the timer runs out'});
};
const PLAN=[
  {n:1,title:'The Great Escape',sub:'Break out of the strictest school in India'},
  {n:2,title:'The Diamond Heist',sub:'Steal the glowing Mango Diamond'},
  {n:3,title:'The Dangerous Pursuit',sub:'Outrun the whole city'},
  {n:4,title:'The Final Operation',sub:'One last plan. Many ways to ruin it.'}
];

/* ---------------- save data ---------------- */
const SAVE_KEY='aksion-stick-adventures-save';
const P=AK.prog={cur:null,done:[],ends:[],fails:[],ach:[],picks:0};
try{Object.assign(P,JSON.parse(localStorage.getItem(SAVE_KEY)||'{}'))}catch(e){}
const store=()=>{try{localStorage.setItem(SAVE_KEY,JSON.stringify(P))}catch(e){}};
AK.store=store;

/* ---------------- achievements ---------------- */
const ACH=AK.ACH=[
  {id:'first_fail',t:'Oops!',d:'Fail for the first time.'},
  {id:'fail10',t:'Professional Failure',d:'Find 10 different fails.'},
  {id:'fail30',t:'Master of Disaster',d:'Find 30 different fails.'},
  {id:'slow',t:'Deep Thinker',d:'Let the choice timer run out.'},
  {id:'quick',t:'Lightning Brain',d:'Make a choice in under 2 seconds.'}
];
AK.addAch=list=>list.forEach(a=>{if(!ACH.find(x=>x.id===a.id))ACH.push(a)});
let toastQ=Promise.resolve();
AK.unlock=function(id){if(P.ach.includes(id))return;const a=ACH.find(x=>x.id===id);if(!a)return;P.ach.push(id);store();
  toastQ=toastQ.then(()=>new Promise(r=>{const t=$('toast');$('toastT').textContent=a.t;$('toastD').textContent=a.d;t.hidden=false;t.classList.remove('go');void t.offsetWidth;t.classList.add('go');AK.sfx('achieve');setTimeout(()=>{t.hidden=true;r()},3000)}))};

/* ---------------- scene flow ---------------- */
let chap=null,cur=null,busy=false,choosing=null,tok=0,shownAt=0;
AK.state=()=>({chap:chap&&chap.n,cur,busy,choosing:!!choosing});
const panel=$('panel'),hud=$('hud');
function hideAll(){panel.hidden=true;$('stamp').hidden=true;$('card').hidden=true;hideChoice();AK.$('cv').classList.remove('gray')}
async function go(id,retry){
  const my=++tok;busy=false;choosing=null;hideAll();hud.hidden=false;AK.paused=false;
  if(AK.iris<1&&!retry)await AK.irisTo(1,260);
  if(my!==tok)return;
  AK.clearWorld();cur=id;const S=chap.scenes[id];AK.bg=S.bg;S.set&&S.set();
  if(S.opts){P.cur={ch:chap.n,scene:id};store()}
  AK.music(S.music||chap.music||'calm');
  await AK.irisTo(0,300);
  if(my!==tok)return;
  if(S.play&&!retry){try{await S.play()}catch(e){console.error('scene',id,e)}}
  if(my!==tok)return;
  if(S.opts)showChoice(S);else if(S.end)ending(S);else if(S.next)go(S.next);
}
AK.goScene=go;
function hideChoice(){$('choice').hidden=true;$('copts').innerHTML='';AK.F.choosing=0;choosing=null;AK.frozen=false;tRun=false;AK.$('cv').classList.remove('dim')}
/* item icons are spread around the frozen frame, like pictures you can grab */
const SPOTS={2:[[27,50],[73,50]],3:[[25,44],[75,44],[50,72]],4:[[27,41],[73,41],[27,72],[73,72]]};
let tLeft=0,tLast=0,tRun=false,tLate=false;
function timerLoop(ts){if(tRun){if(!AK.paused)tLeft-=(ts-tLast)*AK.SPEED;tLast=ts;const f=Math.max(0,tLeft/TL);$('tfill').style.transform='scaleX('+f+')';
    if(!tLate&&f<.3){tLate=true;$('tbar').classList.add('late')}if(tLeft<=0&&choosing){tRun=false;timeout(choosing)}}requestAnimationFrame(timerLoop)}
requestAnimationFrame(timerLoop);
function showChoice(S){
  choosing=S;AK.F.choosing=1;shownAt=performance.now();$('qt').textContent=S.q;const o=$('copts');o.innerHTML='';
  AK.sfx('freeze');AK.frozen=true;AK.$('cv').classList.add('dim');
  const tb=$('tbar');tb.hidden=!AK.settings.timer;tb.classList.remove('late');tLate=false;$('tfill').style.transform='scaleX(1)';
  const spots=SPOTS[S.opts.length]||SPOTS[4];
  S.opts.forEach((op,i)=>{const b=document.createElement('button');b.className='copt';b.setAttribute('aria-label',(i+1)+'. '+op.l);
    b.style.left=spots[i][0]+'%';b.style.top=spots[i][1]+'%';b.style.setProperty('--tilt',((i%2?1:-1)*(3+i))+'deg');
    const k=document.createElement('canvas');k.width=200;k.height=200;
    const n=document.createElement('i');n.textContent=i+1;
    const s=document.createElement('span');s.textContent=op.l;b.append(k,n,s);
    b.addEventListener('click',e=>{e.stopPropagation();pick(S,op)});b.addEventListener('pointerenter',()=>AK.sfx('hover'));o.append(b);AK.drawIcon(k,op.ic)});
  $('choice').hidden=false;
  if(AK.settings.timer){tLeft=TL;tLast=performance.now();tRun=true}
}
const TL=10000;
async function timeout(S){if(busy)return;busy=true;hideChoice();AK.camTo(W/2,H/2,1,300);const my=tok;AK.sfx('tick');AK.unlock('slow');
  await (S.slow||chap.slow)();if(my!==tok)return;failed(['slow',chap.slowTitle||'Thinking Too Hard','The clock does not wait for anyone.'])}
async function pick(S,o){
  if(busy||choosing!==S||AK.paused)return;busy=true;AK.sfx('click');
  if(performance.now()-shownAt<2000)AK.unlock('quick');
  P.picks++;hideChoice();AK.camTo(W/2,H/2,1,350);
  const my=tok;try{await o.run()}catch(e){console.error('choice',o.l,e)}if(my!==tok)return;
  if(o.ach)AK.unlock(o.ach);
  if(o.fail)failed(o.fail);else go(o.nextFn?o.nextFn():o.next);
}
AK.pickIndex=i=>{if(choosing&&choosing.opts[i])pick(choosing,choosing.opts[i])};
function failed(f){const id=chap.id+':'+f[0];const isNew=!P.fails.includes(id);if(isNew)P.fails.push(id);P.failTotal=(P.failTotal||0)+1;store();AK.sfx('fail');AK.frozen=true;
  $('failT').textContent=f[1];$('failQ').textContent=f[2]||'';$('failQ').hidden=!f[2];$('failNew').hidden=!isNew;
  const all=CH.filter(Boolean).reduce((n,c)=>n+c.fails.length,0);
  $('failN').innerHTML=`<b>${P.failTotal}</b> total fails<br><b>${P.fails.length}/${all}</b> unique`;
  AK.$('cv').classList.add('gray');$('stamp').hidden=false;$('again').focus({preventScroll:true});
  AK.unlock('first_fail');if(P.fails.length>=10)AK.unlock('fail10');if(P.fails.length>=30)AK.unlock('fail30');
  const mine=chap.fails.every(x=>P.fails.includes(x.id));if(mine&&chap.achFails)AK.unlock(chap.achFails);
}
const STYLE={'ch1:A':'Daredevil','ch1:D':'Lucky','ch1:B':'Smooth Talker','ch1:C':'Chaos','ch2:A':'Daredevil','ch2:B':'Action Hero','ch2:C':'Sneaky',
  'ch3:A':'Daredevil','ch3:B':'Free Spirit','ch3:C':'Honest','ch4:P':'Teamwork','ch4:I':'Law and Order','ch4:G':'Best Friend','ch4:D':'Smooth Talker','ch4:S':'Secret'};
function ending(S){
  const e=chap.endings.find(x=>x.id===S.end);const key=chap.id+':'+e.id;
  let shot='';try{shot=AK.$('cv').toDataURL('image/jpeg',.85)}catch(err){}
  if(!P.ends.includes(key))P.ends.push(key);if(!P.done.includes(chap.n))P.done.push(chap.n);P.cur=null;store();
  AK.music('win');if(chap.achDone)AK.unlock(chap.achDone);
  const got=chap.endings.filter(x=>P.ends.includes(chap.id+':'+x.id)).length;
  if(got===chap.endings.length&&chap.achEnds)AK.unlock(chap.achEnds);
  if(e.ach)AK.unlock(e.ach);
  if([1,2,3,4].every(n=>P.done.includes(n)))AK.unlock('all_done');
  const next=CH[chap.n];const st=STYLE[key]||'Hero';
  showPanel(`<div class="kick">Chapter ${chap.n} complete</div><div class="style">You got the <b>${st}</b> ending</div>
    ${shot?`<img class="shot" src="${shot}" alt="The final moment of the ending">`:''}<h2>${e.t}</h2><p class="quip">${e.l}</p>
    <div class="stats"><div><b>${got}/${chap.endings.length}</b>endings</div><div><b>${chap.fails.filter(x=>P.fails.includes(x.id)).length}/${chap.fails.length}</b>fails</div><div><b>${P.ach.length}/${ACH.length}</b>achievements</div></div>
    <div class="col">${next?'<button class="big" data-a="next">Next chapter</button>':''}<button class="big ${next?'alt':''}" data-a="branch">Try another path</button><button class="big alt" data-a="menu">Main menu</button></div>
    ${!next&&chap.n===4?'<p class="note">You finished AKSION Stick Adventures! Thank you for playing.</p>':''}${got<chap.endings.length?'<p class="note">Other endings are waiting. Check Collection for hints.</p>':'<p class="note">You found every ending in this chapter!</p>'}`,{
    next:()=>startChapter(chap.n+1),branch:()=>{go(chap.branch||chap.start,true)},menu:menu},'complete');
}

/* ---------------- chapters ---------------- */
async function startChapter(n){
  const def=CH[n-1];if(!def)return;chap=def;tok++;hideAll();AK.stopVoice();
  AK.clearWorld();AK.bg='card';AK.iris=0;
  $('cardN').textContent='Chapter '+n;$('cardT').textContent=def.title;$('cardS').textContent=def.sub;
  const cd=$('card');cd.hidden=false;cd.classList.remove('go');void cd.offsetWidth;cd.classList.add('go');AK.sfx('swoosh');AK.music(def.music||'calm');
  const my=tok;await AK.wait(2600);if(my!==tok)return;cd.hidden=true;
  await AK.irisTo(1,200);go(def.start);
}
AK.startChapter=startChapter;

/* ---------------- panels (menu, lists, settings) ---------------- */
function showPanel(html,actions,cls){
  panel.className='ov panel '+(cls||'');panel.innerHTML=html;panel.hidden=false;
  panel.querySelectorAll('[data-a]').forEach(b=>{b.addEventListener('click',e=>{AK.sfx('click');const f=actions[b.dataset.a];f&&f(b,e)});b.addEventListener('pointerenter',()=>AK.sfx('hover'))});
  const f=panel.querySelector('button:not([disabled])');f&&f.focus({preventScroll:true});
}
AK.BG.menu=function(){const {sky,ci,rr,tx,ln,cloud,star}=AK;sky('#2b1055','#ff8a5c');
  for(let i=0;i<20;i++)ci((i*53)%W,(i*37)%200,1.3,'rgba(255,255,255,.8)');
  for(let i=0;i<2;i++){const a=Math.sin(AK.now/1400+i*2)*.5;const x=i?300:60;AK.ctx().save();AK.ctx().globalAlpha=.18;AK.pl([x,420,x+Math.sin(a)*400-30,-20,x+Math.sin(a)*400+30,-20],'#fff8c4');AK.ctx().restore()}
  [[0,260,60],[60,300,50],[110,240,70],[180,280,50],[230,220,60],[290,270,70]].forEach(([x,y,w])=>{rr(x,y,w,H-y,0,'#1c1030');for(let wy=y+12;wy<H-20;wy+=24)for(let wx=x+8;wx<x+w-10;wx+=16)if((wx*7+wy*3)%5)rr(wx,wy,7,10,1,'rgba(255,214,102,.55)')});
  rr(-80,392,W+160,120,0,'#140a22');
};
AK.BG.card=function(){AK.fill('#14101f');for(let i=0;i<12;i++){const a=i/12*PI*2+AK.now/3000;AK.ctx().save();AK.ctx().globalAlpha=.08;AK.pl([W/2,H/2,W/2+Math.cos(a)*600,H/2+Math.sin(a)*600,W/2+Math.cos(a+.2)*600,H/2+Math.sin(a+.2)*600],'#ffd23f');AK.ctx().restore()}};
function menuScene(){AK.clearWorld();AK.bg='menu';AK.iris=0;
  const b=AK.man('bun',{kind:'bun',x:120,y:400,pose:'dance',face:'happy',z:10});
  const g=AK.man('gol',{kind:'gol',x:200,y:400,pose:'dance',face:'happy',f:-1});
  const p=AK.man('pri',{kind:'pri',x:300,y:400,f:-1,face:'angry',pose:'point'});
  AK.anim(9e9,()=>{b.jy=Math.abs(Math.sin(AK.now/240))*6;g.jy=Math.abs(Math.sin(AK.now/240+1))*6;p.pose=Math.floor(AK.now/1200)%2?'point':'stand'});
}
function menu(){tok++;chap=null;cur=null;hideAll();hud.hidden=true;AK.paused=false;AK.stopVoice();menuScene();AK.music('menu');
  const can=P.cur&&CH[P.cur.ch-1];
  showPanel(`<div class="logo"><small>AKSION GAMING presents</small><b>AKSION<br>Stick Adventures</b></div>
    <div class="col menu">
      <button class="big" data-a="new">New game</button>
      <button class="big alt" data-a="cont" ${can?'':'disabled'}>Continue${can?' · Ch '+P.cur.ch:''}</button>
      <button class="big alt" data-a="chap">Chapter select</button>
      <div class="row2"><button class="big alt" data-a="ach">Achievements</button><button class="big alt" data-a="coll">Collection</button></div>
      <div class="row2"><button class="big alt" data-a="set">Settings</button><button class="big alt" data-a="cred">Credits</button></div>
    </div><p class="note">Sound on for voices · Tap the scene to skip a line</p>`,{
    new:()=>{AK.unlockVoice('AKSION Gaming presents: Stick Adventures!');P.cur=null;store();startChapter(1)},
    cont:()=>{AK.unlockVoice(' ');const c=CH[P.cur.ch-1];chap=c;startAt(P.cur.scene)},
    chap:chapters,ach:()=>achievements(),coll:()=>collection('fails'),set:()=>settings(menu),cred:credits},'menu');
}
AK.menu=menu;
async function startAt(scene){tok++;hideAll();await AK.irisTo(1,200);go(scene,false)}
function back(fn){return `<button class="big alt back" data-a="back">Back</button>`}
function chapters(){
  const cards=PLAN.map(p=>{const def=CH[p.n-1];const open=def&&(p.n===1||P.done.includes(p.n-1));
    const st=!def?'Being built':(!open?'Finish chapter '+(p.n-1)+' to unlock':(P.done.includes(p.n)?'Completed':'Ready'));
    return `<button class="chap" data-a="c${p.n}" ${open?'':'disabled'}><b>Chapter ${p.n}</b><span>${p.title}</span><small>${def?p.sub:''}</small><em>${st}</em></button>`}).join('');
  const acts={back:menu};PLAN.forEach(p=>acts['c'+p.n]=()=>{AK.unlockVoice(' ');startChapter(p.n)});
  showPanel(`<h2>Chapter select</h2><div class="chaps">${cards}</div>${back()}`,acts);
}
function achievements(ret){ret=ret||menu;
  const list=ACH.map(a=>{const got=P.ach.includes(a.id);const secret=a.secret&&!got;return `<div class="item ${got?'':'lock'}"><b>${secret?'Secret achievement':a.t}</b><small>${secret?'Keep tapping around the scenes...':a.d}</small></div>`}).join('');
  showPanel(`<h2>Achievements</h2><p class="note">${P.ach.length} of ${ACH.length} unlocked</p><div class="list">${list}</div>${back()}`,{back:ret});
}
function collection(tab,ret){ret=ret||menu;
  const ready=CH.filter(Boolean);
  let body='';
  if(tab==='fails'){ready.forEach(c=>{body+=`<h3>Chapter ${c.n}: ${c.title}</h3><div class="grid">`+c.fails.map(f=>{const got=P.fails.includes(f.id);return `<div class="item ${got?'':'lock'}"><b>${got?f.t:'???'}</b><small>${f.where}</small></div>`}).join('')+'</div>'})}
  else{ready.forEach(c=>{body+=`<h3>Chapter ${c.n}: ${c.title}</h3><div class="grid">`+c.endings.map(e=>{const got=P.ends.includes(c.id+':'+e.id);return `<div class="item ${got?'':'lock'}"><b>${got?e.t:'???'}</b><small>${got?e.l:'Hint: '+e.hint}</small></div>`}).join('')+'</div>'})}
  const allF=ready.reduce((n,c)=>n+c.fails.length,0),allE=ready.reduce((n,c)=>n+c.endings.length,0);
  showPanel(`<h2>Collection</h2><div class="tabs"><button class="tab ${tab==='fails'?'on':''}" data-a="tf">Fails ${P.fails.length}/${allF}</button><button class="tab ${tab==='ends'?'on':''}" data-a="te">Endings ${P.ends.length}/${allE}</button></div><div class="list">${body}</div>${back()}`,{tf:()=>collection('fails',ret),te:()=>collection('ends',ret),back:ret});
}
function settings(ret){
  const S=AK.settings;
  const tg=(k,l)=>`<label class="set"><span>${l}</span><input type="checkbox" id="s_${k}" ${S[k]?'checked':''}></label>`;
  const sl=(k,l)=>`<label class="set"><span>${l}</span><input type="range" min="0" max="1" step="0.05" id="s_${k}" value="${S[k]}"></label>`;
  showPanel(`<h2>Settings</h2><div class="sets">${tg('voice','Voice-over')}${tg('subs','Subtitles')}${tg('timer','Choice timer')}${sl('sfx','Sound effects')}${sl('music','Music')}</div>
    <div class="col"><button class="big alt" data-a="fs">Fullscreen</button><button class="big alt danger" data-a="reset">Reset progress</button>${back()}</div><p class="note" id="setNote">${AK.synth?'Voices come from your device. Install more voices in your phone settings for better ones.':'This browser has no speech voices, so subtitles will show every line.'}</p>`,{
    fs:toggleFs,back:ret,
    reset:(b)=>{if(b.dataset.sure){P.cur=null;P.done=[];P.ends=[];P.fails=[];P.ach=[];P.picks=0;store();b.textContent='Progress reset';delete b.dataset.sure}else{b.dataset.sure=1;b.textContent='Tap again to erase all progress'}}});
  ['voice','subs','timer'].forEach(k=>$('s_'+k).addEventListener('change',e=>{S[k]=e.target.checked;AK.saveSettings();if(k==='voice'&&!S[k])AK.stopVoice()}));
  ['sfx','music'].forEach(k=>$('s_'+k).addEventListener('input',e=>{S[k]=+e.target.value;AK.saveSettings();AK.applyVolumes()}));
}
function credits(){
  showPanel(`<h2>Credits</h2><div class="list cred"><p><b>AKSION Stick Adventures</b>An AKSION GAMING original</p><p><b>Story, characters and art</b>AKSION GAMING</p><p><b>Voices</b>Your device's built-in speech voices</p><p><b>Music and sound</b>Made live in your browser</p><p><b>Thanks for playing!</b>Every fail is a feature.</p></div>${back()}`,{back:menu});
}
function toggleFs(){try{if(document.fullscreenElement)document.exitFullscreen();else (document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen).call(document.documentElement).catch(()=>{})}catch(e){}}
function pause(){if(!chap||!panel.hidden||!$('stamp').hidden)return;AK.paused=true;try{AK.synth&&AK.synth.pause()}catch(e){}
  
  showPanel(`<h2>Paused</h2><div class="col"><button class="big" data-a="res">Resume</button><button class="big alt" data-a="rc">Restart from last choice</button><button class="big alt" data-a="set">Settings</button><button class="big alt" data-a="menu">Main menu</button></div>`,
    {res:resume,rc:()=>{AK.paused=false;go(P.cur&&P.cur.ch===chap.n?P.cur.scene:chap.start,false)},set:()=>settings(pause2),menu:menu},'pause');}
function pause2(){panel.hidden=true;pause()}
function resume(){panel.hidden=true;AK.paused=false;try{AK.synth&&AK.synth.resume()}catch(e){}}

/* ---------------- controls ---------------- */
$('again').addEventListener('click',()=>{AK.sfx('click');go(cur,true)});
$('failColl').addEventListener('click',()=>{AK.sfx('click');collection('fails',()=>{panel.hidden=true})});
$('cv').addEventListener('pointerdown',e=>{if(AK.hotTap&&AK.hotTap(e))return;AK.skipLine()});
$('sub').addEventListener('pointerdown',()=>AK.skipLine());
$('pauseB').addEventListener('click',()=>{AK.sfx('click');pause()});
$('skipB').addEventListener('click',()=>{AK.sfx('click');AK.skipLine()});
setInterval(()=>{$('skipB').hidden=!AK.talking()||!!choosing},150);
$('stripMenu').addEventListener('click',e=>{e.stopPropagation();AK.sfx('click');pause()});
$('stripFails').addEventListener('click',e=>{e.stopPropagation();AK.sfx('click');AK.paused=true;collection('fails',()=>{panel.hidden=true;AK.paused=false})});
$('stripAch').addEventListener('click',e=>{e.stopPropagation();AK.sfx('click');AK.paused=true;achievements(()=>{panel.hidden=true;AK.paused=false})});
$('muteB').addEventListener('click',()=>{AK.muted=!AK.muted;$('muteB').setAttribute('aria-pressed',String(!AK.muted));$('wave').style.display=AK.muted?'none':'';if(AK.muted)AK.stopVoice();AK.AC();AK.applyVolumes()});
addEventListener('keydown',e=>{
  if(e.target&&e.target.tagName==='INPUT')return;
  if(/^[1-4]$/.test(e.key)&&choosing){AK.pickIndex(+e.key-1);return}
  if((e.key===' '||e.key==='Enter')&&AK.talking()){AK.skipLine();e.preventDefault();return}
  if(e.key==='Escape'){if(!panel.hidden&&chap&&AK.paused)resume();else if(chap)pause();}
  if(e.key==='m'||e.key==='M')$('muteB').click();
  if(e.key==='f'||e.key==='F')toggleFs();
});
/* secret hotspots: scenes can list hot:[{x,y,r,run}] in world coordinates (active during choices) */
AK.hotTap=function(e){if(!choosing||!choosing.hot)return false;const r=AK.$('cv').getBoundingClientRect();const sx=(e.clientX-r.left)/r.width*W,sy=(e.clientY-r.top)/r.height*H;
  const z=Math.max(1,AK.cam.z),hw=W/(2*z),hh=H/(2*z);const cx=Math.min(W-hw+60,Math.max(hw-60,AK.cam.x)),cy=Math.min(H-hh+60,Math.max(hh-60,AK.cam.y));
  const wx=(sx-W/2)/z+cx,wy=(sy-H/2)/z+cy;
  for(const h of choosing.hot){if(Math.hypot(wx-h.x,wy-h.y)<h.r){AK.thaw=performance.now()+1600;h.run();return true}}return false};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&chap&&!AK.paused&&choosing==null&&panel.hidden)pause()});

/* ---------------- test hooks + boot ---------------- */
window.__game={go:id=>go(id,true),play:id=>go(id,false),start:startChapter,pick:i=>AK.pickIndex(i),speed:v=>{AK.SPEED=v},get state(){return AK.state()},prog:P,CH,menu,chapter:n=>{chap=CH[n-1]}};
AK.boot=function(){menu()};
})();
