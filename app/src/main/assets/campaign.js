'use strict';
// One plan drives the carriage art, fixtures, breakable upholstery and collisions.
const carriages=['DABCP','BGLDAP','LDABD','AJBPDG','CBLDPG','DLJBA','PBCAPG','DABPK'];
const fittings={A:[124,184,3],B:[308,186,3],C:[494,182,3],D:[0,124,2],
 L:[0,124,2],P:[676,80,1],G:[676,80,1],J:[0,0,2],K:[0,0,3]};
const tramPlan=carriages.map(modules=>{
 let x=0;
 const bays=[],poles=[],windows=[];
 for(const part of modules){
   const [sx,sw,units]=fittings[part],w=units*36;
   const bay={part,x,w,sx,sw,mid:x+w/2};
   bays.push(bay);
   if('ABC'.includes(part))windows.push(bay);
   if(x&&(!'DL'.includes(part)||!'DL'.includes(bays.at(-2).part)))poles.push(x);
   x+=w
 }
 if(x!==W)throw Error('Tram layout: '+modules);
 return {bays,poles,windows}
});
const nearPole=(x,r)=>tramPlan[Math.floor(x/W)]?.poles.some(u=>abs(x%W-u)<r);
const seat=(n,i,offset=0)=>[15,offset+tramPlan[n].windows[i].mid,181];
const advert=n=>[14,tramPlan[n].bays.find(b=>b.part==='P').mid,181];
const chapters=['NIEBUSZEWO','DWÓJKA','DEPTAK BOGUSŁAWA','POD DWORCEM','ŁASZTOWNIA'];
const stops=['PODWÓRKO','DWORZEC NIEBUSZEWO','KLUCZNIK','KOŁŁĄTAJA','WYZWOLENIA','PLAC RODŁA','OGRÓDKI','FRYTKI','KRÓL MEW','SCHRON','MAGAZYN','SPAWACZ POGŁOS','BULWAR GDYŃSKI','NABRZEŻE STARÓWKA','DJ DAREXXX'];
const RECORD=41;
const discHints=['BRAMA PIEKARNI','WYZWOLENIA','SKLEP PŁYTOWY','MAGAZYN','MARINA'];
const decals=['KTÓRY AREK?','DO ZAJEZDNI','KIEROWNIK KASZUBSKIEJ','BIS Z PODZIEMI','PACHNIE CZEKOLADĄ'];
const saveKey='godbite-tour-v1';
const book={next:null,stamps:0,discs:0,done:0,mirror:false,suit:true,music:true,effects:true,vibration:true,hitboxes:false};
try{const saved=JSON.parse(localStorage.getItem(saveKey));for(const k in book)if(saved&&k in saved)book[k]=saved[k]}catch{}
function save(){try{localStorage.setItem(saveKey,JSON.stringify(book))}catch{}}
let level=0,checkpoint,practice=false,world,queue=[],pending=0;
const boss=t=>t===2||t>=7;
const health=[46,66,235,42,78,83,34,223,236,266,280];
names.push('PUSZKARZ','BRAMKARZ','BOSAK','MEWA PORTOWA','KASOWNIK','KRÓL MEW','SPAWACZ POGŁOS','DJ DAREXXX');
Object.assign(weapons,{
 pipe:{name:'RURA',uses:5,reach:85,damage:29,length:35,pic:23},
 chain:{name:'ŁAŃCUCH',uses:3,reach:122,damage:26,length:52,pic:24},
 oar:{name:'WIOSŁO',uses:4,reach:106,damage:32,length:49,pic:25},
 bottle:{name:'BUTELKA',uses:1,reach:70,damage:32,length:25,pic:26},
 can:{name:'PUSZKA',uses:1,reach:63,damage:21,length:18,pic:19},
 tree:{name:'DRZEWKO',uses:2,reach:102,damage:34,length:52,frame:3,vertical:true},
 stone:{name:'KOSTKA',uses:1,reach:58,damage:36,length:15,frame:4},
 fish:{name:'PŁOĆ',uses:2,reach:77,damage:23,length:30,frame:5},
 buoy:{name:'KOŁO',uses:2,reach:72,damage:28,length:30,frame:6},
 gutter:{name:'RYNNA',uses:3,reach:93,damage:30,length:42,frame:7,vertical:true},
 potato:{name:'PYRA',uses:1,reach:55,damage:22,length:14,frame:8},
 wrench:{name:'KLUCZ',uses:4,reach:80,damage:28,length:34,frame:9},
 cymbal:{name:'TALERZ',uses:1,reach:76,damage:25,length:36,frame:10}
});

