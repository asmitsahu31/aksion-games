// Hand-to-hand fighting rules: who gets hit, blocks, dodges, wobbles, gets grabbed or thrown.
import {G,sat,clamp,dampAng,damp,wrap,dist2,R} from './core.js';
import {MOVES,BLOW,nextMove,STYLES,styleOf} from './moves.js';
import {npcs,WEAPONS,later,say} from './npc.js';
import {cars} from './vehicles.js';
import * as City from './city.js';
import * as FX from './fx.js';
import {sfx,A} from './audio.js';
import {I} from './input.js';
import {TAUNT,PAIN,AMAN} from './barks.js';
import {play} from './voice.js';
export const FT={hits:0,t:0,name:'',nameT:0,sub:'',word:'',wordT:0,seq:[],seqT:0,dmg:0};
const PAINT={TAUNT,PAIN,WIN:AMAN.filter(t=>/kaun|ghar|halka|baith|laga/.test(t)),ATT:AMAN.filter(t=>/Ye le|Surat|swaad/.test(t))};
export const pop=(n,s='')=>{FT.name=n;FT.sub=s;FT.nameT=1.5};const word=(t,c)=>{FT.word=t;FT.wordT=.9;FT.wc=c};
const star=(x,y,z,big,c=0xfff0c0)=>{FX.puff(x,y,z,{life:.16,s0:big?.3:.18,s1:big?1.15:.7,k:2,c,a:.95,hot:big?3.2:2});FX.sparks&&big&&FX.sparks(x,y,z,4)};
// one blow arriving. Returns what became of it.
export function land(att,t,name,o={}){const b=BLOW[name]||BLOW.jab,pl=G.player,ax=att.x,az=att.z,dx=t.x-ax,dz=t.z-az,d=Math.hypot(dx,dz)||.01,ux=dx/d,uz=dz/d,x=t.x-ux*.28,z=t.z-uz*.28,y=(t.y||0)+(b.re==='hitB'?1.0:1.5);const mine=att===pl;let dmg=b.dmg*(o.k||1)*(o.x||1),knock=o.knock||b.knock,push=(b.push||1.8)*(o.push||1);
  if(t===pl){if(pl.dead||pl.car||pl.safeT>0||pl.stun>0)return'no';if(pl.dodgeT>0){if(!pl.dodged){pl.dodged=1;word('Side!','#8fe8ff');G.slowmo=Math.max(G.slowmo||0,.28)}return'dodge'}
    if(pl.blocking&&!o.free){if(pl.blockT<.26){word('Wapas lo!','#ffd34d');sfx('parry',pl);star(x,y,z,1,0xfff6d0);G.slowmo=.32;G.shake=Math.max(G.shake||0,.1);A.buzz(25);pl.p.strike('parry');att.stagger?.(1.5);pl.open=att;pl.openT=1.4;return'parry'}
      pl.hurt(dmg*(b.brk?.3:.12),att,{push:[ux*push*.6,uz*push*.6],quiet:1});pl.p.react('blockhit');sfx('blockh',pl);star(x,y,z,0,0xc8d8ff);return'block'}
    const heavy=knock&&dmg>8&&!(pl.knT>0);if(heavy)pl.knT=5;if(pl.hold)pl.release(true);pl.hurt(dmg,att,{push:[ux*push,uz*push],knock:heavy});sfx(b.snd,pl);star(x,y,z,heavy);G.shake=Math.max(G.shake||0,heavy?.3:.13);if(!heavy){pl.p.react(b.re,null,R()<.5);pl.stn=Math.max(pl.stn||0,.24)}FT.hits=0;pl.seq='';return'hit'}
  // against everyone else
  const n=t,st=n.st||(n.st=STYLES[styleOf(n.kind,n.p.seed)]);if(n.dead||n.untouch)return'no';const awake=n.team!=='civ'&&(n.state==='fight'||n.state==='cop'||n.team==='ally')&&!(n.dizT>0)&&!(n.stn>0)&&!(n.down>0)&&!n.heldBy;
  const facing=Math.abs(wrap(Math.atan2(-dx,-dz)-n.p.yaw))<1.3,K=(G.easy<1?.6:1)*(n.mild?.4:1);
  if(awake&&facing&&!o.sure){const r=R();if(r<st.dod*K&&!o.end){const s=R()<.5?1:-1;n.p.strike(name==='jab'||b.re==='hitL'?'duck':'dodge');n.vx=uz*s*3.2-(-ux)*1.2;n.vz=-ux*s*3.2+uz*1.2;n.cd=Math.min(n.cd,.45);sfx('swing',n);if(mine)word('Bach gaya','#c8d0e0');return'dodge'}
    if(r<(st.dod+st.blk*(o.end?.4:1)*(n.boss?1.15:1))*K){if(b.brk){n.p.react('blockhit');n.daze=(n.daze||0)+.3;n.stn=.45;sfx('blockh',n);star(x,y,z,1,0xc8d8ff);n.vx=ux*3;n.vz=uz*3;n.hurt(dmg*.45,att,{});if(mine)word('Block toota!','#ffb04d');return'break'}
      n.p.react('blockhit');n.vx=ux*1.2;n.vz=uz*1.2;n.hurt(dmg*.12,att,{soft:1});sfx('blockh',n);star(x,y,z,0,0xc8d8ff);if(mine){word('Block','#c8d0e0');FT.t=1.4}return'block'}}
  const tough=st.tough||n.boss;let re=b.re||'hitU';if(n.dizT>0){knock=knock||o.end}n.daze=(n.daze||0)*.9+(b.daze||.10)*(tough?.55:1);const lie=n.down>0;
  if(!lie){const light=tough&&!o.end&&!b.brk&&R()<.55;if(!light){n.p.react(re,null,re==='hitS'&&R()<.5);n.stn=Math.max(n.stn||0,re==='hitS'?.6:o.end?.5:.34);n.atk=null;n.warn=0}}
  if(!knock&&n.team==='goon'&&!(n.bubT>0)&&R()<.13)say(n,R.pick(PAINT.PAIN),1.3);if(knock&&n.boss)knock=n.dizT>0||R()<.35;if(b.up&&knock&&!n.boss){n.vy=3.4;n.p.y+=.09}
  const dead=n.hurt(dmg,att,{push:[ux*push,uz*push],knock,melee:1,low:b.low});sfx(b.snd,n);star(x,y,z,knock||o.end);
  if(!dead&&!knock&&n.daze>=(n.boss?2.6:tough?1.7:1.15)&&!(n.dizT>0))dizzy(n,n.boss?1.9:2.7);
  if(mine){FT.hits++;FT.t=1.9;G.shake=Math.max(G.shake||0,knock||o.end?.24:.09);A.buzz(knock?28:10);G.hitStop=knock||o.end?.085:.04;if(dead&&n.team==='goon'&&!npcs.some(q=>q.team==='goon'&&!q.dead&&q.state==='fight'&&dist2(q,pl)<22)){G.slowmo=.75;if(R()<.5&&!G.talking)later(.5,()=>{if(!G.talking&&!pl.dead)pl.quip?.(R.pick(PAINT.WIN))})}}
  if(mine&&n.team!=='goon'&&n.team!=='ally'&&!n.target)G.crime&&G.crime(n.team==='cop'?1.6:.5,'maar peet');return dead?'out':'hit'}
