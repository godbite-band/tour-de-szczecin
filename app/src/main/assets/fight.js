'use strict';
const $=id=>document.getElementById(id), clamp=(n,a,b)=>Math.max(a,Math.min(n,b)), abs=Math.abs;
const names=['IROKEZ','SZALIK','KLUCZNIK'], W=432,H=243, lanes=[181,H-10];
let mode='loading',p,enemies,objects,fx,wave,left,cam,score,stun,shake,cleared,tick,focus,notice;
let held={},press={},axis={x:0,y:0},commands={};
const band=[
 {id:'hero',name:'ZIELIŃSKI',first:'ARKADIUSZ',role:'WOKAL',color:'#ffcd39',hp:100,speed:2.15,reach:57,
  combo:['punch','punch','straight','kick'],damage:[10,11,14,22],duration:[12,13,16,23],
  dash:{name:'ŁOKIEĆ',speed:5,damage:23,pose:5},low:3,back:19,jab:11,toss:32,
  special:'RYK',tip:'4 CIOSY / ↑ + A / PODBRÓDKOWY',note:110},
 {id:'szoplik',name:'SZOPLIK',first:'ARKADIUSZ',role:'GITARA',color:'#ff7760',hp:120,speed:1.96,reach:64,
  combo:['punch','straight','upper'],damage:[14,16,24],duration:[16,18,24],
  dash:{name:'BARK',speed:4.3,damage:27,pose:16},low:2,back:24,jab:14,toss:36,
  special:'ŚCIANA DŹWIĘKU',tip:'3 CIOSY / TRZYMAJ A / BLOK Z PRZODU',note:165},
 {id:'rykaczewski',name:'RYKACZEWSKI',first:'ARKADIUSZ',role:'GITARA',color:'#68e4ff',hp:92,speed:2.52,reach:62,
  combo:['kick','knee','kick','spin','slide'],damage:[8,9,10,12,21],duration:[10,10,11,13,20],
  dash:{name:'DOSKOK',speed:6.4,damage:19,pose:5},low:5,back:17,jab:10,toss:28,
  special:'PĘKŁA STRUNA',tip:'5 KOPNIĘĆ / SZYBKO A W MIEJSCU / FURIA',note:330},
 {id:'tomczak',name:'TOMCZAK',first:'TOMASZ',role:'BAS',color:'#ff9954',hp:135,speed:1.82,reach:72,
  combo:['palm','palm','upper'],damage:[19,23,32],duration:[19,21,28],
  dash:{name:'TARAN',speed:4.7,damage:32,pose:14},low:3.6,back:28,jab:16,toss:44,
  special:'DNO ODRY',tip:'3 CIOSY / CHWYT Z ROZBIEGU W SKOKU',note:55},
 {id:'horacy',name:'HORACY',first:'TOMASZ',role:'PERKUSJA',color:'#a0f259',hp:90,speed:2.78,reach:49,
  combo:['punch','straight','punch','upper','kick','spin'],damage:[7,7,8,9,10,17],duration:[8,8,8,9,10,15],
  dash:{name:'WERBEL',speed:5.7,damage:18,pose:17},low:4,back:16,jab:9,toss:27,
  special:'PODWÓJNA STOPA',tip:'6 CIOSÓW / SZARŻA UDERZA DWA RAZY',note:220}
];
let selected=0;
// Alternating duration (ms) and amplitude. Zero amplitude is a rest.
const chargeTicks=27;
const pulses={
 grip:[11,125,18,0,15,84],toss:[14,94,34,0,25,196],wall:[18,160,20,0,8,90],
 tap:[12,85],kick:[19,148],heavy:[27,225,22,0,14,112],block:[9,200,19,0,9,180],
 crash:[18,178,19,0,12,126,24,0,9,82],land:[14,74],damage:[42,255,42,0,29,150],
 brake:[15,60,64,0,17,94,49,0,21,138,35,0,28,185],
 drop:[48,255,33,0,31,168,26,0,18,95],
 hero:[17,90,18,0,34,205],szoplik:[24,255,18,0,47,178,18,0,18,95],
 rykaczewski:[10,208,15,0,12,124],tomczak:[64,250,27,0,42,152,26,0,23,85],
 horacy:[16,220,32,0,15,187]
};
let pulseUntil=0,pulseRank=0;
function rumble(key,rank=1){
 if(key&&!book.vibration)return;
 const now=Date.now();
 if(key&&now<pulseUntil&&rank<=pulseRank)return;
 const data=pulses[key]||[];
 pulseRank=rank;pulseUntil=key?now+Math.min(96,data.reduce((sum,n,i)=>sum+(i%2?0:n),0)):0;
 try{
   if(globalThis.TourMotor)TourMotor.pulse(data.join(','));
   else globalThis.navigator?.vibrate?.(key?data.filter((_,i)=>!(i%2)):0);
 }catch{}
}
function setMode(m){
 if(m!=='play'){stopAmbience();stopLine()}
 rumble(null);mode=m; document.body.className=m;
 if(p)p.weaponPress=p.pickupPress=null;
 held={};press={};commands={};axis={x:0,y:0};resetPad();
}
function enemy(type,x,y,delay=0){
 const hp=health[type];
 enemies.push({type,x,y,hp,max:hp,dir:-1,state:'walk',t:0,walk:0,cd:28+delay,v:0,turn:0});
}
const weapons={
 board:{name:'DESKA',uses:2,reach:94,damage:30,length:44},
 bar:{name:'ŁOM',uses:5,reach:88,damage:27,length:38},
 knife:{name:'NÓŻ',uses:6,reach:72,damage:24,length:21}
};
function item(id,x,y,weapon='board'){
 objects.push({id,x,y,weapon:id===4?weapon:null,hp:durability[id]||1,shake:0,v:0});
}
// World coordinates at shoe level, including clearance for the front foot.
function vanEdge(x){
 if(level)return lanes[0];
 return x<47?214:x<119?214-(x-47)*.25:lanes[0];
}
function constrainVan(a,oldX){
 if(a.y>=vanEdge(a.x))return;
 if(oldX>=119&&a.y<196)a.x=119;
 else a.y=vanEdge(a.x);
}
function resolveScenery(a,oldX,oldY){
 constrainVan(a,oldX);
 if(a.z>12||a.state==='fly')return;
 for(const o of objects){
   if(o.hp<=0||o.v||(!o.barrier&&![0,2,7,BIN,FIAT].includes(o.id)))continue;
   const dx=a.x-o.x,dy=a.y-o.y,width=o.id===FIAT?66:28;
   if(abs(dx)>=width||abs(dy)>=10)continue;
   // Slide along the side we entered. On landing choose an accessible edge.
   const side=o.y+10*(Math.sign(oldY-o.y)||1);
   if(abs(oldX-o.x)<width&&side>=vanEdge(a.x)&&side<=lanes[1]){
     a.y=side;
   }else{
     a.x=clamp(o.x+width*(Math.sign(oldX-o.x)||1),left+24,left+407);
     if(a.state==='walk')a.y=clamp(a.y+(o.y>202?-1.5:1.5),...lanes);
   }
 }
}
function say(s,t=95){notice={s,t,total:t}}
function start(at=0,index=selected,cp=null){
 if(!cp)level=0;
 selected=index;
 const hero=band[selected];
 tick=score=stun=shake=0;focus=null;enemies=[];objects=[];fx=[];
 p={hero,x:102,y:202,z:0,vz:0,hp:hero.hp,dir:1,walk:0,act:'',t:0,combo:0,chain:0,inv:0,noise:at?2:1,bat:0,idle:0,contact:-1,strike:-1};
 cam=0;
 arrange(at,cp);setMode('play');
}
function puff(x,y,text,color){
 const style=/HP|OGÓREK|PASZTECIK|DOSTAWA/.test(text)?'heal':
   /BLOK|TARCZA|GŁOŚNIKI|HAŁAS/.test(text)?'guard':
   /^\+|DOMOFON|\/3|X[0-9]/.test(text)?'loot':
   /FURIA|ZACIĘCIE|SZPAGAT|ZACZEPIONY/.test(text)?'power':'impact';
 const seed=tick+Math.round(x)+fx.length*7;
 fx.push({kind:'label',x,y,text,style,color,t:52,seed});
}
// Freeze, camera kick, directional sparks. Contacts on one tick share the longest pause.
const impacts={
 tap:[2,2,3],strong:[3,3,4],crash:[4,5,5],finish:[5,5,6],heavy:[6,6,8],victory:[8,7,10]
};
function impact(x,y,kind,d=0){
 const [freeze,kick,count]=impacts[kind],big=freeze>=3;
 fx.push({kind:'hit',x,y,t:9,big});
 for(let i=0;i<count;i++)fx.push({kind:'chip',x,y,vx:d*kick*.34+Math.random()*6-3,vy:-Math.random()*(3+kick*.35),t:16});
 if(kick>=shake){shake=kick;world.kick=d}
 if(freeze>=6&&stun<6)tone(108,33,.23,.17,'sine');
 stun=Math.max(stun,freeze);smash(big,{x});
}
function gag(name,x,y,t=60,d=1){
 fx.push({kind:'gag',name,x,y,t,total:t,d})
}
// Keep debris separate from active objects so it cannot block movement or drop loot twice.
function leaveWreck(o){
 world.wrecks.push({id:o.id,x:o.v?clamp(o.x,left+18,left+414):o.x,y:o.y,up:o.up,hp:0,shake:0,brokenAt:tick})
}
function smashProp(o,power,d){
 if(o.hp<=0)return;
 o.hp=Math.max(0,o.hp-power);o.shake=8;
 impact(o.x-propRadius(o)*d*.74,o.y-24,power>1?'crash':'tap',d);
 if(o.hp>0)return;
 const material=o.id===FIAT?'scrap':o.id===0?'crate':[15,17,30].includes(o.id)?'splinter':'metal';
 sample(material,.35,1,'break',.12,0,o);
 rumble('crash',3);leaveWreck(o);
 score+=50;
 if(o.id>11){breakExtra(o,d);return}
 if(o.id===0){
   if(!level&&wave===0&&o.x<W){
     say('PANI HALINA / ŁAPIĘ!',71);gag('apple',o.x,o.y-19,103);
   }
   const weapon=['board','bar','knife'][wave];
   item(4,o.x+19,o.y,weapon);item(5,o.x-18,o.y);
   puff(o.x,o.y-39,weapons[weapon].name+'!');
 }else if(o.id===7){
   item(level?21:6,o.x,o.y);puff(o.x,o.y-49,level?'PAPRYKARZ!':'PASZTECIK!');
 }else {puff(o.x,o.y-45,'ZŁOM!')}
 for(let j=0;j<10;j++)fx.push({kind:'piece',x:o.x,y:o.y-22,vx:Math.random()*8-4+d,vy:-2-Math.random()*5,t:29});
}
const comboTime=90;
const styleRanks=[[20,3,'GODBITE!'],[12,2,'POGO!'],[8,1.5,'ROZPIERDUCHA!'],[5,1.25,'MOCNO!'],[3,1.1,'NIEŹLE!']];
function rewardHit(e,points){
 const n=++world.hits;
 world.lastHit=world.comboAt=tick;
 world.best=Math.max(world.best,n);
 const rank=styleRanks.find(([threshold])=>n>=threshold);
 score+=Math.round(points*(rank?.[1]??1));
 if(rank&&n===rank[0]){
   puff(e.x,e.y-103,rank[2],p.hero.color);
   if(n===8&&p.noise<4){p.noise++;puff(p.x,p.y-94,'HAŁAS +1')}
 }
}
function hitEnemy(e,dmg,d,power=0,kind=power?'strong':'tap'){
 if(e.hp<=0||guarded(e,d,power))return false;
 if(e.type===4&&(dmg>=e.hp||power===2)&&!e.pickle){e.pickle=true;puff(e.x,e.y-94,'OGÓREK GRATIS!');item(5,e.x,e.y);objects.at(-1).pickle=true;gag('pickle',e.x,e.y,32,d)}
 const big=boss(e.type),open=e.state==='dizzy';
 const armor=big&&!open&&(['aim','wait','rush','warn','swing','dive'].includes(e.state)||e.type>6);
 if(armor&&e.type>6)dmg=Math.max(2,Math.round(dmg*(e.type===10?.2:.32)));
 if(e.loot){item(6,e.x,e.y);e.loot=false}
 leaveSeat(e);e.perch=null;
 const height=enemyLift(e);
 e.hp=Math.max(0,e.hp-dmg);focus=e;
 e.flank=null;e.flash=5;
 rewardHit(e,e.hp?10:big?2000:100);
 if(!e.hp&&p.hp&&!world.entry&&!world.plan.length&&!world.headliner&&!enemies.some(f=>f.hp)){
   if(!big||!playLine(5+e.type,3,e))playLine(selected,3,p);
   kind='victory';world.triumph=6;world.victoryUntil=tick+55;
   sample('kick',.65,.88,'victory',.4,.08);
   rumble('drop',6);
 }else if(!e.hp&&impacts[kind][0]<5)kind='finish';
 rumble(power||!e.hp?'heavy':['kick','spin','knee','slide'].includes(p.act)?'kick':'tap',power||!e.hp?2:1);
 if(e.state==='held'&&p.holding===e)p.holding=null;
 impact(e.x-d*13,e.y-height-(e.alt||0)-(e.state==='down'||e.type===6?18:big?62:49),kind,d);
 if(!p.holding&&p.act!=='throw'&&(!e.hp||power||world.hits%3===1))voice(5+e.type,true,false,e);
 if(!e.hp||(!armor&&!(big&&open&&e.t>8))){
   const fly=!e.hp||power&&(!big||power>=2);
   e.state=fly?'fly':'hurt';e.t=fly?32:big?10:17;
   e.v=d*(fly?(power===2?5.8:3.7):1.4);
   e.dir=-d;e.cd=big?5:24;e.thrown=power===2;e.alt=0;e.launched=false;
   e.bounced=false;e.airHits=0;e.arc=null;e.domino=null;
   e.canBounce=fly&&!big&&!!power;
 }
 if(!e.hp){
   if(e.type===2)item(11,e.x,e.y);
   if(e.type===7)item(16,e.x,212);
   if(e.type===9)say('MACIE ZATYCZKI?',100);
   if(e.type===10){world.tapes=[];gag('tape',e.x,e.y-64,110)}
   if(e.type===0)gag('tooth',e.x,e.y-68,39,d)
 }
 return true;
}
function parry(d){
 if(p.hero.id!=='szoplik'||p.blocked||!held.hit||p.dir!==-d||p.bat||p.holding||p.z||
    p.act&&!p.basic&&p.act!=='dash')return false;
 rumble('block',4);p.inv=15;p.blockFx=13;p.blocked=true;puff(p.x,p.y-98,'BLOK!',p.hero.color);tone(494,900,.15,.12);return true
}
const counterTime=55,counterBonus=10;
function perfectDodge(){
 if(p.act!=='dodge'||p.t<9||p.rewarded)return;
 p.rewarded=true;p.counter=counterTime;
 if(world.hits)world.comboAt=tick;
 puff(p.x,p.y-96,'KONTRA!',p.hero.color);
 tone(690,1380,.15,.075,'triangle');sample('air',.28,.72)
}
function hurt(d,dmg,unblockable=false,source='enemy'){
 if(p.inv&&source==='enemy')perfectDodge();
 if(p.inv||p.hp<=0||p.z>29)return;
 if(!unblockable&&dmg<=12&&parry(d))return;
 p.contact=-1;p.strike=-1;p.follow=0;p.counter=0;voice(selected,true,false,p);
 releaseEnemy();world.hits=0;p.charge=0;p.finish=p.basic=p.finisher=false;p.pickupPress=null;
 world.previousHurt=world.lastHurt;world.lastHurt=tick;
 p.hp=Math.max(0,p.hp-dmg);rumble('damage',6);p.inv=46-level*2;p.chain=0;
 p.act=p.hp?'hurt':'ko';p.t=p.hp?19:68;p.dir=-d;p.z=p.vz=0;
 impact(p.x,p.y-55,'crash',d);
}
function nearest(range,depth){
 return nearEnemy(range,depth,e=>!['fly','down','rise'].includes(e.state));
}
// Attack checks use floor coordinates. Keep single-frame contacts visible briefly.
function showArea(x,y,halfWidth,depth,kind,frames=6){
 if(book.hitboxes)world.boxes.push({x,y,halfWidth,depth,kind,until:tick+frames});
}
function showReach(x,y,dir,front,behind,depth,kind,frames){
 showArea(x+dir*(front-behind)/2,y,(front+behind)/2,depth,kind,frames);
}
const meleeReach=e=>e.type===2?68:47;
const meleeDepth=17,meleeBehind=14;
const rushSpeed=e=>e.type===2?5.4:4.3;
const rushTime=e=>e.type===2?44:29;
const specialReach=[164,268,207,183,132];
// The three guitar slashes share an origin. The drummer can steer between beats.
function specialBeat(){
 const {id,color,note}=p.hero;
 const i=p.beats.indexOf(p.t);
 if(i===-1)return;
 rumble(id,5);specialSound(id,i,0,p);
 if(id==='rykaczewski'&&!i)sample('flurry',.23,1.18,'flurry',1,0,p);
 const last=i===p.beats.length-1,front=id==='szoplik'||id==='rykaczewski';
 const range=specialReach[selected];
 const damage={hero:56,szoplik:76,rykaczewski:24,tomczak:68,horacy:last?34:20}[id];
 const x=id==='horacy'?p.x:p.origin,d=p.dir;
 const covers=o=>abs(o.x-x)<=range+propRadius(o)&&(!front||(o.x-x)*d>=-22-propRadius(o));
 showReach(x,(lanes[0]+lanes[1])/2,d,range,front?22:range,(lanes[1]-lanes[0])/2,'player');
 fx.push({kind:'beat',x,y:p.y,d,t:10,color,front,span:range,i});
 if(!i)say(p.hero.special+'!',65);
 if(id==='hero'&&!i){
   fx.push({kind:'pull',x,y:p.y,d,t:6,color,range});
   for(const e of enemies)if(e.hp&&covers(e)&&!boss(e.type)){e.x=clamp(x+Math.sign(e.x-x)*28,left+24,left+407);e.y=p.y;dizzy(e,25)}
   tone(70,160,.25,.13,'sawtooth');return
 }
 if(id==='szoplik')for(const b of world.bolts)if(!b.wave&&!b.friend&&covers(b)){b.v=p.dir*5;b.friend=true}
 for(const e of enemies)if(e.hp&&covers(e)){
   const push=front?d:Math.sign(e.x-x)||d;
   if(id==='tomczak'&&e.alt>20)continue;
   if(hitEnemy(e,damage,push,last?(id==='szoplik'?2:3):0)&&!last&&e.hp&&!boss(e.type)){
     e.state='hurt';e.t=16;e.v=0
   }
 }
 for(const o of objects)if(breakable(o)&&covers(o))smashProp(o,3,d);
 const kind={hero:'ring',szoplik:'wall',rykaczewski:'slash',tomczak:'bass',horacy:'ring'}[id];
 fx.push({kind,x,y:p.y,d,t:24,color,range,i});
 tone(note*(i+1),note*.45,.45,.14,id==='horacy'?'triangle':'sawtooth');
 if(id==='horacy')smash(last,p);
}
// Capture the direction on press. Buffered attacks keep it through hit-stop.
function buffer(a){
 if(a==='hit')p.usedHit=false;
 press[a]=a==='hit'?15:11;
 commands[a]={...axis,dir:p.dir};
}
function consume(a){
 const input=commands[a]||{...axis,dir:p.dir};
 delete press[a];delete commands[a];
 return input;
}
function nearEnemy(range,depth,test){
 return enemies.filter(e=>e.hp&&abs(e.x-p.x)<range&&abs(e.y-p.y)<depth&&test(e))
   .sort((a,b)=>abs(a.x-p.x)-abs(b.x-p.x))[0];
}
function attack(act,time,windup){
 swingSound(windup>=6||act==='bat');
 p.act=act;p.windup=windup;p.t=time;p.strike=time-windup;p.contact=-1;
 p.chain=0;p.finisher=false;p.basic=false;
}
const pickupTicks=11;
function loosePickup(o){
 return o&&(o.id===4||o.id===RECORD||!!foodNames[o.id])
}
function standingTarget(e){
 if(e.state==='fly')return !p.bat&&canJuggle(e,false,true);
 return e.state!=='rise'&&e.state!=='down'&&!(e.alt>35)
}
function pickupThreat(){
 return p.chain||p.counter||nearEnemy(p.bat?weapons[p.weapon].reach:p.hero.reach,22,standingTarget)
}
function startHit({x,y,dir},skipPickup=false){
 const h=p.hero;
 p.dir=dir;
 if(p.z||p.vz){
   p.airMove=y>0?'dive':x===-dir?'reverse':'kick';
   if(p.airMove==='reverse')p.dir=-dir;
   if(y>0)p.vz=-6;
   p.jumpGrab=false;
   attack('air',19,2);return
 }
 const down=nearEnemy(35,17,e=>e.state==='down');
 if(down&&y<0&&canLift(down)){
   dropWeapon();grapple(down);return
 }
 if(down&&!x&&!y){
   p.dir=Math.sign(down.x-p.x)||dir;
   attack('stomp',10,3);return
 }
 const target=objectTarget();
 if(target&&!skipPickup){
   if(!loosePickup(target)||!x&&!y&&!pickupThreat()){interact(target,x);return}
   // A buffered combo/counter must never wait for a button release.
   if(!x&&!y&&!p.chain&&!p.counter&&held.hit&&!braking()){
     p.pickupPress={target,dir,time:1};p.charge=0;return
   }
 }
 if(p.bat){p.dir=x||dir;attack('bat',26,5);return}
 if(y>0){
   if(x)p.dir=x;
   attack('low',19,5);return
 }
 if(x===-dir){
   p.dir=-dir;attack('back',15,2);return
 }
 if(y<0){attack('lift',21,5);return}
 const close=nearEnemy(h.reach+12,22,standingTarget);
 if(close&&!x)p.dir=Math.sign(close.x-p.x)||dir;
 const i=p.chain?p.combo+1:0;
 p.combo=i;
 const time=h.duration[i];
 attack(h.combo[i],time,Math.ceil(time*.29));
 p.basic=true;p.finisher=i===h.combo.length-1;
 // Rapid stationary kicks become a flurry without skipping the five-hit chain.
 p.fury=h.id==='rykaczewski'&&!x&&!y&&i>=2&&tick-p.lastTap<=16;
 p.lastTap=tick;
}
function swing(){
 p.contact=0;
 const a=p.act,h=p.hero,id=h.id,bat=a==='bat',heavy=a==='heavy',air=a==='air';
 const low=a==='low'||a==='slide',stomp=a==='stomp',dash=a==='dash';
 const dive=air&&p.airMove==='dive',bass=id==='tomczak'&&(heavy||p.finisher);
 const hook=heavy&&id==='hero',pull=hook||bat&&p.weapon==='chain';
 const reach=bat?weapons[p.weapon].reach:bass?118:hook?129:stomp?36:dash?48:
   dive?(id==='tomczak'?63:43):h.reach+(air||heavy||low||p.finisher?13:0);
 const depth=bat&&p.weapon==='oar'?32:stomp?17:dive&&id==='tomczak'?30:22;
 const behind=stomp||dive?reach:low?30:10;
 const covers=o=>abs(o.y-p.y)<depth&&abs(o.x-p.x)<reach+propRadius(o)&&(o.x-p.x)*p.dir>-behind-propRadius(o);
 showReach(p.x,p.y,p.dir,reach,behind,depth,'player',dash?1:6);
 p.stroke={x:p.x,y:p.y,reach,behind,depth,at:tick,d:p.dir,low:low||stomp||dive};
 const strong=!p.basic||p.finisher;
 const end=h.damage.at(-1);
 const damage=bat?weapons[p.weapon].damage:heavy?end+6:stomp?h.jab:
   dash?h.dash.damage:low?end:air?end+(dive?6:p.airMove==='wall'?9:p.airMove==='reverse'?3:1):
   a==='back'?h.back:a==='lift'?end+3:h.damage[p.combo]+(p.fury?2:0);
 if(!dash||p.t===19){world.action.push(a);if(world.action.length>2)world.action.shift()}
 if(bass)fx.push({kind:'bass',x:p.x+p.dir*54,y:p.y,d:p.dir,t:24,color:h.color,range:58});
 let landed=false;
 const targets=hook?[...enemies].sort((a,b)=>abs(a.x-p.x)-abs(b.x-p.x)):enemies;
 for(const e of targets)if(e.hp&&covers(e)){
   const down=e.state==='down';
   if(e.state==='fly'&&!canJuggle(e,air,p.basic&&!low)||e.state==='rise'||dash&&p.dashHits.has(e))continue;
   if(stomp&&!down||down&&!low&&!stomp&&!dive)continue;
   if((bass||low)&&e.alt>20)continue;
   if(hook&&(landed||boss(e.type)||e.type===4))continue;
   const remaining=e.t,d=Math.sign(e.x-p.x)||p.dir;
   const double=dash&&id==='horacy'&&p.t>12;
   if(dash)p.dashHits.add(e);
   const juggle=e.state==='fly',height=enemyLift(e),hits=e.airHits||0;
   const scale=juggle?(hits ? .45 : .7):1;
   const kind=heavy?'heavy':p.finisher?'finish':strong||damage>=15?'strong':'tap';
   if(hitEnemy(e,Math.round(((double?9:damage)+(p.counter?counterBonus:0))*scale),d,strong&&!pull&&!stomp&&!double?1:0,kind)){
     if(p.counter){playLine(selected,1,p);p.counter=0;puff(e.x,e.y-94,'KONTRA +'+counterBonus,p.hero.color);sample('crack',.36,1.2,'counter',.1,0,e)}
     landed=true;
     if(juggle){
       e.airHits=hits+1;e.canBounce=false;e.bounced=true;
       reboundArc(e,height,24,d*1.7);
       continue
     }
     if(!e.hp)continue;
     if(down){
       e.state='down';e.t=remaining;e.v=0;
     }else if(double&&e.state==='hurt'){
       e.v=5*p.dir;e.t=18;
     }else if(p.basic&&!p.finisher&&e.state==='hurt'){
       e.v=.18*d;e.t=Math.max(17,p.t+7);
     }
     if(heavy&&id==='rykaczewski'&&!boss(e.type)){
       e.v=1.28*p.dir;e.launched=true;p.follow=16;
     }
     if(heavy&&id==='szoplik'&&e.state==='fly')e.v*=1.33;
     if(pull&&!boss(e.type)){e.x=p.x+p.dir*32;e.v=0;dizzy(e,31);puff(e.x,e.y-86,'DO MNIE!')}
   }else if(e.type===4)smash()
 }
 // Props and blocked attacks never advance a combo.
 if(p.basic&&!p.finisher)p.chain=landed?p.t+21:0;
 if(landed&&p.basic&&p.fury&&p.combo===2&&p.t>5)puff(p.x,p.y-96,'FURIA!',h.color);
 if(!stomp)for(const o of objects)if(o.hp>0&&(breakable(o)||specialObject(o)||o.id===29)&&covers(o)){
   if(dash&&p.dashHits.has(o))continue;
   if(dash)p.dashHits.add(o);
   hitProps(o,strong?3:1,p.dir);landed=true;
 }
 if(landed){
   if(heavy&&id==='szoplik')fx.push({kind:'wall',x:p.x,y:p.y,d:p.dir,t:24,color:h.color,range:reach});
   if(!bat)tone(h.note*(p.basic?p.combo+1:2),h.note,.1,.036,'triangle');
   if(strong&&!stomp)gain(p.basic?'combo':a);
   if(bat)p.bat--;
 }else if(!dash)tone(1,1,.082,.026,'noise');
}
function jump({x,y,dir},cancel){
 p.chain=p.charge=0;p.finish=false;p.follow=0;p.dir=dir;
 if(!cancel&&y>0&&x===dir){
   attack('dash',21,2);p.dashHits=new Set();
   p.inv=Math.max(p.inv,8);
   puff(p.x,p.y-92,p.hero.dash.name,p.hero.color);tone(90,240,.12,.045);
   return
 }
 p.act='';p.t=0;p.strike=-1;p.vz=6.1;p.rebound=false;
 p.jumpY=cancel?0:y;p.jumpX=cancel?dir:x;p.jumpGrab=p.hero.id==='tomczak'&&!!p.jumpX&&!p.bat;
 p.momentum=cancel?3.5:0;tone(170,490,.19,.05)
}
// The back wall follows the scenery in world coordinates, not the camera.
// The van, gate opening, open streets and the ends of a scroll are not walls.
function backWall(x){
 if(level===0)return x>=215&&x<=425||x>=W&&x<3*W;
 return level===1||level===3;
}
function wallKick(){
 if(p.rebound||!p.z||p.z<9)return false;
 const side=sideWall();
 const back=atBackWall();
 if(!side&&!back)return false;
 consume('jump');p.rebound=true;p.jumpGrab=false;
 p.dir=side?-side:p.dir;p.vz=4.2;p.momentum=4.4;p.bounceY=back?2.3:0;
 rumble('wall',2);p.airMove='wall';attack('air',22,4);
 gag('dust',p.x,p.y-p.z-24,11);tone(275,720,.16,.07);
 return true
}
function atBackWall(){
 return p.jumpY<0&&p.y<=lanes[0]+2&&backWall(p.x)
}
function sideWall(x=p.x,dx=p.jumpX,clearance=0){
 if(level!==3)return 0;
 if(x<=28+clearance&&dx<0)return -1;
 if(x>=(bossPanel+1)*W-39-clearance&&dx>0)return 1;
 return 0
}
function flight(){
 if(!p.z&&!p.vz)return;
 p.z+=p.vz;p.vz-=.34;
 if(p.z<=0){
   p.z=p.vz=p.momentum=p.bounceY=0;p.jumpGrab=false;p.landing=6;rumble('land');
   sample(nextTake(footTakes[surfaces[level]]),.29,.82,'land',.1,0,p);tone(95,42,.06,.025);
   return
 }
 if(p.holding)return;
 if(press.jump&&p.act!=='throw'&&!wallKick())consume('jump');
 if(p.momentum>0){
   p.x+=p.dir*p.momentum;p.momentum=Math.max(0,p.momentum-.16);
   p.y+=p.bounceY||0;
 }else{
   walkStep();
 }
 if(p.jumpGrab&&!p.act&&p.z>=9){
   const e=nearEnemy(32,16,e=>canLift(e)&&e.state!=='down'&&(e.x-p.x)*p.jumpX>=-6);
   if(e){grapple(e,true);p.jumpGrab=false}
 }
}
function tickAction(){
 const a=p.act;
 --p.t;
 if(a==='dodge'){
   p.x+=4*p.dx;p.y+=3.4*p.dy;
   // A buffered neutral counter follows the opponent we just dodged past.
   if(!p.t&&p.counter){
     const target=nearest(p.hero.reach,22),input=commands.hit;
     if(target)p.dir=Math.sign(target.x-p.x)||p.dir;
     if(input&&!input.x&&!input.y)input.dir=p.dir;
   }
 }
 if(a==='dash'&&p.t>=5)p.x+=p.dir*p.hero.dash.speed;
 if((a==='low'||a==='slide')&&p.t>=8)p.x+=p.dir*p.hero.low;
 if(a==='throw'&&p.roll&&p.t>=9)p.x+=p.dir*2.7;
 if(a==='heavy'&&p.hero.id==='rykaczewski'&&p.t>=12&&!p.follow)p.x+=p.dir*3.1;
 if(a==='star'){
   if(p.hero.id==='horacy')p.x+=axis.x*1.7;
   if(p.hero.id==='rykaczewski'&&p.t>=12&&p.t<=33&&(p.t-12)%9<4)p.x+=p.dir*15.5;
   specialBeat();
 }
 else if(a==='hurt'||a==='ko'){
   if(p.t>(p.hp?8:54))p.x-=p.dir*1.65;
       if(!p.hp&&p.t===29){shake=7;smash(true);gag('dust',p.x,p.y,16);rumble('land',3)}
    if(!p.hp&&!p.t)setMode('lost');
 }else if(p.strike===p.t){
   p.strike=-1;
   if(a==='dash'&&p.hero.id==='horacy'&&p.t===12){
     // The second impact has to make contact again, even after a lane change.
     for(const e of enemies)if(e.state==='hurt')p.dashHits.delete(e);
   }
   swing();
   if(a==='dash'&&p.t>5)p.strike=p.t-1;
   if(p.basic&&p.fury&&!p.finisher&&p.t>5&&p.chain)p.strike=3;
 }
 if(!p.t){p.act='';p.strike=-1;p.basic=p.finisher=false}
}
function startSpecial(){
 const {x}=consume('star');dropWeapon();p.finish=false;p.charge=p.chain=0;
 const target=nearest(268,70);
 if(x)p.dir=x;
 else if(target)p.dir=Math.sign(target.x-p.x)||p.dir;
 playLine(selected,2,p);
 p.act='star';p.t=37;p.origin=p.x;p.noise=0;p.inv=47;p.strike=-1;
 p.beats=p.hero.id==='hero'?[33,28]:['rykaczewski','horacy'].includes(p.hero.id)?[30,21,12]:[30];
}
function walkStep(){
 const speed=p.hero.speed*(axis.x&&axis.y?Math.SQRT1_2:1);
 p.x+=axis.x*speed;p.y+=axis.y*speed*.68;
}
function player(){
 if(p.contact>=0)p.contact++;
 for(const k of ['landing','jab','blockFx','follow','inv','dodgeCD','chain','counter'])if(p[k])p[k]--;
 if(!held.hit)p.blocked=p.usedHit=false;
 flight();
 if(p.holding){
   holdEnemy();
   if(p.holding||p.act==='throw')return;
 }
 if(p.t)tickAction();
 if(!p.hp)return;
 const step=p.basic||p.act==='bat';
 const cancel=p.act==='dash'||p.follow&&p.act==='heavy';
 if(press.dodge&&!p.z&&!p.dodgeCD&&(!p.act||step)){
   p.weaponPress=p.pickupPress=null;
   const {x,y}=consume('dodge');
   p.act='dodge';p.rewarded=false;p.t=14;p.strike=-1;p.inv=21;p.dodgeCD=37;p.charge=p.chain=0;p.finish=false;
   p.basic=p.finisher=false;p.dx=x||y?x:-p.dir;p.dy=y;sample('scuff',.2,1.14);
   return
 }
 if(braking()&&held.hit)p.usedHit=true;
 if(p.pickupPress){
   const input=p.pickupPress;
   if(press.jump||press.star||p.usedHit)p.pickupPress=null;
   else if(!held.hit||press.hit||axis.x||axis.y||input.target!==objectTarget()){
     p.pickupPress=null;startHit({...axis,dir:input.dir},true);return
   }else{
     if(++input.time>=pickupTicks){p.pickupPress=null;interact(input.target,0)}
     return
   }
 }
 // With a weapon, defer the tap until release so charging never spends a use.
 if(p.weaponPress&&(p.act||p.z||!p.bat||p.usedHit||press.jump||press.star))p.weaponPress=null;
 if(p.weaponPress){
   const input=p.weaponPress;
   if(axis.x)input.x=axis.x;
   if(!held.hit||press.hit){
     p.weaponPress=null;
     if(input.time>=chargeTicks)dropWeapon(input.x||p.dir);
     else startHit(input);
     return
   }
   if(++input.time===chargeTicks)tone(440,880,.16,.038,'triangle');
 }
 if(p.usedHit)p.charge=0;
 else if(!held.hit){if(p.charge>=chargeTicks)p.finish=true;p.charge=0}
 else if(!p.z&&!p.bat&&(!p.act||step))p.charge=(p.charge||0)+1;
 if(p.charge===chargeTicks)tone(440,880,.16,.038,'triangle');
 const moving=!!(axis.x||axis.y);
 p.moving=moving&&!p.act&&!p.z;
 p.idle=p.act||p.z||moving?0:p.idle+1;
 if(step&&moving){
   p.x+=axis.x*(nearest(48,17) ? .28 : 1.28);p.y+=axis.y*.9;
 }
 if(press.jump&&cancel){jump(consume('jump'),true);return}
 if(p.act&&!(step&&p.strike<0&&(p.t<=5&&press.jump||press.star&&p.noise>=4||p.finish&&p.contact>=4)))return;
 p.basic=p.finisher=false;
 if(press.star&&!p.z){
   if(p.noise>=4){startSpecial();return}
   consume('star');puff(p.x,p.y-96,'HAŁAS '+p.noise+'/4');say('ŁADUJ HAŁAS: ZMIENIAJ ATAKI!',120)
 }
 if(press.jump&&!p.z){
   jump(consume('jump'),false);return
 }
 if(p.finish&&!p.z){
   p.finish=false;dropWeapon();attack('heavy',selected===2?31:25,8);return
 }
 if(press.hit){
   const input=consume('hit');
   if(p.bat&&!p.z&&held.hit&&!p.usedHit&&(input.x||input.y||!loosePickup(objectTarget())))p.weaponPress={...input,time:1};
   else if(!p.usedHit)startHit(input);
   return
 }
 if(p.z)return;
 if(moving){
   p.walk+=p.hero.speed*.088;walkStep();
   // Allow a short back + attack chord before walking turns the fighter.
   if(axis.x&&axis.x!==p.dir){
     p.turn=(p.turn||0)+1;
     if(p.turn>=9){p.dir=axis.x;p.turn=0}
   }else p.turn=0;
 }else{
   p.turn=0;
   const near=nearest(160,20);if(near)p.dir=Math.sign(near.x-p.x)||p.dir
 }
 if(!p.bat&&!p.chain&&!p.charge&&!held.hit&&moving&&!p.turn){
   const e=nearEnemy(30,14,e=>canLift(e)&&e.state!=='down'&&
     (axis.x&&(e.x-p.x)*axis.x>=0||(e.y-p.y)*axis.y>0));
   if(e)grapple(e);
 }
}