const BIN=37,BIKE=38,FIAT=39;
const durability={0:2,2:3,7:2,12:2,14:2,15:2,17:2,18:2,30:3,34:2,35:2,[BIN]:3,[BIKE]:2,[FIAT]:6};
const breakable=o=>o.hp>0&&!!durability[o.id];
const propRadius=o=>o.id===FIAT?56:0;
const rolling=o=>[2,12,35,BIN,BIKE].includes(o.id);
const rooms=[
 [[0,263,204],[1,370,184]],
 [[1,343,218],[0,37,184],[0,404,183]],
 [[2,329,201]],
 [[4,220,203],[3,373,188]],
 [[3,381,215],[1,265,186],[4,211,213]],
 [[7,329,200]],
 [[4,258,210],[3,367,181],[6,330,221]],
 [[6,318,212],[0,44,188],[3,382,183]],
 [[8,326,200]],
 [[5,301,208],[0,254,182]],
 [[5,355,182],[4,284,213],[0,49,185],[0,193,233]],
 [[9,315,208]],
 [[1,349,185],[5,390,219],[6,275,208]],
 [[4,268,220],[5,373,185],[6,310,216]],
 [[10,335,185]]
];
// Each cue waits for the previous group to thin out. Entrants are scenery
// until their feet touch the lane, so throws and traps cannot hit them early.
const cues=[
 [[1,0,'right',218],[0,1,'left',189]],
 [[1,0,'rope',202],[1,1,'right',220],[0,0,'left',183]],
 [[1,1,'right',213]],
 [[1,0,'left',218],[0,1,'right',190]],
 [[1,3,'left',182],[1,0,'right',218],[0,4,'left',201]],
 [[1,4,'left',222]],
 [[1,6,'swoop',194],[1,0,'left',220],[0,3,'right',182]],
 [[1,1,'right',210],[1,6,'swoop',185],[0,4,'left',222]],
 [[1,6,'swoop',182],[0,3,'left',217]],
 [[1,1,'left',220],[1,5,'rope',183],[0,0,'right',207]],
 [[1,3,'right',182],[1,1,'left',218],[0,5,'rope',199]],
 [[1,5,'rope',221],[0,0,'left',187]],
 [[1,6,'swoop',221],[1,5,'left',190],[0,1,'right',208]],
 [[1,0,'rope',192],[1,3,'left',218],[1,6,'swoop',189],[0,5,'right',211]],
 [[1,1,'left',182],[1,6,'swoop',220],[0,5,'rope',201]]
];
const openers=[[0,0],[3,0],[4,6],[0,3],[5,3]];
// Absolute positions never reset between encounters. Each chapter spans eight screens.
const startPanel=[0,3,5],endPanel=[2,4,6],bossPanel=7;
const passages=[
 ['BRAMA PIEKARNI','KWIACIARNIA','NASTAWNIA'],
 ['BAGAŻOWNIA','PRZEGUB','KABINA'],
 ['SKLEP PŁYTOWY','BUDKA Z FRYTKAMI','FONTANNA'],
 ['ŚLUZA','SKŁAD WZMACNIACZY','PIEC'],
 ['MARINA','TERMINAL','KULISY']
];
// Additional objects along the route, in panel coordinates. A switch controls the
// obstacle in its own section. Players can also jump, change lanes or smash it.
const SWITCH=40;
const paths=[
 [[BIKE,74,185],[SWITCH,166,185],[34,257,201],[0,354,222],[4,448,185,'stone'],[RECORD,543,206],[BIN,627,220],[2,762,187]],
 [[SWITCH,60,182],[34,132,203],[4,205,221,'tree'],[BIKE,318,188]],
 [[7,64,222],[SWITCH,123,185],[34,224,202],[4,345,218,'bar']],
 [[12,71,222],[SWITCH,108,181],seat(1,1),advert(1),seat(2,0,W),[12,W+288,221],[7,W+328,184]],
 [seat(4,0),[SWITCH,108,181],[12,172,221],[4,367,211,'potato']],
 [[SWITCH,36,181],seat(6,0),advert(6),[12,244,218]],
 [[SWITCH,69,183],[17,154,219],[4,273,207,'cymbal'],[0,377,218],[RECORD,324,182],[18,W+124,183],[17,W+168,214],[BIN,W+363,183]],
 [[4,72,218,'bottle'],[SWITCH,32,182],[18,273,184],[17,322,219]],
 [[SWITCH,51,185],[17,128,220],[4,265,184,'tree'],[18,95,183]],
 [[SWITCH,84,184],[35,158,218],[22,297,183],[0,378,218],[4,488,181,'wrench'],[35,671,219],[7,774,185]],
 [[35,48,222],[SWITCH,120,182],[0,266,222],[4,347,184,'chain']],
 [[SWITCH,64,183],[35,138,220],[22,275,181],[4,356,220,'pipe']],
 [[4,57,184,'fish'],[SWITCH,159,182],[34,293,213],[12,381,185],[4,524,219,'buoy'],[RECORD,602,219],[BIN,673,183],[34,779,220]],
 [[SWITCH,56,182],[34,167,213],[12,272,185],[4,357,218,'oar']],
 [[27,48,218],[SWITCH,134,182],[34,227,209],[4,362,186,'cymbal']]
];
function placeObjects(list,origin){
 for(const [id,x,y,w] of list){
   if(id===RECORD&&(book.discs&1<<level))continue;
   item(id,origin+x,y,w);
   const o=objects.at(-1);
   o.order=w;o.dir=1;
   if(id===4&&['tree','gutter','stone'].includes(w))o.fixed=true;
   if(id===34&&list===paths[level*3+wave])o.barrier=true;
 }
}
function useSwitch(o){
 o.hp=0;score+=100;rumble('block',3);tone(460,920,.22,.07);
 const barriers=objects.filter(a=>a.barrier&&a.hp&&a.x>o.x);
 world.control={...o};
 if(level===0){
   for(const a of barriers){a.hp=0;gag('dust',a.x,a.y,14)}
   say('PRZEJŚCIE OTWARTE',64)
 }else if(level===1){
   world.brake=0;world.locked=true;
   for(const a of objects)if(a.id===12&&a.hp&&a.x>left&&a.x<left+W)useObject(a,1,true);
   say('HAMULEC WYŁĄCZONY / WÓZKI RUSZAJĄ',95)
 }else if(level===2){
   const gain=Math.min(2,4-p.noise);propSound(2);p.noise+=gain;
   say(gain?'HAŁAS +'+gain+' / PRÓBA DŹWIĘKU':'PEŁNY HAŁAS / UŻYJ MASKI',90)
 }else if(level===3){
   world.ventOff=true;world.steam=0;
   say('PARA ODCIĘTA',64)
 }else{
   world.crate=0;world.locked=true;sample('chain',.37,.77);
   for(const a of barriers){
     a.hp=0;gag('hoist',a.x,a.y,35);
     item(4,a.x,a.y,'chain')
   }
   say(barriers.length?'DŹWIG WYŁĄCZONY / ŁAŃCUCH LEŻY NA ZIEMI':'DŹWIG WYŁĄCZONY',118)
 }
}
const approaches=[
 [[0,198,219],[BIKE,329,184]],[seat(5,0),[12,354,219]],
 [[17,168,218],[18,128,183]],[[35,146,219],[22,305,182]],[[12,184,218],[34,335,182]]
];
// The same resting pose is visible as the camera approaches and after it locks.
function restingFoe(ix,origin){
 const rest={
   0:[1,350,'seat'],1:[2,339,'wall'],3:[1,288,'wall'],4:[1,288,'wall'],
   6:[1,214,'seat'],7:[2,348,'seat'],9:[1,365,'wall'],10:[1,215,'seat'],
   12:[0,320,'seat'],13:[0,261,'wall']
 }[ix];
 if(!rest)return null;
 const [index,x,perch]=rest;
 return {index,type:rooms[ix][index][0],x:origin+x,y:181,dir:-1,perch,state:'idle',t:0}
}
function startWalk(kind,panel){
 world.walk={kind,end:panel*W};
 if(kind==='exit')world.waiting=restingFoe(level*3+wave+1,panel*W);
 world.bolts=[];world.boxes=[];world.hits=0;
 if(kind==='path'){
   placeObjects(paths[level*3+wave],(startPanel[wave]+1)*W);
   world.sign=(startPanel[wave]+1)*W-83;
   world.locked=false;
 }else{
   world.brake=world.steam=world.crate=0;
   placeObjects(kind==='boss'?props[level*3+2]:wave===1?approaches[level]:props[level*3+1],panel*W);
   say(kind==='boss'?names[world.headliner[0]]+' >>':stops[level*3+wave+1]+' >>',88);
 }
}
function traverse(){
 const walk=world.walk;
 if(!walk||!p.hp)return;
 // Follow the player rather than pushing them to a new spawn point.
 left=cam=clamp(Math.round(p.x-156),left,Math.min(walk.end,left+5));
 if(walk.kind==='path'&&p.x>=world.sign){
   world.sign=Infinity;
   say(passages[level][wave],90);
   if(level===1)world.brake=168;
   if(level===4&&!world.locked){world.crate=205;world.crateX=(startPanel[wave]+1)*W+272}
 }
 if(walk.kind==='path'&&level===3&&!world.ventOff){
   const vent=(startPanel[wave]+1)*W+238;
   if(p.x>vent-175&&!world.ventTriggered){
     world.ventTriggered=true;world.steam=108;world.line=203;
     say('PARA! ZAWÓR LUB SKOK',82)
   }
 }
 if(left<walk.end)return;
 world.walk=null;
 if(walk.kind==='exit'){nextRoom();return}
 if(walk.kind==='boss'){
   objects=objects.filter(o=>o.x>=left-30);
   world.bossRoom=true;
   return
 }
 world.second=true;
 checkpoint={level,wave,selected,score,noise:p.noise,second:true};
 if(!practice){book.next=checkpoint;save()}
}
function cueDelay(){
 const recent=world.lastHurt!=null&&tick-world.lastHurt<180;
 if(recent&&p.hp<p.hero.hp*.25)return 112;
 if(recent&&world.previousHurt!=null&&tick-world.previousHurt<240)return 96;
 return world.hits>=8?50:74
}
function arrival(type,style,x,y,delay=0){
 const dir=style==='left'?1:style==='right'?-1:x>left+W/2?-1:1;
 // Keep the entire sprite beyond the edge until the warning has played.
 const from=style==='drop'||style==='rope'?x:left+(dir===1?-64:W+64);
 const spot={x,y};
 resolveScenery(spot,x,y);
 return {type,style,...spot,dir,from,t:44+delay}
}
function joinFight(a){
 enemy(a.type,a.x,a.y);
 const e=enemies.at(-1);
 e.dir=Math.sign(p.x-e.x)||a.dir;
 if(a.style==='swoop')e.alt=52;
 if(a.style==='rope'||a.style==='drop'){gag('dust',a.x,a.y,12);rumble('land')}
 playLine(5+e.type,0,e)
}
function directFight(){
 if(!p.hp||cam<left||world.walk)return;
 if(world.incoming.length){
   world.incoming=world.incoming.filter(a=>{
     if(--a.t>0)return true;
     joinFight(a);return false
   });
   return
 }
 if(!world.second&&world.plan.length){
   if(!enemies.length)startWalk('path',endPanel[wave]);
   return
 }
 if(world.entry){
   const a=world.entry;
   if(--a.t>0)return;
   joinFight(a);
   world.entry=null;world.lastEntry=tick;
   return
 }
 const alive=enemies.filter(e=>e.hp).length;
 if(world.plan.length){
   const [limit,type,style,y]=world.plan[0];
   if(alive>limit||alive&&world.lastEntry!=null&&tick-world.lastEntry<cueDelay())return;
   world.plan.shift();
   const x=left+(style==='left'?26:style==='right'?405:p.x-left>216?96:342);
   world.entry=arrival(type,style,x,y);
   tone(style==='rope'?650:315,120,.18,.04);
 }else if(world.headliner&&!enemies.length&&!p.act&&!p.z){
   if(!world.bossRoom){startWalk('boss',bossPanel);return}
   const [type,x,y]=world.headliner;
   checkpoint={...checkpoint,headliner:true,score,noise:p.noise};
   if(!practice){book.next=checkpoint;save()}
   world.headliner=null;world.bolts=[];world.boxes=[];fx=[];
   enemy(type,left+(abs(left+x-p.x)<115?76:x),y);
   const e=enemies[0];e.dir=Math.sign(p.x-e.x)||1;
   p.charge=0;p.finish=false;world.intro=112;notice.t=0;
   tone(90,36,.65,.13,'sawtooth');
 }
}
function bossEntrance(){
 const t=--world.intro;
 press={};commands={};
 if(t===34&&!playLine(5+enemies[0].type,0,enemies[0])&&(level===0||level===4))sample(level?'mad':'laugh',.36,level ? .93 : 1,'laugh',10);
 if([96,84,72].includes(t))tone(145+level*38,68,.15,.11,'square');
 if(t===34){
   shake=10;rumble('drop',6);smash(true);
   tone(98,28,.48,.17,'sine')
 }
 if(!t){p.inv=Math.max(p.inv,24);enemies[0].cd=32}
}
// Local x and foot y per arena. The last column stores weapon names or puzzle order.
const props=[
 [[0,190,219],[BIN,302,202],[36,172,184],[33,123,185],[4,240,181,'gutter'],[BIKE,394,181],[4,260,222,'stone']],
 [[7,252,188],[0,289,222],[2,392,213],[4,133,184,'tree'],[4,175,216,'stone'],[BIN,182,183]],
 [[0,240,185],[2,273,220],[7,396,186],[FIAT,146,187],[BIKE,348,220],[4,186,219,'stone']],
 [[12,177,221],[13,72,181],advert(0),seat(0,0),seat(0,1),[7,389,219]],
 [seat(3,0),[12,273,222],advert(3),seat(3,1),[0,72,225],[13,396,181],[RECORD,201,211]],
 [[12,166,218],[13,72,181],advert(7),seat(7,1),[21,389,216],[4,104,219,'potato']],
 [[17,155,215],[18,302,184],[17,346,221],[4,70,185,'bottle'],[20,253,181],[4,33,184,'tree'],[4,266,222,'stone'],[BIN,403,182]],
 [[17,43,219],[18,222,181],[17,271,216],[7,398,185],[33,161,182],[4,313,221,'bottle'],[BIKE,69,183],[4,197,222,'stone']],
 [[17,54,214],[18,30,182],[17,245,216],[21,380,184],[4,152,182,'tree'],[4,320,181,'gutter'],[4,158,222,'stone']],
 [[23,166,183,0],[23,229,183,1],[23,273,183,2],[35,151,222],[22,398,185],[0,57,185],[4,212,220,'wrench']],
 [[22,65,185],[35,180,210],[23,257,185,0],[4,345,219,'chain'],[7,389,184],[BIN,130,183],[4,280,221,'wrench'],[RECORD,319,183]],
 [[22,93,187],[23,203,183,0],[35,280,215],[21,366,187],[4,160,220,'wrench']],
 [[34,205,186],[30,264,218],[FIAT,109,186],[4,276,184,'oar'],[12,363,219],[34,380,185],[4,31,190,'fish'],[4,181,222,'buoy']],
 [[12,152,214],[27,225,182],[34,334,220],[4,278,219,'chain'],[7,389,183],[4,49,183,'fish'],[BIKE,308,182],[4,210,221,'cymbal']],
 [[28,53,201],[28,379,201],[27,215,181],[21,268,222],[4,132,215,'cymbal']]
];
function stamp(){
 if(book.stamps&1<<level)return;
 book.stamps|=1<<level;save();tone(490,1300,.3,.1);
 say(book.stamps===31?'KOMPLET! GARNITUR W KROPKI!':'WLEPKA / '+decals[level],144);
}
function propSound(i){
 if(i===0){smash();tone(723,389,.21,.066)}
 if(i===1){tone(1175,1175,.43,.09,'sine');tone(1568,1568,.3,.04,'sine',.09)}
 if(i===2){tone(1,1,.085,.12,'noise');tone(1,1,.095,.08,'noise',.075)}
 if(i===3){tone(139,36,.37,.22,'sine');tone(94,33,.25,.13,'sine',.2)}
 if(i===4)for(const hz of [220,277,330,440]){
   tone(hz*.9,hz,.12,.038,'sawtooth');tone(hz,hz*.81,.24,.033,'triangle',.11)
 }
}

