/* Chapter 1: The Great Escape
   Bunty is stuck in detention at St. Strict's Academy on the last day before the Diwali holidays.
   The Diwali Express leaves at 4:30. Golu waits outside with a scooter. Principal Kadak Singh guards every door. */
(function(){
'use strict';
const AK=window.AK;
const {man,prop,rm,walkTo,arc,jitter,spin,shake,flash,freeze,camTo,burst,smoke,word,notes,impact,flop,land,say,sfx,wait,tw,anim,E,D,ICON,BG,HOLDY,rr,ci,el,pl,ln,tx,star,sky,fill,cloud,at,PI,W,H,INK}=AK;
const A=AK.A,F=AK.F;
const c=()=>AK.ctx();

Object.assign(AK.VO,{
  bun:{n:'Bunty',c:'#7cc4ff',p:1.35,r:1.12},
  gol:{n:'Golu',c:'#7bd88f',p:.85,r:1.05},
  pri:{n:'Principal Kadak Singh',c:'#ff9f8a',p:.55,r:.88},
  grd:{n:'Guard',c:'#e9c46a',p:.75,r:1},
  cop:{n:'Traffic police',c:'#9ad1ff',p:.7,r:1.05},
  tc:{n:'Ticket checker',c:'#b8c0ff',p:.8,r:1},
  kids:{n:'Everyone',c:'#ffb3d1',p:1.4,r:1.25}
});
AK.addAch([
  {id:'c1_done',t:"School's Out",d:'Finish Chapter 1.'},
  {id:'c1_ends',t:'Every Way Out',d:'Find all 4 endings of Chapter 1.'},
  {id:'c1_fails',t:'Detention Champion',d:'Find every fail in Chapter 1.'},
  {id:'c1_clock',t:'Time Flies',d:'Tap the classroom clock.',secret:1},
  {id:'c1_flag',t:'Flag Bearer',d:'Tap the school flag.',secret:1},
  {id:'c1_dog',t:'Good Boy',d:'Pet the school dog.',secret:1},
  {id:'c1_chai',t:'Chai Break',d:'Tap the principal\u2019s chai.',secret:1}
]);

/* ---------------- props ---------------- */
Object.assign(D,{
  compass(){ln([0,-22,-12,16],INK,3.5);ln([0,-22,12,16],INK,3.5);ci(0,-22,4,'#ffd23f',INK,2);ln([-12,16,-12,22],'#aaa',2);rr(9,12,6,10,2,'#ff4d6d',INK,1.5)},
  bench(){rr(-30,-30,60,9,3,'#b5793f',INK,2.5);ln([-24,-21,-26,0],INK,4);ln([24,-21,26,0],INK,4);ln([-25,-10,25,-10],'#8a5a2b',3)},
  ties(){for(let i=0;i<4;i++){const y=-24+i*13,col=['#e63946','#3a86ff','#2a9d48','#ffd23f'][i];pl([-4,y,4,y,6,y+12,0,y+15,-6,y+12],col,INK,1.5)}},
  tieRope(){for(let i=0;i<6;i++){const y=i*13,col=['#e63946','#3a86ff','#2a9d48','#ffd23f','#8e7dbe','#ff9f1c'][i];pl([-4,y,4,y,6,y+12,0,y+15,-6,y+12],col,INK,1.5)}},
  faint(){ci(0,0,16,'#fff',INK,3);[[-6,-3],[5,-3]].forEach(([x,y])=>{ln([x-3,y-3,x+3,y+3],INK,2);ln([x-3,y+3,x+3,y-3],INK,2)});ln([-6,8,-2,6,2,9,6,6],INK,2);for(let i=0;i<3;i++){const a=AK.now/300+i*2.1;star(Math.cos(a)*20,-18+Math.sin(a)*4,4,'#ffd23f')}},
  scooter(o){ci(-28,-10,10,'#222');ci(30,-10,10,'#222');ci(-28,-10,4,'#bbb');ci(30,-10,4,'#bbb');
    pl([-42,-12,-36,-30,10,-30,24,-58,32,-58,36,-14,22,-12],o.col||'#3a86ff',INK,3);rr(-36,-38,42,9,4,'#222',INK,2);ln([28,-58,22,-66,32,-66],INK,3);ci(36,-40,4,'#ffd23f',INK,1.5);
    if(o.go)for(let i=0;i<3;i++)ln([-48-i*8,-18+i*5,-60-i*8,-18+i*5],'rgba(255,255,255,.8)',2)},
  umbrella(){const x=c();x.beginPath();x.arc(0,0,24,PI,0);x.closePath();AK.paint('#ff4d6d',INK,2.5);ln([-8,0,-8,-23],'#b02a48',2);ln([8,0,8,-23],'#b02a48',2);ln([0,0,0,26,-4,30,-8,26],INK,3)},
  umbInv(){const x=c();x.beginPath();x.moveTo(-24,0);x.quadraticCurveTo(-18,-26,-6,-18);x.lineTo(0,0);x.lineTo(6,-18);x.quadraticCurveTo(18,-26,24,0);x.closePath();AK.paint('#ff4d6d',INK,2.5);ln([0,0,0,26,-4,30,-8,26],INK,3)},
  flagpole(){ln([0,24,0,-24],INK,4);pl([0,-24,22,-18,0,-10],'#3a86ff',INK,2);star(9,-17,3.5,'#ffd23f')},
  catch(){ci(0,-6,12,'#fff',INK,2.5);ci(4,-8,1.8,INK);ci(9,-8,1.8,INK);ci(4,-8,4,null,INK,1.2);ci(10,-8,4,null,INK,1.2);ln([-18,-2,-10,8],INK,3);ln([18,-2,10,8],INK,3);ln([-10,8,10,8],INK,3)},
  ball(){ci(0,0,7,'#c1121f',INK,2);ln([-3,-6,-3,6],'#fff',1)},
  ramp(){pl([-28,14,28,14,28,-14],'#c68b4f',INK,3);ln([-14,7,14,-4],'#8a5a2b',2)},
  money(){rr(-18,-8,36,20,3,'#7bd88f',INK,2.5);rr(-14,-14,36,20,3,'#a8e6b4',INK,2.5);tx('10',4,-4,15,'#145a32')},
  tomato(){ci(-7,4,10,'#e63946',INK,2.5);ci(8,2,9,'#e63946',INK,2.5);pl([-9,-6,-5,-9,-1,-6,-5,-4],'#2a9d48');pl([6,-7,10,-10,14,-7,10,-5],'#2a9d48')},
  wheelie(){ci(-8,8,11,'#222',INK,2);ci(-8,8,4,'#bbb');ln([-8,8,14,-14],'#3a86ff',5);ci(16,-16,4,'#ffd23f',INK,1.5)},
  cow(o){const w=o.walk?Math.sin(AK.now/120)*8:0;
    ln([-18,6,-18+w,26],INK,4);ln([-10,6,-10-w,26],INK,4);ln([14,6,14-w,26],INK,4);ln([22,6,22+w,26],INK,4);
    el(0,-2,30,15,'#fff',INK,3);ci(-10,-6,6,'#222');ci(10,2,5,'#222');ci(16,-9,3,'#222');
    rr(26,-22,18,22,7,'#fff',INK,3);el(42,-6,6,5,'#ffb3c6',INK,2);ci(34,-14,1.8,INK);ln([28,-22,24,-32],INK,3);ln([40,-22,44,-32],INK,3);ln([-30,-4,-38,8],INK,2.5)},
  vent(){rr(-22,-14,44,28,3,'#c9d1d9',INK,3);for(let i=-1;i<=1;i++)ln([-16,i*7,16,i*7],INK,2)},
  tonic(){rr(-10,-10,20,30,5,'#2a9d48',INK,2.5);rr(-5,-20,10,11,2,'#2a9d48',INK,2);rr(-6,-25,12,6,2,'#e63946',INK,2);ln([-5,2,5,2],'#fff',3);ln([0,-3,0,7],'#fff',3)},
  wheelchair(){ci(-6,8,16,null,INK,3);ci(-6,8,3,INK);ci(16,20,4,'#fff',INK,2);ln([-14,-22,-12,2,14,2,16,20],INK,3);ln([-12,2,-12,-8,6,-8],INK,3);ln([-14,-22,-20,-24],INK,3)},
  arrowL(){pl([-20,0,0,-18,0,-8,20,-8,20,8,0,8,0,18],'#ffd23f',INK,2.5)},
  arrowR(){pl([20,0,0,-18,0,-8,-20,-8,-20,8,0,8,0,18],'#ffd23f',INK,2.5)},
  dust(){[[-8,4,11],[8,0,12],[0,-10,10],[14,10,8],[-14,-6,7]].forEach(([x,y,r])=>ci(x,y,r,'#c9c3b5',INK,1.5))},
  blazer(){pl([-18,-20,-6,-24,0,-14,6,-24,18,-20,20,22,-20,22],'#7a4b2a',INK,2.5);ln([0,-14,0,22],INK,1.5);ci(3,0,1.8,'#ffd23f');ci(3,8,1.8,'#ffd23f')},
  bell(){rr(-16,-18,32,36,4,'#e63946',INK,3);ci(0,0,9,'#ffd23f',INK,2.5);ci(0,0,3,INK)},
  keys(){ci(-8,-8,8,null,'#ffd23f',4);ln([-2,-2,14,14],'#ffd23f',4);ln([10,10,14,6],'#ffd23f',3);ln([14,14,18,10],'#ffd23f',3)},
  samosa(){pl([-17,10,17,10,0,-18],'#d9a62e',INK,2.5);ln([-6,2,5,-6],'#9c6f12',2);ln([-2,7,9,-1],'#9c6f12',2)},
  cane(){ln([0,-26,0,26],'#6d4c41',4);const x=c();x.beginPath();x.arc(-6,-26,6,0,PI,true);x.strokeStyle='#6d4c41';x.lineWidth=4;x.stroke()},
  dustbin(){pl([-16,-34,16,-34,12,0,-12,0],'#2a9d48',INK,3);rr(-19,-38,38,6,2,'#2a9d48',INK,2.5);ln([-6,-28,-5,-6],'#1d6e33',2);ln([6,-28,5,-6],'#1d6e33',2)},
  dbinFront(){pl([-16,-34,16,-34,12,0,-12,0],'#2a9d48',INK,3);ln([-6,-28,-5,-6],'#1d6e33',2);ln([6,-28,5,-6],'#1d6e33',2)},
  plank(){pl([-40,0,40,0,40,-6,-40,-34],'#c68b4f',INK,2.5)},
  dog(o){const r=o.run?Math.sin(AK.now/60)*10:0;const wag=Math.sin(AK.now/90)*.6;
    ln([-14,0,-14+r,16],INK,3.5);ln([-6,0,-6-r,16],INK,3.5);ln([10,0,10-r,16],INK,3.5);ln([16,0,16+r,16],INK,3.5);
    el(0,-2,18,9,'#d9a066',INK,2.5);at(-18,-4,1,()=>ln([0,0,0,-12],INK,3),-1+wag);
    ci(20,-12,9,'#d9a066',INK,2.5);el(15,-17,4,7,'#a0703f',INK,1.5);ci(23,-14,1.6,INK);ci(29,-10,2.2,INK);if(o.heart){AK.tx('\u2665',24,-34,18,'#ff3b5c',INK)}},
  drums(){el(0,0,26,10,'#e63946',INK,3);rr(-26,0,52,26,0,'#e63946',INK,3);el(0,26,26,8,'#e63946',INK,3);ln([30,-24,30,20],INK,3);el(30,-24,16,3,'#ffd23f',INK,2)},
  cymbal(){el(0,0,14,3,'#ffd23f',INK,2)},
  tickets(){rr(-16,-9,32,18,3,'#ffe08a',INK,2);ln([-8,-3,10,-3],INK,1.5);ln([-8,3,4,3],INK,1.5)},
  bed(){rr(-55,-34,110,16,4,'#fff',INK,3);rr(-58,-42,18,30,4,'#bde4ff',INK,2.5);ln([-50,-18,-50,0],INK,4);ln([50,-18,50,0],INK,4);rr(-30,-40,70,8,4,'#9fd3ff',INK,2)},
  tomCart(){ci(-24,-6,8,'#222');ci(24,-6,8,'#222');rr(-36,-34,72,24,3,'#8a5a2b',INK,3);for(let i=0;i<8;i++)ci(-28+i*8,-38-(i%2)*5,5,'#e63946',INK,1.5)},
  truck(){rr(-60,-70,80,60,4,'#e9c46a',INK,3);rr(20,-56,36,46,6,'#e76f51',INK,3);rr(30,-50,18,16,2,'#bde4ff',INK,2);ci(-40,-8,10,'#222');ci(36,-8,10,'#222');pl([-60,-14,-120,0,-60,0],'#c68b4f',INK,3)},
  light(){rr(-10,-30,20,54,4,'#222',INK,2.5);ci(0,-18,6,'#ff2d2d');ci(0,-2,6,'#553');ci(0,14,6,'#253')},
  horn(){pl([-14,-6,4,-14,4,14,-14,6],'#ffd23f',INK,2.5);rr(4,-6,10,12,3,'#e63946',INK,2);for(let i=0;i<3;i++){const x=c();x.beginPath();x.arc(14,0,8+i*5,-.6,.6);x.strokeStyle=INK;x.lineWidth=2;x.stroke()}},
  dhol(){rr(-22,-16,44,32,6,'#c0392b',INK);el(-22,0,5,16,'#f5e6c8',INK,2);el(22,0,5,16,'#f5e6c8',INK,2);ln([-15,-15,-8,15,0,-15,8,15,15,-15],'#ffd23f',2)},
  horse(o){const w=o.walk?Math.sin(AK.now/110)*9:0;
    ln([-20,4,-20+w,30],INK,4);ln([-12,4,-12-w,30],INK,4);ln([16,4,16-w,30],INK,4);ln([24,4,24+w,30],INK,4);
    el(0,-4,30,14,'#fff',INK,3);pl([22,-10,40,-38,52,-34,48,-26,30,-6],'#fff',INK,3);ci(46,-32,1.6,INK);
    pl([-12,-18,12,-18,10,-4,-10,-4],'#e63946',INK,2);for(let i=0;i<4;i++)ci(-9+i*6,-4,1.8,'#ffd23f');ln([-30,-6,-38,10],INK,3);pl([32,-30,30,-44,36,-36],'#ffd23f',INK,1.5)},
  trumpet(){ln([-14,0,8,0],'#ffd23f',4);pl([8,-7,18,-11,18,11,8,7],'#ffd23f',INK,2)},
  fan(o){ci(0,0,4,'#555');for(let i=0;i<3;i++){const a=AK.now/(o.fast?30:120)+i*2.1;at(0,0,1,()=>rr(4,-3,26,6,3,'#bbb',INK,1.5),a)}}
});
Object.assign(ICON,{scooter:[.62,26],umbrella:[.9,-2],cow:[.62,0],bench:[.95,16],wheelchair:[.95,-4],tonic:[1,-4],blazer:[.95,4],truck:[.45,30],light:[1,4],horn:[1,0],dhol:[.9,0]});
Object.assign(HOLDY,{umbrella:-24,umbInv:-24,cane:12,bench:24});

/* ---------------- backgrounds ---------------- */
Object.assign(BG,{
  class(){fill('#9cc9a4');rr(-80,330,W+160,8,0,'#7fae88');
    rr(-80,400,W+160,160,0,'#b07a4a');for(let x=-80;x<W+80;x+=36)ln([x,400,x-10,H+80],'#9a6a3e',2);
    rr(104,62,176,108,6,'#6d4c41',INK);rr(112,70,160,92,3,'#24463a');tx('DETENTION',192,92,24,'#f1f1f1');
    for(let i=0;i<3;i++)tx('I will not sleep in class',192,116+i*14,10,'rgba(255,255,255,.7)',null,'center','"Baloo 2",sans-serif');
    ci(52,84,22,'#fff',INK,3);const m=F.clock||0;ln([52,84,52+Math.sin(m/60*PI*2)*15,84-Math.cos(m/60*PI*2)*15],INK,2);ln([52,84,52+Math.sin((4+m/60)/12*PI*2)*10,84-Math.cos((4+m/60)/12*PI*2)*10],INK,3);
    rr(8,236,66,166,3,'#3d2a20',INK);const o=F.doorOpen||0;rr(12,240,58*(1-o*.85),162,2,'#8d5a3b',INK,2);if(o<.5)ci(60,322,3.5,'#ffd23f',INK,1.5);
    rr(282,150,72,110,3,'#8ecae6',INK);const x=c();x.save();x.beginPath();x.rect(284,152,68,106);x.clip();cloud(292,190,.5);
    if(F.golu){const y=258-F.golu*44;ci(316,y,12,'#fff',INK,3);x.beginPath();x.arc(316,y-2,12.5,PI*1.05,PI*1.95);x.closePath();AK.paint('#2a9d48',INK,2);ci(320,y-3,3.6,null,INK,1.3);ci(327,y-3,3.6,null,INK,1.3);ci(320,y-3,1.4,INK);ci(327,y-3,1.4,INK);x.beginPath();x.arc(322,y+4,3,0,PI);x.closePath();AK.paint(INK)}
    x.restore();ln([318,150,318,260],INK,3);ln([282,205,354,205],INK,3);
    if(!F.noFan)at(192,24,1,()=>D.fan({}))},
  ledge(){sky('#7cc4ff','#d8f0ff');cloud(250,60,.8);cloud(300,150,.5);
    rr(-80,0,310,440,0,'#f2c14e',INK);for(let y=40;y<440;y+=34)ln([-80,y,230,y],'#e0ad3b',2);
    rr(30,100,80,96,3,'#5a8ab0',INK);if(F.priWin){const y=196-F.priWin*40;const x=c();x.save();x.beginPath();x.rect(32,102,76,92);x.clip();ci(70,y,12,'#fff',INK,3);ci(73,y-3,3.8,null,INK,1.5);ci(80,y-3,3.8,null,INK,1.5);ln([70,y-9,76,y-8],INK,2.2);ln([78,y-8,83,y-9],INK,2.2);x.restore()}
    rr(150,100,60,80,3,'#5a8ab0',INK);rr(30,270,80,90,3,'#5a8ab0',INK);rr(150,270,60,90,3,'#5a8ab0',INK);
    rr(-80,196,310,12,2,'#b8b2a6',INK,2.5);
    ln([312,440,312,90],INK,5);ci(312,86,5,'#ffd23f',INK,2);const wv=Math.sin(AK.now/(F.flagFast?40:200))*4;pl([312,92,352,98+wv,348,110+wv,312,118],'#3a86ff',INK,2);star(328,104+wv/2,5,'#ffd23f');
    rr(-80,440,W+160,80,0,'#8bc34a');rr(-80,436,W+160,6,0,'#6a9a36')},
  gate(){sky('#ffb86b','#ffe3a3');cloud(40,70,.7);
    rr(-80,250,W+160,150,0,'#d9a066',INK);for(let y=270;y<400;y+=22)ln([-80,y,W+80,y],'#c48a52',2);
    rr(176,160,170,26,4,'#1d3557',INK);tx("ST. STRICT'S ACADEMY",261,174,16,'#ffd23f');
    rr(176,186,10,214,0,'#6c757d',INK,2);rr(336,186,10,214,0,'#6c757d',INK,2);
    const o=F.gateOpen||0;const x=c();x.save();x.translate(186,0);for(let i=0;i<8;i++){const gx=i*19*(1-o*.85);ln([gx,196,gx,398],'#343a40',4)}ln([0,220,150*(1-o*.85),220],'#343a40',4);ln([0,370,150*(1-o*.85),370],'#343a40',4);x.restore();
    rr(10,200,40,30,3,'#fff',INK,2);ln([16,210,44,210],'#e63946',2);ln([16,218,38,218],INK,1.5);
    rr(-80,400,W+160,160,0,'#e9d8a6');ln([-80,400,W+80,400],'#c9b27a',3)},
  road(){sky('#ff9a5a','#ffd6a0');ci(80,90,28,'#fff3c4');
    const s=F.scroll||0;
    for(let i=0;i<8;i++){const w=[70,56,82,60,74,66,58,80][i],h=[160,200,130,180,150,210,170,140][i],x=((i*90-s*.5)%720+720)%720-120;rr(x,400-h,w,h,0,['#e76f51','#2a9d8f','#f4a261','#457b9d','#e9c46a','#8e7dbe','#e07a5f','#81b29a'][i],INK,2);for(let wy=400-h+14;wy<380;wy+=28)rr(x+10,wy,12,14,2,'rgba(255,255,255,.4)')}
    rr(-80,394,W+160,8,0,'#c8c4d4');rr(-80,402,W+160,160,0,'#3d3d4e');for(let i=0;i<10;i++){const x=((i*70-s)%700+700)%700-100;rr(x,438,36,5,2,'#e8e8f0')}},
  signal(){sky('#ff9a5a','#ffd6a0');
    [[0,150,80,'#2a9d8f'],[80,190,60,'#e76f51'],[250,170,110,'#457b9d']].forEach(([x,y,w,col])=>{rr(x,y,w,400-y,0,col,INK,2);for(let wy=y+14;wy<380;wy+=28)rr(x+10,wy,12,14,2,'rgba(255,255,255,.4)')});
    for(let i=0;i<6;i++){const x=150+i*16;ln([x,120,x+8,150],i%2?'#ffd23f':'#ff4d6d',2)}
    rr(-80,394,W+160,8,0,'#c8c4d4');rr(-80,402,W+160,160,0,'#3d3d4e');for(let x=150;x<230;x+=14)rr(x,404,8,70,0,'#f1f1f1');
    ln([300,400,300,250],INK,4);rr(290,220,22,52,4,'#222',INK,2);ci(301,232,6,F.green?'#553':'#ff2d2d');ci(301,248,6,'#553');ci(301,262,6,F.green?'#2dff6a':'#253');
    rr(326,330,36,70,2,'#c9d1d9',INK,2)},
  station(){sky('#ffb07c','#ffe1b0');rr(-80,180,W+160,30,0,'#8d99ae',INK);tx('DIWALI EXPRESS  4:30',W/2,195,18,'#fff');
    const t0=F.trainX||0;for(let i=0;i<4;i++){const x=t0+i*170;rr(x,250,164,110,10,i?'#3a86ff':'#e63946',INK,3);for(let j=0;j<4;j++)rr(x+14+j*38,270,26,24,3,'#ffe08a',INK,2);if(i)rr(x+64,296,30,60,2,'#2559b8',INK,2);ci(x+30,364,10,'#222');ci(x+134,364,10,'#222')}
    rr(-80,374,W+160,8,0,'#555');rr(-80,382,W+160,24,0,'#bfa77a',INK,2);rr(-80,406,W+160,160,0,'#d6c08a')},
  sick(){fill('#d8eef5');rr(-80,400,W+160,160,0,'#a9c7d1');for(let x=-80;x<W+80;x+=40)ln([x,400,x,H+80],'#93b3be',2);
    rr(24,236,60,166,3,'#3d4b55',INK);rr(28,240,52,162,2,'#9ab0bd',INK,2);
    rr(150,150,60,60,4,'#fff',INK,3);rr(174,160,12,40,2,'#e63946');rr(160,174,40,12,2,'#e63946');
    rr(222,250,80,90,3,'#e9eef2',INK,3);ln([222,295,302,295],INK,2);[[236,268,'#2a9d48'],[254,272,'#ffd23f'],[274,266,'#8e7dbe'],[240,312,'#e63946'],[262,316,'#3a86ff']].forEach(([x,y,col])=>rr(x,y,12,20,3,col,INK,1.5));
    const v=F.ventOpen||0;rr(286,104,52,32,3,'#2a2a2a',INK,2);if(v<1)at(312+v*30,120+v*60,1,()=>D.vent(),v*1.4)},
  vent(){fill('#2b2b33');
    rr(-80,150,W+160,96,0,'#6c757d',INK,3);rr(-80,158,W+160,80,0,'#868e96');for(let x=-60;x<W+60;x+=60)ln([x,158,x,238],'#6c757d',2);
    rr(6,170,96,22,4,'#ffd23f',INK,2);tx('< MUSIC ROOM',54,181,13,INK);rr(256,170,98,22,4,'#ffd23f',INK,2);tx('STAFF ROOM >',305,181,13,INK);
    rr(-80,346,W+160,220,0,'#4a3b5c');rr(-80,346,230,220,0,'#3b2a4a');
    if(F.hole)rr(F.hole-24,232,48,14,0,'#000');
    for(let i=0;i<7;i++)ci(20+i*48,236,3,'#c9c3b5')},
  staff(){fill('#e9d8a6');rr(-80,400,W+160,160,0,'#8a5a2b');for(let x=-80;x<W+80;x+=44)ln([x,400,x-12,H+80],'#7a4e24',2);
    rr(160,0,52,22,3,'#2a2a2a',INK,2);
    rr(186,196,34,40,4,'#e63946',INK,3);tx('BELL',203,206,12,'#fff');ci(203,224,7,'#ffd23f',INK,2);
    if(!F.keysGone){ln([250,190,250,198],INK,2);at(252,212,.5,()=>D.keys())}
    ln([312,250,312,400],INK,4);ln([296,400,328,400],INK,4);ln([298,252,326,252],INK,4);if(!F.blazerGone)at(312,290,1,()=>D.blazer());
    rr(22,316,88,84,12,'#4a7c59',INK);rr(16,270,24,130,8,'#5a9469',INK);rr(104,336,22,64,8,'#5a9469',INK);
    rr(150,348,120,12,3,'#6d4c41',INK);ln([160,360,160,400],INK,4);ln([260,360,260,400],INK,4);
    if(!F.samosaGone){el(190,344,24,5,'#fff',INK,2);at(184,334,.45,()=>D.samosa());at(198,334,.45,()=>D.samosa())}
    rr(234,334,12,12,2,'#fff',INK,2);const st=Math.sin(AK.now/300)*2;ln([238+st,328,236-st,318,239+st,310],'rgba(150,150,150,.8)',1.5)}
});

/* ---------------- cast ---------------- */
const bun=o=>man('bun',Object.assign({kind:'bun'},o));
const gol=o=>man('gol',Object.assign({kind:'gol'},o));
const pri=o=>man('pri',Object.assign({kind:'pri',hold:'cane',holdS:.55,face:'angry'},o));
function ride(sc,who,dx){who.pose='ride';who.att={to:sc,dx,dy:-8};who.z=sc.z+1}
async function slow(){const b=A.bun;if(!b)return;b.att=null;b.face='sleep';b.zz=1;
  await say('nar','Bunty thought so hard, he fell asleep.');sfx('train');
  await say('nar','Somewhere far away, the Diwali Express left without him.')}
async function caught(p,b,line){p.pose='lift';await tw(b,{y:b.y-60},300,E.out);b.pose='splat';b.face='cry';if(line)await say('pri',line)}

/* ---------------- scenes ---------------- */
const S={};

S.intro={bg:'class',music:'calm',next:'d1',
  set(){F.clock=0;bun({x:180,pose:'sit'});prop('bench',{x:190,y:400,s:1.2,z:12});pri({x:60})},
  async play(){const b=A.bun,p=A.pri;AK.cam.z=1.3;AK.cam.x=120;AK.cam.y=300;
    camTo(180,260,1,2400);
    await say('nar','Last day before the Diwali holidays. Every student in St. Strict\'s Academy is free.');
    await say('nar','Except one.');b.face='cry';
    p.pose='point';await say('pri','Bunty! Detention till six o\'clock. Your Diwali train can wait.');
    b.face='shock';b.pose='scared';await say('bun','But sir, the train leaves at four-thirty!');
    p.pose='stand';p.face='smug';await say('pri','Then wave it goodbye. Ha!');
    await walkTo(p,-30,700);sfx('slam');shake(300,6);word(50,250,'SLAM!','#fff',34);sfx('click2');rm(p);
    b.pose='sit';b.face='ok';await wait(400);
    sfx('pop');tw(F,{golu:1},400,E.back);await wait(300);
    await say('gol','Psst! Bunty! My scooter is outside. The train leaves in thirty minutes!');
    b.face='smug';await say('bun','Golu, you legend. Give me two minutes.');
    await tw(F,{golu:0},300);b.pose='stand';
  }};

S.d1={bg:'class',music:'tense',q:'Escape the classroom!',hero:'bun',
  set(){F.clock=2;bun({x:180});prop('bench',{x:190,y:400,s:1.2,z:12,id:'bench'})},
  hot:[{x:52,y:84,r:28,run(){sfx('zoom');tw(F,{clock:(F.clock||0)+120},700);word(60,130,'TIME FLIES!','#ffd23f',22);AK.unlock('c1_clock')}}],
  opts:[
    {l:'Pick the lock',ic:'compass',fail:['compass','Geometry Fail','Should have done his homework instead.'],async run(){const b=A.bun;
      await walkTo(b,80,900);b.f=-1;b.pose='kneel';b.hold='compass';b.holdS=.4;
      for(let i=0;i<5;i++){sfx('tick');await jitter(b,140,1.5)}
      sfx('click2');word(60,260,'CLICK!','#fff',24);b.face='happy';b.pose='cheer';b.hold=null;await wait(300);
      sfx('creak');await tw(F,{doorOpen:1},500);
      const p=pri({x:40,face:'smug'});camTo(70,300,1.5,500);
      await say('pri','Going somewhere, beta?');b.face='shock';b.pose='scared';freeze(200);
      await caught(p,b,'Extra homework. Two hundred pages.');
      b.face='dizzy';await say('bun','I would rather... faint.')}},
    {l:'Bench ram',ic:'bench',fail:['bench','Battering Bunty','The door is made of solid detention.'],async run(){const b=A.bun;rm(A.bench);b.hold='bench';b.holdS=1;b.pose='lift';
      await say('bun','Door, meet bench!');b.f=-1;b.walk=2;await tw(b,{x:90},500,E.in);b.walk=0;
      impact(70,320,'DHAMM!');b.hold=null;camTo(90,300,1.3,200);
      const bb=prop('bench',{x:110,y:280,s:1.2,z:12});
      await Promise.all([flop(b,1,70),arc(bb,170,400,60,700)]);impact(170,380,'BONK!');
      await say('nar','Door: one. Bunty: zero. Bench: also one.')}},
    {l:'Rope of ties',ic:'ties',next:'a1',async run(){const b=A.bun;b.hold='ties';b.holdS=.8;b.pose='hold';sfx('magic');
      await say('bun','Good thing I collect school ties. Twelve detentions, twelve ties.');
      await walkTo(b,300,900);b.pose='jump';await arc(b,318,262,50,500);b.pose='stand';b.f=1;
      await say('bun','See you never, detention!');b.pose='jump';sfx('whoosh');await arc(b,380,300,30,400);rm(b)}},
    {l:'Fake faint',ic:'faint',next:'b1',async run(){const b=A.bun;b.pose='think';
      await say('bun','Oh no... I feel... so... dizzy...');
      b.pose='cheer';await spin(b,600,1);b.rot=0;await flop(b,-1,10);b.dizzy=0;b.face='sleep';sfx('thud');
      sfx('creak');await tw(F,{doorOpen:1},400);const p=pri({x:-20});await walkTo(p,120,700,1.6);p.face='shock';
      await say('pri','Arre! He fainted! To the sick room, quickly!');
      b.rot=0;b.pose='splat';b.att={to:p,dx:-2,dy:-64,rot:-PI/2};b.z=12;await wait(300);b.face='wink';sfx('pop');await wait(500);b.face='sleep';
      await walkTo(p,-60,1200,1.6)}}
  ]};

/* ---------- route A: out of the window ---------- */
S.a1={bg:'ledge',music:'tense',q:'Get down from the ledge!',hero:'bun',
  set(){bun({x:90,y:196});prop('tieRope',{x:84,y:205,s:1,z:4});const sc=prop('scooter',{x:240,y:440,z:9,id:'sc'});ride(sc,gol({}),2);prop('dustbin',{x:168,y:440,z:8})},
  hot:[{x:332,y:104,r:28,run(){F.flagFast=1;sfx('swoosh');word(320,150,'WHOOSH!','#fff',20);setTimeout(()=>{F.flagFast=0},1200);AK.unlock('c1_flag')}}],
  async play(){const b=A.bun;b.y=150;b.a=0;await tw(b,{a:1,y:196},500,E.out);await land(b);
    await say('nar','Second floor. The ground is very far. The rope of ties is very short.');
    b.face='shock';await say('bun','Twelve ties... I should have got more detentions.');
    await tw(F,{priWin:1},300,E.back);await say('pri','BUNTYYY! Get back in here!');b.face='ok';
    await say('gol','Jump, Bunty! Quick!')},
  opts:[
    {l:'Jump on scooter',ic:'scooter',fail:['bin','Nothing But Bin','Two metres off. Bin smell: permanent.'],async run(){const b=A.bun;
      await say('bun','Golu, keep the seat warm!');b.pose='jump';sfx('whoosh');camTo(180,330,1.2,700);
      await arc(b,170,420,60,800,E.in);b.rot=PI;b.y=446;b.z=7;prop('dbinFront',{x:168,y:440,z:9});impact(168,400,'DHUP!');
      for(let i=0;i<4;i++){b.P.fl[0]=(i%2)*40;b.P.bl[0]=-(i%2)*40;await wait(150)}
      await say('gol','So close, bhai! Only... two metres off.')}},
    {l:'Umbrella glide',ic:'umbrella',fail:['umbrella','Inside Out','Rated for rain. Not for Bunty.'],async run(){const b=A.bun,g=A.gol;
      g.pose='throw';const u=prop('umbrella',{x:240,y:400,s:.7,z:12});await arc(u,100,140,40,600);rm(u);b.hold='umbrella';b.holdS=.8;b.pose='up';
      await say('bun','Like a pro skydiver!');
      await arc(b,140,260,30,500);sfx('pop');b.hold='umbInv';word(150,170,'FLOOMP!','#fff');b.face='shock';freeze(250);
      await tw(b,{y:440,x:150},450,E.in);sfx('splat');impact(150,430,'SPLAT!','#ff3b5c');b.sy=.15;b.hold=null;b.pose='splat';
      await say('nar','The umbrella was rated for rain, not for Bunty.')}},
    {l:'Slide down flagpole',ic:'flagpole',next:'a2',async run(){const b=A.bun,sc=A.sc;
      await say('bun','Flagpole! Hold my tie!');b.pose='jump';sfx('whoosh');
      await arc(b,300,150,70,700);b.pose='hang';b.x=304;b.f=-1;impact(306,110,'GRAB!');
      sfx('slide');await anim(1200,p=>{b.y=150+p*240;b.rot=Math.sin(p*PI*3)*.2;if(Math.random()<.3)burst(306,b.y-80,'#ff9f1c',1,1.5)},E.in);
      b.face='shock';word(320,300,'HOT! HOT! HOT!','#ff3b5c',20);
      b.rot=0;b.f=1;ride(sc,b,-14);await land(b);
      await say('gol','Pakad ke baith! Hold tight!');sfx('vroom');sc.exhaust=1;sc.go=1;
      await tw(sc,{x:470},900,E.in)}},
    {l:'Golu, catch me!',ic:'catch',fail:['catch','Golu Got Squashed','Friendship: strong. Golu: flat.'],async run(){const b=A.bun,g=A.gol;
      g.att=null;g.pose='stand';g.y=440;await walkTo(g,150,600);g.f=-1;g.pose='up';g.face='happy';
      await say('gol','I got you! I got you! I got... oh no.');g.face='shock';
      b.pose='fall';sfx('whoosh');await arc(b,150,420,30,700,E.in);impact(150,360,'CRUNCH!');
      g.sy=.15;g.pose='splat';b.y=432;b.pose='splat';b.rot=-PI/2;b.face='dizzy';
      await say('gol','Bhai... next time... use the flagpole.')}}
  ]};

S.a2={bg:'gate',music:'tense',q:'Get past the school gate!',hero:'bun',
  set(){const sc=prop('scooter',{x:90,y:400,z:9,id:'sc'});ride(sc,gol({}),2);ride(sc,bun({}),-14);
    man('grd',{kind:'grd',x:216,y:400,f:-1});prop('dog',{x:258,y:384,s:1,f:-1,z:11,id:'dog'})},
  hot:[{x:258,y:376,r:26,run(){const d=A.dog;d.heart=1;sfx('magic');word(258,320,'GOOD BOY!','#fff',20);setTimeout(()=>{d.heart=0},1500);AK.unlock('c1_dog')}}],
  async play(){const sc=A.sc;sc.x=-90;sc.go=1;sfx('vroom');await tw(sc,{x:90},800,E.out);sc.go=0;sfx('skid');smoke(60,396,8);
    await say('grd','Gate is closed. Principal\'s orders. Nobody leaves.');
    sfx('bark');word(270,330,'WOOF!','#fff',22);await wait(300);
    await say('pri','STOP THEM! They are escaping!');A.bun.face='shock';
    await say('nar','The principal is running across the playground. He is surprisingly fast for a man in a blazer.');A.bun.face='ok'},
  opts:[
    {l:'Throw a ball',ic:'ball',fail:['ball','Good Boy, Bad Plan','The dog wanted to play. Bunty did not.'],async run(){const b=A.bun,d=A.dog;b.att=null;b.y=400;b.pose='throw';
      const bl=prop('ball',{x:90,y:330,z:14});sfx('whoosh');await arc(bl,320,370,80,600);rm(bl);
      d.run=1;d.f=1;await tw(d,{x:330},400);d.f=-1;await tw(d,{x:110},700);sfx('bark');word(120,330,'WOOF WOOF!','#fff',22);
      b.face='shock';b.pose='scared';
      await anim(1800,p=>{const a=p*PI*6;b.x=150+Math.cos(a)*60;b.f=Math.sin(a)>0?-1:1;b.walk=2;d.x=150+Math.cos(a-.8)*60;d.f=Math.sin(a-.8)>0?-1:1});
      b.walk=0;d.run=0;await flop(b,1,20);
      const p=pri({x:-40});await walkTo(p,140,600,2);await say('pri','Thank you, Tommy. Good dog.')}},
    {l:'Ramp jump',ic:'ramp',next:'a2b',async run(){const sc=A.sc,g=A.grd;
      prop('plank',{x:150,y:400,z:8});sfx('pop');
      await say('gol','Ramp! Hold on to your tie!');sfx('vroom');sc.exhaust=1;sc.x=60;sc.go=1;
      await tw(sc,{x:150},500,E.in);
      AK.slowmo=.35;sc.rot=-.35;camTo(240,260,1.3,300);g.face='shock';g.pose='scared';word(240,180,'WHOOOAAA!','#fff',30);
      await arc(sc,330,400,190,1000);AK.slowmo=1;sc.rot=0;impact(330,380,'');smoke(330,396,10);
      await camTo(W/2,H/2,1,400);
      await say('bun','Bye bye, uncle! Happy Diwali!');sfx('vroom');await tw(sc,{x:480},600,E.in)}},
    {l:'Bribe Rs 10',ic:'money',fail:['bribe','Cheap Bribe','Inflation hits everyone.'],async run(){const b=A.bun,g=A.grd;b.att=null;b.y=400;
      await walkTo(b,180,600);b.hold='money';b.holdS=.5;b.pose='point';
      await say('bun','Uncle, ten rupees for chai?');g.hold='money';g.holdS=.5;b.hold=null;
      await say('grd','Ten? The principal pays me twenty.');g.hold=null;
      g.pose='point';sfx('whistle');word(220,290,'PHREEEE!','#fff',30);shake(500,4);b.spiky=1;b.face='shock';await wait(500);
      const p=pri({x:-40});await walkTo(p,150,700,2);await caught(p,b,'Twenty rupees, well spent.')}}
  ]};

S.a2b={bg:'signal',music:'tense',q:'Red light! What now?',hero:'bun',
  set(){F.green=0;const sc=prop('scooter',{x:110,y:420,z:9,id:'sc'});ride(sc,gol({}),2);ride(sc,bun({}),-14);
    man('cop',{kind:'grd',col:'#e9e9e9',cap:'#fff',x:344,y:330,f:-1,s:.9,z:4});
    const kids=[];for(let i=0;i<3;i++)man('bnd'+i,{kind:'plain',x:190+i*34,y:400,f:-1,pose:'dance',hold:i?'trumpet':'dhol',holdS:.6,z:6})},
  async play(){const sc=A.sc;sc.x=-90;sc.go=1;sfx('vroom');await tw(sc,{x:110},700,E.out);sc.go=0;sfx('skid');
    await say('nar','A red light. And a wedding procession dancing right across the road.');
    sfx('dhol');await say('cop','Stop! Baraat is crossing! Nobody moves!');
    sfx('vroom');await say('pri','I can see you, Bunty! I am right behind you!');A.bun.face='shock'},
  opts:[
    {l:'Wait for green',ic:'light',fail:['wait','Law-Abiding Citizen','Good citizen. Bad escape artist.'],async run(){const b=A.bun;
      await say('gol','Rules are rules. We wait.');b.face='ok';
      for(let i=0;i<3;i++){sfx('tick');await wait(400)}
      const ps=prop('scooter',{x:-80,y:420,z:7,col:'#7a4b2a',go:1});const p=pri({pose:'ride',hold:null});p.att={to:ps,dx:-6,dy:-8};
      await tw(ps,{x:60},700,E.out);ps.go=0;sfx('skid');F.green=1;
      await say('pri','Lovely evening for a ride, Bunty.');b.face='cry';
      p.att=null;p.y=420;b.att=null;b.y=412;await caught(p,b,'Back to class.')}},
    {l:'Honk honk',ic:'horn',fail:['honk','Honk If You\'re Caught','The horn was louder than his brain.'],async run(){const b=A.bun,cop=A.cop;
      sfx('honk');word(170,330,'PEEP PEEP!','#fff',24);await wait(300);sfx('honk');
      sfx('whistle');cop.pose='point';await say('cop','Honking at a baraat? Fine! Five hundred rupees!');
      await say('bun','Five hundred? I only have ten!');
      const p=pri({x:-40,hold:'cane'});await walkTo(p,90,600,2);b.att=null;b.y=412;await caught(p,b,'I will pay his fine. And then he will pay me. In homework.')}},
    {l:'Join the baraat',ic:'dhol',next:'a3',async run(){const b=A.bun,g=A.gol,sc=A.sc;
      await say('bun','Golu! Dance like your life depends on it!');sfx('dhol');
      b.att=null;g.att=null;b.y=g.y=420;b.pose='dance';g.pose='dance';b.face=g.face='happy';
      await Promise.all([walkTo(b,200,500),walkTo(g,240,500)]);b.pose=g.pose='dance';
      for(let i=0;i<4;i++){sfx('dhol');await wait(240)}
      const ps=prop('scooter',{x:-80,y:420,z:7,col:'#7a4b2a',go:1});const p=pri({pose:'ride',hold:null});p.att={to:ps,dx:-6,dy:-8};
      await tw(ps,{x:120},800,E.out);p.face='angry';
      await say('pri','Where did they go? Only... dancing uncles here.');
      await tw(ps,{x:480},900,E.in);
      await say('nar','Nobody looks for runaway students at a wedding.');
      b.pose=g.pose='stand';await Promise.all([walkTo(b,96,500),walkTo(g,112,500)]);ride(sc,g,2);ride(sc,b,-14);
      sfx('vroom');sc.go=1;await tw(sc,{x:480},900,E.in)}}
  ]};

S.a3={bg:'road',music:'chase',q:'Lose the principal!',hero:'bun',
  set(){F.speed=.5;const sc=prop('scooter',{x:210,y:420,z:9,id:'sc',go:1,exhaust:1});ride(sc,gol({}),2);ride(sc,bun({}),-14);
    const ps=prop('scooter',{x:60,y:420,z:9,id:'ps',go:1,exhaust:1,col:'#7a4b2a'});const p=pri({pose:'ride',hold:null});p.att={to:ps,dx:-6,dy:-8};p.z=10;
    anim(9e9,()=>{sc.jy=Math.abs(Math.sin(AK.now/90))*2;ps.jy=Math.abs(Math.sin(AK.now/80))*2})},
  async play(){
    await say('nar','Station: two kilometres away. Principal: two metres away.');
    A.pri.pose='point';await say('pri','You cannot escape, Bunty! I also have a scooter!');A.pri.pose='ride';
    A.bun.face='shock';await say('bun','Golu, faster!');await say('gol','It is a scooter, not a rocket!');A.bun.face='ok'},
  opts:[
    {l:'Market shortcut',ic:'tomato',fail:['tomato','Tomato Ketchup','Fresh tomatoes. Fresher bruises.'],async run(){const sc=A.sc;
      await say('gol','Shortcut through the sabzi market!');const cart=prop('tomCart',{x:420,y:420,z:12});
      await Promise.all([tw(cart,{x:280},700,E.lin),tw(sc,{x:240},700)]);sfx('splat');impact(270,370,'SPLAT!','#e63946');
      for(let i=0;i<30;i++)burst(270,380,'#e63946',1,5);F.speed=0;sc.go=0;A.ps.go=0;A.bun.tom=1;A.gol.tom=1;A.bun.att=null;A.gol.att=null;
      await Promise.all([flop(A.bun,1,60),flop(A.gol,1,90)]);
      await say('pri','Tomato sauce? Perfect. Now back to school.')}},
    {l:'Wheelie',ic:'wheelie',fail:['wheelie','Wheelie Bad Idea','Ten for style. Zero for landing.'],async run(){const sc=A.sc;
      await say('bun','Wheelie for extra speed!');await say('gol','That is not how physics works!');
      sfx('vroom');await tw(sc,{rot:-.6},500);await tw(sc,{rot:-1.4},400,E.in);freeze(200);
      A.bun.att=null;A.gol.att=null;sfx('whoosh');
      await Promise.all([arc(A.bun,100,420,80,700),spin(A.bun,700,1),arc(A.gol,130,420,60,700),spin(A.gol,700,1),tw(sc,{rot:-PI,x:120},700)]);
      impact(120,380,'KRASH!');F.speed=0;A.ps.go=0;
      [A.bun,A.gol].forEach(a=>{a.rot=-PI/2;a.face='dizzy';a.dizzy=1;a.pose='splat'});
      await say('nar','Ten out of ten for style. Zero for landing.')}},
    {l:'Truck ramp',ic:'truck',next:'endA',async run(){const sc=A.sc;
      const tr=prop('truck',{x:520,y:420,z:7});await tw(tr,{x:340},900,E.lin);
      await say('bun','That truck! Up the ramp!');sfx('vroom');F.speed=.9;
      await tw(sc,{x:230},400);AK.slowmo=.4;sc.rot=-.3;
      await arc(sc,470,140,160,900);AK.slowmo=1}},
    {l:'Wait for the cow',ic:'cow',next:'endD',async run(){
      await say('bun','Slow down. Trust me.');await say('gol','Slow down? In a chase?');
      F.speed=.2;const cw=prop('cow',{x:-60,y:394,s:1.2,z:8,walk:1,f:1});sfx('moo');word(60,320,'MOOO!','#fff',26);
      await tw(cw,{x:120},1200)}}
  ]};

S.endA={bg:'station',music:'win',end:'A',
  set(){F.trainX=120},
  async play(){
    const sc=prop('scooter',{x:-60,y:200,z:9,go:1});const g=gol({}),b=bun({});ride(sc,g,2);ride(sc,b,-14);
    sfx('whoosh');await arc(sc,90,400,-40,700,E.in);impact(90,380,'LANDED!');sc.go=0;
    sfx('train');await say('nar','Four twenty-nine. The Diwali Express is already moving.');
    tw(F,{trainX:300},5000,E.in);
    b.att=null;b.y=400;b.pose='jump';await arc(b,180,360,60,600);b.pose='hang';b.z=12;
    const bx=b.x;anim(5000,()=>{b.x=bx+(F.trainX-120)});
    await say('bun','I made it! Happy Diwali, Golu!');await say('gol','Happy Diwali, bhai!');
    const t=man('tc',{kind:'tc',x:240,y:400,f:-1,z:11});const tx0=t.x;anim(4000,()=>{t.x=tx0+(F.trainX-120)});
    await say('tc','Ticket, please.');b.face='shock';await say('bun','The ticket... Golu has it.');
    g.att=null;g.y=400;g.pose='cheer';g.hold='tickets';g.holdS=.6;g.face='happy';sfx('win');
    await say('nar','Ending: Platform Hero.')}};

S.endD={bg:'road',music:'win',end:'D',
  set(){F.speed=.3},
  async play(){
    const sc=prop('scooter',{x:220,y:420,z:9,go:1,exhaust:1});const g=gol({}),b=bun({});ride(sc,g,2);ride(sc,b,-14);
    const cw=prop('cow',{x:120,y:394,s:1.2,z:8,f:-1});
    const ps=prop('scooter',{x:-40,y:420,z:9,go:1,col:'#7a4b2a'});const p=pri({pose:'ride',hold:null});p.att={to:ps,dx:-6,dy:-8};
    await tw(ps,{x:50},500,E.out);sfx('skid');p.face='shock';impact(80,360,'SCREECH!');
    ps.go=0;p.att=null;await Promise.all([arc(p,130,355,60,500),spin(p,500,1)]);p.rot=0;p.pose='sit';p.att={to:cw,dx:-6,dy:-26};p.z=12;
    sfx('moo');word(150,300,'MOOO?','#fff',24);
    await say('pri','Gaay mata, please! Turn around! Not that way!');
    cw.walk=1;cw.f=-1;tw(cw,{x:-140},2600);
    b.face='happy';g.face='happy';await say('bun','Thank you, cow! Happy Diwali!');
    sfx('vroom');sfx('win');tw(sc,{x:480},1400,E.in);
    await say('nar','Ending: Holy Cow.')}};

/* ---------- route B: the sick room ---------- */
S.b1={bg:'sick',music:'tense',q:'Escape the sick room!',hero:'bun',
  set(){prop('bed',{x:110,y:400,z:6});bun({x:120,y:368,pose:'sit',face:'smug'});prop('wheelchair',{x:250,y:384,z:7,id:'wc'})},
  async play(){const b=A.bun;b.rot=-PI/2;b.face='sleep';const p=pri({x:60,face:'ok'});
    await say('pri','Rest here. I will call the doctor. And bring your homework.');
    await walkTo(p,-40,700);rm(p);sfx('slam');sfx('click2');word(54,260,'CLICK','#fff',22);
    await wait(400);b.face='wink';sfx('pop');await wait(300);b.rot=0;b.face='smug';
    await say('bun','Fainting: easy. Escaping: also easy.')},
  opts:[
    {l:'Air vent',ic:'vent',next:'b2',async run(){const b=A.bun;
      await say('bun','A bouncy bed and an air vent. Thank you, school!');b.pose='stand';
      for(let i=0;i<2;i++){sfx('boing');b.pose='jump';await arc(b,120,368,60+i*30,450);b.pose='stand';await land(b)}
      sfx('boing');b.pose='up';await arc(b,312,170,140,900);sfx('clang');word(312,90,'BANG!','#fff',26);await tw(F,{ventOpen:1},400);
      await tw(b,{y:120,a:0},300)}},
    {l:'Energy tonic',ic:'tonic',fail:['tonic','Overcharged','The label said one teaspoon.'],async run(){const b=A.bun;
      await walkTo(b,240,700);b.hold='tonic';b.holdS=.6;b.pose='think';sfx('gulp');await say('bun','Extra strong energy tonic. Bottoms up!');
      b.hold=null;b.face='crazy';b.pose='vib';await jitter(b,600,3);sfx('zoom');word(240,250,'ZOOOM!','#ffd23f',32);
      for(const [x,y] of [[330,380],[40,300],[330,240],[60,390],[300,330],[40,380]]){b.walk=3;await tw(b,{x,y},180,E.lin);sfx('thud');shake(120,4)}
      b.walk=0;b.y=400;await flop(b,1,30);
      await say('nar','The label said one teaspoon. Bunty drank the bottle.')}},
    {l:'Wheelchair',ic:'wheelchair',fail:['wheelchair','Wheels of Misfortune','No brakes. No seatbelt. No chance.'],async run(){const b=A.bun,wc=A.wc;
      await walkTo(b,240,700);b.pose='sit';b.att={to:wc,dx:-4,dy:-12};b.z=8;
      await say('bun','Fastest wheels in the whole school!');sfx('zoom');
      await tw(wc,{x:40},700,E.in);impact(30,340,'BONK!');b.att=null;
      await Promise.all([arc(b,170,400,120,800),spin(b,800,1.25)]);b.rot=PI/2;b.face='dizzy';b.dizzy=1;sfx('thud');
      await say('nar','Wheelchairs do not have brakes. This one does not even have a seatbelt.')}}
  ]};

S.b2={bg:'vent',music:'tense',q:'Which way?',hero:'bun',
  set(){bun({x:180,y:232,pose:'sneak'})},
  async play(){const b=A.bun;b.x=-30;b.walk=.8;await tw(b,{x:180},1300);b.walk=0;b.pose='sneak';
    await say('bun','Very dusty. Very dark. Very... smelly.');
    await say('nar','A fork in the vent. Choose wisely, Bunty.')},
  opts:[
    {l:'Music room',ic:'arrowL',fail:['drums','Drum Roll','Ba-dum-tss. You are caught.'],async run(){const b=A.bun;
      b.walk=.8;b.f=-1;await tw(b,{x:80},900);b.walk=0;sfx('creak');await jitter(b,300,2);
      F.hole=80;b.face='shock';b.pose='fall';prop('drums',{x:80,y:440,s:1.3,z:6});
      await tw(b,{y:420},450,E.in);sfx('drum');sfx('cymbal');impact(80,400,'BA-DUM-TSS!');b.pose='splat';prop('cymbal',{x:80,y:322,s:1.2,z:14});
      await say('pri','I heard that! FOUND YOU!');b.face='cry'}},
    {l:'Staff room',ic:'arrowR',next:'b3',async run(){const b=A.bun;
      b.walk=.8;b.f=1;await tw(b,{x:300},1100);b.walk=0;
      await say('bun','The staff room. The heart of the enemy base.');sfx('creak');await tw(b,{y:300,a:0},400,E.in)}},
    {l:'Blow the dust',ic:'dust',fail:['sneeze','Achoo Express','A new school record for distance.'],async run(){const b=A.bun;
      b.pose='think';await say('bun','Too much dust. Let me just... blow it away.');
      smoke(220,232,16,'rgba(200,190,170,.9)',2);await wait(500);b.face='shock';await say('bun','Ah... aah... AAH...');
      for(let i=0;i<3;i++){sfx('sneeze');word(b.x+30,180,'ACHOO!','#fff',24);await tw(b,{x:b.x-70},180,E.out);await wait(150)}
      impact(10,220,'CRASH!');b.pose='splat';await Promise.all([tw(b,{x:-140,y:420},700,E.in),spin(b,700,2)]);
      await say('nar','Bunty sneezed himself out of the building. A new school record.')}}
  ]};

S.b3={bg:'staff',music:'tense',q:'How does Bunty get out?',hero:'bun',
  set(){pri({x:68,y:370,pose:'sit',face:'sleep',zz:1,hold:null,z:7});bun({x:186,y:400})},
  hot:[{x:240,y:330,r:20,run(){sfx('gulp');word(240,300,'SLURP!','#fff',18);AK.unlock('c1_chai')}}],
  async play(){const b=A.bun;b.y=40;b.pose='fall';sfx('whoosh');await tw(b,{y:400},500,E.in);b.pose='stand';await land(b);sfx('thud');
    await say('nar','The staff room. And Principal Kadak Singh, napping after a long day of chasing nobody.');
    b.pose='think';await say('bun','Shhh. Sleeping lion. Very angry lion.');b.pose='stand'},
  opts:[
    {l:'Wear his blazer',ic:'blazer',next:'endB',async run(){const b=A.bun;
      await walkTo(b,300,700);F.blazerGone=1;sfx('magic');smoke(300,330,10);b.dis=1;b.hold='cane';b.holdS=.55;b.face='smug';
      await say('bun','Hmm. Hmm. Kadak. Very kadak.');await walkTo(b,420,1300,.7)}},
    {l:'Ring the bell',ic:'bell',next:'endC',async run(){const b=A.bun,p=A.pri;
      await walkTo(b,214,400);b.f=-1;b.pose='point';sfx('bell');shake(1200,3);word(203,160,'RIIIING!','#ffd23f',32);
      p.zz=0;p.face='shock';p.pose='stand';await arc(p,68,400,70,500);
      await say('pri','What? Who rang the final bell?');
      await say('bun','Holidays have started, sir! Bye!');await walkTo(b,420,900,2)}},
    {l:'Grab the keys',ic:'keys',fail:['keys','Jingle Bells','The keys sang louder than Bunty.'],async run(){const b=A.bun,p=A.pri;
      b.pose='sneak';await tw(b,{x:240},700);F.keysGone=1;b.hold='keys';b.holdS=.4;
      for(let i=0;i<4;i++){b.walk=.6;sfx('jingle');word(b.x,300-i*8,'JINGLE','#ffd23f',16);await tw(b,{x:b.x-25},300);b.walk=0}
      p.face='angry';p.zz=0;await say('pri','Bunty... those are MY keys.');p.pose='stand';p.y=400;await walkTo(p,140,400,2);b.hold=null;
      await caught(p,b,'Holiday homework. Five hundred pages.')}},
    {l:'Eat a samosa',ic:'samosa',fail:['samosa','Samosa Trap','Never come between a principal and his samosa.'],async run(){const b=A.bun,p=A.pri;
      await walkTo(b,200,400);F.samosaGone=1;b.hold='samosa';b.holdS=.5;b.pose='hold';
      await say('bun','One samosa for the road.');b.hold=null;b.face='full';sfx('crash');word(200,280,'CRUNCH!!','#fff',34);shake(400,4);
      p.zz=0;p.face='angry';p.pose='stand';await arc(p,68,400,80,500);
      await say('pri','MY SAMOSA!');b.face='shock';await walkTo(p,170,300,2);await caught(p,b);
      await say('nar','Never come between a principal and his samosa.')}}
  ]};

S.endB={bg:'gate',music:'win',end:'B',
  set(){F.gateOpen=0},
  async play(){const g=man('grd',{kind:'grd',x:216,y:400,f:-1});prop('dog',{x:258,y:384,s:1,f:-1,z:11});
    const b=bun({x:-30,dis:1,hold:'cane',holdS:.55,face:'smug'});await walkTo(b,150,1600,.7);
    g.pose='salute';await say('grd','Good evening, sir!');
    await say('bun','Hmm. Open the gate. Holidays start now.');sfx('creak');await tw(F,{gateOpen:1},900);
    const gl=gol({x:400,pose:'cheer'});await walkTo(gl,330,500);await say('gol','Sir? I mean... Bunty?!');
    await say('bun','Call me Principal Bunty.');
    const p=pri({x:-40,vest:1,hold:null,face:'angry'});await walkTo(p,60,600,2);p.pose='point';
    await say('pri','THAT IS MY BLAZER!');g.face='shock';sfx('win');
    await say('nar','Ending: Principal for a Day.')}};

S.endC={bg:'gate',music:'win',end:'C',
  set(){F.gateOpen=0},
  async play(){man('grd',{kind:'grd',x:216,y:400,f:-1});
    sfx('bell');await say('kids','HOLIDAYS!');
    const kids=[];for(let i=0;i<7;i++)kids.push(man('k'+i,{kind:'stu',x:-40-i*36,y:400,z:10}));
    const b=bun({x:-130,y:322,pose:'cheer',face:'happy',z:12});
    sfx('crash');shake(2500,3);tw(F,{gateOpen:1},500);
    A.grd.face='shock';spin(A.grd,800,2);
    await Promise.all([...kids.map((k,i)=>walkTo(k,420+i*10,2600,2.4)),tw(b,{x:420},2600,E.lin),anim(2600,p=>{b.y=322-Math.abs(Math.sin(p*20))*8})]);
    const p=pri({x:-60});await walkTo(p,120,600,2);await say('pri','STOP! Nobody leaves until six!');
    const late=[];for(let i=0;i<4;i++)late.push(man('l'+i,{kind:'stu',x:-40-i*40,y:400,z:12}));
    await Promise.all(late.map(k=>walkTo(k,460,1500,2.4)));
    p.sy=.15;p.pose='splat';impact(120,380,'STOMP STOMP!');sfx('win');
    await say('nar','Ending: Bell of Freedom.')}};

AK.chapter({n:1,id:'ch1',title:'The Great Escape',sub:'Break out of the strictest school in India',start:'intro',branch:'d1',music:'calm',
  scenes:S,slow,slowTitle:'Thinking Too Hard',achDone:'c1_done',achEnds:'c1_ends',achFails:'c1_fails',
  endings:[
    {id:'A',t:'Platform Hero',l:'Flew over a truck. Forgot the ticket.',hint:'Window, flagpole, ramp, dance, then go big'},
    {id:'D',t:'Holy Cow',l:'Never race a cow. You will lose.',hint:'Window route, then be patient on the road'},
    {id:'B',t:'Principal for a Day',l:'A blazer, a cane and a lot of confidence.',hint:'Faint, vent, staff room, then dress up'},
    {id:'C',t:'Bell of Freedom',l:'Ring the bell, ride the crowd.',hint:'Faint, vent, staff room, then make some noise'}
  ]});
})();