function leaveSeat(e){
 if(e.perch==='seat'&&!e.stood){e.stood=true;world.seats.push({x:e.x,y:e.y})}
}
// Reserve one close position per side. Keep it until the attacker commits,
// recovers or changes sides so small changes of distance never swap two roles.
function lineUp(){
 // Once the player crosses the line, the old route would run straight
 // through the next duel. Return the flanker to the newly open side.
 for(const e of enemies)if(e.flank&&abs(p.x-e.flank.origin)>38){
   e.flank=null;e.regroup=tick+72;
 }
 for(const side of [-1,1]){
   const group=enemies.filter(e=>e.hp&&(e.type===0||e.type===4)&&!e.flank&&
     (Math.sign(e.x-p.x)||1)===side&&['walk','warn','swing'].includes(e.state));
   const cost=e=>e.state!=='walk'?-1000:abs(e.x-p.x)+.6*abs(e.y-p.y)+(e.cd>19?72:0)-(e.front?26:0);
   group.sort((a,b)=>cost(a)-cost(b));
   group.forEach((e,i)=>{
     e.front=!i;
     if(!i){e.reserve=null;return}
     if(!e.reserve||e.reserve.side!==side){
       const high=p.y>207;
       e.reserve={side,y:(i%2?high:!high)?185:229};
     }
     e.reserve.range=98+48*(i-1);
   });
 }
}
// A soft footprint at shoe level. Only walkers yield. Don't move a locked
// telegraph, a grab, a launch, a dodge or the target of a scripted pull.
function separateFeet(a,b,width,depth){
 const dx=b.x-a.x,dy=b.y-a.y,px=width-abs(dx),py=depth-abs(dy);
 if(px<=0||py<=0)return;
 const ax=a!==p&&a.state==='walk',bx=b.state==='walk';
 if(!ax&&!bx)return;
 const sx=Math.sign(dx)||1,sy=Math.sign(dy)||1;
 const room=(e,s,vertical)=>vertical?
   (s>0?lanes[1]-e.y:e.y-vanEdge(e.x)):(s>0?left+407-e.x:e.x-left-24);
 const available=(s,v)=>(ax?room(a,-s,v):0)+(bx?room(b,s,v):0);
 const vertical=available(sx,false)<px||py/depth<px/width&&available(sy,true)>=py;
 let sign=vertical?sy:sx;
 const gap=vertical?py:px;
 if(available(sign,vertical)<gap&&available(-sign,vertical)>available(sign,vertical))sign=-sign;
 const step=Math.min(gap,vertical?2:3);
 const move=(e,amount)=>{
   const x=e.x,y=e.y;
   if(vertical)e.y=clamp(y+amount,vanEdge(x),lanes[1]);
   else e.x=clamp(x+amount,left+24,left+407);
   resolveScenery(e,x,y)
 };
 // Transfer the share that a wall would absorb to the other walker.
 const freeA=ax?room(a,-sign,vertical):0,freeB=bx?room(b,sign,vertical):0;
 const pushA=Math.min(freeA,Math.max(step/2,step-freeB));
 if(pushA>0)move(a,-sign*pushA);
 if(bx&&step>pushA)move(b,sign*(step-pushA));
}
function spaceCrowd(){
 const feet=enemies.filter(e=>e.hp&&e.type!==6&&e.type!==8&&
   ['walk','warn','swing','aim','cast','reel','release','dizzy'].includes(e.state));
 const solid=p.hp&&!p.z&&!p.holding&&(!p.act||p.act==='hurt');
 for(let i=0;i<feet.length;i++){
   const e=feet[i];
   for(let j=0;j<i;j++)separateFeet(feet[j],e,46,19);
   if(solid)separateFeet(p,e,29,13);
 }
}
// Preserve the contact height when redirecting a body already in flight.
function enemyLift(e){
 if(e.state==='held')return p.z;
 if(e.state!=='fly')return 0;
 if(!e.arc)return Math.sin(e.t*Math.PI/32)*(e.launched?65:39);
 const u=e.t/e.arc.duration;
 return u*e.arc.height+4*u*(1-u)*23
}
function reboundArc(e,height,duration,v){
 e.state='fly';e.t=duration;e.arc={height,duration};e.v=v;
 e.thrown=false;e.domino=null;e.launched=true;e.dir=-Math.sign(v);
}
function canJuggle(e,air,standing){
 if(!e.launched||e.airHits>=2)return false;
 return air||e.bounced&&standing&&enemyLift(e)<52
}
function bounceBody(e,oldX){
 if(!e.canBounce||abs(e.v)<3.2)return;
 const pole=level===1&&nearPole(e.x,6);
 const van=e.v<0&&e.y<vanEdge(e.x);
 const wall=sideWall(e.x,e.v,21);
 // A breakable obstacle only reflects a body if it survived the strike.
 const solid=objects.find(o=>o.hp&&(o.barrier||o.id===FIAT)&&abs(e.y-o.y)<19&&
   (o.x-oldX)*e.v>0&&abs(e.x-o.x)<27+propRadius(o));
 if(!pole&&!van&&!wall&&!solid)return;
 if(van)e.x=oldX;
 const d=Math.sign(e.v),height=enemyLift(e);
 e.canBounce=false;e.bounced=true;
 // Point-blank throws can hit the wall during the thrower's recovery.
 reboundArc(e,height,Math.max(19,p.t+12),-e.v*.5);
 impact(e.x+d*(wall?30:10),e.y-height-40,'crash',-d);rumble('wall',4);
 if(pole){puff(e.x,e.y-68,'DZYŃ!');sample('bonk',.42,1.08,'pole',.15,0,e)}
}
function collideBody(e){
 showArea(e.x,e.y,36,22,'player',2);
 const targets=enemies.filter(f=>f!==e&&f.hp&&f.state!=='fly'&&!e.domino?.has(f)&&
   abs(f.x-e.x)<36&&abs(f.y-e.y)<22).sort((a,b)=>abs(a.x-e.x)-abs(b.x-e.x));
 for(const f of targets){
   const i=e.domino?.size||0;
   if(!hitEnemy(f,[26,18,12][i],Math.sign(e.v),1))continue;
   score+=200;
   // Only actual grapples can chain. Weapon and cart knockbacks keep their single collision.
   if(!e.domino){e.thrown=false;break}
   e.domino.add(f);
   if(i)puff(f.x,f.y-100,i===1?'DOMINO!':'KRĘGLE!',p.hero.color);
   if(i===2){e.thrown=false;e.v*=.4;break}
   e.v*=(i===0 ? .85 : .65)+(p.hero.id==='tomczak' ? .1 : 0);
 }
}
const secondSwing=e=>e.type===0&&e.state==='swing'&&e.t<=10&&e.t>=5;
const breaksBlock=e=>[2,5,7,8,10].includes(e.type);
function warnBehind(e){
 const side=Math.sign(e.x-p.x);
 if(side===-p.dir)sample('air',.35,.76,'rear',.16,0,side*.8);
}
function ai(e){
 const boss=e.type===2,origin=e.x,dx=p.x-origin,dy=p.y-e.y,dir=Math.sign(dx)||1;
 const bound=()=>e.x=clamp(e.x,left+24,left+407);
 if(e.state==='idle'){
   e.t++;
   if(abs(dx)>101&&(enemies.some(f=>f!==e&&f.hp)||e.t<50))return;
   e.state='rise';e.t=e.perch==='seat'?25:17;e.dir=dir;puff(e.x,e.y-86,'!');
   return
 }
 if(e.state==='held')return;
 if(e.state==='ko'){if(--e.t<=0)e.state='gone';return}
 if(e.state==='down'){
   if(e.flash)e.flash--;
   if(--e.t<=0){e.state='rise';e.t=12}
   return
 }
 if(e.state==='rise'){
   if(--e.t<=5)leaveSeat(e);
   if(e.t<=0){e.perch=null;e.state='walk';e.cd=14}return
 }
 if(e.type>=3&&e.type!==4&&!['fly','hurt'].includes(e.state)){advancedAI(e);return}
 if(e.flash)e.flash--;if(e.deflect)e.deflect--;
 if(e.cd)e.cd--;
 if(e.state==='fly'||e.state==='hurt'){
   if(e.state==='fly'&&e.arc&&abs(dx)<37&&abs(dy)<22&&dx*e.v>0)e.v*=.4;
   e.x+=e.v;bound();
   if(e.state==='fly'){
     for(let o of objects)if(breakable(o)&&abs(o.x-e.x)<27+propRadius(o)&&abs(o.y-e.y)<19){
       if(o.id===FIAT&&e.arc&&(o.x-e.x)*e.v<0)continue;
       smashProp(o,3,-e.dir)
     }
     bounceBody(e,origin);
     if(e.thrown)collideBody(e);
   }
   e.v*=e.state==='hurt'?.8:.981;
   if(--e.t<=0){
     if(e.state==='fly'){
       if(e.thrown||e.launched)rumble('heavy',2);
       sample('scuff',.23,.74,'fall',.11,0,e);
       gag('dust',e.x,e.y,11);e.state=e.hp?'down':'ko';e.t=e.hp?(boss?23:51-level*3):26;
       if(!boss&&e.type<6)playLine(5+e.type,2,e);
       e.landed=tick;e.launched=false
     }
     else e.state='walk';
   }
   return;
 }
 if(!p.hp||cam<left-35)return;
 if(e.state==='warn'){
   if(e.feint&&e.t===37){e.feint=false;e.dir=dir;e.y=p.y;tone(690,350,.16,.05)}
   if(--e.t===0){
     e.state=e.charge?'rush':'swing';e.t=e.charge?rushTime(e):17;
     attackVoice(e);tone(118,43,.2,.06,'sawtooth');
   }
   return;
 }
 if(e.state==='rush'||e.state==='swing'){
   const rush=e.state==='rush';
   if(rush){
     e.x+=e.dir*rushSpeed(e);
     const post=objects.find(o=>breakable(o)&&abs(o.x-e.x)<32+propRadius(o)&&abs(o.y-e.y)<19);
     if(objects.some(o=>o.hp&&o.id===5&&abs(o.x-e.x)<18&&abs(o.y-e.y)<15)){dizzy(e,60);gag('slip',e.x,e.y,40,e.dir);sample('laugh',.36,1,'laugh',10);puff(e.x,e.y-98,'SZPAGAT!');return}
     if(e.type===1){
       const buddy=enemies.find(f=>f!==e&&f.hp&&abs(f.x-e.x)<28&&abs(f.y-e.y)<14);
       if(buddy){hitEnemy(buddy,15,e.dir,1);dizzy(e,42);return}
     }
     if(post||e.y<vanEdge(e.x)||e.x<=left+25||e.x>=left+405){
       if(post)smashProp(post,3,e.dir);
       bound();dizzy(e,boss?87:50);
       puff(e.x,e.y-103,'O ŻESZ!');smash(true);return;
     }
   }
   if(rush||e.t===14||!e.type&&e.t===5){
     const reach=meleeReach(e),distance=(p.x-e.x)*e.dir;
     showReach(e.x,e.y,e.dir,reach,meleeBehind,meleeDepth,'enemy',rush?1:5);
     e.struck=tick;
     if(abs(dy)<meleeDepth&&distance>-meleeBehind&&distance<reach)hurt(e.dir,boss?19:e.type?12:8);
   }
   if(--e.t<1){if(e.type===4)dizzy(e,40);else{e.state='walk';e.cd=boss?29:43-level*2}}
   if(secondSwing(e)&&e.t===10)sample('swing',.34,1.28,'second',.1,0,Math.sign(e.x-p.x)*.65);
   return;
 }
 if(e.state==='dizzy'){if(--e.t<1){e.state='walk';e.cd=12}return}
 e.dir=dir;
 // An unarmed partner circles behind the player while a teammate holds the front.
 if(!e.type&&level>0&&e.state==='walk'){
   const lane=p.y>(lanes[0]+lanes[1])/2?lanes[0]+1:lanes[1]-1;
   if(!e.flank&&!(tick<e.regroup)&&!enemies.some(f=>f!==e&&f.hp&&(f.flank||f.front&&Math.sign(p.x-f.x)===-dir))&&abs(dx)>78&&abs(dx)<147&&p.x-left>82&&p.x-left<350&&
     enemies.some(f=>f!==e&&f.hp&&abs(p.x-f.x)<62&&Math.sign(p.x-f.x)===dir)){
     e.flank={origin:p.x,x:p.x+dir*56,y:lane,until:tick+104}
   }
   if(e.flank){
     const f=e.flank;
     if(tick<f.until&&abs(f.x-e.x)>6){
       e.y+=clamp(f.y-e.y,-1.45,1.45);
       e.x+=Math.sign(f.x-e.x)*(abs(f.y-e.y)<6?2.36:.52);
       e.moving=true;e.walk+=.22;bound();return
     }
     e.flank=null
   }
 }
 const charge=e.type===1||boss&&e.turn%2===0;
 if(!e.reserve&&!e.cd&&(charge||boss||abs(dx)>=28)&&abs(dy)<12&&abs(dx)<(charge?172:boss?61:43)&&canAttack(e)){
   e.charge=charge;e.turn++;world.nextAttack=tick+16;
   e.state='warn';e.t=charge?37:boss?26:18;
   if(boss&&e.hp<e.max/2&&charge){e.t+=16;e.feint=true;e.y=clamp(e.y+(e.y<200?14:-14),...lanes)}
   warnBehind(e);tone(boss?110:260,190,.09,.032);return;
 }
 // Approach a band of distances, with a dead zone to avoid shuffling.
 const range=e.reserve?.range??(e.cd>19?73:e.type===1?116:39);
 const aimY=(e.reserve?.y??p.y)-e.y;
 const speed=boss?1.09:e.type?.76:1.26;
 const vx=abs(dx)>range+3?dir*speed:abs(dx)<range-9?-dir*.84:0;
 const oldY=e.y;
 e.x+=vx*(1.09+level*.045);bound();
 if(abs(aimY)>4)e.y=clamp(e.y+Math.sign(aimY)*.83,...lanes);
 e.moving=e.x!==origin||e.y!==oldY;
 if(e.moving)e.walk+=.15;
}
function update(){
 if(stun){stun--;return}
 if(world.triumph)world.triumph--;
 tick++;if(shake)shake--;if(notice.t)notice.t--;
 if(world.hits&&tick-world.comboAt>=comboTime)world.hits=0;
 if(world.boxes.length)world.boxes=world.boxes.filter(box=>book.hitboxes&&box.until>tick);

 if(world.intro){bossEntrance();return}
 const oldX=p.x,oldY=p.y;
 player();
 p.x=clamp(p.x,left+25,left+396);p.y=clamp(p.y,...lanes);
 resolveScenery(p,oldX,oldY);
 footstep(p,oldX,oldY);
 for(const a in press)if(--press[a]<=0)consume(a);
 if(mode!=='play')return;
 hazards();if(mode!=='play')return;
 lineUp();
 enemies.forEach(e=>{
   const x=e.x,y=e.y;
   ai(e);
   resolveScenery(e,x,y);
   footstep(e,x,y);
 });
 spaceCrowd();
 enemies=enemies.filter(e=>e.state!=='gone');
 for(let o of objects){
   if(o.hp<=0)continue;
   if(o.shake)o.shake--;
   if(o.open)o.open--;
   if(o.v){
     o.x+=o.v;rollSound(o);
     showArea(o.x,o.y,36,23,'trap',2);
     for(let e of enemies)if(!o.hit.has(e)&&e.hp&&abs(o.x-e.x)<36&&abs(o.y-e.y)<23){
       hitEnemy(e,39,Math.sign(o.v),2);gain('trap');o.hit.add(e);if(o.hit.size===2)score+=200;
     }
     for(const t of objects)if(t!==o&&breakable(t)&&abs(t.x-o.x)<27+propRadius(t)&&abs(t.y-o.y)<19){
       smashProp(t,3,Math.sign(o.v));
       if(t.id===FIAT){smashProp(o,4,Math.sign(o.v));break}
     }
     if(o.y<vanEdge(o.x-10)||o.x<left+14||o.x>left+416)smashProp(o,4,Math.sign(o.v));
   }
 }
 objects=objects.filter(o=>o.hp>0&&o.x>=left-30);
 for(let f of fx){
   f.t--;
   if(f.vx){f.x+=f.vx;f.y+=f.vy;f.vy+=.38}
 }
 fx=fx.filter(f=>f.t>0);
 if(world.walk){traverse();$('star').classList.toggle('ready',p.noise>=4);return}
 directFight();
 if(!world.walk&&!enemies.length&&p.hp&&!world.entry&&!world.plan.length&&!world.headliner){
   if(!cleared){
     cleared=true;world.hits=0;if(!notice.s.includes('ZATYCZKI'))notice.t=0;world.bolts=[];world.brake=0;world.crate=0;
     if(level===4&&wave===2)item(29,left+216,208);
     if(level===1&&wave===2)say('BILET ULGOWY DLA SEKCJI RYTMICZNEJ!',125);
     for(let i=0;i<4;i++)tone([330,392,494,660][i],660,.2,.06,'square',i*.11);
   }
   if(wave<2){startWalk('exit',startPanel[wave+1]);return}
   if(level===0&&wave===2){
     const key=objects.find(o=>o.id===11);
     if(key&&abs(key.x-p.x)<32&&abs(key.y-p.y)<21){score+=1500;nextRoom()}
   }else if((level!==4||wave!==2)&&p.x>left+360&&axis.x>0)nextRoom();
 }
 $('star').classList.toggle('ready',p.noise>=4);
}