export function dizzy(n,t){n.dizT=t;n.daze=0;n.stn=0;n.atk=null;n.warn=0;n.p.strike('dizzy');sfx('daze',n);if(n===G.player)return}
// ---- the player's side
const REACH=(m,w)=>(BLOW[m]?.reach||1.55)+(w==='bat'?.55:0);
export const fighter={// mixed into Player
  quip(t){if(G.talking||this.p.vo)return;this.p.vo=play('aman',t,{bark:1});this.quipT=G.time},grunt(){if(G.time-(this.quipT??-9)>6&&!G.talking)this.quip(R.pick(PAINT.ATT))},
  foeNear(r=5.5){for(const n of npcs)if(!n.dead&&!n.car&&n.team==='goon'&&n.state==='fight'&&dist2(n,this)<r)return true;return false},
  melee(dt,on,w,m,vx,vz){const p=this.p;this.stn=Math.max(0,(this.stn||0)-dt);this.safeT=(this.safeT||0)-dt;this.knT=(this.knT||0)-dt;if(this.stun>0)this.safeT=.8;this.dodgeT=Math.max(0,(this.dodgeT||0)-dt);if(this.dodgeT<=0)this.dodged=0;this.openT=(this.openT||0)-dt;if(FT.t>0){FT.t-=dt;if(FT.t<=0)FT.hits=0}if(FT.nameT>0)FT.nameT-=G.rdt||dt;if(FT.wordT>0)FT.wordT-=G.rdt||dt;if(FT.seqT>0){FT.seqT-=dt;if(FT.seqT<=0)FT.seq=[]}
    const near=this.foeNear();this.fightT=near?1.2:Math.max(0,(this.fightT||0)-dt);G.fightUI=on&&w.melee&&this.fightT>0;if(!w.melee){this.hold&&this.release();return}
    this.blocking=on&&!!I.down.aim&&!p.punch?.n?.match?.(/hit[A-Z]/)&&!this.hold;this.blockT=this.blocking?(this.blockT||0)+dt:0;
    // which button
    let k=null;if(on){const F=this.fightT>0;if(I.hit.fire)k='P';else if(I.hit.kick||I.hit.reload||F&&I.pad&&I.hit.crouch)k='K';else if(I.hit.slap||F&&I.hit.swap)k='S';else if(I.hit.grab||F&&I.hit.act&&!G.prompt)k='G';if(I.down.fire&&I.kind!=='x'){this.fireT=(this.fireT||0)+dt;if(this.fireT>.34&&this.fireT<9&&!p.punch){this.fireT=9;k='S'}}else this.fireT=0;
      if(F&&(I.hit.jump||I.hit.aim&&m>.45)&&!this.hold&&this.stam>.08){k='D'}}
    if(this.stn>0)k=k==='D'?k:null;if(k){this.buf=k;this.bufT=this.hold?.6:.36}else if(this.bufT>0){this.bufT-=dt;if(this.bufT<=0)this.buf=null}
    if(this.hold)return this.holding(dt,vx,vz);
    const u=p.punch,M=u&&MOVES[u.n],since=u?u.t*u.d-M.hit*u.d:9;if(u&&!M.re)this.sinceT=0;else this.sinceT=(this.sinceT||0)+dt;
    if(this.sinceT>.72)this.seq='';const can=!u||M.re&&this.stn<=0||since>(u.end?.24:.10);if(!this.buf||!can||this.stun>0||p.crouch&&(p.crouch=0))return;const b=this.buf;this.buf=null;
    if(b==='D'){this.stam-=.10;const a=m>.2?Math.atan2(vx,vz):p.yaw+Math.PI;this.vx+=Math.sin(a)*7.4;this.vz+=Math.cos(a)*7.4;const sd=Math.sin(wrap(a-p.yaw));p.strike('dodge',null,sd<0);this.dodgeT=.34;this.dodged=0;sfx('swing',this);this.seq='';return}
    this.throwBlow(b,w,m,vx,vz)},
  target(rng,vx,vz,m){let best=null,bs=1e9;const a0=m>.3?Math.atan2(vx,vz):this.p.yaw;const test=(n,x,z,bias)=>{const d=Math.hypot(x-this.x,z-this.z);if(d>rng||Math.abs((n.y||0)-this.y)>1.4)return;const a=Math.abs(wrap(Math.atan2(x-this.x,z-this.z)-a0));if(a>1.9&&d>1.8)return;const s=d+a*1.7+bias;if(s<bs){bs=s;best=n}};for(const n of npcs){if(n.dead||n.car||n.team==='ally'||n.untouch)continue;test(n,n.x,n.z,(this.isFoe(n)?0:2.5)+(n.down>0?1.6:0)-(n.dizT>0?.6:0)-(n===this.open&&this.openT>0?1:0))}for(const t of G.targets||[])if(!t.dead)test(t,t.x,t.z,2);return best},
  throwBlow(b,w,m,vx,vz){this.fightT=Math.max(this.fightT||0,1.8);const p=this.p,bat=w.i==='bat',fast=p.speed>5.6&&(I.down.run||I.runLock),tg=this.target(fast?5.2:4.1,vx,vz,m);let mv,c=null,end=0,x=1,knock=0;
    if(b==='G'){this.seq='';if(tg&&tg.p&&dist2(tg,this)<2.6){p.yaw=Math.atan2(tg.x-this.x,tg.z-this.z);this.close(tg,1.0);p.strike('reach');sfx('swing',this);later(.17,()=>this.tryGrab(tg))}else{p.strike('reach');sfx('swing',this)}return}
    if(fast&&b!=='S'){mv=b==='K'?'fly':'charge';end=1;this.seq='';pop(b==='K'?'Local Pakdo':'Superfast Express');this.stam=Math.max(0,this.stam-.12)}
    else if(b==='K'&&tg&&tg.down>0&&dist2(tg,this)<1.7){mv='stomp';this.seq='';pop('Alarm Ghadi')}
    else if(bat&&b!=='K'){const i=this.seq===undefined||!this.seq?0:this.seq.length;mv=b==='S'?'bat3':['bat1','bat2','bat3'][i%3];end=mv==='bat3';this.seq=end?'':(this.seq||'')+'B'}
    else{const gap=this.seq&&this.sinceT>.20;const r=nextMove(this.seq||'',b,gap);mv=r.m;c=r.c;end=r.end;this.seq=r.q;if(gap)FT.seq.push('.');FT.seq.push(b);if(c){FT.seqT=.9;x=c.x||1;knock=c.knock}else FT.seqT=1.1;if(!c&&r.q.length<=1)FT.seq=[b];if(FT.seq.length>4)FT.seq=FT.seq.slice(-4)}
    const M=MOVES[mv];p.strike(mv,M.d*(bat?1:.94));p.punch.end=end;sfx('swing',this,1,end?.8:1.05);if(end&&R()<.4)this.grunt?.();
    if(tg){p.yaw=Math.atan2(tg.x-this.x,tg.z-this.z);this.close(tg,mv==='fly'?1.35:mv==='charge'?.9:b==='K'?1.25:bat?1.35:1.0,fast)}else{this.vx+=Math.sin(p.yaw)*(fast?7:2);this.vz+=Math.cos(p.yaw)*(fast?7:2)}
    this.cd=.05;this.stam=Math.max(0,this.stam-(end?.03:.008));later(M.hit*p.punch.d,()=>{if(this.dead||this.car||this.stun>0||!p.punch||p.punch.n!==mv)return;this.connect(mv,{c,end,x,knock,bat,tg})})},
  close(tg,gap,fast){const d=dist2(tg,this),l=clamp(d-gap,-.2,fast?3.4:1.9);if(l>.04){const a=Math.atan2(tg.x-this.x,tg.z-this.z);this.vx=Math.sin(a)*l*6.2;this.vz=Math.cos(a)*l*6.2}},
  connect(mv,o){const p=this.p,b=BLOW[mv],bat=o.bat,rng=REACH(mv,bat?'bat':'')+.2,arc=b?.arc||(bat?1.35:1.0),wide=mv==='spin'||bat||mv==='dslap';let got=0;const list=[...npcs].filter(n=>!n.dead&&!n.car&&n.team!=='ally'&&!n.untouch&&Math.abs(n.y-this.y)<1.4&&!(n.down>0&&mv!=='stomp'&&!bat)).map(n=>[dist2(n,this)-(n===o.tg?.5:0),n]).sort((a,c)=>a[0]-c[0]);
    for(const[d0,n]of list){const d=dist2(n,this);if(d>rng)continue;const a=Math.abs(wrap(Math.atan2(n.x-this.x,n.z-this.z)-p.yaw));if(a>arc&&d>.75)continue;if(got&&!wide)break;const open=n===this.open&&this.openT>0;const r=land(this,n,bat&&!b?(o.end?'haymaker':'hook'):mv,{k:(bat?2.1:1.22)*(G.save.fist||1)*(open?1.35:1),x:o.x,knock:o.knock||bat&&o.end,end:o.end,sure:open||mv==='stomp'});if(r!=='no'&&r!=='dodge')got++}
    const wr=bat?2.0:1.6;for(const t of[...(G.targets||[])])if(!t.dead&&dist2(t,this)<wr+(t.r||.5)){t.hit&&t.hit((bat?36:17)*(o.end?1.3:1),this);if(!got)sfx(bat?'bat':b?.snd||'punch',this);got++}
    if(!got)for(const c of cars){const S=Math.sin(c.yaw),C=Math.cos(c.yaw),dx=this.x+Math.sin(p.yaw)*.9-c.x,dz=this.z+Math.cos(p.yaw)*.9-c.z;if(Math.abs(dx*S+dz*C)<c.s.len/2&&Math.abs(dx*C-dz*S)<c.s.hw+.2&&Math.abs(c.y-this.y)<1.5){c.damage(bat?9:3,this);sfx('clang',c);FX.sparks(this.x+Math.sin(p.yaw),this.y+1,this.z+Math.cos(p.yaw),3);return}}
    if(got){if(bat)sfx('bat',this);if(o.c){pop(o.c.n);const done=G.save.combos??={};if(!done[o.c.q]){done[o.c.q]=1;if(Object.keys(done).length===1)G.tip&&G.tip('Pehla combo ho gaya! Baaki 13 pause menu ke Daav Pech mein hain.',5)}}}},
  tryGrab(t){if(this.dead||this.car||this.stun>0||t.dead||t.gone||t.down>0||dist2(t,this)>1.75)return;const st=t.st||(t.st=STYLES[styleOf(t.kind,t.p.seed)]);if(t.dizT>0||t===this.open&&this.openT>0&&!t.boss){this.hold=t;t.heldBy=this;t.dizT=0;t.stn=0;t.atk=null;t.p.strike('held');this.doThrow('swingthrow','The End');return}
    const awake=t.state==='fight'&&!(t.stn>0);if(t.boss||awake&&R()<st.blk*.8*(G.easy<1?.5:1)){t.p.strike('parry');t.stn=.2;word('Haath jhatak diya','#c8d0e0');sfx('blockh',t);return}
    this.hold=t;t.heldBy=this;this.holdT=2.6;this.holdN=0;t.atk=null;t.warn=0;t.p.act=null;t.p.strike('held');this.p.strike('hold');sfx('cloth',this);this.seq='';word('Pakda!','#ffd34d');if(t.team==='civ'||t.team==='cop')G.crime&&G.crime(t.team==='cop'?1.5:.4,'maar peet')},
  release(hard){const t=this.hold;if(!t)return;this.hold=null;t.heldBy=null;if(!t.dead){t.p.punch=null;t.p.spin=0;t.cd=.5;t.stn=.25}if(this.p.punch&&/hold|headbutt|knee|earslap/.test(this.p.punch.n))this.p.punch=null},
  holding(dt,vx,vz){const p=this.p,t=this.hold;if(!t||t.dead||t.gone||this.stun>0||this.dead){this.release();return}this.holdT-=dt;if(!p.punch)p.strike('hold');const u=p.punch,busy=u.n!=='hold';
    if(/throw/.test(u.n)){const M=MOVES[u.n],h=u.t/M.hit,a=p.yaw+p.spin,r=u.n==='throw'?.72-.25*Math.sin(sat(h)*Math.PI):.95;t.p.x=this.x+Math.sin(a)*r;t.p.z=this.z+Math.cos(a)*r;t.p.yaw=a+Math.PI;t.p.lift=u.n==='throw'?Math.sin(sat(h)*Math.PI)*.75:.25*sat(h*2);t.p.pitch=u.n==='throw'?-1.6*sat(h*1.2-.2):-.5*sat(h*2);return}
    const a=Math.atan2(vx,vz);if(Math.hypot(vx,vz)>.3&&!busy)p.yaw=dampAng(p.yaw,a,5,dt);t.p.x=damp(t.p.x,this.x+Math.sin(p.yaw)*.74,22,dt);t.p.z=damp(t.p.z,this.z+Math.cos(p.yaw)*.74,22,dt);t.p.yaw=p.yaw+Math.PI;
    if(this.holdT<=0&&!busy){this.release();t.p.strike('parry');word('Chhoot gaya','#c8d0e0');return}if(!this.buf||busy)return;const b=this.buf;this.buf=null;if(b==='D'){this.release();return}
    if(b==='G'||this.holdN>=3){this.doThrow('throw','Dhobi Pachhad',vx,vz);return}const mv={P:'headbutt',K:'knee',S:'earslap'}[b],nm={P:'Nariyal Phod',K:'Ghutna Seva',S:'Kaan Ke Neeche'}[b];this.holdN++;p.strike(mv);sfx('swing',this);this.holdT=Math.max(this.holdT,1.1);later(MOVES[mv].hit*p.punch.d,()=>{if(this.hold!==t||t.dead)return;const r=BLOW[mv];pop(nm);FT.hits++;FT.t=1.9;const dead=t.hurt(r.dmg*1.22*(G.save.fist||1),this,{push:[0,0],melee:1});sfx(r.snd,t);star(t.x,t.y+(mv==='knee'?1.0:1.55),t.z,1);G.hitStop=.06;G.shake=Math.max(G.shake||0,.18);A.buzz(20);t.daze=(t.daze||0)+(r.daze||.2);if(dead){this.release();return}t.p.strike(r.re);later(.24,()=>{if(this.hold===t)t.p.strike('held')})})},
  doThrow(mv,nm,vx=0,vz=0){const p=this.p,t=this.hold;if(Math.hypot(vx,vz)>.3)p.yaw=Math.atan2(vx,vz)-(mv==='throw'?Math.PI:0);p.strike(mv);sfx('swing',this,1,.7);this.holdT=3;later(MOVES[mv].hit*p.punch.d,()=>{if(this.hold!==t)return;this.hold=null;t.heldBy=null;t.p.lift=0;t.p.pitch=0;pop(nm);const a=mv==='throw'?p.yaw+Math.PI:p.yaw+p.spin+.6;const f=mv==='throw'?8:11;t.p.punch=null;t.p.spin=0;t.vy=mv==='throw'?2.4:3.6;t.p.y+=.25;FT.hits++;FT.t=2.2;const dead=t.hurt(BLOW[mv].dmg*1.22*(G.save.fist||1),this,{push:[Math.sin(a)*f,Math.cos(a)*f],knock:1,force:1,melee:1});t.flyT=.75;t.flown=new Set([t]);t.p.yaw=a+Math.PI;sfx('heavy',t);G.hitStop=.08;G.shake=Math.max(G.shake||0,.3);A.buzz(40)})}};
