// Match engine. Authoritative: whoever runs this object (the server, the host's browser, or the
// local device) is the only one that knows prices during the quiz. Everyone else only gets messages.
import {clamp,rng,sample,uid,hash} from './util.js';
import {PRODUCTS,pickPool,matchPrices,MATCH_CATS,CATS} from './products.js';
import {scoreRound} from './scoring.js';
export const DEFAULTS={store:'supermarket',size:'medium',count:50,cats:MATCH_CATS.slice(),min:10,max:10000,difficulty:'mixed',questions:10,memory:180,answer:20,tol:50,strict:false,steal:false,powerups:true,teams:false,mode:'versus',group:2,spread:.3,maxPlayers:6,isPublic:false,custom:null,sequential:false};
export const POWERUPS={extra:['Extra guess','Lets you send one more guess this round. The closer one counts.'],time:['Time boost','Adds 10 seconds to your own timer.'],hint:['Price hint','Shows a price range that contains the answer.'],double:['Double points','Doubles whatever you score this round.'],category:['Category hint','Shows the section this product belongs to.'],steal:['Steal chance','If someone else is closest, you get one shot to beat them.']};
const num=(v,a,b,d)=>Number.isFinite(+v)?clamp(Math.round(+v),a,b):d;
export function cleanSettings(s={}){const d=DEFAULTS;const o={...d};
  o.store=String(s.store||d.store).slice(0,30);o.size=['small','medium','large','mega','custom'].includes(s.size)?s.size:d.size;o.count=num(s.count,5,400,d.count);
  o.cats=Array.isArray(s.cats)?s.cats.filter(c=>CATS[c]):d.cats.slice();if(!o.cats.length)o.cats=d.cats.slice();
  o.min=num(s.min,0,1e6,d.min);o.max=num(s.max,o.min+1,1e7,d.max);o.difficulty=['easy','medium','hard','extreme','mixed'].includes(s.difficulty)?s.difficulty:'mixed';
  o.questions=num(s.questions,1,100,d.questions);o.memory=num(s.memory,10,1800,d.memory);o.answer=num(s.answer,5,120,d.answer);o.tol=num(s.tol,0,1e5,d.tol);
  for(const k of['strict','steal','powerups','teams','isPublic','sequential'])o[k]=!!(s[k]??d[k]);o.mode=s.mode==='tournament'?'tournament':'versus';o.group=[2,3,4,6].includes(+s.group)?+s.group:2;
  o.maxPlayers=num(s.maxPlayers,2,16,d.maxPlayers);o.spread=typeof s.spread==='number'?clamp(s.spread,0,.5):d.spread;
  if(s.custom&&typeof s.custom==='object'&&JSON.stringify(s.custom).length<60000)o.custom=s.custom;return o}
