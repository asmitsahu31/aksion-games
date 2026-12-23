/* Chapter 2: The Diamond Heist
   Diwali night. Seth Tijori shows off the Mango Diamond at his Grand Museum of Shiny Things.
   Fifty years ago he took it from Golu's Dadaji in a very suspicious card game. Bunty takes it back. */
(function(){
'use strict';
const AK=window.AK;
const {man,prop,rm,walkTo,arc,jitter,spin,shake,flash,freeze,camTo,burst,smoke,word,notes,impact,flop,land,say,sfx,wait,tw,anim,E,D,ICON,BG,HOLDY,KIND,rr,ci,el,pl,ln,tx,star,sky,fill,cloud,at,PI,W,H,INK}=AK;
const A=AK.A,F=AK.F;
const c=()=>AK.ctx();

Object.assign(AK.VO,{
  seth:{n:'Seth Tijori',c:'#ffcf5c',p:.7,r:.92},
  bot:{n:'Chowki-Bot',c:'#7fe3ff',p:.1,r:1.1},
  mg:{n:'Museum guard',c:'#9ad1ff',p:.75,r:1},
  chief:{n:'Security chief',c:'#c9b8ff',p:.6,r:.9},
  dada:{n:'Dadaji',c:'#ffb3d1',p:.7,r:.85},
  pig:{n:'Pigeon',c:'#ddd',p:1.8,r:1.3},
  vault:{n:'Vault voice',c:'#7fe3ff',p:1.2,r:1}
});
AK.addAch([
  {id:'c2_done',t:'Shiny Hands',d:'Finish Chapter 2.'},
  {id:'c2_ends',t:'Gem Collector',d:'Find all 3 endings of Chapter 2.'},
  {id:'c2_fails',t:'Heist Disaster',d:'Find every fail in Chapter 2.'},
  {id:'c2_moon',t:'Moon Struck',d:'Tap the moon outside the museum.',secret:1},
  {id:'c2_dino',t:'Big Roar',d:'Tap the dinosaur skull.',secret:1},
  {id:'c2_portrait',t:'Art Critic',d:'Tap Seth Tijori\u2019s portrait.',secret:1}
]);

/* ---------------- looks ---------------- */
Object.assign(KIND,{
  seth:{torso(a,g){pl([g.sh[0]-7,g.sh[1]-2,g.sh[0]+8,g.sh[1]-2,13,g.hy+10,-12,g.hy+10],'#ff9f1c',INK,2);for(let i=0;i<3;i++){const x=c();x.beginPath();x.arc(g.sh[0]+1,g.sh[1]+2,6+i*3,.2,PI-.2);x.strokeStyle='#ffd23f';x.lineWidth=2;x.stroke()}},
        head(a){rr(-1,-7,15,6,2,INK);at(7,4,.45,()=>D.stache());path2();}},
  bot:{under(a,g){},torso(a,g){rr(g.sh[0]-9,g.sh[1]-2,18,26,4,'#9aa5b1',INK,2)},
       hair(){},head(a){rr(-13,-13,26,24,4,a.red?'#ff7b7b':'#b8c0cc',INK,2.5);ln([0,-13,0,-22],INK,2);ci(0,-24,3,'#ff2d55');rr(-1,-6,14,7,2,'#7fe3ff',INK,1.5);ci(5+Math.sin(AK.now/200)*3,-2.5,1.8,INK)}},
  chief:{torso(a,g){pl([g.sh[0]-6,g.sh[1]-1,g.sh[0]+7,g.sh[1]-1,9,g.hy+4,-8,g.hy+4],'#1d3557',INK,2)},head(a){path3()}},
  dada:{head(a){ci(-10,-4,5,'#eee',INK,1.5);ci(3,-2,3,null,INK,1.2);ci(9,-2,3,null,INK,1.2);pl([2,4,12,4,7,14],'#eee',INK,1.2)}}
});
function path2(){}
function path3(){const x=c();x.beginPath();x.arc(0,-3,12.5,PI,PI*2);x.closePath();AK.paint('#1d3557',INK,2);rr(2,-6,15,4,2,'#0b1b33',INK,1.5)}
KIND.mg={torso:KIND.chief.torso,head(a){path3()}};

/* ---------------- props ---------------- */
Object.assign(D,{
  hand(){for(let i=0;i<4;i++)rr(-11+i*6,-18,5.5,16,2.5,'#f1c27d',INK,2);ci(0,4,11,'#f1c27d',INK,2.5);rr(8,-2,14,6,3,'#f1c27d',INK,2)},
  parcel(){rr(-22,-18,44,34,3,'#d9a066',INK,3);ln([-22,-4,22,-4],'#8a5a2b',3);ln([0,-18,0,16],'#8a5a2b',3);tx('SAMOSA',0,8,9,'#7a3f10')},
  lantern(){pl([-10,-14,10,-14,14,10,-14,10],'#ff9f1c',INK,2.5);rr(-8,10,16,4,2,'#e63946',INK,1.5);ci(0,4,4,'#fff3b0');ln([0,-14,0,-22],INK,1.5)},
  lanterns(){[[-14,-10],[10,-16],[0,6],[-20,10],[18,6]].forEach(([x,y])=>at(x,y,.55,()=>D.lantern()))},
  shovel(){ln([-14,16,10,-12],'#8a5a2b',4);pl([6,-8,18,-22,24,-14,14,-2],'#9aa5b1',INK,2.5)},
  ticket(){rr(-20,-12,40,24,3,'#ffe08a',INK,2.5);ln([-12,-4,12,-4],INK,1.5);ln([-12,3,6,3],INK,1.5);ci(-20,0,4,'#fff');ci(20,0,4,'#fff')},
  camera(){rr(-18,-10,36,22,4,'#333',INK,2.5);ci(0,1,7,'#7fe3ff',INK,2);rr(8,-15,8,5,1,'#333',INK,1.5);tx('\u2605',-11,-4,8,'#ffd23f')},
  run(){ln([2,-12,-2,4],INK,3.5);ln([-2,4,8,12,6,21],INK,3.5);ln([-2,4,-10,11,-17,8],INK,3.5);ln([1,-8,10,-3,15,-9],INK,3.5);ln([1,-8,-8,-5,-13,1],INK,3.5);ci(4,-19,6.5,'#fff',INK,2.5)},
  alarmBtn(){rr(-16,-16,32,32,4,'#e63946',INK,3);ci(0,0,8,'#fff',INK,2);tx('!',0,1,14,'#e63946')},
  mirror(){el(0,-4,13,17,'#bde4ff',INK,3);ln([-5,-12,3,-16],'#fff',2);rr(-3,12,6,14,2,'#8a5a2b',INK,1.5)},
  limbo(){ln([-20,-6,20,-6],'#e63946',3);ln([-20,-12,-20,16],INK,3);ln([20,-12,20,16],INK,3);at(0,10,.5,()=>{ln([-20,0,20,0],INK,4);ci(26,-4,6,'#fff',INK,2)})},
  cartwheel(){ci(0,0,14,null,INK,3);for(let i=0;i<4;i++){const a=i*PI/2+.4;ln([0,0,Math.cos(a)*14,Math.sin(a)*14],INK,2.5)}ci(0,-20,5,'#fff',INK,2)},
  switch(){rr(-14,-18,28,36,3,'#ddd',INK,2.5);rr(-5,-10,10,20,2,'#555',INK,1.5);tx('DO NOT',0,-14,6,'#e63946')},
  cutter(){ln([-12,14,8,-6],INK,4);ci(10,-8,5,'#bde4ff',INK,2);for(let i=0;i<3;i++)star(14+i*4,-14-i*3,2.5,'#fff')},
  bigJump(){ln([0,18,0,-6],INK,3);ln([-8,10,0,18,8,10],INK,3);ci(0,-12,6,'#fff',INK,2.5)},
  pigeon(o){el(0,0,12,8,'#a7a9be',INK,2);ci(10,-8,6,'#a7a9be',INK,2);pl([15,-8,21,-6,15,-5],'#ffb703');ci(12,-9,1.4,INK);ln([-4,8,-4,14],'#ff8fab',2);ln([3,8,3,14],'#ff8fab',2);pl([-10,-2,-20,-6,-12,4],'#8d8fa8',INK,1.5)},
  turtle(){el(0,0,16,10,'#2a9d48',INK,2.5);ci(18,-2,5,'#7bd88f',INK,2);ln([-10,8,-12,14],INK,3);ln([10,8,12,14],INK,3);ln([-6,-6,6,6],'#1d6e33',1.5);ln([-6,6,6,-6],'#1d6e33',1.5)},
  bolt(){pl([4,-22,-10,2,0,2,-4,22,12,-4,2,-4],'#ffd23f',INK,2.5)},
  swingIcon(){const x=c();x.beginPath();x.arc(0,-16,24,.5,PI-.5);x.strokeStyle=INK;x.lineWidth=2.5;x.setLineDash([4,4]);x.stroke();x.setLineDash([]);ln([0,-16,12,4],INK,2);ci(12,6,5,'#fff',INK,2)},
  laddoo(){ci(0,0,12,'#ff9f1c',INK,2.5);[[-4,-3],[4,2],[-2,5],[5,-5]].forEach(([x,y])=>ci(x,y,1.5,'#d97706'))},
  diamond(o){const g=o.glow?Math.sin(AK.now/150)*3:0;if(o.glow){c().globalAlpha*=.4;ci(0,-2,18+g,'#ffd23f');c().globalAlpha/=.4}pl([-12,-8,-6,-14,6,-14,12,-8,0,8],'#ffb703',INK,2.5);ln([-12,-8,12,-8],'#c97b00',1.5);ln([-6,-14,-2,-8,0,8],'#c97b00',1.2);ln([6,-14,2,-8],'#c97b00',1.2);ln([-6,-11,-3,-11],'#fff',1.5)},
  cage(){rr(-26,-70,52,6,2,'#555',INK,2);for(let i=0;i<6;i++)ln([-24+i*9.6,-64,-24+i*9.6,0],'#555',3);ln([-26,0,26,0],'#555',4)},
  magnet(){const x=c();x.beginPath();x.moveTo(18,-14);x.lineTo(0,-14);x.arc(0,0,14,-PI/2,PI/2,true);x.lineTo(18,14);x.lineCap='butt';x.strokeStyle=INK;x.lineWidth=13;x.stroke();x.strokeStyle='#e63946';x.lineWidth=8;x.stroke();rr(12,-19,8,10,1,'#ddd',INK,1.5);rr(12,9,8,10,1,'#ddd',INK,1.5)},
  please(){rr(-20,-16,40,26,8,'#fff',INK,2.5);pl([-6,10,-12,20,2,10],'#fff',INK,2.5);tx('pls?',0,-3,13,INK)},
  statue(){rr(-16,10,32,10,1,'#c9c3b5',INK,2);ln([0,10,0,-10],INK,3);ln([0,-6,-12,-16],INK,3);ln([0,-6,12,-14],INK,3);ln([0,10,-8,4],INK,3);ci(0,-16,6,'#fff',INK,2)},
  fist(){rr(-14,-12,26,22,7,'#fff',INK,2.5);for(let i=0;i<3;i++)ln([-6+i*6,-12,-6+i*6,-4],INK,1.5);rr(10,-6,8,10,3,'#fff',INK,2)},
  crate(o){rr(-28,-48,56,48,3,'#c68b4f',INK,3);ln([-28,-24,28,-24],'#8a5a2b',3);ln([-28,-48,28,0],'#8a5a2b',3);tx('FRAGILE',0,-34,10,'#e63946')},
  dino(o){const x=c();const bob=o.roll?Math.sin(AK.now/80)*2:0;
    if(o.cart){rr(-90,-10,180,12,3,'#8a5a2b',INK,3);[-70,-20,30,70].forEach(wx=>ci(wx,6,8,'#222'))}
    const st='#f4ecd8';x.save();x.translate(0,bob);
    ln([-60,-30,-100,-50,-130,-40],st,6);ln([-60,-30,-100,-50,-130,-40],INK,1);
    for(let i=0;i<7;i++){const bx=-55+i*14;ln([bx,-34,bx-4,-60+Math.abs(i-3)*3],st,4)}
    ln([-60,-30,40,-40,70,-80],st,7);ln([-60,-30,40,-40,70,-80],INK,1.2);
    ln([-30,-34,-36,-10],st,6);ln([-10,-36,-6,-10],st,6);ln([20,-38,26,-10],st,6);ln([36,-40,44,-10],st,6);
    pl([60,-80,100,-96,120,-84,104,-66,74,-66],st,INK,2);ci(96,-86,4,INK);for(let i=0;i<4;i++)ln([80+i*7,-66,80+i*7,-60],INK,2);
    x.restore()},
  chandelier(o){if(!o.icon)ln([0,-200,0,-20],'#aaa',2);else ln([0,-30,0,-20],'#aaa',2);el(0,-14,36,8,'#ffd23f',INK,2.5);for(let i=-3;i<=3;i++){ln([i*10,-10,i*10,2],'#ffd23f',2);ci(i*10,6,3,'#fff3b0')}},
  plant(){pl([-12,0,12,0,10,-18,-10,-18],'#c0392b',INK,2.5);for(let i=-2;i<=2;i++)el(i*6,-28,4,10,'#2a9d48',INK,1.5)},
  door(){rr(-16,-22,32,44,3,'#8d5a3b',INK,2.5);ci(10,0,2.5,'#ffd23f');ln([-24,18,24,18],INK,2)},
  rope(o){ln([0,-o.len,0,0],'#c68b4f',2.5)},
  bust(){rr(-14,-6,28,10,2,'#c9c3b5',INK,2);ci(0,-20,12,'#e6e0d4',INK,2);at(3,-16,.4,()=>D.stache())},
  van(o){rr(-60,-60,100,50,6,'#2a9d8f',INK,3);rr(40,-46,30,36,6,'#2a9d8f',INK,3);rr(46,-42,18,14,2,'#bde4ff',INK,2);ci(-38,-8,10,'#222');ci(46,-8,10,'#222');tx('GOLU',-10,-36,16,'#fff',INK);tx('DELIVERIES',-10,-20,10,'#fff')}
});
Object.assign(ICON,{parcel:[.9,2],lanterns:[1,0],dino:[.21,45],crate:[.8,28],chandelier:[1.1,8],plant:[1,16],statue:[1,0]});
Object.assign(HOLDY,{parcel:14,diamond:6});

/* ---------------- backgrounds ---------------- */
function night(a,b){sky(a||'#120c2c',b||'#3a2a6a');for(let i=0;i<24;i++)ci((i*67)%W,(i*41)%200+6,1.2,'rgba(255,255,255,.8)')}
Object.assign(BG,{
  museumExt(){night();ci(70,70,22,'#fff3c4');ci(62,64,4,'#ece0a8');ci(76,78,3,'#ece0a8');
    rr(40,150,280,250,0,'#d8d2c4',INK,3);pl([30,150,180,80,330,150],'#c9c3b5',INK,3);tx('GRAND MUSEUM OF SHINY THINGS',180,128,12,INK);
    for(let i=0;i<5;i++)rr(62+i*54,170,20,220,2,'#eee8da',INK,2);rr(150,300,60,100,3,'#3a2a1a',INK,2);
    rr(120,184,120,26,3,'#e63946',INK,2);tx('DIWALI GALA TONIGHT',180,197,13,'#fff');
    for(let i=0;i<12;i++)ci(20+i*30,146+Math.sin(i)*3,3,['#ffd23f','#ff4d6d','#7cc4ff'][i%3]);
    rr(-80,400,W+160,160,0,'#3d3d4e');rr(-80,398,W+160,6,0,'#8d8d9e')},
  lobby(){fill('#5b2a86');for(let x=-60;x<W+60;x+=60)rr(x,40,40,360,4,'#6b3a96');
    rr(-80,400,W+160,160,0,'#e9d8a6');for(let x=-80;x<W+80;x+=40){rr(x,400,20,20,0,'#d4c08a');rr(x+20,420,20,20,0,'#d4c08a')}
    pl([230,400,360,250,360,400],'#7a4b2a',INK,2);for(let i=0;i<6;i++)ln([236+i*22,400-i*25,360,400-i*25],INK,1.5);
    rr(20,120,90,70,4,'#ffd23f',INK,3);tx('#ShinyDiwali',65,145,14,INK);tx('SELFIE POINT',65,168,11,'#e63946');
    ln([140,360,140,400],'#ffd23f',4);ln([220,360,220,400],'#ffd23f',4);if(!F.ropeDown){const x=c();x.beginPath();x.moveTo(140,364);x.quadraticCurveTo(180,384,220,364);x.strokeStyle='#e63946';x.lineWidth=5;x.stroke()}},
  laserHall(){fill('#1f1838');for(let x=0;x<W;x+=60)rr(x+6,60,48,300,4,'#2b2250');
    rr(-80,400,W+160,160,0,'#352a5e');
    rr(318,286,44,116,3,'#4a3c7e',INK,2);rr(20,90,40,34,3,'#555',INK,2);ci(40,107,6,F.boxDead?'#333':'#2dff6a');if(F.boxDead){ln([30,96,50,118],'#ffd23f',2)}
    const L=[[90,G0-10,300,G0-60],[90,G0-70,300,G0-20],[90,G0-110,300,G0-120],[120,G0-160,280,G0-90],[150,G0-40,260,G0-140]];
    if(F.las>0)L.forEach(l=>{c().globalAlpha=F.las;ln(l,'rgba(255,45,85,.35)',7);ln(l,'#ff2d55',2);c().globalAlpha=1});
    if(F.disco){for(let i=0;i<10;i++){const a=AK.now/300+i;ci(180+Math.cos(a)*140,200+Math.sin(a*1.3)*120,6,['#ff4d6d','#7cc4ff','#ffd23f'][i%3])}ci(180,40,14,'#ddd',INK,2)}},
  museumRoof(){night('#0f0a24','#2b1d55');ci(300,60,18,'#fff3c4');
    rr(-80,330,W+160,200,0,'#6c757d',INK,3);for(let x=-80;x<W+80;x+=30)ln([x,330,x,H+80],'#5c656d',2);
    el(180,330,70,22,'#2a3a55',INK,3);if(!F.hole){el(180,328,62,18,'rgba(140,200,255,.45)');ln([140,322,170,316],'#fff',2)}else{el(180,328,30,10,'#000');el(180,328,62,18,null,'rgba(140,200,255,.6)',2)}
    rr(-80,318,W+160,14,0,'#8d99ae',INK,2)},
  gallery(){fill('#2a2140');rr(-80,0,W+160,40,0,'#3a2f55');
    rr(60,300,200,16,3,'#6d4c41',INK,2);ln([80,316,80,400],INK,4);ln([240,316,240,400],INK,4);
    for(let i=0;i<4;i++){rr(80+i*40,240,34,26,3,'#111',INK,2);rr(83+i*40,243,28,20,2,F.alarm?'#ff2d55':'#2dd4ff')}
    rr(-80,400,W+160,160,0,'#4a3b5c');at(300,400,1,()=>{rr(-12,-70,24,70,2,'#c9c3b5',INK,2)});if(!F.bustDown)at(300,330,1.2,()=>D.bust())},
  vault(){fill('#0f3b46');for(let x=-60;x<W+60;x+=72)rr(x+4,40,64,330,4,'#13505e');
    rr(-80,400,W+160,160,0,'#1a5d6b');rr(150,330,60,70,4,'#e8e8e8',INK,3);rr(140,322,80,12,3,'#fff',INK,2);
    rr(20,90,80,100,4,'#ffd23f',INK,3);rr(28,98,64,84,2,'#c9a227');ci(60,128,16,'#fff',INK,2);at(60,134,.6,()=>D.stache());rr(42,160,36,16,2,'#ff9f1c',INK,1.5);
    rr(250,330,50,70,4,'#e8e8e8',INK,3);rr(242,322,66,12,3,'#fff',INK,2);tx('MODERN ART',275,366,9,'#777');
    if(!F.doorOpen)rr(300,250,56,150,3,'#8d99ae',INK,3);else rr(300,250,56,150,3,'#081f26',INK,3)},
  dinoHall(){fill('#3b2a5a');for(let x=-60;x<W+60;x+=90)rr(x,30,26,370,4,'#4a3870');
    rr(-80,400,W+160,160,0,'#b08850');for(let x=-80;x<W+80;x+=40)ln([x,400,x-12,H+80],'#9a7442',2);
    rr(330,270,60,130,3,'#1a1a1a',INK,3);tx('EXIT',360,260,14,'#2dff6a',INK)},
  dadaHome(){sky('#1d1450','#5a3a8a');for(let i=0;i<10;i++)ci((i*83)%W,(i*37)%160+10,1.3,'#fff');
    rr(150,200,210,200,0,'#e76f51',INK,3);pl([140,202,255,140,370,202],'#9b2226',INK,3);rr(240,300,44,100,3,'#6d4c41',INK,2);rr(170,240,40,34,2,'#ffe08a',INK,2);
    for(let i=0;i<9;i++)ci(150+i*26,206,4,['#ffd23f','#ff4d6d','#7cc4ff'][i%3]);
    for(let i=0;i<5;i++){const x=20+i*26;el(x,396,8,4,'#c0392b',INK,1.5);const fl=Math.sin(AK.now/100+i)*2;pl([x-3,392,x,383+fl,x+3,392],'#ffb703')}
    rr(-80,400,W+160,160,0,'#3d3d4e')}
});
const G0=400;

/* ---------------- cast ---------------- */
const bun=o=>man('bun',Object.assign({kind:'bun',mask:1},o));
const gol=o=>man('gol',Object.assign({kind:'gol'},o));
const seth=o=>man('seth',Object.assign({kind:'seth',face:'smug',s:1.08},o));
const bot=o=>man('bot',Object.assign({kind:'bot',s:1.2,face:'ok'},o));
const mg=(id,o)=>man(id,Object.assign({kind:'mg',face:'ok'},o));
async function zap(a){sfx('zap');flash('#fff');shake(400,5);a.soot=1;a.spiky=1;a.face='shock';a.pose='scared';a.walk=0;const h=AK.headAt(a);burst(h[0],h[1],'#ff2d55',14,3);smoke(h[0],h[1]-6,8,'rgba(80,80,80,.7)');await wait(700)}
async function nab(by,b,line,who){by.pose='lift';await tw(b,{y:b.y-60},300,E.out);b.pose='splat';b.face='cry';if(line)await say(who||'mg',line)}
async function slow(){const b=A.bun;if(!b)return;b.att=null;b.face='sleep';b.zz=1;
  await say('nar','Bunty stood still for so long, the guards thought he was an exhibit.');sfx('alarm');
  await say('mg','Wait. Exhibits do not snore. Get him!')}

/* ---------------- scenes ---------------- */
const S={};
S.intro={bg:'museumExt',music:'calm',next:'c1',
  set(){gol({x:80});bun({x:120,mask:0})},
  async play(){const b=A.bun,g=A.gol;AK.cam.z=1.3;AK.cam.y=200;camTo(W/2,H/2,1,2600);
    await say('nar','Diwali night. The Grand Museum of Shiny Things is holding a fancy gala.');
    const s=seth({x:420,y:400,f:-1});await walkTo(s,250,1400);
    await say('seth','Tonight I show the world my Mango Diamond. Tomorrow, I sell it. Ha ha ha!');
    await walkTo(s,180,700);s.a=0;rm(s);
    g.face='angry';await say('gol','That is my Dadaji\'s diamond! Seth won it in a card game fifty years ago.');
    await say('gol','Dadaji says the cards had three aces of spades.');
    b.face='smug';sfx('magic');b.mask=1;smoke(b.x,320,6);await say('bun','Then tonight, we bring it home.');
    await say('gol','I will be the lookout. And the getaway driver. And the snack manager.')}};

S.c1={bg:'museumExt',music:'tense',q:'Get into the museum!',hero:'bun',
  set(){bun({x:120});man('mg1',{kind:'mg',x:216,f:-1})},
  hot:[{x:70,y:70,r:26,run(){sfx('magic');word(70,110,'AWOOO!','#fff',20);AK.unlock('c2_moon')}}],
  opts:[
    {l:'Catering disguise',ic:'parcel',next:'r1a',async run(){const b=A.bun,m=A.mg1;b.mask=0;b.hold='parcel';b.holdS=.9;b.pose='hold';sfx('magic');
      await walkTo(b,180,800);await say('bun','Samosa delivery for the gala! Extra hot!');
      m.face='happy';await say('mg','Samosas? Go in, go in. Save one for me.');
      await walkTo(b,190,300);await tw(b,{a:0},300)}},
    {l:'Sky lanterns',ic:'lanterns',next:'r2a',async run(){const b=A.bun;sfx('magic');
      await say('bun','Diwali sky lanterns. Ten of them. Physics, do your thing.');
      const l=prop('lanterns',{x:b.x,y:b.y-110,s:1.4,z:12});b.pose='up';
      await Promise.all([tw(b,{y:180,x:200},2200,E.in),tw(l,{y:70,x:200},2200,E.in)]);
      await say('nar','Bunty floated up to the museum roof. Very peaceful. Very illegal.')}},
    {l:'Dig a tunnel',ic:'shovel',fail:['tunnel','Wrong Turn','He dug straight into the fountain.'],async run(){const b=A.bun,m=A.mg1;b.hold='shovel';b.holdS=.7;
      b.pose='throw';for(let i=0;i<4;i++){sfx('thud');smoke(b.x+10,400,4,'rgba(120,90,60,.8)');await tw(b,{y:b.y+18},200)}b.a=0;await wait(600);
      b.x=216;b.y=400;b.a=1;b.hold=null;b.pose='cheer';sfx('splat');burst(216,380,'#4cc9f0',20,3);word(216,300,'SPLOOSH!','#4cc9f0');
      m.face='smug';await say('mg','Nice swim? The tunnel entrance is right here, beta. In front of me.');await nab(m,b)}},
    {l:'Fake ticket',ic:'ticket',fail:['ticket','Wrong Ticket','One adult goat. Not valid at museums.'],async run(){const b=A.bun,m=A.mg1;b.hold='ticket';b.holdS=.5;
      await walkTo(b,180,700);b.pose='point';await say('bun','One ticket for the gala, sir.');m.hold='ticket';b.hold=null;
      await say('mg','This says Children\'s Zoo. One adult goat.');b.face='shock';await say('bun','...Meh?');
      m.pose='throw';sfx('whoosh');await Promise.all([arc(b,-60,420,120,800),spin(b,800,2)]);sfx('crash')}}
  ]};

/* ---------- inside route ---------- */
S.r1a={bg:'lobby',music:'tense',q:'Sneak past the lobby guards!',hero:'bun',
  set(){bun({x:60,mask:0,hold:'parcel',holdS:.9,pose:'hold'});mg('mg1',{x:160,f:-1});mg('mg2',{x:200,f:-1})},
  async play(){const b=A.bun;b.x=-40;await walkTo(b,60,800);b.pose='hold';
    await say('mg','Stop. Catering goes to the kitchen. The diamond room is up the stairs. Not for you.');
    b.hold=null;b.mask=1;sfx('magic');await say('bun','Stairs. Got it.')},
  opts:[
    {l:'Selfie trick',ic:'camera',next:'r1b',async run(){const b=A.bun,m1=A.mg1,m2=A.mg2;b.hold='camera';b.holdS=.5;b.pose='point';
      await say('bun','Uncles! A selfie with the famous guards of the Shiny Museum?');m1.face=m2.face='happy';m1.pose=m2.pose='cheer';
      await say('mg','Arre, why not. Get my good side.');sfx('pop');flash('#fff',1);word(180,250,'FLASH!','#fff',30);m1.face=m2.face='dizzy';m1.pose=m2.pose='scared';
      await say('mg','I see... spots... everywhere...');b.hold=null;await walkTo(b,340,1300,1.6)}},
    {l:'Run past',ic:'run',fail:['velvet','Velvet Trap','Tripped by the fanciest rope in town.'],async run(){const b=A.bun;
      b.walk=2.4;await tw(b,{x:150},500);b.walk=0;F.ropeDown=1;sfx('whoosh');word(170,340,'TRIP!','#fff');
      await Promise.all([spin(b,600,1.5),arc(b,190,400,40,600)]);impact(190,380,'THUD!');b.rot=PI/2;b.face='dizzy';b.dizzy=1;
      await say('mg','Did he just get tangled in the velvet rope? Pathetic.');await nab(A.mg1,b)}},
    {l:'Fire alarm',ic:'alarmBtn',fail:['alarm','False Alarm','The guards had umbrellas ready.'],async run(){const b=A.bun,m1=A.mg1,m2=A.mg2;
      await walkTo(b,30,300);b.pose='point';sfx('alarm');AK.F.alarm=1;word(60,250,'BWEEP!','#ff3b5c');
      for(let i=0;i<40;i++)AK.parts.push({t:'d',x:Math.random()*W,y:-10,vx:0,vy:4+Math.random()*3,g:.1,l:1600,l0:1600,r:2,col:'#4cc9f0'});
      m1.hold='umbrella';m2.hold='umbrella';m1.holdS=m2.holdS=.7;m1.pose=m2.pose='umb';
      await say('mg','Third fake alarm this week. We came prepared.');b.face='cry';b.pose='cry';
      await say('nar','Bunty was very wet. The guards were very dry.')}}
  ]};

S.r1b={bg:'laserHall',music:'tense',q:'Cross the laser hall!',hero:'bun',
  set(){F.las=1;bun({x:40})},
  async play(){const b=A.bun;b.x=-30;await walkTo(b,40,600);
    await say('nar','The laser hall. A hundred red beams. One very nervous boy.');
    b.pose='think';await say('bun','I watched a lot of spy films for exactly this moment.');b.pose='stand'},
  opts:[
    {l:'Mirror',ic:'mirror',next:'c2',async run(){const b=A.bun;b.hold='mirror';b.holdS=.7;b.pose='point';
      await say('bun','Lasers bounce. Everybody knows that.');sfx('laser');
      const beam={a:0};anim(1200,p=>{beam.a=p});AK.post=()=>{if(beam.a>0){ln([88,AK.F.las?G0-10:0,b.x+14,300],'#ff2d55',2);ln([b.x+14,300,40,107],'#ff2d55',3*beam.a)}};
      await wait(1200);AK.post=null;sfx('zap');burst(40,107,'#ffd23f',16,3);F.boxDead=1;word(60,80,'FZZT!','#ffd23f');await tw(F,{las:0},400);
      b.hold=null;b.face='happy';await say('bun','Lasers: off. Spy films: right.');await walkTo(b,340,1500)}},
    {l:'Limbo',ic:'limbo',fail:['limbo','How Low Can You Go','Not that low. And not with a sneeze.'],async run(){const b=A.bun;
      b.pose='sneak';b.rot=-.5;await tw(b,{x:120},1200);b.face='shock';await say('bun','Ah... aah...');sfx('sneeze');word(150,300,'ACHOO!','#fff');
      b.rot=0;await zap(b);b.smoking=1;await flop(b,1,20)}},
    {l:'Cartwheel',ic:'cartwheel',fail:['cartwheel','Wheel of Pain','Gymnastics: 10. Survival: 0.'],async run(){const b=A.bun;
      await say('bun','Hup! Hup! Hup!');sfx('swoosh');await Promise.all([tw(b,{x:150},700),spin(b,700,2)]);b.rot=0;await zap(b);b.smoking=1;
      await say('bun','Smells... like... burnt cartwheel.')}},
    {l:'Press the switch',ic:'switch',fail:['disco','Wrong Switch','It said DO NOT PRESS for a reason.'],async run(){const b=A.bun;
      await walkTo(b,30,300);b.pose='point';sfx('click2');F.disco=1;F.las=0;
      for(let i=0;i<6;i++){sfx('drum');await wait(200)}b.pose='dance';b.face='happy';
      const m=mg('mg1',{x:420,f:-1,pose:'dance'});const m2=mg('mg2',{x:460,f:-1,pose:'dance'});
      await Promise.all([walkTo(m,140,1100,1.4),walkTo(m2,180,1100,1.4)]);m.pose=m2.pose='dance';
      await say('mg','Disco mode! Our favourite! Also... you are under arrest.');b.face='shock';await nab(m,b)}}
  ]};

/* ---------- roof route ---------- */
S.r2a={bg:'museumRoof',music:'tense',q:'Get in through the roof!',hero:'bun',
  set(){bun({x:100,y:330});prop('pigeon',{x:260,y:322,s:1.1,f:-1,z:8,id:'pig'})},
  async play(){const b=A.bun;b.y=150;b.pose='up';const l=prop('lanterns',{x:100,y:40,s:1.4,z:12});await tw(b,{y:330},900,E.out);b.pose='stand';await land(b);
    l.vy=1;tw(l,{y:-120},1500);await say('nar','The roof. A glass skylight. Below it, the diamond room.');
    await say('pig','Gutur gu.');await say('bun','Shh, pigeon. Very secret mission.')},
  opts:[
    {l:'Glass cutter',ic:'cutter',next:'r2b',async run(){const b=A.bun;
      await walkTo(b,160,600);b.pose='kneel';b.hold='cutter';b.holdS=.5;
      await anim(1200,p=>{if(Math.random()<.4)burst(180+Math.cos(p*PI*2)*40,326+Math.sin(p*PI*2)*12,'#fff',1,1)});sfx('squeak');
      F.hole=1;b.hold=null;b.face='smug';await say('bun','A perfect circle. My maths teacher would be proud.')}},
    {l:'Jump on it',ic:'bigJump',fail:['glass','Glass Act','Bulletproof glass. Not Bunty-proof Bunty.'],async run(){const b=A.bun;
      await say('bun','Cannonball!');b.pose='jump';await arc(b,180,330,90,700);sfx('boing');word(180,280,'BOING!','#fff');
      await Promise.all([arc(b,420,500,140,900),spin(b,900,2)]);sfx('crash');
      await say('nar','The glass was bulletproof. Bunty was not.')}},
    {l:'Ask the pigeon',ic:'pigeon',fail:['pigeon','Bird Brain','Never trust a pigeon. Never.'],async run(){const b=A.bun,p=A.pig;
      await walkTo(b,220,600);await say('bun','Mister pigeon, how do I get inside?');
      await say('pig','Gutur. Gu. GUUU!');sfx('squeak');p.f=-1;
      for(let i=0;i<3;i++){await tw(p,{x:p.x-12,jy:10},120);sfx('bonk');word(b.x,260,'PECK!','#fff',20);await tw(p,{x:p.x+12,jy:0},120)}
      b.face='shock';await Promise.all([arc(b,-60,520,80,800),spin(b,800,1)]);sfx('crash')}}
  ]};

S.r2b={bg:'gallery',music:'tense',q:'Lower yourself down quietly!',hero:'bun',
  set(){man('chief',{kind:'chief',x:160,y:300,pose:'sit',face:'sleep',zz:1,z:6});prop('rope',{x:120,y:120,len:200,z:4,id:'rope'});bun({x:120,y:120,pose:'hang',rot:PI})},
  async play(){const b=A.bun;b.y=0;await tw(b,{y:120},800);
    await say('nar','Below: the security chief, asleep in front of twenty cameras.');
    await say('chief','Zzz... five more minutes, Mummy... zzz.')},
  opts:[
    {l:'Slow and steady',ic:'turtle',next:'c2',async run(){const b=A.bun;b.sweat=1;
      await anim(3000,p=>{b.y=120+p*170;A.rope.len=200+p*170});sfx('beep');
      await say('nar','One centimetre at a time. Bunty did not breathe for two whole minutes.');
      b.rot=0;b.y=400;b.pose='stand';b.x=40;b.sweat=0;await walkTo(b,380,1200)}},
    {l:'Fast drop',ic:'bolt',fail:['drop','Rope Burn','He landed in the chief\u2019s breakfast.'],async run(){const b=A.bun,ch=A.chief;
      sfx('whoosh');await tw(b,{y:300},350,E.in);impact(120,280,'SPLAT!','#ff3b5c');b.rot=0;b.pose='splat';
      ch.zz=0;ch.face='shock';await say('chief','Breakfast? Breakfast is moving! INTRUDER!');AK.F.alarm=1;sfx('alarm')}},
    {l:'Swing to the floor',ic:'swingIcon',fail:['pendulum','Pendulum of Doom','Swing harder, they said. It will be fun, they said.'],async run(){const b=A.bun;
      await anim(1800,p=>{b.x=120+Math.sin(p*PI*4)*(60+p*120);b.rot=PI+Math.sin(p*PI*4)*.4});
      impact(300,300,'CRASH!');F.bustDown=1;prop('bust',{x:310,y:400,rot:1.4,z:8});
      AK.F.alarm=1;sfx('alarm');b.rot=0;b.y=400;b.x=280;b.pose='splat';b.face='dizzy';
      await say('nar','He broke the bust of Seth Tijori. Seth Tijori will not like that.')}}
  ]};

/* ---------- the diamond ---------- */
S.c2={bg:'vault',music:'tense',q:'Take the Mango Diamond!',hero:'bun',
  set(){prop('diamond',{x:180,y:300,s:1.3,z:6,glow:1,id:'dia'});bun({x:80})},
  hot:[{x:60,y:140,r:40,run(){sfx('squeak');word(60,200,'SO HANDSOME?','#fff',18);AK.unlock('c2_portrait')}}],
  async play(){const b=A.bun;b.x=-30;await walkTo(b,80,700);
    sfx('magic');await say('nar','The Mango Diamond. Bright as a fresh Alphonso. Sitting on a pressure plate.');
    b.face='happy';await say('bun','Hello, beautiful. Dadaji misses you.')},
  opts:[
    {l:'Swap with a laddoo',ic:'laddoo',next:'c3',async run(){const b=A.bun,d=A.dia;
      await walkTo(b,150,600);b.hold='laddoo';b.holdS=.6;b.pose='hold';
      await say('bun','Same size. Same colour. Same weight. Thank you, Golu\'s Mummy.');
      b.sweat=1;freeze(300);await tw(d,{y:280},300);rm(d);b.hold='diamond';b.holdO={glow:1};b.holdS=.7;
      const l=prop('laddoo',{x:180,y:312,s:.8,z:6});sfx('tick');await wait(700);sfx('magic');b.sweat=0;b.face='smug';
      await say('nar','The pressure plate did not notice. The pressure plate loves laddoos.')}},
    {l:'Grab and run',ic:'hand',fail:['grab','Caged','Smash and grab. Mostly smash.'],async run(){const b=A.bun,d=A.dia;
      await walkTo(b,155,500);rm(d);b.hold='diamond';b.holdO={glow:1};b.holdS=.7;sfx('alarm');AK.F.alarm=1;
      const cg=prop('cage',{x:155,y:-80,s:1.4,z:14});await tw(cg,{y:400},300,E.in);impact(155,360,'CLANG!');b.face='shock';b.pose='scared';
      await say('vault','Thief detected. Have a nice day.')}},
    {l:'Magnet',ic:'magnet',fail:['magnet','Not Magnetic','Diamonds are not metal. Cages are.'],async run(){const b=A.bun;
      b.hold='magnet';b.holdS=.8;b.pose='point';await say('bun','Come to Bunty, little diamond.');sfx('zoom');
      await wait(600);await say('bun','Why is it not moving?');
      const cg=prop('cage',{x:155,y:-80,s:1.4,z:14});await tw(cg,{x:b.x+30,y:400},500,E.in);impact(b.x,360,'CLONK!');b.hold=null;b.face='dizzy';b.dizzy=1;b.pose='splat';
      await say('nar','Diamonds are not magnetic. Steel cages are.')}},
    {l:'Ask nicely',ic:'please',fail:['please','Politeness Protocol','Manners matter. Not in vaults.'],async run(){const b=A.bun;
      await walkTo(b,140,500);b.pose='shrug';await say('bun','Excuse me, Mister Diamond. May I please take you home?');
      await say('vault','Request received. Request denied. Releasing the bees.');b.face='shock';
      for(let i=0;i<20;i++)AK.parts.push({t:'d',x:180+(Math.random()-.5)*40,y:300,vx:(Math.random()-.5)*6,vy:(Math.random()-.5)*6,g:0,l:2000,l0:2000,r:2.5,col:'#ffd23f'});
      sfx('zap');b.pose='scared';await walkTo(b,-40,900,2.4);await say('nar','There were no bees. Just a recording of bees. It still worked.')}}
  ]};

S.c3={bg:'vault',music:'tense',q:'Seth is coming! Hide!',hero:'bun',
  set(){prop('laddoo',{x:180,y:312,s:.8,z:6});bun({x:150,hold:'diamond',holdS:.7,holdO:{glow:1}});prop('crate',{x:60,y:400,s:1,z:5,id:'crate'})},
  async play(){const b=A.bun;sfx('creak');F.doorOpen=1;
    await say('seth','Come, Chowki-Bot. Time to polish my beautiful diamond for the guests.');
    b.face='shock';b.sweat=1;await say('bun','Uh oh. Uh oh. Uh oh.');
    await say('bot','Scanning room. Please hold.')},
  opts:[
    {l:'Be a statue',ic:'statue',next:'c4',async run(){const b=A.bun;
      await arc(b,275,322,40,400);b.pose='cheer';b.sweat=0;b.face='smug';b.hold=null;await wait(300);
      const s=seth({x:420,f:-1}),bt=bot({x:470,f:-1});await Promise.all([walkTo(s,230,900),walkTo(bt,320,900)]);
      s.pose='think';await say('seth','Hmm. Who bought this statue? Very modern. Very ugly.');
      await say('bot','Statue is sweating.');await say('seth','Modern art sweats, Chowki-Bot. Come, the diamond!');
      await walkTo(s,180,400);s.face='shock';await say('seth','My diamond! It has become a laddoo!');
      b.hold='diamond';b.holdS=.7;b.holdO={glow:1};b.pose='stand';await arc(b,360,400,40,400);await walkTo(b,420,500,2.2)}},
    {l:'Fight the robot',ic:'fist',fail:['robot','Robot Rumble','Never punch a fridge with legs.'],async run(){const b=A.bun;
      const bt=bot({x:420,f:-1});await walkTo(bt,240,800);b.hold=null;b.pose='punch';sfx('punch');impact(225,300,'CLONK!');
      b.face='cry';b.pose='cry';await say('bun','Owwww! My hand!');await say('bot','Ouch detected. Not mine.');
      bt.pose='point';sfx('boing');await Promise.all([arc(b,-60,400,80,700),spin(b,700,2)]);sfx('crash')}},
    {l:'Offer a laddoo',ic:'laddoo',fail:['sweet','Sugar Rush','Seth noticed the swap. Mid-chew.'],async run(){const b=A.bun;
      const s=seth({x:420,f:-1});await walkTo(s,220,800);b.hold='laddoo';b.pose='hold';
      await say('bun','Laddoo, uncle? Happy Diwali!');s.hold='laddoo';b.hold='diamond';s.face='happy';await say('seth','Mmm. Mmm. Wait. That diamond is glowing in your hand.');
      s.face='angry';const bt=bot({x:460,f:-1});await walkTo(bt,200,500,2);await nab(bt,b,'Thief caught. Laddoo confiscated.','bot')}},
    {l:'Hide in the crate',ic:'crate',next:'endC',async run(){const b=A.bun,cr=A.crate;
      await walkTo(b,60,500);sfx('creak');b.a=0;b.hold=null;await wait(300);
      const s=seth({x:420,f:-1});const bt=bot({x:470,f:-1});await walkTo(s,200,800);s.face='shock';
      await say('seth','My diamond! Gone! Chowki-Bot, search every room!');
      await say('bot','Searching. Also, this crate says return to sender.');await say('seth','Then return it! Do I look like a post office?')}}
  ]};

S.c4={bg:'dinoHall',music:'chase',q:'Get out of the museum!',hero:'bun',
  set(){prop('dino',{x:170,y:390,s:1,z:5,cart:1,id:'dino'});prop('chandelier',{x:180,y:160,s:1,z:8,id:'ch'});prop('plant',{x:300,y:400,s:1.2,z:9});
    bun({x:100,hold:'diamond',holdS:.7,holdO:{glow:1}});seth({x:-20,face:'angry'});bot({x:-70})},
  hot:[{x:268,y:302,r:30,run(){sfx('boom');AK.shake(400,4);word(268,240,'ROOOAR!','#ffd23f',26);AK.unlock('c2_dino')}}],
  async play(){const b=A.bun,s=A.seth,bt=A.bot;s.x=-120;bt.x=-170;await walkTo(b,100,500,2);
    await Promise.all([walkTo(s,20,700,1.8),walkTo(bt,-30,700,1.8)]);
    await say('seth','There he is! Get my diamond, Chowki-Bot!');await say('bot','Running mode. Activated.')},
  opts:[
    {l:'Ride the dinosaur',ic:'dino',next:'endA',async run(){const b=A.bun,d=A.dino;
      await arc(b,150,330,60,500);b.pose='ride';b.att={to:d,dx:-20,dy:-62};b.z=9;sfx('boom');word(250,250,'ROOOAR!','#ffd23f');
      d.roll=1;await say('bun','Giddy up, dino!');sfx('vroom');await tw(d,{x:560},1600,E.in)}},
    {l:'Swing on the chandelier',ic:'chandelier',next:'endB',async run(){const b=A.bun,ch=A.ch,s=A.seth;
      b.pose='jump';await arc(b,180,170,40,500);b.pose='hang';b.att={to:ch,dx:0,dy:24};b.z=10;
      await anim(1200,p=>{ch.rot=Math.sin(p*PI*2)*.5});sfx('swoosh');
      b.att=null;await Promise.all([arc(b,340,400,40,600),spin(b,600,1)]);b.rot=0;b.pose='stand';
      sfx('crash');await tw(ch,{y:400},300,E.in);impact(180,380,'KRASH!');s.face='dizzy';s.dizzy=1;
      await walkTo(b,420,500,2)}},
    {l:'Walk out calmly',ic:'door',fail:['calm','Too Calm','Confidence is not invisibility.'],async run(){const b=A.bun,bt=A.bot;
      b.face='smug';await say('bun','Act natural. Nobody suspects a calm man.');await walkTo(b,200,1200,.6);
      await walkTo(bt,180,600,2.4);await nab(bt,b,'Calm man detected. Calm man caught.','bot')}},
    {l:'Hide behind a plant',ic:'plant',fail:['plant','Leafy Disguise','The plant was smaller than his head.'],async run(){const b=A.bun,s=A.seth;
      await walkTo(b,300,600,2);b.pose='sneak';b.f=-1;await say('nar','The plant was twenty centimetres tall. Bunty was not.');
      await walkTo(s,260,700,1.5);s.pose='point';await say('seth','I can see you, beta. I can see all of you.');b.face='cry';await nab(s,b,null)}}
  ]};

/* ---------- endings ---------- */
S.endA={bg:'dadaHome',music:'win',end:'A',
  set(){man('dada',{kind:'dada',x:262,f:-1,s:.95,face:'ok'})},
  async play(){const d=A.dada;const dino=prop('dino',{x:-200,y:400,s:.8,z:5,cart:1,roll:1});const b=bun({hold:'diamond',holdS:.7,holdO:{glow:1}});b.pose='ride';b.att={to:dino,dx:-20,dy:-50};
    sfx('boom');await tw(dino,{x:100},1600,E.out);dino.roll=0;b.att=null;b.y=400;b.pose='stand';b.x=150;await land(b);
    await walkTo(b,220,500);b.mask=0;b.hold=null;d.hold='diamond';d.holdO={glow:1};d.pose='hold';d.face='happy';sfx('magic');
    await say('dada','My Mango Diamond! After fifty years! Beta, how did you get it?');
    await say('bun','A dinosaur helped, Dadaji.');await say('dada','Of course. A dinosaur. Very normal.');
    sfx('win');await say('nar','Ending: Bone Voyage.')}};
S.endB={bg:'dadaHome',music:'win',end:'B',
  set(){man('dada',{kind:'dada',x:262,f:-1,s:.95});gol({x:200,f:-1})},
  async play(){const d=A.dada,g=A.gol;const b=bun({x:-40,hold:'diamond',holdS:.7,holdO:{glow:1}});await walkTo(b,150,1200,1.8);b.mask=0;
    await say('gol','You swung on the chandelier? In real life?');await say('bun','And Seth Tijori caught it. With his face.');
    b.hold=null;d.hold='diamond';d.holdO={glow:1};d.pose='hold';d.face='happy';sfx('magic');
    await say('dada','Happy Diwali, boys. This is the brightest lamp in the house.');
    sfx('win');await say('nar','Ending: Lights Out.')}};
S.endC={bg:'dadaHome',music:'win',end:'C',
  set(){man('dada',{kind:'dada',x:262,f:-1,s:.95})},
  async play(){const d=A.dada;const v=prop('van',{x:-120,y:400,s:1,z:6});const g=gol({x:-100,pose:'ride'});g.att={to:v,dx:50,dy:-18};
    sfx('vroom');await tw(v,{x:120},1500,E.out);sfx('skid');
    const cr=prop('crate',{x:150,y:400,s:.9,z:8});sfx('thud');await wait(300);
    await say('gol','Delivery! One crate. Return to sender.');sfx('creak');
    const b=bun({x:150,y:350,hold:'diamond',holdS:.7,holdO:{glow:1}});await arc(b,200,400,60,500);b.mask=0;await land(b);
    await say('bun','Sender: Dadaji. Contents: one diamond. Shipping: free.');
    b.hold=null;d.hold='diamond';d.holdO={glow:1};d.pose='hold';d.face='happy';sfx('magic');await say('dada','Five stars, delivery boys. Five stars.');
    sfx('win');await say('nar','Ending: Return to Sender.')}};

AK.chapter({n:2,id:'ch2',title:'The Diamond Heist',sub:'Steal back the glowing Mango Diamond',start:'intro',branch:'c1',music:'calm',
  scenes:S,slow,slowTitle:'Exhibit A-sleep',achDone:'c2_done',achEnds:'c2_ends',achFails:'c2_fails',
  endings:[
    {id:'A',t:'Bone Voyage',l:'Escaped on a dinosaur. As you do.',hint:'Swap the diamond, play statue, then go prehistoric'},
    {id:'B',t:'Lights Out',l:'Swung on a chandelier. Seth caught it with his face.',hint:'Swap, play statue, then look up'},
    {id:'C',t:'Return to Sender',l:'Shipped himself home, diamond included.',hint:'Swap the diamond, then think inside the box'}
  ]});
})();