// ---- everyone else's side, called from the crowd code
export function npcFight(n,dt){// returns true when the body is busy and must not think
  const p=n.p;if(n.warn>0)n.warn-=dt;if(n.daze>0)n.daze=Math.max(0,n.daze-dt*.16);
  if(n.flyT>0){n.flyT-=dt;for(const q of npcs){if(n.flown.has(q)||q.dead||q.car||q.team==='ally'||q.untouch)continue;if(dist2(q,n)<1.15&&Math.hypot(n.vx,n.vz)>2.5){n.flown.add(q);q.hurt(16,G.player,{push:[n.vx*.7,n.vz*.7],knock:!q.boss,melee:1});sfx('thud',q);star(q.x,q.y+1,q.z,1);word('Bowling!','#ffd34d');FT.hits++}}}
  if(n.heldBy){if(n.heldBy.hold!==n){n.heldBy=null;p.lift=0;p.pitch=0}else{p.speed=0;p.guard=0;return true}}
  if(n.dizT>0){n.dizT-=dt;p.speed=0;p.guard=0;if(!p.punch)p.strike('dizzy');if((n.t*3|0)!==n._z){n._z=n.t*3|0;const a=n.t*5;FX.puff(n.x+Math.sin(a)*.28,n.y+1.95,n.z+Math.cos(a)*.28,{life:.5,s0:.12,s1:.05,k:2,c:0xffe060,a:1,hot:2.6})}if(n.dizT<=0){p.punch=null;n.cd=.6}return true}
  if(n.stn>0){n.stn-=dt;p.speed=damp(p.speed,0,12,dt);return true}return false}