export const stageName=n=>n>8?'Qualification round':n>4?'Quarter-final':n>2?'Semi-final':'Final';
export class Match{
  // send(pid|null, msg): null means everyone. now(): clock in ms. manual: no timers (hot-seat play drives the clock itself).
  constructor({settings,send,now=()=>Date.now(),secret,manual=false}){this.s=cleanSettings(settings);this.out=send;this.now=now;this.secret=secret||uid()+uid();this.manual=manual;this.players=[];this.phase='lobby';this.round=-1;this.history=[];this.timers=[];this.matchNo=0}
  get active(){return this.players.filter(p=>p.role==='player')}
  get alive(){return this.active.filter(p=>!p.out)}
  add({id=uid(),name='Shopper',role='player',team=0,look=null,cpu=0}){const full=this.active.length>=this.s.maxPlayers;const late=this.phase!=='lobby';
    if(role==='player'&&(full||late))role='spectator';const p={id,name:String(name).slice(0,18)||'Shopper',role,team:team?1:0,look,cpu,ready:false,score:0,streak:0,out:false,online:true,power:{},done:false,wins:0,exact:0,ms:[],diffs:[]};
    if(!team&&role==='player'&&this.s.teams)p.team=this.active.length%2;this.players.push(p);this.lobby();return p}
  drop(id){const p=this.get(id);if(!p)return;p.online=false;if(this.phase==='lobby')this.players=this.players.filter(x=>x!==p);this.lobby();this.check()}
  back(id){const p=this.get(id);if(!p)return null;p.online=true;this.lobby();return p}
  get(id){return this.players.find(p=>p.id===id)}
  pub(){return this.players.map(p=>({id:p.id,name:p.name,role:p.role,team:p.team,ready:p.ready,score:p.score,out:p.out,online:p.online,look:p.look,cpu:p.cpu,locked:!!(this.guesses&&this.guesses[p.id]),done:p.done}))}
  lobby(){this.out(null,{t:'lobby',phase:this.phase,players:this.pub(),settings:this.s,stage:this.stage||null})}
  setSettings(s){if(this.phase!=='lobby'&&this.phase!=='results')return;this.s=cleanSettings({...this.s,...s});this.lobby()}
  ready(id,v=true){const p=this.get(id);if(p){p.ready=!!v;this.lobby()}}
  team(id,t){const p=this.get(id);if(p&&this.phase==='lobby'){p.team=t?1:0;this.lobby()}}
  after(ms,f){if(this.manual)return;const h=setTimeout(f,ms);this.timers.push(h);return h}
  clear(){this.timers.forEach(clearTimeout);this.timers=[]}
  start(){if(this.phase!=='lobby'&&this.phase!=='results')return'The match has already started.';if(this.active.length<(this.solo?1:2))return'You need at least two players to start.';
    if(this.s.teams&&!this.solo){const t=new Set(this.active.map(p=>p.team));if(t.size<2)return'Both teams need at least one player.'}
    this.clear();this.matchNo++;const seed=this.secret+this.matchNo;this.r=rng(hash('m'+seed));const s=this.s;
    this.pool=s.custom?.products?.length?s.custom.products.filter(i=>PRODUCTS[i]).slice(0,400):pickPool({...s,seed});if(this.pool.length<1)return'No products fit those settings. Widen the price range or add categories.';
    this.prices=matchPrices(this.pool,seed,s.spread,s.min,s.max);this.nq=Math.min(s.questions,this.pool.length);
    for(const p of this.players){Object.assign(p,{score:0,streak:0,out:false,done:false,wins:0,exact:0,ms:[],diffs:[],ready:false,power:{}});if(s.powerups)for(const k in POWERUPS)p.power[k]=1}
    this.queue=sample(this.r,this.pool,this.pool.length);this.round=-1;this.history=[];this.phase='memory';this.stageNo=0;this.stage=s.mode==='tournament'?stageName(this.active.length):null;
    if(s.mode==='tournament')this.draw();
    const base={t:'memory',pool:this.pool,secs:s.memory,settings:s,no:this.matchNo,groups:this.groups||null,stage:this.stage,total:this.nq};
    this.deadline=this.now()+s.memory*1000+4000;
    for(const p of this.players)this.out(p.id,{...base,endsIn:this.deadline-this.now(),prices:p.role==='player'?this.prices:null}); // spectators never receive prices
    this.lobby();this.after(s.memory*1000+4000,()=>this.quiz());return null}
  finishMemory(id){const p=this.get(id);if(p&&this.phase==='memory'){p.done=true;this.lobby();if(!this.manual&&this.alive.every(x=>x.done||!x.online))this.quiz()}}
  draw(){const a=this.r.shuffle(this.alive.map(p=>p.id));this.groups=[];const g=this.s.group;for(let i=0;i<a.length;i+=g)this.groups.push(a.slice(i,i+g));if(this.groups.length>1&&this.groups.at(-1).length===1&&g>2){this.groups.at(-2).push(...this.groups.pop())}
    this.stagePts={};this.stageQ=0;const stages=this.stagesLeft(a.length);this.qPer=Math.max(2,Math.round(this.nq/Math.max(1,stages)))}
  stagesLeft(n){let k=0;while(n>1){n=Math.ceil(n/this.s.group);k++}return k}
  quiz(){if(this.phase!=='memory')return;this.clear();this.phase='quiz';this.out(null,{t:'hide'});this.lobby();this.manual?0:this.after(2500,()=>this.next())}
  next(){this.clear();const over=this.s.mode==='tournament'?this.alive.length<=1:this.round+1>=this.nq;if(over||!this.queue.length)return this.finish();
    this.round++;this.pid=this.queue.shift();this.guesses={};this.extra={};this.doubles={};this.stealers=new Set();this.personal={};this.phase='question';const t=this.s.answer*1000;this.askedAt=this.now();this.deadline=this.askedAt+t;
    this.out(null,{t:'question',n:this.round+1,of:this.s.mode==='tournament'?null:this.nq,product:this.pid,secs:this.s.answer,endsIn:t,stage:this.stage,groups:this.groups||null});
    this.cpuPlay();this.after(t+400,()=>this.lock())}
  limitFor(p){return this.deadline+(this.personal[p.id]||0)}
  guess(id,v){const p=this.get(id);if(!p||p.role!=='player'||p.out)return'You are watching this match.';v=Math.round(+v);if(!Number.isFinite(v)||v<0||v>1e8)return'Enter a number.';
    if(this.phase==='steal')return this.trySteal(p,v);if(this.phase!=='question')return'Answers are closed.';if(!this.manual&&this.now()>this.limitFor(p)+600)return'Time is up.';
    const g=this.guesses[id];if(g){if(!this.extra[id]||this.extra[id].used)return'Your answer is already locked.';this.extra[id].used=true;const a=Math.abs(g.v-this.prices[this.pid]),b=Math.abs(v-this.prices[this.pid]);if(b<a)this.guesses[id]={v,ms:this.now()-this.askedAt}}
    else this.guesses[id]={v,ms:this.now()-this.askedAt};
    this.out(id,{t:'locked',v,canMore:!!(this.extra[id]&&!this.extra[id].used)});this.lobby();this.check();return null}
  check(){if(this.manual)return;if(this.phase==='question'&&this.alive.every(p=>(this.guesses[p.id]&&!(this.extra[p.id]&&!this.extra[p.id].used))||!p.online))this.lock();if(this.phase==='memory'&&this.alive.length&&this.alive.every(x=>x.done||!x.online))this.quiz()}
  power(id,k){const p=this.get(id);if(!p||!this.s.powerups||p.out||p.role!=='player')return'Power-ups are off.';if(this.phase!=='question')return'Use power-ups while a question is open.';if(!p.power[k])return'Already used.';
    if(this.guesses[id]&&!(k==='extra'||k==='double'||k==='steal'))return'Your answer is locked.';p.power[k]--;const price=this.prices[this.pid];let data=null;
    if(k==='extra')this.extra[id]={used:false};if(k==='time'){this.personal[id]=10000;if(!this.manual){this.clear();this.after(this.deadline+10400-this.now(),()=>this.lock())}data={add:10}}
    if(k==='hint'){const r=this.r,w=r.range(.28,.4),o=r.range(.25,.75);const a=Math.max(1,price*(1-w*o)),b=price*(1+w*(1-o));const st=price>1000?100:price>200?10:5;data={lo:Math.floor(a/st)*st,hi:Math.ceil(b/st)*st}}
    if(k==='double')this.doubles[id]=1;if(k==='category')data={cat:CATS[PRODUCTS[this.pid].cat][0]};if(k==='steal')this.stealers.add(id);
    this.out(id,{t:'power',k,data,left:p.power});this.out(null,{t:'powerUsed',id,name:p.name,k});return null}
  lock(){if(this.phase!=='question')return;this.clear();for(const p of this.alive)this.guesses[p.id]??=null;
    const rows=Object.entries(this.guesses).filter(([,g])=>g).map(([id,g])=>({id,d:Math.abs(g.v-this.prices[this.pid]),v:g.v})).sort((a,b)=>a.d-b.d);
    const lead=rows[0];const who=(this.s.steal?this.alive.map(p=>p.id):[...this.stealers]).filter(i=>lead&&i!==lead.id&&!this.get(i)?.out);
    if(lead&&lead.d>0&&who.length){this.phase='steal';this.stealOpen=new Set(who);this.lead=lead;this.deadline=this.now()+9000;this.out(null,{t:'steal',leader:lead.id,value:lead.v,who,endsIn:9000});
      for(const p of this.alive)if(p.cpu&&this.stealOpen.has(p.id))this.after(1500+this.r()*3000,()=>{if(this.phase==='steal')this.trySteal(p,this.cpuGuess(p))});this.after(9400,()=>this.reveal());return}
    this.reveal()}
  trySteal(p,v){if(!this.stealOpen.has(p.id))return'You cannot steal this round.';this.stealOpen.delete(p.id);const d=Math.abs(v-this.prices[this.pid]);if(d<this.lead.d){this.guesses[p.id]={v,ms:this.now()-this.askedAt,stole:true};this.lead={id:p.id,d,v}}this.out(p.id,{t:'locked',v});if(!this.stealOpen.size)this.manual?0:this.reveal();return null}
  reveal(){if(this.phase!=='question'&&this.phase!=='steal')return;this.clear();this.phase='reveal';const price=this.prices[this.pid];const streaks={};for(const p of this.active)streaks[p.id]=p.streak;
    const res=scoreRound({price,guesses:this.guesses,tol:this.s.tol,strict:this.s.strict,limit:this.s.answer*1000,streaks,doubles:this.doubles});
    for(const r of res.rows){const p=this.get(r.pid);if(!p)continue;p.score+=r.total;if(r.v!=null){p.ms.push(r.ms);p.diffs.push(r.diff)}if(r.diff===0)p.exact++;if(res.winners.includes(r.pid)){p.wins++}p.streak=r.v!=null&&r.diff<=Math.max(25,this.s.tol)?p.streak+1:0;if(this.stagePts)this.stagePts[p.id]=(this.stagePts[p.id]||0)+r.total}
    const row={product:this.pid,price,rows:res.rows.map(r=>({...r,stole:!!this.guesses[r.pid]?.stole})),winners:res.winners,tie:res.tie,inside:res.inside,stage:this.stage};this.history.push(row);
    let stageEnd=null;if(this.s.mode==='tournament'){this.stageQ++;if(this.stageQ>=this.qPer)stageEnd=this.endStage()}
    const last=this.s.mode==='tournament'?this.alive.length<=1:this.round+1>=this.nq;
    this.out(null,{t:'reveal',...row,n:this.round+1,stageEnd,last});this.lobby();this.after(stageEnd?9000:6000,()=>this.next())}
  endStage(){const score=id=>this.stagePts[id]||0;const res=[];const through=[];
    const T=this.s.teams;for(const g of this.groups){const sorted=g.slice().sort((a,b)=>score(b)-score(a)||(this.get(b).wins-this.get(a).wins)||(avg(this.get(a).diffs)-avg(this.get(b).diffs)));res.push(sorted.map(id=>({id,name:this.get(id).name,pts:score(id)})));through.push(sorted[0])}
    for(const p of this.alive)if(!through.includes(p.id)){p.out=true;p.outAt=this.stage}const name=this.stage;this.bracket??=[];this.bracket.push({stage:name,groups:res});
    if(through.length>1){this.stageNo++;this.stage=stageName(through.length);this.draw()}return{stage:name,groups:res,through,next:through.length>1?this.stage:null,groupsNext:through.length>1?this.groups:null}}
  finish(){this.clear();this.phase='results';const rows=this.active.map(p=>({id:p.id,name:p.name,team:p.team,cpu:p.cpu,score:p.score+0,wins:p.wins,exact:p.exact,avgDiff:avg(p.diffs),fastest:p.ms.length?Math.min(...p.ms):null,outAt:p.outAt||null}));
    for(const r of rows){if(r.wins===this.history.length&&r.wins>1){r.perfect=75;r.score+=75}}
    let win;if(this.s.mode==='tournament'){win=[this.alive[0]?.id];rows.sort((a,b)=>(win.includes(b.id)-win.includes(a.id))||b.score-a.score)}
    else if(this.s.teams){const t=[0,0];rows.forEach(r=>t[r.team]+=r.score);const w=t[0]===t[1]?-1:t[0]>t[1]?0:1;win=w<0?rows.map(r=>r.id):rows.filter(r=>r.team===w).map(r=>r.id);this.teamScore=t;rows.sort((a,b)=>b.score-a.score)}
    else{rows.sort((a,b)=>b.score-a.score);win=rows.filter(r=>r.score===rows[0]?.score).map(r=>r.id)}
    for(const r of rows)if(win.includes(r.id)){r.victory=100;r.score+=100}
    for(const r of rows){const p=this.get(r.id);if(p)p.score=r.score}
    this.result={t:'results',rows,winners:win,tie:win.length>1&&!this.s.teams,teamScore:this.s.teams?this.teamScore:null,history:this.history,bracket:this.bracket||null,settings:this.s};this.bracket=null;this.groups=null;this.out(null,this.result);this.lobby()}
  again(){if(this.phase!=='results')return;this.phase='lobby';for(const p of this.players)p.ready=false;this.lobby()}
  cpuGuess(p){const price=this.prices[this.pid];const e=[.42,.24,.12,.05][clamp(p.cpu-1,0,3)];if(this.r()<[.02,.08,.2,.4][clamp(p.cpu-1,0,3)])return price;return Math.max(1,Math.round(price*(1+this.r.gauss()*e)))}
  cpuPlay(){for(const p of this.alive)if(p.cpu){const t=2000+this.r()*this.s.answer*550;if(this.manual)this.guesses[p.id]={v:this.cpuGuess(p),ms:t};else this.after(t,()=>this.guess(p.id,this.cpuGuess(p)))}}
  // Everything a late joiner or a reconnecting player is allowed to know right now.
  snapshot(id){const p=this.get(id);const m={t:'sync',phase:this.phase,settings:this.s,players:this.pub(),pool:this.pool||null,stage:this.stage||null};
    if(this.phase==='memory'){m.endsIn=this.deadline-this.now();if(p?.role==='player')m.prices=this.prices}
    if(this.phase==='question'){m.question={t:'question',n:this.round+1,of:this.nq,product:this.pid,secs:this.s.answer,endsIn:this.deadline-this.now(),stage:this.stage};m.mine=this.guesses[id]?.v??null}
    if(this.phase==='results')m.result=this.result;return m}
}
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:1e9;