function launch(cp){
 level=cp.level;start(cp.wave,selected,cp);
}
function arrange(n,cp){
 wave=n;
 const panel=cp?.headliner?bossPanel:cp?.second?endPanel[n]:startPanel[n];
 cam=left=W*panel;
 if(cp||!n||tick===0)p.x=left+102;
 const entering=!cp&&n>0&&tick>0;
 const rail=entering?world.rail:0;
 cleared=false;focus=null;enemies=[];objects=entering?objects.filter(o=>o.x>=left-30):[];fx=[];
 world={age:0,brake:0,rail,steam:0,line:215,bolts:[],tapes:[],hits:0,best:0,fails:0,seats:[],buttons:0,pipes:0,action:[],awning:0,crate:0,boxes:[],remnants:[],wrecks:[]};
 if(cp){p.noise=cp.noise;score=cp.score}
 checkpoint={level,wave,selected,score,noise:p.noise,headliner:!!cp?.headliner,second:!!cp?.second};
 if(!practice){book.next=checkpoint;save()}
 world.bossRoom=!!cp?.headliner;world.second=!!(cp?.second||cp?.headliner);
 const ix=level*3+n;
 world.plan=cues[ix].slice();
 if(n===2)world.headliner=rooms[ix][0];
 const group=n===2?openers[level].map((t,i)=>[t,253+119*i,217-33*i]):rooms[ix];
 world.incoming=[];
 const resting=restingFoe(ix,left);
 if(!world.second)group.forEach(([type,x,y],i)=>{
   if(resting?.index===i){
     enemy(type,resting.x,resting.y,29*i);
     Object.assign(enemies.at(-1),resting)
   }else if(entering){
     const style=type===6?'swoop':x<W/2?'left':level!==1&&x<300?'drop':'right';
     world.incoming.push(arrival(type,style,left+x,y,world.incoming.length*12))
   }else enemy(type,left+x,y,29*i)
 });
 if(cp?.second&&!cp.headliner){
   placeObjects(paths[ix],(startPanel[n]+1)*W);
   objects=objects.filter(o=>o.x>=left);
 }else if(!entering)placeObjects(n===2&&!world.bossRoom?approaches[level]:props[ix],left);
 if(n===2&&cp?.headliner){world.plan=[];directFight()}
 if(level===1)world.brake=n===2?0:145;
 if(level===4&&n<2)world.crate=171;
 say(chapters[level]+' / '+stops[ix],100);
}
function nextRoom(){
 if(wave===2)startFilm(level,true,finishRoom);
 else finishRoom()
}
function finishRoom(){
 if(wave<2){
   if(level===4&&wave===1)comic(5,()=>arrange(2));
   else arrange(wave+1);
 }else{
   book.done|=1<<level;
   if(level===4){
     if(!practice)book.next=null;
     save();comic(6,()=>concert());
   }else{
     let cp={level:level+1,wave:0,score,noise:p.noise};
     if(!practice)book.next={...cp,selected};
     save();comic(level+1,()=>showMap(cp));
   }
 }
}
function gain(method){
 if(method&&p.lastGain!==method){p.lastGain=method;p.noise=Math.min(4,p.noise+1)}
}
function gust(x,y,d,range,dmg){
 showReach(x,y,d,range,12,28,'trap');
 for(const e of enemies)if(e.hp&&(e.x-x)*d>=-12&&abs(e.x-x)<range&&abs(e.y-y)<28)hitEnemy(e,dmg,d,1);
 fx.push({kind:'wall',x,y,d,t:24,color:'#83efff',range});
}
function breakGate(o){
 if(o.hp<=0)return;
 o.hp=0;leaveWreck(o);propSound(level);
 const x=o.x,y=o.y+12,range=104,depth=30;
 impact(x,y-65,'crash');gag('gate',x,o.y,32);
 tone(1300,85,.32,.09,'sawtooth');tone(1,1,.28,.09,'noise');
 showArea(x,y,range,depth,'trap');
 let shocked=false;
 for(const e of enemies){
   if(!e.hp||abs(e.x-x)>=range||abs(e.y-y)>=depth)continue;
   if(hitEnemy(e,32,Math.sign(e.x-x)||p.dir,0)){
     if(e.hp)dizzy(e,boss(e.type)?40:70);
     fx.push({kind:'arc',x,y:y-72,target:e,t:22});
     shocked=true;
   }
 }
 if(shocked)gain('trap');
}
function useObject(o,d,hand=false){
 if(o.ready>tick)return;
 switch(o.id){
 case 13:
   o.ready=tick+240;propSound(level);o.shake=12;
   for(let e of enemies)if(!boss(e.type)&&e.hp){dizzy(e,50);gag('chime',e.x,e.y-72,20)}
   break;
 case 16:stamp();o.hp=0;break;
 case 18:
   o.open=50;smash();
   for(let e of enemies)if([6,8].includes(e.type)&&e.hp){
     fx.push({kind:'arc',x:o.x,y:o.y-52,target:e,t:14});
     e.alt=0;dizzy(e,106);hitEnemy(e,22,d,1)
   }
   break;
 case 22:
   if(world.ventOff)return;
   world.line=world.line>200?185:215;world.steam=82;
   say('PARA! ZMIEŃ PAS LUB SKOCZ',54);tone(1,1,.32,.11,'noise');break;
 case 23:
   sample('clang',.31,.8+.15*(o.order??1));propSound(level);o.shake=9;
   if(wave===0){
     world.pipes=o.order===world.pipes?world.pipes+1:o.order===0?1:0;
     if(world.pipes===3)stamp();
     else puff(o.x,o.y-54,world.pipes+'/3');
   }
   if(!o.loose){o.loose=true;item(4,o.x+10,218,'pipe');if(!world.ventOff)world.steam=85}
   else if(!world.note){world.note=true;gag('note',o.x,128,100);tone(90,40,.28,.09,'triangle',.2)}
   break;
 case 27:
   if(hand)o.dir*=-1;
   propSound(level);gust(o.x,o.y+12,o.dir,205,27);break;
 case 33:
   if(!level){world.buttons++;puff(o.x,o.y-59,'DOMOFON '+world.buttons+'/3');tone(230+world.buttons*82,121,.13,.076)}
   else{
     o.petted=true;o.ready=Infinity;gag('cat',o.x,o.y,118);
     sample('meow',.44,1,'meow',.2,0,o)
   }
   if(!level&&world.buttons===3)o.hp=0;
   if(level||world.buttons===3)stamp()
   break;
 case 36:
   breakGate(o);break;
 case 17:
   sample('scuff',.26,.78);
   if(hand){o.v=d*7;o.hit=new Set();break}
   if(!o.up){o.up=true;o.shake=7;o.hp=1;return}
   smashProp(o,3,d);break;
 default:
   if(rolling(o)&&hand){
     sample(o.id===BIKE?'chain':'wheels',.26,1,'push',.15,0,o);
     o.v=(o.id===BIKE?9:7)*d;o.hit=new Set();
     if(o.id===BIKE){propSound(1);puff(o.x,o.y-56,'DZYŃ!')}
     else puff(o.x,o.y-56,'WYWÓZ!')
   }
   else if(breakable(o))smashProp(o,hand?2:1,d);
 }
}
function specialObject(o){return [13,18,22,23,27,36].includes(o.id)}
function hitProps(o,power,d){
 if(o.hp<=0)return;
 if(o.id===29){smashProp(o,3,d);return}
 // A direct blow dents an intact prop before a follow-up can break it.
 if(o.hp===durability[o.id])power=Math.min(power,o.hp-1);
 if(o.id===18){useObject(o,d);smashProp(o,power,d)}
 else if(specialObject(o)||o.id===17&&power===1)useObject(o,d);
 else if(breakable(o))smashProp(o,power,d);
}
function breakExtra(o,d){
 if(o.id===FIAT){puff(o.x,o.y-70,'KASACJA!');tone(155,35,.44,.12,'sawtooth')}
 if(o.id===BIN){
   item(4,clamp(o.x,left+28,left+394),o.y,'can');
   tone(670,140,.28,.1,'triangle');puff(o.x,o.y-48,'BRZDĘK!')
 }
 if(o.id===12){item(20,o.x,o.y);puff(o.x,o.y-60,'DOSTAWA!')}
 if(o.id===14){item(4,o.x,193,'bar');puff(o.x,o.y-43,'KONIEC REKLAM!')}
 if(o.id===15){item(4,o.x,202,'pipe');puff(o.x,o.y-58,'MIEJSCE WOLNE!')}
 if(o.id===17){gag('coffee',o.x,o.y,69,d);propSound(level);world.awning=55;world.dropX=o.x;item(20,o.x,215)}
 if(o.id===30){stamp();gag('griffin',o.x,o.y,90)}
 if(o.id===34||o.id===35)item(4,o.x,o.y,'chain');
 if(o.id===29){world.playBroken=true;world.finale=40;gag('play',o.x,o.y-30,40)}
}
function dropWeapon(d=0){
 if(!p.bat)return;
 const w=weapons[p.weapon];
 if(d){
   p.dir=d;p.tossUntil=tick+9;
   const disc=p.weapon==='cymbal';
   if(disc){tone(1,1,.34,.15,'noise');tone(1600,800,.31,.05,'triangle')}
   world.bolts.push({x:p.x+d*4,y:p.y,v:d*(disc?9:6),friend:true,damage:w.damage,weapon:p.weapon,t:68,uses:p.bat-1,hit:disc?new Set():null});
 }else{
   item(4,p.x,p.y,p.weapon);objects[objects.length-1].uses=p.bat;
 }
 p.bat=0;
}
function canLift(e){
 if(!e.hp||['fly','rise','held','rush','dive','swing'].includes(e.state)||e.alt>=22)return false;
 if(boss(e.type))return e.type===10&&e.state==='dizzy'&&!objects.some(o=>o.id===28&&o.hp);
 if(['cast','reel'].includes(e.state))return false;
 return e.type!==5||p.hero.id==='tomczak'||['hurt','dizzy','down'].includes(e.state);
}
const actionsById={[RECORD]:'PŁYTA',4:'WEŹ',5:'JEDZ',6:'JEDZ',13:'DZYŃ',16:'WEŹ',17:'RZUĆ',18:'OTWÓRZ',20:'PIJ',21:'JEDZ',22:'OBRÓĆ',23:'STUK',27:'OBRÓĆ',33:'SPRAWDŹ',36:'BRAMA'};
const foodNames={5:'JABŁKO',6:'PASZTECIK',20:'BARSZCZ',21:'PAPRYKARZ'};
function foodReward(id){
 const hp=Math.min(p.hero.hp-p.hp,Math.ceil(p.hero.hp*({5:.16,6:.25,20:.1,21:.5})[id]));
 const bonus=id===20&&p.noise<4;
 return {hp,bonus,text:[hp?'+'+hp+' HP':'',bonus?'HAŁAS +1':''].filter(Boolean).join(' / ')}
}
function objectAction(o){
 if(foodNames[o.id])return (o.pickle?'OGÓREK':foodNames[o.id])+' / '+foodReward(o.id).text;
 if(o.id===RECORD)return 'ZBIERZ PŁYTĘ / '+records[level].title.toUpperCase();
 if(o.id===BIKE)return 'PCHNIJ ROWER';
 if(o.id===BIN)return 'PCHNIJ KOSZ';
 if(o.id===SWITCH)return ['OTWÓRZ PRZEJŚCIE','WYŁĄCZ HAMULEC','HAŁAS +2','ODETNIJ PARĘ','ZATRZYMAJ DŹWIG I PODNIEŚ BARIERKI'][level];
 if(o.id===33)return level?'POGŁASZCZ GACKA':'DZWOŃ / DOMOFON '+world.buttons+'/3';
 if(o.id===13)return 'DZWOŃ / OGŁUSZ WROGÓW';
 if(o.id===16)return 'ZABIERZ BILET';
 if(o.id===17)return 'RZUĆ STOLIKIEM';
 if(o.id===18)return 'OTWÓRZ PARASOL NA MEWY';
 if(o.id===22)return 'PUŚĆ PARĘ / ZEJDŹ Z PASA';
 if(o.id===23)return wave?'UDERZ W RURĘ':'UDERZ W RURĘ '+(o.order+1)+' / KOLEJNO 1 2 3';
 if(o.id===27)return 'FALA DŹWIĘKU '+(o.dir===1?'W LEWO':'W PRAWO');
 if(o.id===36)return 'ROZBIJ BRAMĘ / PORAŹ WROGÓW';
 if(o.id===4){
   if(o.fixed&&o.weapon==='tree')return 'WYRWIJ DRZEWKO';
   if(o.fixed&&o.weapon==='gutter')return 'ODERWIJ RYNNĘ';
   if(o.weapon==='fish')return 'ZŁAP RYBĘ';
   if(o.weapon==='potato')return 'ZŁAP PYRĘ';
   return 'WEŹ / '+weapons[o.weapon].name;
 }
 return actionsById[o.id]||'PCHAJ';
}
function objectTarget(){
 if(p.holding||p.z||p.vz||p.act||!p.hp)return;
 let best,dist=Infinity;
 for(const o of objects){
   if(o.ready>tick||o.hp<=0||o.v||(o.id!==SWITCH&&!actionsById[o.id]&&!rolling(o)))continue;
   if(o.id===4&&p.bat||o.id===22&&world.ventOff)continue;
   if([5,6,20,21].includes(o.id)&&p.hp>=p.hero.hp&&(o.id!==20||p.noise>=4))continue;
   const dx=abs(p.x-o.x),dy=abs(p.y-o.y);
   // Containers block the feet at 28 px. Pickups require standing over them.
   if(dx>(rolling(o)?32:o.id===36?30:18)||dy>12)continue;
   if(dx+dy<dist){best=o;dist=dx+dy}
 }
 return best;
}
function braking(){return world.brake>0&&world.brake<=54}
function interact(o,x){
 p.charge=p.chain=0;p.finish=false;p.usedHit=true;
 if(o.id===RECORD){
   o.hp=0;
   if(book.discs&1<<level)return;
   book.discs|=1<<level;score+=500;
   // A collected disc stays gone on retry, so bank its bonus at the checkpoint too.
   checkpoint.score+=500;
   if(!practice)book.next=checkpoint;
   save();
   puff(o.x,o.y-63,'+500','#7affce');
   say('NOWA PŁYTA / '+records[level].title.toUpperCase(),136);
   for(const [i,hz] of [392,494,587,784].entries())tone(hz,hz,.24,.065,'triangle',i*.085);
   return
 }
 if(o.id===SWITCH){useSwitch(o);return}
 if(o.id===4){
   const w=weapons[o.weapon];
   if(o.fixed){
     world.remnants.push(o);
     tone(160,50,.2,.08,'noise');
     for(let i=-3;i<=3;i++)fx.push({kind:'piece',x:o.x,y:o.y-8,vx:i+.1,vy:-3-abs(i),t:16});
   }
   o.hp=0;p.weapon=o.weapon;p.bat=o.uses||w.uses;
   p.dir=Math.sign(o.x-p.x)||p.dir;p.pickup={x:o.x,y:o.y,tick,fixed:o.fixed};
   puff(p.x,p.y-89,w.name+' X'+p.bat);tone(350,890,.14,.12);return
 }
 if([5,6,20,21].includes(o.id)){
   const {hp:n,bonus,text}=foodReward(o.id);
   if(!n&&!bonus){puff(p.x,p.y-90,'PEŁNE HP');return}
   if(bonus)p.noise++;
   if(o.id===21)item(4,o.x,o.y,'can');
   p.hp+=n;o.hp=0;puff(o.x,o.y-80,text,'#99ff8a');tone(330,1050,.28,.082);return
 }
 useObject(o,x||Math.sign(o.x-p.x)||p.dir,true);
 if([18,22,23,27].includes(o.id))o.ready=tick+80;
}
function releaseEnemy(){
 const e=p.holding;
 p.holding=null;p.jab=0;
 if(e&&e.hp&&e.state==='held')dizzy(e,25);
}
function grapple(e,air=false){
 p.holding=e;p.grip=air?45:145;p.jab=p.jabs=p.charge=p.chain=0;
 p.finish=false;p.airGrab=air;p.dir=Math.sign(e.x-p.x)||p.dir;
 e.state='held';e.v=0;e.alt=0;e.dir=-p.dir;e.flash=0;
 p.inv=Math.max(p.inv,15);focus=e;
 rumble('grip',2);tone(135,80,.11,.08);
}
function throwEnemy(x,y){
 const e=p.holding,wrestler=p.hero.id==='tomczak',air=p.airGrab;
 const reverse=x*p.dir<0,slam=air||y!==0||wrestler;
 const name=air?(y<0?'ATOMOWA BOMBA!':'BOMBA Z LOTU!'):
   y<0?'ŁAMACZ!':y>0?(wrestler?'BOMBA!':'PRZEWRÓT!'):reverse?'SUPLES!':wrestler?'RZUT O BRUK!':'PRZEZ RAMIĘ!';
 p.dir=x||p.dir;p.holding=null;p.act='throw';p.t=19;p.inv=22;p.jab=0;
 rumble(slam?'drop':'toss',4);p.roll=y>0&&!wrestler;
 if(air)p.vz=-7;
 e.x=clamp(p.x+22*p.dir,left+22,left+410);
 if(hitEnemy(e,p.hero.toss+(air?y<0?18:12:y?6:0),p.dir,2,slam?'heavy':'finish')){
   e.domino=new Set();
   if(slam&&(air||y)){e.v=p.dir*(air||wrestler?1.3:3);e.t=air?9:16}
   throwSound(e);gain('throw');puff(p.x,p.y-98,name,p.hero.color);
 }
}
// A held foe stays attached until the player throws, escapes or takes a hit.
function holdEnemy(){
 const e=p.holding;
 if(!e.hp||e.state!=='held'){releaseEnemy();return}
 if(--p.grip<=0||press.dodge||press.star&&p.noise>=4){releaseEnemy();return}
 if(p.airGrab&&!p.z){p.airGrab=false;p.grip=85}
 if(!p.airGrab&&p.hero.id==='tomczak'){
   p.x+=axis.x*1.1;p.y+=axis.y*.8;
 }
 e.x=clamp(p.x+29*p.dir,left+22,left+410);e.y=p.y;
 if(e.flash)e.flash--;
 if(!press.hit||p.jab)return;
 const {x,y}=consume('hit');
 if(p.airGrab||x||y>0||y<0&&p.hero.id==='tomczak'){throwEnemy(x,y);return}
 const last=++p.jabs===3;
 p.jab=last?0:11;p.grip=95;
 hitEnemy(e,p.hero.jab+(last?9:0),p.dir,last?1:0);
 if(!last&&e.hp){p.holding=e;e.state='held';e.v=0}
 else{p.holding=null;p.act='upper';p.t=12;p.contact=0;gain('grip')}
}

