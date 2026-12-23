/* Chapter 4: The Final Operation
   Seth Tijori teams up with Madam Moti, the richest jewel collector in the sky.
   They kidnap Dadaji and the Mango Diamond onto her golden airship during the Diwali fireworks.
   Bunty must pick an ally: his old principal, the inspector who chased him, or the gang that chased him harder. */
(function(){
'use strict';
const AK=window.AK;
const {man,prop,rm,walkTo,arc,jitter,spin,shake,flash,freeze,camTo,burst,smoke,word,notes,impact,flop,land,say,sfx,wait,tw,anim,E,D,ICON,BG,HOLDY,KIND,rr,ci,el,pl,ln,tx,star,sky,fill,cloud,at,PI,W,H,INK}=AK;
const A=AK.A,F=AK.F,P=AK.prog;
const c=()=>AK.ctx();

Object.assign(AK.VO,{
  moti:{n:'Madam Moti',c:'#ff9ff3',p:1.25,r:.9},
  pg:{n:'Pearl guard',c:'#dfe6ff',p:.7,r:1},
  chain:{n:'Chain Singh',c:'#ffd23f',p:.45,r:1}
});
AK.addAch([
  {id:'c4_done',t:'Operation Diwali',d:'Finish Chapter 4.'},
  {id:'c4_ends',t:'Every Ending',d:'Find all 5 endings of Chapter 4.'},
  {id:'c4_fails',t:'Final Failure',d:'Find every fail in Chapter 4.'},
  {id:'c4_boss',t:'New Boss in Town',d:'Find the secret ending.',secret:1},
  {id:'c4_cage',t:'Hang in There',d:'Tap Dadaji\u2019s cage.',secret:1},
  {id:'c4_fire',t:'Sparkler',d:'Tap the fireworks in the sky.',secret:1},
  {id:'all_done',t:'Legend of AKSION',d:'Finish all four chapters.'}
]);

/* ---------------- looks ---------------- */
Object.assign(KIND,{
  moti:{under(a,g){ci(-8,g.hy-46,9,INK)},torso(a,g){pl([g.sh[0]-6,g.sh[1],g.sh[0]+7,g.sh[1],14,g.hy+20,-14,g.hy+20],'#8e44ad',INK,2);for(let i=0;i<7;i++){const an=.3+i*.4;ci(g.sh[0]+Math.cos(an)*7,g.sh[1]+Math.sin(an)*6,2.2,'#fff',INK,1)}},
        hair(a){ci(-8,-8,9,INK);for(let i=0;i<4;i++)ci(-14+i*4,-14,2,'#fff')},head(a){ci(5,-8,2,'#e63946')}},
  pg:{torso(a,g){pl([g.sh[0]-6,g.sh[1]-1,g.sh[0]+7,g.sh[1]-1,8,g.hy+3,-7,g.hy+3],'#f1f1f1',INK,2)},head(a){const x=c();x.beginPath();x.arc(0,-3,13,PI,PI*2);x.closePath();AK.paint('#f8f8ff',INK,2);rr(0,-6,14,5,2,INK)}}
});

/* ---------------- props ---------------- */
Object.assign(D,{
  phoneP(){rr(-12,-20,24,40,4,'#222',INK,2);rr(-9,-16,18,28,2,'#7a4b2a');tx('SIR',0,-2,10,'#fff')},
  phoneI(){rr(-12,-20,24,40,4,'#222',INK,2);rr(-9,-16,18,28,2,'#c2a35a');tx('100',0,-2,10,'#1d3557')},
  phoneG(){rr(-12,-20,24,40,4,'#222',INK,2);rr(-9,-16,18,28,2,'#ffd23f');tx('BHAI',0,-2,9,INK)},
  alone(){ci(0,-10,9,'#fff',INK,2.5);ln([0,-1,0,16],INK,3);ln([-12,4,12,4],INK,3);tx('?',16,-18,18,'#ff3b5c',INK)},
  airship(o){const x=c();x.save();el(0,0,150,52,'#ffcf5c',INK,4);el(-20,-16,100,20,'#ffe08a');for(let i=-2;i<=2;i++){x.beginPath();x.ellipse(0,0,Math.abs(i)*34+4,52,0,0,PI*2);x.strokeStyle='rgba(180,120,20,.6)';x.lineWidth=2;x.stroke()}
    pl([-150,0,-190,-40,-180,0,-190,40],'#e9a23b',INK,3);rr(-60,48,120,36,8,'#8e44ad',INK,3);for(let i=0;i<5;i++)rr(-50+i*22,56,14,14,3,'#ffe08a',INK,1.5);
    tx('MADAM MOTI',0,4,22,'#8e44ad','#fff');const pr=AK.now/30;ln([150,0,160,0],INK,4);ln([160,-24*Math.cos(pr),160,24*Math.cos(pr)],INK,3);x.restore()},
  plane(){pl([-40,0,40,-6,-10,14],'#fff',INK,2.5);pl([-40,0,40,-6,-6,-14],'#f1f1f1',INK,2.5);ln([-10,14,-6,-14],'#ccc',1.5);for(let i=0;i<3;i++)ln([-30+i*16,-1+i,-22+i*16,-2+i],'#3a86ff',1)},
  catapult(){ln([-20,16,0,-4,20,16],'#8a5a2b',4);ln([0,-4,18,-22],'#8a5a2b',4);el(20,-24,8,5,'#8a5a2b',INK,2)},
  bellRide(){el(0,0,16,20,'#ffd23f',INK,2.5);ci(0,22,4,'#ffd23f',INK,2);ci(0,-28,7,'#fff',INK,2)},
  heli(o){const x=c();rr(-40,-30,70,36,14,'#e9e9e9',INK,3);rr(-6,-24,26,20,6,'#bde4ff',INK,2);ln([30,-14,70,-20],INK,4);ln([70,-30,70,-10],INK,3);
    const r=Math.cos(AK.now/25)*70;ln([-r,-40,r,-40],INK,3);ln([0,-30,0,-40],INK,3);ln([-30,10,30,10],INK,3);tx('POLICE',-14,-4,10,'#1d3557')},
  ladderTruck(){rr(-40,-24,80,22,4,'#e63946',INK,2.5);ci(-24,0,6,'#222');ci(24,0,6,'#222');ln([-20,-24,30,-50],'#bbb',4);for(let i=0;i<4;i++)ln([-12+i*12,-28-i*5,-8+i*12,-36-i*5],'#bbb',2)},
  megaphone(){pl([-14,-6,10,-16,10,16,-14,6],'#e63946',INK,2.5);rr(-20,-6,8,12,2,'#333',INK,1.5);for(let i=0;i<2;i++){const x=c();x.beginPath();x.arc(10,0,12+i*6,-.6,.6);x.strokeStyle=INK;x.lineWidth=2;x.stroke()}},
  rocketBike(o){D.bike(o);pl([-30,-24,-12,-24,-12,-14,-30,-14],'#9aa5b1',INK,2);if(o.fire)pl([-30,-24,-52-Math.random()*10,-19,-30,-14],'#ff9f1c','#ff4d00',2)},
  check(){rr(-14,-16,28,32,3,'#fff',INK,2.5);ci(0,-4,8,null,INK,3);ln([6,4,14,12],INK,3)},
  cash(){rr(-18,-8,36,20,3,'#7bd88f',INK,2.5);rr(-14,-14,36,20,3,'#a8e6b4',INK,2.5);tx('x2',4,-4,15,'#145a32')},
  jumpGap(){ln([-20,12,20,-12],'#fff',3);D.run()},
  rocket(o){rr(-4,-20,8,30,2,'#e63946',INK,2);pl([-4,-20,0,-30,4,-20],'#ffd23f',INK,1.5);ln([0,10,0,22],'#8a5a2b',2);if(o.fire)pl([-4,10,0,24+Math.random()*8,4,10],'#ffb703')},
  tray(){el(0,0,22,5,'#ddd',INK,2);ci(-8,-8,6,'#ffcf5c',INK,1.5);ci(6,-8,6,'#ff9f1c',INK,1.5);ci(-1,-16,6,'#ffcf5c',INK,1.5)},
  plug(){rr(-12,-10,24,20,4,'#fff',INK,2.5);ln([-5,-10,-5,-20],INK,3);ln([5,-10,5,-20],INK,3);const x=c();x.beginPath();x.moveTo(0,10);x.quadraticCurveTo(10,24,-6,26);x.strokeStyle=INK;x.lineWidth=3;x.stroke()},
  lever(){rr(-16,6,32,12,3,'#555',INK,2);ln([0,6,12,-20],INK,4);ci(12,-22,6,'#e63946',INK,2)},
  kick(){ln([-16,-14,0,0,18,4],INK,4);rr(14,-2,12,9,3,'#333');for(let i=0;i<3;i++)ln([28,-10+i*8,34,-12+i*8],'#ff3b5c',2)},
  engine(o){rr(-60,-110,120,110,8,'#6c757d',INK,4);for(let i=0;i<3;i++){const r=(AK.now/(o.off?99999:40)+i*2.1);ci(-30+i*30,-70,14,'#9aa5b1',INK,2);ln([-30+i*30,-70,-30+i*30+Math.cos(r)*12,-70+Math.sin(r)*12],INK,3)}
    rr(-40,-30,80,16,3,o.off?'#333':'#2dff6a',INK,2);tx(o.off?'OFF':'ON',0,-22,11,INK);rr(50,-40,30,30,3,'#555',INK,2);ln([80,-25,140,0],INK,3);rr(132,-12,18,20,3,'#fff',INK,2)},
  cage2(o){rr(-30,-90,60,6,2,'#ffd23f',INK,2);for(let i=0;i<7;i++)ln([-28+i*9.3,-84,-28+i*9.3,0],'#ffd23f',3);ln([-30,0,30,0],'#ffd23f',4);ln([0,-90,0,-400],'#aaa',2)},
  backup(){ci(-10,-4,9,'#fff',INK,2);ci(10,-4,9,'#fff',INK,2);ln([-10,5,-10,18],INK,3);ln([10,5,10,18],INK,3);tx('+',0,-22,18,'#2a9d48',INK)},
  speech(){rr(-22,-18,44,28,8,'#fff',INK,2.5);pl([-8,10,-14,20,0,10],'#fff',INK,2.5);tx('Listen!',0,-4,11,INK)},
  fistBig(){rr(-14,-12,26,22,7,'#fff',INK,2.5);for(let i=0;i<3;i++)ln([-6+i*6,-12,-6+i*6,-4],INK,1.5);rr(10,-6,8,10,3,'#fff',INK,2)},
  grabCage(){rr(-14,-18,28,30,2,null,'#ffd23f',3);for(let i=0;i<3;i++)ln([-8+i*8,-18,-8+i*8,12],'#ffd23f',2);D.run()},
  firework(o){if(!o.t0)o.t0=AK.now;const p=((AK.now-o.t0)%2400)/2400;if(p<.4){ci(0,200-p*500,2,'#fff')}else{const r=(p-.4)*90;for(let i=0;i<12;i++){const a=i*PI/6;ci(Math.cos(a)*r,0+Math.sin(a)*r,2.5*(1-p),o.col||'#ffd23f')}}}
});
Object.assign(ICON,{heli:[.6,14],ladderTruck:[.75,14],rocketBike:[.75,16],catapult:[1,0],plane:[.9,0],engine:[.3,60]});

/* ---------------- backgrounds ---------------- */
function nightSky(){sky('#0b0726','#3a1e5c');for(let i=0;i<30;i++)ci((i*67)%W,(i*41)%260+6,1.2,'rgba(255,255,255,.85)')}
function fireworks(){for(let i=0;i<3;i++){const t=(AK.now/1000+i*0.8)%2.4,p=t/2.4,x=60+i*120,y=140-i*20;if(p<.35)ci(x,330-p*600,2,'#fff');else{const r=(p-.35)*110;for(let k=0;k<12;k++){const a=k*PI/6;ci(x+Math.cos(a)*r,y+Math.sin(a)*r,3*(1-p),['#ffd23f','#ff4d6d','#7cc4ff'][i])}}}}
Object.assign(BG,{
  hq(){fill('#2a2140');rr(-80,400,W+160,160,0,'#3a2f55');rr(30,90,300,180,6,'#e9d8a6',INK,3);
    at(180,150,.45,()=>D.airship({}));ln([40,240,320,240],'#e63946',2);tx('OPERATION DIWALI',180,256,18,'#e63946');
    rr(60,300,240,14,3,'#6d4c41',INK,2);ln([80,314,80,400],INK,4);ln([280,314,280,400],INK,4);rr(140,286,30,16,3,'#333',INK,1.5)},
  schoolRoof(){nightSky();fireworks();rr(-80,360,W+160,200,0,'#f2c14e',INK,3);rr(-80,350,W+160,12,0,'#b8b2a6',INK,2);at(300,330,.3,()=>D.airship({}))},
  police(){nightSky();fireworks();rr(-80,240,W+160,170,0,'#1d3557',INK,3);tx('POLICE STATION',180,270,20,'#fff');for(let i=0;i<5;i++)rr(20+i*70,300,40,50,3,'#ffe08a',INK,2);rr(-80,400,W+160,160,0,'#3d3d4e');at(300,120,.3,()=>D.airship({}))},
  garage(){fill('#3a3a44');for(let x=-80;x<W+80;x+=40)ln([x,0,x,400],'#44444f',2);rr(-80,400,W+160,160,0,'#555');rr(20,60,320,40,4,'#ffd23f',INK,3);tx('GOLD CHAIN GARAGE',180,80,20,INK);
    [[40,200],[300,220]].forEach(([x,y])=>at(x,y,1,()=>{for(let i=0;i<4;i++)ci(i*6-9,i*4,5,null,'#ffd23f',2)}))},
  sky(){nightSky();fireworks();cloud(30,380,1.5,'#4a3a7a');cloud(250,420,1.8,'#4a3a7a');const s=F.scroll||0;for(let i=0;i<5;i++){const x=((i*110-s*.6)%560+560)%560-100;cloud(x,300+(i%2)*60,.8,'rgba(255,255,255,.25)')}
    at(F.shipX??260,F.shipY??110,F.shipS??.6,()=>D.airship({}))},
  deck(){nightSky();fireworks();rr(-80,360,W+160,200,0,'#c68b4f',INK,3);for(let x=-80;x<W+80;x+=30)ln([x,360,x,H+80],'#a8743e',2);
    rr(-80,330,W+160,8,0,'#ffcf5c',INK,2);for(let x=-60;x<W+60;x+=40)ln([x,338,x,360],'#ffcf5c',3);
    el(180,60,240,70,'#ffcf5c',INK,4);rr(250,250,60,110,4,'#8e44ad',INK,3);tx('ENGINE',280,240,14,'#fff',INK)},
  engineRoom(){fill('#2b2b33');rr(-80,400,W+160,160,0,'#444',INK,2);for(let i=0;i<6;i++)ln([i*70-20,0,i*70+10,400],'#3a3a44',8);
    rr(10,80,70,30,3,'#ffd23f',INK,2);tx('DANGER',45,95,14,INK);if(F.flush){for(let i=0;i<4;i++)burst(60,140,'#4cc9f0',1,2)}},
  throne(){fill('#4a1f5c');for(let x=-60;x<W+60;x+=72)rr(x,40,50,330,6,'#5a2a6e');rr(-80,400,W+160,160,0,'#ffcf5c');for(let x=-80;x<W+80;x+=40)ln([x,400,x-10,H+80],'#e9b44c',2);
    rr(250,250,90,150,10,'#8e44ad',INK,3);ci(295,240,26,'#ffcf5c',INK,3);rr(0,150,60,90,4,'#0b0726',INK,3);for(let i=0;i<8;i++)ci((i*13)%56+3,160+(i*17)%70,1.2,'#fff')},
  diwali(){sky('#140c30','#40205a');fireworks();rr(150,200,210,200,0,'#e76f51',INK,3);pl([140,202,255,140,370,202],'#9b2226',INK,3);rr(240,300,44,100,3,'#6d4c41',INK,2);
    for(let i=0;i<9;i++)ci(150+i*26,206,4,['#ffd23f','#ff4d6d','#7cc4ff'][i%3]);for(let i=0;i<5;i++){const x=20+i*26;el(x,396,8,4,'#c0392b',INK,1.5);pl([x-3,392,x,383+Math.sin(AK.now/100+i)*2,x+3,392],'#ffb703')}
    rr(-80,400,W+160,160,0,'#3d3d4e')}
});

/* ---------------- cast ---------------- */
const bun=o=>man('bun',Object.assign({kind:'bun'},o));
const gol=o=>man('gol',Object.assign({kind:'gol'},o));
const pri=o=>man('pri',Object.assign({kind:'pri',hold:'cane',holdS:.55,face:'angry'},o));
const insp=o=>man('insp',Object.assign({kind:'insp',face:'angry'},o));
const seth=o=>man('seth',Object.assign({kind:'seth',face:'smug',s:1.08},o));
const moti=o=>man('moti',Object.assign({kind:'moti',face:'smug'},o));
const pg=(id,o)=>man(id,Object.assign({kind:'pg',face:'ok'},o));
const chain=o=>man('chain',Object.assign({kind:'gang',face:'smug',s:1.1},o));
function ride(v,who,dx,dy){who.pose='ride';who.att={to:v,dx,dy:dy||-8};who.z=v.z+1}
async function nab(by,b,line,who){by.pose='lift';await tw(b,{y:b.y-60},300,E.out);b.pose='splat';b.face='cry';if(line)await say(who||'pg',line)}
const route=()=>P.ch4route||'P';
function setRoute(r){P.ch4route=r;AK.store()}
async function slow(){const b=A.bun;if(!b)return;b.att=null;b.face='sleep';b.zz=1;
  await say('nar','The final operation, and Bunty took a nap.');sfx('alarm');await say('moti','How sweet. Wrap him up, boys.')}

/* ---------------- scenes ---------------- */
const S={};
S.intro={bg:'diwali',music:'tense',next:'o1',
  set(){man('dada',{kind:'dada',x:262,f:-1,s:.95,hold:'diamond',holdS:.7,holdO:{glow:1}});bun({x:120,face:'happy'});gol({x:90,face:'happy'})},
  async play(){const d=A.dada,b=A.bun,g=A.gol;
    await say('nar','Diwali night. Diyas, sweets, fireworks. And one very happy Dadaji with his diamond.');
    sfx('heli');const ship={x:-300,y:80,s:.7};F.shipX=ship.x;
    const sh=prop('airship',{x:-260,y:90,s:.5,z:2});await tw(sh,{x:200},2000,E.out);
    await say('moti','Darling Seth, is that the diamond? How tacky. I love it.');
    await say('seth','All yours, Madam Moti! Fifty per cent!');
    const cg=prop('cage2',{x:262,y:-100,s:1,z:12});sfx('whoosh');await tw(cg,{y:400},500,E.in);impact(262,360,'CLANG!');
    d.face='shock';await say('dada','Bunty! Golu! Help!');await tw(cg,{y:-120},900,E.in);d.att={to:cg,dx:0,dy:0};rm(A.dada);
    await tw(sh,{x:500},1600,E.in);
    b.face='angry';g.face='angry';await say('bun','They took Dadaji. This is war. A very funny war.');
    await say('gol','We need help. A team. Who do we call?')}};

S.o1={bg:'hq',music:'tense',q:'Who will you call for help?',hero:'bun',
  set(){bun({x:120});gol({x:220,f:-1})},
  opts:[
    {l:'Principal Kadak',ic:'phoneP',next:'pp1',async run(){setRoute('P');const b=A.bun;b.hold='phoneP';b.holdS=.5;b.pose='think';
      await say('bun','Sir? It is Bunty. Please do not hang up.');await say('pri','Bunty! Do you know what time it is?');
      await say('bun','Sir, villains kidnapped Golu\'s Dadaji.');await say('pri','Villains? On a school holiday? Unacceptable. I am coming.')}},
    {l:'Inspector Khadoos',ic:'phoneI',next:'ii1',async run(){setRoute('I');const b=A.bun;b.hold='phoneI';b.holdS=.5;b.pose='think';
      await say('bun','Inspector sir, we know who the real thief is. And she has an airship.');
      await say('insp','An airship? Finally, a case that is not about stolen samosas. I am on my way.')}},
    {l:'Gold Chain Gang',ic:'phoneG',next:'gg1',async run(){setRoute('G');const b=A.bun;b.hold='phoneG';b.holdS=.5;b.pose='think';
      await say('bun','Chain Singh? I have a job. It pays well.');await say('chain','For money, we do anything. Come to the garage.');
      await say('gol','Bunty, they chased us all of yesterday!');await say('bun','Exactly. They are very good at chasing.')}},
    {l:'Go alone',ic:'alone',fail:['alone','Army of One','One boy. One airship. Zero plan.'],async run(){const b=A.bun;
      await say('bun','No team. Just me. A lone hero.');b.pose='cheer';await wait(300);b.pose='jump';sfx('boing');await arc(b,120,400,120,800);
      b.pose='splat';impact(120,380,'THUD!');await say('gol','Bunty, you cannot fly. We have talked about this.')}}
  ]};

/* ---------- Principal route ---------- */
S.pp1={bg:'schoolRoof',music:'tense',q:'How do you reach the airship?',hero:'bun',
  set(){bun({x:120,y:360});gol({x:90,y:360});pri({x:200,y:360,f:-1,face:'grit'})},
  hot:[{x:180,y:140,r:60,run(){sfx('pop');word(180,140,'SPARKLE!','#ffd23f',22);AK.unlock('c4_fire')}}],
  async play(){await say('pri','St. Strict\'s Academy has never lost a student. Not even to an airship.');
    await say('pri','I have three plans. All of them are against the rules.')},
  opts:[
    {l:'Giant paper plane',ic:'plane',next:'f1',async run(){const b=A.bun,p=A.pri,g=A.gol;
      await say('pri','Ten thousand detention sheets. Folded by me. Every night. For years.');const pp=prop('plane',{x:180,y:330,s:2.4,z:6});
      ride(pp,b,-30,-10);ride(pp,p,10,-10);ride(pp,g,-60,-10);b.pose=p.pose=g.pose='sit';sfx('whoosh');
      await Promise.all([tw(pp,{x:480,y:60},2000,E.in),tw(pp,{rot:-.3},400)])}},
    {l:'Cricket catapult',ic:'catapult',fail:['catapult','Out of the Ground','Six runs. Zero survivors.'],async run(){const b=A.bun;
      await say('pri','The cricket catapult. For extra fielding practice.');b.pose='jump';sfx('boing');
      await Promise.all([arc(b,500,-40,200,900),spin(b,900,2)]);await wait(500);sfx('crash');
      await say('nar','Bunty went straight over the airship. And the city. And a small part of the next state.')}},
    {l:'Ride the school bell',ic:'bellRide',fail:['bellride','Saved by the Bell','The bell rang. Very loudly. Very close.'],async run(){const b=A.bun;
      await say('pri','The bell is attached to a rocket. For emergencies.');b.pose='hang';sfx('bell');shake(1500,6);word(180,200,'RIIIIING!','#ffd23f',34);
      b.face='dizzy';b.dizzy=1;b.spiky=1;await wait(800);await flop(b,1,30);await say('bun','What? WHAT? I CANNOT HEAR ANYTHING!')}}
  ]};

/* ---------- Inspector route ---------- */
S.ii1={bg:'police',music:'tense',q:'How do you reach the airship?',hero:'bun',
  set(){bun({x:100});gol({x:70});insp({x:200,f:-1,face:'grit'})},
  hot:[{x:180,y:140,r:60,run(){sfx('pop');word(180,140,'SPARKLE!','#ffd23f',22);AK.unlock('c4_fire')}}],
  async play(){await say('insp','The whole department is ready. That is me. And two constables on leave.')},
  opts:[
    {l:'Police helicopter',ic:'heli',next:'f1',async run(){const b=A.bun,i=A.insp,g=A.gol;
      const h=prop('heli',{x:-120,y:300,s:1.3,z:6});sfx('heli');await tw(h,{x:160,y:300},1200,E.out);
      await say('insp','I am scared of heights. Nobody tell the commissioner.');
      ride(h,b,-10,-4);ride(h,i,14,-4);ride(h,g,-34,-4);b.pose=i.pose=g.pose='sit';sfx('heli');await tw(h,{x:460,y:20},1800,E.in)}},
    {l:'Fire truck ladder',ic:'ladderTruck',fail:['ladder','Ladder Too Short','The airship was 800 metres up. The ladder was 30.'],async run(){const b=A.bun;
      const t=prop('ladderTruck',{x:150,y:400,s:2,z:6});await say('insp','Extend the ladder!');b.pose='climb';await tw(b,{x:200,y:300},1000);
      await say('bun','Sir... the airship is eight hundred metres up.');await say('insp','And the ladder is thirty. Maths was never my subject.');
      b.pose='fall';await tw(b,{y:400},500,E.in);impact(200,380,'OOF!')}},
    {l:'Megaphone order',ic:'megaphone',fail:['megaphone','Arrest by Shouting','Airships do not have ears.'],async run(){const i=A.insp;i.hold='megaphone';i.holdS=.7;i.pose='point';
      await say('insp','ATTENTION AIRSHIP! YOU ARE UNDER ARREST! PLEASE LAND!');await wait(800);
      sfx('whoosh');const net=prop('cage',{x:100,y:-100,s:1.6,z:14});await tw(net,{y:400},400,E.in);impact(100,360,'CLANG!');
      await say('moti','We heard you, darling. Here is your answer.')}}
  ]};
D.cage=D.cage||function(){rr(-26,-70,52,6,2,'#555',INK,2);for(let i=0;i<6;i++)ln([-24+i*9.6,-64,-24+i*9.6,0],'#555',3);ln([-26,0,26,0],'#555',4)};

/* ---------- Gang route (with a betrayal) ---------- */
S.gg1={bg:'garage',music:'tense',q:'Pick your ride!',hero:'bun',
  set(){bun({x:80});gol({x:50});chain({x:240,f:-1});prop('rocketBike',{x:170,y:400,s:1.2,z:7,id:'rb'})},
  async play(){await say('chain','Rocket bikes. Made by us. Tested by... also us. Mostly.')},
  opts:[
    {l:'Rocket bikes',ic:'rocketBike',next:'gg2',async run(){const b=A.bun,ch=A.chain,rb=A.rb;
      ride(rb,b,-14,-10);ride(rb,ch,10,-10);rb.fire=1;sfx('boom');shake(500,5);await say('chain','Hold on, chhotu!');
      await Promise.all([tw(rb,{x:480,y:40},1600,E.in),tw(rb,{rot:-.4},300)])}},
    {l:'Check the bikes',ic:'check',fail:['inspect','Safety First','He checked. The bike checked him back.'],async run(){const b=A.bun,rb=A.rb;
      await walkTo(b,150,500);b.pose='kneel';await say('bun','Just checking the rocket. Safety first.');
      rb.fire=1;AK.boom(150,360,1);b.soot=1;b.spiky=1;b.face='shock';b.pose='scared';b.smoking=1;await wait(700);await say('chain','Do not touch the red button. That is the red button.')}},
    {l:'Pay them double',ic:'cash',fail:['double','Money Talks','Money talks. Mostly it says bye.'],async run(){const b=A.bun,ch=A.chain;b.hold='cash';b.holdS=.6;b.pose='point';
      await say('bun','Here is double. For loyalty.');ch.hold='cash';b.hold=null;ch.face='happy';await say('chain','Thank you! Loyalty is starting... tomorrow.');
      ch.pose='throw';sfx('whoosh');await Promise.all([arc(b,-60,400,80,700),spin(b,700,1)]);sfx('crash')}}
  ]};

S.gg2={bg:'sky',music:'chase',q:'Chain Singh betrays you!',hero:'bun',
  set(){F.speed=.8;F.shipX=280;F.shipY=120;F.shipS=.5;const rb=prop('rocketBike',{x:140,y:330,s:1.2,z:7,id:'rb',fire:1});const b=bun({}),ch=chain({});ride(rb,b,-14,-10);ride(rb,ch,10,-10);
    anim(9e9,()=>{rb.jy=Math.sin(AK.now/200)*6})},
  async play(){const ch=A.chain;
    await say('nar','High above the city. The airship is right there.');ch.face='smug';
    await say('chain','Sorry, chhotu. Madam Moti pays more. You are the delivery today.');ch.pose='point';A.bun.face='shock'},
  opts:[
    {l:'Jump to the airship',ic:'jumpGap',next:'f1',async run(){const b=A.bun;b.att=null;b.pose='jump';sfx('whoosh');
      AK.slowmo=.4;await arc(b,280,170,100,900);AK.slowmo=1;b.pose='hang';impact(280,150,'GRAB!');
      await say('bun','Nobody delivers Bunty! Bunty delivers himself!')}},
    {l:'Fight on the bike',ic:'fistBig',fail:['bikefight','Turbulence','Never fight on a rocket.'],async run(){const b=A.bun,ch=A.chain;b.pose='punch';sfx('punch');
      await wait(200);ch.pose='punch';sfx('punch');await wait(200);b.att=null;sfx('whoosh');await Promise.all([tw(b,{y:620,x:200},900,E.in),spin(b,900,2)]);
      await say('nar','Bunty landed in a swimming pool. At a wedding. Again.')}},
    {l:'Make him the boss',ic:'cash',next:'endS',async run(){const b=A.bun,ch=A.chain;
      await say('bun','Wait. Madam Moti pays you. But who pays Madam Moti? Nobody. She is the boss.');
      await say('bun','Help me, and YOU become the boss of the sky.');ch.face='shock';ch.pose='think';
      await say('chain','Boss... of the sky? Chain Singh, Sky Boss. I like it.');ch.face='happy'}}
  ]};

/* ---------- the airship ---------- */
S.f1={bg:'deck',music:'tense',q:'Get past the pearl guards!',hero:'bun',
  set(){bun({x:60,y:360});pg('g1',{x:180,y:360,f:-1});pg('g2',{x:220,y:360,f:-1})},
  async play(){const b=A.bun;b.y=200;b.pose='fall';await tw(b,{y:360},500,E.in);await land(b);b.pose='stand';
    await say('nar','The deck of Madam Moti\'s airship. Two pearl guards. Very shiny. Very bored.');
    await say('pg','Did you hear something?')},
  opts:[
    {l:'Light a rocket',ic:'rocket',next:'f2',async run(){const b=A.bun;b.pose='kneel';const r=prop('rocket',{x:90,y:350,s:1.2,z:9});sfx('fizz');await wait(600);r.fire=1;sfx('swoosh');
      await tw(r,{y:-50,x:140},800,E.in);rm(r);sfx('boom');flash('#ffd23f',.5);for(let i=0;i<20;i++)burst(140,60,['#ffd23f','#ff4d6d','#7cc4ff'][i%3],2,4);
      A.g1.pose=A.g2.pose='point';A.g1.f=A.g2.f=1;A.g1.face=A.g2.face='happy';await say('pg','Ooooh! Pretty!');
      b.pose='sneak';await walkTo(b,300,1400,.8);b.a=0}},
    {l:'Waiter disguise',ic:'tray',fail:['waiter','Bad Service','Waiters do not wear school ties.'],async run(){const b=A.bun;b.hold='tray';b.holdS=.7;b.pose='hold';
      await walkTo(b,150,600);await say('bun','Laddoos, sirs? Very fresh.');await say('pg','That is a school tie. Waiters do not wear school ties.');b.face='shock';await nab(A.g1,b)}},
    {l:'Charge!',ic:'fistBig',fail:['charge','Pearl Harbour','Pearls are very hard. Who knew?'],async run(){const b=A.bun;
      b.walk=2.4;await tw(b,{x:160},400);b.walk=0;b.pose='punch';impact(170,290,'TONK!');b.face='cry';
      await say('bun','Owww! Pearl armour!');await Promise.all([arc(b,-40,360,60,600),spin(b,600,1)]);sfx('crash')}}
  ]};

S.f2={bg:'engineRoom',music:'tense',q:'Stop the airship engine!',hero:'bun',
  set(){bun({x:80});prop('engine',{x:200,y:400,s:1.1,z:5,id:'eng'})},
  async play(){const b=A.bun;b.x=-30;await walkTo(b,80,600);sfx('rumble');
    await say('nar','The engine room. If the engine stops, the airship slowly lands. Hopefully slowly.')},
  opts:[
    {l:'Unplug it',ic:'plug',next:'f3',async run(){const b=A.bun,e=A.eng;await walkTo(b,330,900);b.pose='kneel';
      await say('bun','It is plugged into the wall. With an extension cord. Of course it is.');sfx('pop');e.off=1;sfx('creak');shake(800,3);
      word(200,200,'PWOOoooo...','#fff',26);await say('nar','The great airship began a slow, sad descent.')}},
    {l:'Pull the big lever',ic:'lever',fail:['lever','Flush Royale','It was the toilet flush. For the whole ship.'],async run(){const b=A.bun;
      await walkTo(b,60,300);b.pose='lift';sfx('click2');await wait(300);F.flush=1;sfx('splash');sfx('splat');
      for(let i=0;i<40;i++)AK.parts.push({t:'d',x:60+Math.random()*40,y:120,vx:(Math.random()-.5)*4,vy:Math.random()*3,g:.2,l:1500,l0:1500,r:3,col:'#4cc9f0'});
      await say('nar','That lever flushed every toilet on the airship. At once.');await say('moti','WHO TOUCHED MY FLUSH?')}},
    {l:'Kick it',ic:'kick',fail:['kick','Engine Kick','The engine kicked back. Harder.'],async run(){const b=A.bun;
      await walkTo(b,140,400);b.pose='kick';impact(150,330,'KLONK!');b.face='cry';await say('bun','OWWW! My toe!');
      sfx('vroom');shake(800,6);await say('nar','The engine went faster. Much faster. Bunty was not pleased.')}}
  ]};

S.f3={bg:'throne',music:'chase',q:'The final showdown!',hero:'bun',
  set(){bun({x:70});moti({x:280,y:400,f:-1});seth({x:220,f:-1});prop('cage2',{x:150,y:330,s:1,z:9,id:'cg'});man('dada',{kind:'dada',x:150,y:330,f:-1,s:.9,z:8,face:'shock'})},
  hot:[{x:150,y:290,r:34,run(){sfx('magic');word(150,220,'HANG IN THERE!','#fff',18);AK.unlock('c4_cage')}}],
  async play(){const b=A.bun;b.x=-30;await walkTo(b,70,700,1.6);
    await say('moti','A little boy on MY airship? Seth, darling, deal with him.');
    await say('seth','You again! You ruined my museum, my gala, and my reputation!');
    await say('bun','Your reputation was already ruined, uncle. Three aces of spades.')},
  opts:[
    {l:'Call for backup',ic:'backup',async run(){const b=A.bun;b.pose='cheer';await say('bun','NOW!')},nextFn:()=>({P:'endP',I:'endI',G:'endG'})[route()]},
    {l:'Tell Moti the truth',ic:'speech',next:'endD',async run(){const b=A.bun,m=A.moti,s=A.seth;b.pose='point';
      await say('bun','Madam, he cheats at cards. He promised you fifty per cent? Check his pockets.');
      m.face='angry';m.pose='point';await say('moti','Seth. Darling. Empty your pockets.');s.face='shock';s.sweat=1;
      for(let i=0;i<5;i++){sfx('pop');const k=prop('ticket',{x:s.x,y:340,s:.5,z:12});arc(k,s.x+(Math.random()-.5)*120,400,40,500)}
      await say('seth','Those are... um... lucky cards. Three aces of spades. Four of them.')}},
    {l:'Fight Seth',ic:'fistBig',fail:['seth','Belly Bounce','Seth is very round. Very bouncy.'],async run(){const b=A.bun,s=A.seth;
      b.walk=2.4;await tw(b,{x:190},400);b.walk=0;b.pose='punch';sfx('boing');word(200,300,'BOING!','#fff');
      await Promise.all([arc(b,-40,400,80,700),spin(b,700,2)]);sfx('crash');await say('seth','Fifty years of samosas. Bulletproof.')}},
    {l:'Grab the cage and run',ic:'grabCage',fail:['cage','Heavy Lifting','Dadaji weighs more than he looks.'],async run(){const b=A.bun;
      await walkTo(b,140,500);b.pose='lift';jitter(b,800,2);b.face='grit';await say('bun','Hnnngh! Dadaji, what did you eat?');
      await say('dada','Only forty laddoos, beta.');b.sy=.4;b.pose='splat';impact(140,380,'CRUNCH!')}}
  ]};

/* ---------- endings ---------- */
async function finale(){sfx('win');}
S.endP={bg:'throne',music:'win',end:'P',set(){bun({x:70});moti({x:280,f:-1,face:'shock'});seth({x:220,f:-1,face:'shock'});man('dada',{kind:'dada',x:150,f:-1,s:.9})},
  async play(){const p=pri({x:-40,face:'grit'});await walkTo(p,120,700,2);p.pose='point';
    await say('pri','Madam Moti. Seth Tijori. Running on my students\' holiday? Kidnapping? Cheating at cards?');
    await say('pri','DETENTION! Both of you! Till next Diwali!');A.moti.pose=A.seth.pose='cry';A.moti.face=A.seth.face='cry';
    await say('bun','Sir... you are actually cool.');await say('pri','Tell anyone and you also get detention.');
    await finale();await say('nar','Ending: Detention for Villains.')}};
S.endI={bg:'throne',music:'win',end:'I',set(){bun({x:70});moti({x:280,f:-1,face:'shock'});seth({x:220,f:-1,face:'shock'});man('dada',{kind:'dada',x:150,f:-1,s:.9})},
  async play(){const i=insp({x:-40,face:'grit'});await walkTo(i,120,700,2);sfx('whistle');
    await say('insp','Madam Moti, Seth Tijori. You are under arrest for kidnapping, theft, and illegal parking in the sky.');
    A.moti.pose=A.seth.pose='cry';await say('insp','Also, the toilet flush complaints. Many complaints.');
    await say('bun','Case closed, sir?');await say('insp','Case closed. Now somebody please land this thing. I am scared of heights.');
    await finale();await say('nar','Ending: Grand Arrest.')}};
S.endG={bg:'throne',music:'win',end:'G',set(){bun({x:70});moti({x:280,f:-1,face:'shock'});seth({x:220,f:-1,face:'shock'});man('dada',{kind:'dada',x:150,f:-1,s:.9})},
  async play(){sfx('vroom');const sc=prop('scooter',{x:-80,y:400,s:1,z:9});const g=gol({});ride(sc,g,2);await tw(sc,{x:120},900,E.out);
    await say('gol','Did somebody order a Golu? Extra spicy!');g.att=null;g.y=400;g.pose='throw';
    const ch=prop('chapati',{x:150,y:330,s:.8,z:12});await Promise.all([arc(ch,220,320,40,400),spin(ch,400,2)]);impact(220,320,'CLONK!');A.seth.dizzy=1;A.seth.face='dizzy';
    const ch2=prop('chapati',{x:150,y:330,s:.8,z:12});await Promise.all([arc(ch2,280,320,40,400),spin(ch2,400,2)]);impact(280,320,'CLONK!');A.moti.dizzy=1;A.moti.face='dizzy';
    await say('bun','Golu! How did you get up here?');await say('gol','Scooters can do anything if you believe. And if you take the lift.');
    await finale();await say('nar','Ending: Golu to the Rescue.')}};
S.endD={bg:'throne',music:'win',end:'D',set(){bun({x:70});moti({x:280,f:-1,face:'angry'});seth({x:220,f:-1,face:'shock'});man('dada',{kind:'dada',x:150,f:-1,s:.9})},
  async play(){const m=A.moti,s=A.seth;m.pose='point';await say('moti','Guards. Please help Mister Tijori leave. Through the window.');
    const g1=pg('g1',{x:420,f:-1});await walkTo(g1,240,600,2);g1.pose='lift';await tw(s,{y:340},300);s.pose='splat';sfx('whoosh');
    await Promise.all([arc(s,-60,600,150,1000),spin(s,1000,2)]);await say('seth','I will be back! With a parachute! Next time!');
    await say('moti','Little boy, take your grandpa and your shiny stone. I collect pearls. And honesty. Mostly pearls.');
    await finale();await say('nar','Ending: The Double Cross.')}};
S.endS={bg:'sky',music:'win',end:'S',set(){F.shipX=200;F.shipY=140;F.shipS=.9},
  async play(){const rb=prop('rocketBike',{x:-80,y:330,s:1.2,z:7,fire:1});const b=bun({}),ch=chain({});ride(rb,b,-14,-10);ride(rb,ch,10,-10);
    await tw(rb,{x:120},1000,E.out);await say('chain','Gold Chain Gang! New boss says: take that airship!');
    const bikes=[];for(let i=0;i<4;i++){const k=prop('rocketBike',{x:-80-i*60,y:400+i*20,s:.9,z:6,fire:1});bikes.push(tw(k,{x:500,y:160+i*30},1800,E.in))}
    sfx('boom');await Promise.all(bikes);shake(800,6);await say('moti','My airship! My pearls! My dignity!');
    await say('chain','Sky Boss Chain Singh! And this is my advisor, Bunty.');await say('bun','Advisor. I like that. Now please give Dadaji back.');
    AK.unlock('c4_boss');await finale();await say('nar','Secret ending: New Boss in Town.')}};

AK.chapter({n:4,id:'ch4',title:'The Final Operation',sub:'Choose your team. Trust carefully.',start:'intro',branch:'o1',music:'tense',
  scenes:S,slow,slowTitle:'Final Nap',achDone:'c4_done',achEnds:'c4_ends',achFails:'c4_fails',
  endings:[
    {id:'P',t:'Detention for Villains',l:'The strictest principal in India. On your side.',hint:'Call your old principal and follow his plan'},
    {id:'I',t:'Grand Arrest',l:'Arrested for kidnapping and illegal parking in the sky.',hint:'Call the inspector and take to the skies'},
    {id:'G',t:'Golu to the Rescue',l:'Best friends deliver.',hint:'Survive a betrayal, then call for backup'},
    {id:'D',t:'The Double Cross',l:'Villains never trust each other.',hint:'At the showdown, use words, not fists'},
    {id:'S',t:'New Boss in Town',l:'Secret ending. Bunty, sky advisor.',hint:'Secret: turn a betrayal around'}
  ]});
})();