export function npcMelee(n,t,dt,d,a,w){const p=n.p,st=n.st||(n.st=STYLES[styleOf(n.kind,p.seed)]),pl=G.player,bat=w.i==='bat';const tx=t.car?t.car.x:t.x,tz=t.car?t.car.z:t.z;p.guard=d<4.5?1:0;
  if(n.atk){// in the middle of a string
    p.speed=damp(p.speed,0,12,dt);p.yaw=dampAng(p.yaw,a,n.atk.go?3:10,dt);if(n.atk.wait>0){n.atk.wait-=dt;return}if(n.atk.go){if(!p.punch){n.atk.go=0;n.atk.i++;if(n.atk.i>=n.atk.s.length){n.atk=null;if(t===pl)G.meleeSlots=Math.max(0,(G.meleeSlots||1)-1);n.cd=R.r(1.0,2.0)/st.spd/(n.boss?1.4:1)}}return}
    const mv=n.atk.s[n.atk.i],M=MOVES[mv]||MOVES.jab,B2=BLOW[mv]||BLOW.haymaker,far=mv==='charge'?3.4:(B2.reach||1.6)+.1;if(d>far+.9&&!t.car){n.atk=null;if(t===pl)G.meleeSlots=Math.max(0,(G.meleeSlots||1)-1);n.cd=.4;return}
    n.atk.go=1;const D=M.d*1.18/st.spd;p.strike(mv,D);sfx('swing',n);const l=clamp(d-(B2.reach?1.25:.95),0,mv==='charge'?2.8:.95);n.vx=Math.sin(a)*l*4.6;n.vz=Math.cos(a)*l*4.6;const me=n;later(M.hit*D,()=>{if(me.dead||me.gone||me.down>0||me.stn>0||me.dizT>0||me.heldBy||!p.punch||p.punch.n!==mv)return;const q=t.car||t,dd=dist2(me,q);if(dd>(B2.reach||1.6)*(bat?1.35:1.12)+(t.car?1.2:.12))return;if(t.car){t.car.damage(4,me);sfx('clang',me);return}if(Math.abs(wrap(Math.atan2(t.x-me.x,t.z-me.z)-p.yaw))>1.1)return;
      const r=land(me,t,BLOW[mv]?mv:mv==='bat3'?'haymaker':'hook',{k:(t===pl?.56:.8)*me.dmgK*(bat?1.7:1),end:0});if(bat&&r!=='dodge')sfx('bat',me)});return}
  const reach=w.range*(t.car?1.9:1.05);if(d>reach+.35){n.moveTo(tx,tz,d>5?5.6:d>3?3.4:2.1,dt,.5);p.yaw=dampAng(p.yaw,a,7,dt);if(d<4&&d>2.4&&st.seq.includes('charge')&&n.cd<=0&&R()<dt*1.2)start(['charge']);return}
  // circle and look for a gap
  p.yaw=dampAng(p.yaw,a,12,dt);n.circT=(n.circT||0)-dt;if(n.circT<=0){n.circT=R.r(.8,2);n.circ=R.pick([-1,-1,0,1,1])}const wait=n.cd>.35,s=a+Math.PI/2,side=n.circ*(wait?.95:.35),back=wait&&d<1.9?-.8:0;for(const q of npcs)if(q!==n&&!q.dead&&q.team===n.team&&q.state==='fight'&&!q.car){const ex=n.x-q.x,ez=n.z-q.z,e=Math.hypot(ex,ez);if(e<1.5&&e>.01){n.x+=ex/e*(1.5-e)*1.3*dt;n.z+=ez/e*(1.5-e)*1.3*dt}}
  n.x+=(Math.sin(s)*side+Math.sin(a)*back)*dt;n.z+=(Math.cos(s)*side+Math.cos(a)*back)*dt;p.speed=damp(p.speed,Math.abs(side)>.5||back?.95:0,8,dt);
  if(n.cd<=0&&!p.punch){const sl=G.meleeSlots||0;if(t===pl&&sl>=(pl.hold?(R()<.75?0:1):G.easy<1?1:2)&&!n.boss){n.cd=R.r(.25,.6);if(R()<.10)taunt(n);return}start(bat?R.pick([['bat1'],['bat1','bat2'],['bat3']]):R.pick(st.seq).split(','))}
  function start(l){if(t===pl)G.meleeSlots=(G.meleeSlots||0)+1;const B2=BLOW[l[0]],hv=l[0]==='bat3'||B2&&(B2.knock||B2.dmg>=16);n.atk={s:l,i:0,wait:hv?.42:.10,go:0};n.warn=hv?.75:.32;n.heavy=hv;if(hv)sfx('warn',n,.5)}}
export function taunt(n){if(n.p.punch||n.bubT>0)return;n.p.strike(R()<.6?'come':'sleeve');n.stn=.9;say(n,R.pick(PAINT.TAUNT),1.8)}