function dizzy(e,t){
 if(boss(e.type)&&e.hp&&e.state!=='dizzy')playLine(5+e.type,2,e);
 e.state='dizzy';e.t=t;e.alt=0;e.moving=false;e.v=0}
function guarded(e,d,power){
 if(e.type===10&&objects.some(o=>o.id===28&&o.hp>0)){if(!e.deflect){puff(e.x,e.y-112,'GŁOŚNIKI!');e.deflect=60}return true}
 if(e.type===4&&selected===3&&(p.act==='heavy'||p.act==='dash'||p.finisher))return false;
 if(e.type===4&&e.dir===-d&&['walk','warn'].includes(e.state)&&power<2){
   if(p.act==='bat'&&['pipe','chain','bar'].includes(p.weapon))return false;
   if(p.act==='air'||p.act==='heavy'&&selected!==4)return false;
   if(!e.deflect){sample('clang',.26,1.2);puff(e.x,e.y-100,'TARCZA!');e.deflect=35}
   return true
 }
 if(e.alt>35&&p.act!=='air'&&power<2)return true;
 return false
}
// Floor footprints are also consumed by the animation and warning pass.
const hookRange=212,hookDepth=13,hookTip=10;
const jawSize=[28,16],diveSize=[32,16],canSize=[18,14],waveSize=[14,11],throwSize=[25,24];
const cargoSize=[60,26],awningSize=[52,30];
const echoWidth=m=>m.act==='heavy'?70:m.act==='air'?52:43;
const hammerLanes=e=>e.split?[e.ty,e.ty<202?217:185]:[e.ty];
const hookEnd=e=>clamp(e.x+e.dir*hookRange,left+6,left+W-6);
function telegraph(e,move,duration){
 world.nextAttack=tick+16;
 warnBehind(e);
 attackVoice(e);e.move=move;e.state='aim';e.t=e.windup=duration;e.tx=p.x;e.ty=p.y;e.moving=false;
 e.dir=Math.sign(e.tx-e.x)||e.dir;e.split=e.hp<e.max/2;e.returning=false;
 tone(280,200,.12,.05);
}
function hurtZone(x,y,width,dmg,depth=16,kind='enemy'){
 showArea(x,y,width,depth,kind);
 if(abs(p.x-x)<width&&abs(p.y-y)<depth)hurt(Math.sign(p.x-x)||1,dmg,false,kind)
}
function castHook(e){
 // Sweep the tip only. A dodge past the head also evades the trailing rope.
 const d=e.dir,prev=e.tip,limit=hookEnd(e);
 e.tip+=d*Math.min(14,abs(limit-prev));
 const reaches=x=>(x-prev)*d>=-hookTip&&(x-e.tip)*d<=hookTip&&(x-e.x)*d>=0&&(x-limit)*d<=0;
 const cart=objects.filter(o=>o.hp&&rolling(o)&&!o.v&&reaches(o.x)&&abs(e.ty-o.y)<hookDepth)
   .sort((a,b)=>(a.x-b.x)*d)[0];
 const inLane=reaches(p.x)&&abs(p.y-e.ty)<hookDepth&&p.hp&&p.z<20;
 if(inLane&&p.inv&&(!cart||(cart.x-p.x)*d>0))perfectDodge();
 const playerInLine=inLane&&!p.inv;
 const a=Math.max(0,(prev-e.x)*d-hookTip),b=Math.min(abs(limit-e.x),abs(e.tip-e.x)+hookTip);
 showArea(e.x+d*(a+b)/2,e.ty,(b-a)/2,hookDepth,'enemy',1);
 if(cart&&(!playerInLine||(cart.x-p.x)*d<=0)){
   e.tip=cart.x;useObject(cart,-d,true);puff(cart.x,cart.y-64,'ZACZEPIONY!');
 }else if(playerInLine){
   e.tip=p.x;hurt(-d,13,true);e.caught=p.hp>0;
 }else if(e.tip!==limit)return;
 e.state='reel';e.t=12;e.hookedAt=e.tip;
}
function reelHook(e){
 --e.t;
 const end=e.x+e.dir*Math.min(35,abs(e.hookedAt-e.x));
 e.tip=end+(e.hookedAt-end)*(e.t/12)**2;
 if(e.caught&&p.act==='hurt'){
   const x=p.x;p.x=clamp(e.tip,left+25,left+396);resolveScenery(p,x,p.y);
   if(abs(e.tip-p.x)>3)e.caught=false;
 }
 if(!e.t)dizzy(e,44)
}
function jaws(e){
 const phase=e.split,targets=[e.tx-26,e.tx+26];
 for(let i=0;i<2;i++)if(e.t===(phase&&!i?17:0)){
   const x=targets[i];
   sample('clang',.42,.88);impact(x,e.ty-15,'crash');gag('jaws',x,e.ty,16,e.dir);
   const pole=nearPole(x,19);
   const cart=objects.find(o=>o.id===12&&abs(o.x-x)<34);
   if(pole||cart){
     if(cart)smashProp(cart,4,1);
     puff(x,e.ty-63,'ZACIĘCIE!');gag('ticket',x,e.ty-65,83);dizzy(e,104);return
   }
   hurtZone(x,e.ty,jawSize[0],16,jawSize[1]);
 }
 if(!e.t){dizzy(e,phase?72:62);gag('ticket',e.x,e.y-70,59)}
}
function blast(e,y){
 sample('metal',.41,.69,'hammer',.1);
 world.bolts.push({wave:true,x:e.x+e.dir*12,y,v:e.dir*5,t:178,source:e});smash(true)
}
function copyMove(e){
 attackVoice(e);
 const tapes=world.tapes,shield=objects.some(o=>o.id===28&&o.hp>0);
 const move=world.action.at(-1)||'punch';
 const marks=shield?[move]:[world.action.at(-2)||move,move];
 marks.forEach((act,i)=>tapes.push({x:p.x,y:p.y,t:62+i*34,act,i,dir:p.dir}));
 e.state='wait';e.t=shield?92:118;
}
function imitators(){
 for(let m of world.tapes){
   if(--m.t!==0)continue;
   const e=enemies.find(a=>a.type===10&&a.hp);
   if(!e)continue;
   let speaker=objects.find(o=>o.id===28&&o.hp&&abs(o.x-m.x)<64);
   const monitor=objects.find(o=>o.id===27&&abs(o.x-m.x)<36);
   if(monitor)speaker=objects.find(o=>o.id===28&&o.hp&&(o.x-monitor.x)*monitor.dir>0);
   if(speaker){
     speaker.hp=0;leaveWreck(speaker);impact(speaker.x,167,'crash');
     e.hp-=e.max/4;score+=250;
     say(e.hp===e.max/2?'MASKA PĘKA! TERAZ BIJ DJ-A!':'DRUGI GŁOŚNIK!',95);
   }else if(!objects.some(o=>o.id===28&&o.hp)&&abs(e.x-m.x)<47)hitEnemy(e,25,m.dir,1);
   if(speaker&&monitor)fx.push({kind:'arc',x:monitor.x,y:monitor.y-24,target:speaker,t:14});
   hurtZone(m.x,m.y,echoWidth(m),m.act==='heavy'?17:13);
 }
 world.tapes=world.tapes.filter(m=>m.t>-11);
}
function advancedAI(e){
 let dx=p.x-e.x,dy=p.y-e.y,r=abs(dx),t=e.type;
 const bird=t===6||t===8;
 if(e.state==='held'||!p.hp||cam<left-35)return;
 if(e.flash)e.flash--;
 if(e.cd)e.cd--;
 if(e.deflect)e.deflect--;
 if(e.state==='dizzy'){
   if(--e.t<=0){e.state='walk';e.cd=14}return
 }
 if(e.state==='wait'){
   if(--e.t<=0)dizzy(e,61);return
 }
 if(e.state==='cast'){castHook(e);return}
 if(e.state==='reel'){reelHook(e);return}
 if(e.state==='release'){if(--e.t<=0)dizzy(e,e.rest);return}
 if(e.state==='dive'){
   e.alt=Math.max(0,e.alt-6);
   e.x=clamp(e.x+e.dir*5,left+21,left+407);
   if(!e.alt)hurtZone(e.x,e.y,diveSize[0],t===8?15:7,diveSize[1]);
   const table=objects.find(o=>[17,18,6].includes(o.id)&&o.hp&&abs(o.x-e.x)<27&&abs(o.y-e.y)<24);
   if(table&&table.id===6){table.hp=0;e.loot=true;puff(e.x,e.y-52,'NA WYNOS!')}
   if(table||--e.t<=0||e.x<=left+22||e.x>=left+406){
     if(table&&table.id===17)smashProp(table,3,e.dir);
     if(!table&&e.again){
       telegraph(e,'bird',24);e.returning=true;e.alt=29;return
     }
     dizzy(e,table?107:70);if(!e.loot){gag('chips',e.x,e.y,56,e.dir);puff(e.x,e.y-73,'FRYTKA?! BIJ!')}
   }
   return
 }
 if(e.state==='aim'){
   e.t--;
   if(t===7){
     if(e.t>36){e.tx=p.x;e.ty=p.y}
     jaws(e);return;
   }
   // Step into the locked lane while winding up instead of snapping at release.
   e.y+=clamp(e.ty-e.y,-1.8,1.8);
   if(e.t>0)return;
   if(t===3){
     sample('can',.28,1,'can',0,0,e);world.bolts.push({x:e.x+e.dir*18,y:e.ty,v:e.dir*3.35,t:120,source:e,handY:e.y});
     e.state='release';e.t=10;e.rest=21;
   }else if(t===5){
     sample('chain',.31,1.27,'hookChain',0,0,e);
     e.tip=e.x;e.caught=false;e.state='cast';castHook(e)
   }else if(bird){
     e.y=e.ty;e.state='dive';e.t=67;e.again=t===8&&e.split&&!e.returning;
   }else if(t===9){
     for(const y of hammerLanes(e))blast(e,y);
     e.state='release';e.t=13;e.rest=50;
   }
   return;
 }
 e.dir=Math.sign(dx)||e.dir;
 e.moving=false;
 if(t===10){
   if(!e.cd)copyMove(e);return
 }
 if(bird)e.alt=54+Math.sin(tick*.14)*5;
 if(!e.cd&&canAttack(e)){
   if(t===3){telegraph(e,'can',36);return}
   if(t===5&&r<=hookRange){telegraph(e,'hook',42);return}
   if(bird){
     telegraph(e,'bird',38);return
   }
   if(t===7){telegraph(e,'jaw',65);return}
   if(t===9){telegraph(e,'hammer',39);return}
 }
 let speed=bird?1.92:1.13+level*.045;
 const range=bird?126:t===3?156:t===5?112:53;
 const x=e.x,y=e.y;
 if(r>range+4||r<range-14)e.x=clamp(e.x+e.dir*(r<range?-speed:speed),left+25,left+405);
 if(abs(dy)>4)e.y+=Math.sign(dy)*.8;
 e.moving=e.x!==x||e.y!==y;
 if(e.moving)e.walk+=.17;
}
function canAttack(e){
 if(tick<world.nextAttack)return false;
 const busy=enemies.filter(f=>f!==e&&['aim','cast','reel','rush','warn','dive','swing'].includes(f.state));
 // Two close windups on top of the player are hard to read. A ranged
 // enemy can still support the attacker from the other side of the arena.
 if((e.type===0||e.type===4)&&(p.act==='hurt'||busy.some(f=>f.type===0||f.type===4)))return false;
 return busy.length<2&&(![1,5,6].includes(e.type)||!busy.some(f=>[1,5,6].includes(f.type)));
}
function projectiles(){
 for(const b of world.bolts){
   b.x+=b.v;b.t--;
   if(b.wave){
     if(!b.back&&(b.x<left+6||b.x>left+426)){b.back=true;b.v*=-1}
     hurtZone(b.x,b.y,waveSize[0],12,waveSize[1]);
     if(b.back&&abs(b.source.x-b.x)<8){if(b.source.hp)dizzy(b.source,68);b.t=0}
     continue
   }
   if(!b.friend){
     showArea(b.x,b.y,...canSize,'enemy',1);
     let table=objects.find(o=>o.id===17&&o.up&&o.hp&&abs(o.x-b.x)<19&&abs(o.y-b.y)<canSize[1]);
     const close=abs(p.x-b.x)<50&&abs(p.y-b.y)<19&&p.z<24;
     if(table||close&&(parry(Math.sign(b.v))||p.contact>=0&&p.contact<7&&(p.basic||['back','upper','lift','dash','bat','heavy'].includes(p.act)))){
       if(table){if(table.used){smashProp(table,2,1);b.t=0;continue}table.used=true}
       b.friend=true;b.v*=-1.42;smash();gag('chime',b.x,b.y-44,14);continue
     }
     if(abs(p.x-b.x)<canSize[0]&&abs(p.y-b.y)<canSize[1]&&p.z<=29){
       if(p.inv){perfectDodge();continue}
       hurt(Math.sign(b.v),8);sample('pop',.29);gag('foam',b.x,b.y-46,23,Math.sign(b.v));b.t=0
     }
   }else{
     showArea(b.x,b.y,...throwSize,'player',1);
     let target=enemies.find(e=>e.hp&&!b.hit?.has(e)&&abs(e.x-b.x)<throwSize[0]&&abs(e.y-b.y)<throwSize[1]);
     if(target){
       if(!b.weapon&&target.type===3){gag('foam',target.x,target.y-59,41,target.dir);puff(target.x,target.y-92,'PSSSS!')}
       if(b.weapon==='bottle')sample('glass',.35);
       if(hitEnemy(target,b.damage||32,Math.sign(b.v),2)){
         gain('throw');
         if(b.weapon==='fish'){puff(target.x,target.y-88,'PLASK!','#83efff');tone(440,80,.11,.14,'sine')}
       }
       if(b.hit)b.hit.add(target);else b.t=0
     }
   }
 }
 for(const b of world.bolts)if(b.weapon&&b.uses>0&&!['can','bottle'].includes(b.weapon)&&(b.t<=0||abs(b.x-left-216)>=240)){
   const x=clamp(b.x,left+25,left+396);
   item(4,x,Math.max(b.y,vanEdge(x)),b.weapon);objects.at(-1).uses=b.uses;
 }
 world.bolts=world.bolts.filter(b=>b.t>0&&abs(b.x-left-216)<240);
}
function hazards(){
 world.age++;
 if(world.age===24&&!wave&&!world.second)playLine(selected,0,p);
 if(!level&&cam>=7*W-80&&tick%240===105)sample('cat',.32,1,'roof',24);
 if(level===1)world.rail+=braking()?1.35*world.brake/54:1.35;
 if(world.finale&&!--world.finale){nextRoom();return}

 if(world.brake){
   let n=--world.brake;
   if(n===54){sample('brake',.23,1.22);rumble('brake',2);say('HAMOWANIE! TRZYMAJ A LUB SKOCZ',55);tone(730,165,.68,.058)}
   if(n<19){
     if(!held.hit&&!p.z&&p.act!=='dodge')p.x=clamp(p.x+3.1,left+22,left+398);
     for(const e of enemies)if(e.state!=='held')e.x=Math.min(left+401,e.x+2.7);
     for(let o of objects)if(o.id===12&&!o.v&&o.x<left+W)useObject(o,1,true);
   }
   if(n===1){
     item(4,left+12,218,'potato');world.spud=objects.at(-1);
     smash();say('ZIEMNIAK TEŻ JEDZIE NA GAPĘ!',82)
   }
 }
 if(world.spud?.hp){
   world.spud.x+=2.6;
   if(world.spud.x>left+442){world.spud.hp=0;say('ZIEMNIAK WYSIADŁ.',62)}
 }
 if(world.steam&&--world.steam===49){
   showArea(left+216,world.line,216,11,'trap');
   sample('blast',.4,.94);sample('hiss',.26,1.18,'jet',0,.035);
   if(abs(p.y-world.line)<11)hurt(1,7,false,'trap');
   for(const e of enemies)if(e.hp&&abs(e.y-world.line)<11){dizzy(e,90);hitEnemy(e,29,1,1)}
 }
 if(world.awning&&--world.awning===17){
   sample('splinter',.3,.8,'awning',0,0,{x:world.dropX});
   fallingImpact(world.dropX,202,awningSize,7,29,-1)
 }
 if(world.crate===57)sample('chain',.28,1.4,'chain',0,0,{x:world.crateX??left+225});
 if(world.crate&&--world.crate===35){
   const x=world.crateX??left+225;
   sample('cargo',.45,.91,'cargo',0,0,{x});sample('boom',.34,.84,'drop',0,.025,{x});
   fallingImpact(x,201,cargoSize,11,46,1)
 }
 if(world.crate===1&&!cleared&&!world.locked&&!world.walk){world.crate=210;world.crateX=null}
 projectiles();imitators();
}
function fallingImpact(x,y,[width,depth],damage,crush,d){
 hurtZone(x,y,width,damage,depth,'trap');gag('dust',x,y,16);tone(120,31,.27,.15,'sine');shake=Math.max(4,shake);
 for(const e of enemies)if(e.hp&&abs(e.x-x)<width&&abs(e.y-y)<depth)hitEnemy(e,crush,d,1)
}
