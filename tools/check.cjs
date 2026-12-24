const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const store={},noop=()=>{};
const context={frames:{},startFilm:(n,out,done)=>done(),console,assert,resetPad:noop,comic:(id,done)=>done(),concert:()=>{context.finish=true},document:{body:{},getElementById:()=>({classList:{toggle:noop}})},localStorage:{getItem:k=>store[k],setItem:(k,v)=>store[k]=v}};
const code=['sound','fight','campaign','records','guide'].map(k=>fs.readFileSync('app/src/main/assets/'+k+'.js','utf8')).join('\n');
vm.runInNewContext(code+'\nfunction showMap(cp){launch(cp)}\n('+test.toString()+')()',context);
function test(){
 for(const hero of band){
   const moves=lessons(hero);
   for(const move of moves)assert.doesNotMatch(move.buttons,/przód|tył|góra|dół/i);
   for(const [step,buttons] of Object.entries({back:'← + A',reverse:'J · ← + A',throw:'→ + A',suplex:'← + A',slam:'↓ + A',lift:'↑ + A'})){
     assert.equal(moves.find(m=>m.steps.includes(step)).buttons,buttons);
   }
 }
 // Check the actual room, approach and passage coordinates, including panel 2
 // which shares its passage list with panel 1.
 const seated=new Set();
 for(let stage=0;stage<5;stage++){
   const first=stage*3;
   const sets=[[bossPanel,props[first+2]],[startPanel[2],approaches[stage]]];
   for(let j=0;j<3;j++){
     if(j<2)sets.push([startPanel[j],props[first+j]]);
     sets.push([startPanel[j]+1,paths[first+j]])
   }
   for(const [panel,list] of sets)for(const [id,x,y] of list){
     const n=panel+Math.floor(x/W),local=x%W;
     assert(n>=0&&n<8&&y>=lanes[0]&&y<=lanes[1],'outside route '+[stage,n,id]);
     if(stage!==1)continue;
     const {windows,bays}=tramPlan[n];
     if(id===15){
       assert(windows.some(b=>b.mid===local&&b.w>=36),'seat outside a window bay '+[n,x]);
       assert.equal(y,lanes[0]);assert(!nearPole(n*W+local,22));
       assert(!seated.has(n*W+local));seated.add(n*W+local)
     }
     if(id===14)assert(bays.some(b=>b.part==='P'&&b.mid===local));
     if(id===13||id===SWITCH)assert(nearPole(n*W+local,1),'unmounted bell '+[n,x]);
     if([0,7,12,15].includes(id)){
       const width={0:24,7:25,12:29,15:17}[id];
       for(const b of bays)if('DLJ'.includes(b.part))
         assert(abs(b.mid-local)>=width+b.w/2,'blocked door or joint '+[n,id,x])
     }
   }
 }
 assert.equal(seated.size,10);
 console.log('OK: 40 panels, 10 window seats, doors, joints and mounted tram fixtures');
 const advance=n=>{for(let i=0;i<n&&mode==='play';i++)update()};
 for(let l=0;l<5;l++)for(let w=1;w<=2;w++){
   launch({level:l,wave:w-1,score:0,noise:2});
   enemies=[];objects=[];tick=60;
   startWalk('exit',startPanel[w]);
   const waiting=world.waiting,end=world.walk.end;
   left=cam=end-6;p.x=end+156;traverse();
   assert(world.walk&&!enemies.length);
   assert.equal(!!waiting,w===1);
   traverse();
   assert.equal(wave,w);assert.equal(cam,end);
   assert.equal(enemies.length,waiting?1:0);
   if(waiting)for(const key of ['x','y','type','perch','state'])assert.equal(enemies[0][key],waiting[key]);
   const group=w===1?rooms[l*3+w]:openers[l];
   const pending=world.incoming.slice();
   assert.equal(pending.length+enemies.length,group.length);
   for(const a of pending){
     if(a.style!=='drop')assert(a.from<cam-40||a.from>cam+W+40);
     if(a.type===6)assert.equal(a.style,'swoop');
     const count=enemies.length;
     for(let i=0;i<100&&(a.t>1||stun);i++)advance(1);
     assert.equal(a.t,1);
     assert.equal(enemies.length,count);assert(!world.walk&&!cleared);
     advance(1);
     const e=enemies.at(-1);
     assert.equal(enemies.length,count+1);
     assert.deepEqual([e.type,e.x,e.y],[a.type,a.x,a.y]);
   }
   assert.equal(world.incoming.length,0);
 }
 console.log('OK: 10 scrolling transitions, persistent waiting poses and staggered arrivals');
 const motor=[];
 globalThis.TourMotor={pulse:pattern=>motor.push(pattern)};
 start();rumble('tap');rumble('drop',6);rumble('land');
 assert.deepEqual(motor,['',pulses.tap.join(','),pulses.drop.join(',')]);
 book.vibration=false;rumble(null);rumble('heavy');assert.equal(motor.at(-1),'');
 book.vibration=true;delete globalThis.TourMotor;
 for(const pattern of Object.values(pulses)){
   assert.equal(pattern.length%2,0);assert(pattern.join(',').length<=96);
   pattern.forEach((v,i)=>assert(v>=0&&v<=(i%2?255:120)));
 }
 for(let l=0;l<5;l++){
   launch({level:l,wave:0,noise:4,score:0});
   objects=[];enemies=[];p.x=200;
   for(const dir of [-1,1]){
     axis.y=dir;advance(85);
     assert.equal(p.y,dir<0?181:H-10,'granica ruchu, etap '+l)
   }
 }
 start();assert.equal(enemies[1].state,'idle');
 p.x=300;advance(1);assert.equal(enemies[1].state,'rise');
 enemies=[];advance(1);assert(world.walk&&!cleared);
 axis.x=1;advance(60);assert(cam>0&&cam<2*W);
 launch({...checkpoint,second:true});advance(1);assert(world.entry&&!cleared);
 advance(44);assert.equal(enemies.length,1);assert(!cleared);
 start(2);advance(4000);assert.equal(mode,'lost');
 start();p.x=149;p.y=215;press.hit=10;advance(24);
 assert.equal(objects.find(o=>o.id===0).hp,1);assert(!objects.some(o=>o.weapon==='board'));
 press.hit=10;advance(24);
 assert(world.wrecks.some(o=>o.id===0));
 assert(objects.some(o=>o.weapon==='board'));assert(!objects.some(o=>o.id===0));
 p.x=205;held.hit=true;buffer('hit');advance(11);assert.equal(p.bat,2);held.hit=false;
 start();p.x=245;axis.x=1;advance(3);assert(p.holding);
 press.hit=10;advance(8);assert(enemies[0].thrown);
 start();p.x=287;press.hit=10;advance(9);assert(enemies[1].hp<66);
 start();p.hp=35;item(6,p.x,p.y);press.hit=10;advance(1);assert.equal(p.hp,60);
 start();press.jump=10;advance(5);press.hit=10;advance(2);assert.equal(p.act,'air');
 start();press.star=10;advance(1);
 assert.equal(p.noise,1);assert.match(notice.s,/ZMIENIAJ ATAKI/);
 gain('heavy');gain('heavy');assert.equal(p.noise,2);
 gain('throw');gain('heavy');assert.equal(p.noise,4);
 start();p.noise=4;press.star=10;advance(10);assert.equal(p.noise,0);assert(!enemies[0].hp);
 // Isolate commands from scenery, random effects and AI movement.
 const duel=(index=0,dx=35,type=0)=>{
   start(0,index);objects=[];enemies=[];p.x=200;
   enemy(type,p.x+dx,p.y);
   const e=enemies[0];e.hp=e.max=300;dizzy(e,300);
   return e
 };
 const tap=(button,x=0,y=0)=>{
   axis={x,y};buffer(button);axis={x:0,y:0};
   advance(1)
 };
 const settle=()=>{
   let n=100;
   while((p.act||stun)&&n--)advance(1);
   assert(n>0,'Action did not end');
 };
 // An actual incoming hit must meet the first six ticks of a dodge.
 for(let hero=0;hero<band.length;hero++){
   const e=duel(hero,38);
   e.state='swing';e.t=15;e.dir=-1;
   tap('dodge',1);advance(1);assert.equal(p.counter,counterTime);
   assert.equal(p.hp,p.hero.hp);advance(5);tap('hit');settle();
   assert.equal(e.hp,300-p.hero.damage[0]-counterBonus,'buffered counter '+hero);
   assert.equal(p.counter,0);assert.equal(p.dir,-1)
 }
 duel();tap('dodge');hurt(1,7,false,'trap');assert(!p.counter);
 advance(6);hurt(1,10);assert(!p.counter);
 duel();tap('dodge');hurt(1,8);advance(2);hurt(1,8);assert.equal(p.counter,counterTime-2);
 advance(12);tap('hit');settle();assert(p.counter>0,'miss should retain counter');
 advance(counterTime);assert(!p.counter);
 duel();tap('dodge');hurt(1,8);advance(23);hurt(1,8);assert(!p.counter);
 const shield=duel(0,35,4);shield.state='walk';shield.cd=18;shield.dir=-1;p.counter=counterTime;
 tap('hit');advance(5);assert.equal(shield.hp,shield.max);assert(p.counter>0,'shield should retain counter');
 duel();tap('dodge',1);world.bolts=[{x:p.x+4,y:p.y,v:-4,t:50}];projectiles();
 assert.equal(p.counter,counterTime);assert.equal(p.hp,p.hero.hp);assert.equal(world.bolts.length,1);
 // Coincident enemies at the edges must also separate. No orbit of a
 // stationary target and no shifting the start point of a committed attack.
 for(const x of [24,250,407]){
   start();objects=[];enemies=[];p.x=130;
   for(const type of [0,4,5])enemy(type,x,233);
   for(let i=0;i<60;i++)spaceCrowd();
   for(const a of enemies){
     assert(a.x>=24&&a.x<=407&&a.y<=233&&a.y>=vanEdge(a.x));
     for(const b of enemies)if(a!==b)assert(abs(a.x-b.x)>45||abs(a.y-b.y)>18,'stack at '+x);
   }
 }
 start();objects=[];enemies=[];p.x=210;
 enemy(0,250,202);enemy(4,170,202);enemy(3,355,202);
 for(const e of enemies)e.cd=0;
 advance(1);assert.deepEqual(enemies.map(e=>e.state),['warn','walk','walk']);
 advance(15);assert.equal(enemies[1].state,'walk');
 advance(1);assert.equal(enemies[1].state,'walk');assert.equal(enemies[2].state,'aim');
 // A cross-through cancels an obsolete flank, not a locked windup.
 enemies[1].flank={x:270,origin:153,y:232,until:tick+104};lineUp();assert(!enemies[1].flank);
 const lock=enemies[0];enemy(0,lock.x,lock.y);
 for(let i=0;i<16;i++)spaceCrowd();
 assert.equal(lock.x,250);assert.equal(lock.y,202);
 for(const state of ['fly','rush','held','down','rise']){
   const other=enemies.at(-1);Object.assign(other,{state,x:250,y:202});spaceCrowd();
   assert.equal(other.x,250);assert.equal(other.y,202)
 }
 start();objects=[];enemies=[];p.x=170;
 for(const type of [0,0,4])enemy(type,350,p.y,500);
 advance(158);const atRest=enemies.map(e=>[e.x,e.y]);advance(40);
 assert.deepEqual(enemies.map(e=>[e.x,e.y]),atRest,'settled formation');
 assert.equal(enemies.filter(e=>e.front).length,1);
 console.log('OK: spaced formation, staggered attacks, fixed aim and one-use counters for all heroes');
 // Every impact holds simulation time, with no additive freeze on group hits.
 for(const [kind,freeze,kick,sparks] of [['tap',2,2,3],['strong',3,3,4],['finish',5,5,6],['heavy',6,6,8],['victory',8,7,10]]){
   duel();impact(200,150,kind,-1);
   assert.equal(fx.filter(f=>f.kind==='chip').length,sparks);
   assert.equal(world.kick,-1);assert.equal(shake,kick);
   impact(200,150,'tap',1);assert.equal(stun,freeze);
   advance(freeze);assert.equal(tick,0);advance(1);assert.equal(tick,1)
 }
 {
   const e=duel();e.hp=e.max=2000;
   let total=0;
   for(let n=1;n<=20;n++){
     hitEnemy(e,1,1);
     total+=n<3?10:n<5?11:n<8?13:n<12?15:n<20?20:30;
     assert.equal(score,total);assert.equal(p.noise,n<8?1:2)
   }
   assert.equal(world.best,20);assert(fx.some(f=>f.text==='GODBITE!'));
   dizzy(e,300);advance(stun+89);assert.equal(world.hits,20);
   p.act='dodge';p.t=14;perfectDodge();advance(89);assert.equal(world.hits,20);
   advance(1);assert.equal(world.hits,0);
   hitEnemy(e,1,1);hurt(1,8);assert.equal(world.hits,0);assert.equal(world.best,20);
   world.plan=[];hitEnemy(e,3000,1);assert.equal(stun,8);assert.equal(world.triumph,6);
   advance(8);assert.equal(world.triumph,6);advance(6);assert(!world.triumph)
 }
 for(const dir of [-1,1]){
   const body=duel(0,dir*27);grapple(body);
   for(const dx of [67,101,132,147]){enemy(0,p.x+dir*dx,p.y);dizzy(enemies.at(-1),100)}
   throwEnemy(dir,0);advance(55);
   assert.deepEqual(enemies.slice(1).map(e=>e.max-e.hp),[26,18,12,0]);
   assert.equal(body.domino.size,3);assert(!body.thrown);
   assert(fx.some(f=>f.text==='DOMINO!')&&fx.some(f=>f.text==='KRĘGLE!'));
   assert.equal(score,642);
 }
 {
   const e=duel(4);level=3;p.x=80;p.dir=-1;e.x=51;
   grapple(e);tap('hit',-1);settle();
   assert(e.bounced&&e.v>0&&e.t>0);
   const hp=e.hp;
   tap('hit');settle();assert.equal(e.hp,hp-5);
   tap('hit');settle();assert.equal(e.hp,hp-8);assert.equal(e.airHits,2);
   tap('hit');settle();assert.equal(e.hp,hp-8);
   const open=duel();open.x=406;hitEnemy(open,1,1,1);ai(open);
   assert.equal(open.x,407);assert(!open.bounced);
   const pole=duel();level=1;pole.x=tramPlan[0].poles[0]-7;
   hitEnemy(pole,1,1,2);ai(pole);assert(pole.bounced&&pole.v<0);
   const carBody=duel();item(FIAT,carBody.x+85,carBody.y);
   hitEnemy(carBody,1,1,2);ai(carBody);ai(carBody);
   assert(carBody.bounced&&carBody.v<0);assert.equal(objects[0].hp,3);
   assert(pickupThreat());item(4,p.x,p.y);startHit({x:0,y:0,dir:1});assert(!p.bat);
   const airborne=duel(2);attack('heavy',31,8);advance(8);assert(airborne.launched);
   buffer('jump');advance(stun+1);tap('hit');advance(2);assert.equal(airborne.airHits,1)
 }
 {
   const e=duel();Object.assign(e,{state:'swing',t:14,dir:-1});
   const warning=[];
   for(let i=14;i>0;i--){if(secondSwing(e))warning.push(e.t);ai(e)}
   assert.deepEqual(warning,[10,9,8,7,6,5]);
   assert(!breaksBlock(e)&&breaksBlock({type:5}));
   for(const [hits,hp,hurtCount,delay] of [[0,100,0,74],[8,100,0,50],[0,70,2,96],[0,20,1,112]]){
     duel();world.second=true;world.plan=[[1,0,'right',218]];world.lastEntry=0;
     p.hp=hp;world.hits=hits;
     if(hurtCount)world.lastHurt=14;
     if(hurtCount===2)world.previousHurt=0;
     tick=delay-1;directFight();assert(!world.entry);
     tick++;directFight();assert.equal(world.entry.t,44);
     for(let i=0;i<44;i++)directFight();
     assert.equal(enemies.length,2)
   }
   duel();world.plan=[[0,0,'right',212]];world.second=true;world.lastEntry=tick;
   hitEnemy(enemies[0],500,1);assert(!world.triumph);directFight();assert(world.entry)
 }
 console.log('OK: hitstop, style, domino, wall follow-ups, warnings, reinforcement tempo and victory');
 for(const [index,count] of [4,3,5,3,6].entries()){
   const e=duel(index);
   for(let i=0;i<count;i++){
     const hp=e.hp;tap('hit');assert.equal(p.combo,i);settle();
     assert(e.hp<hp);assert.equal(!!p.chain,i<count-1)
   }
   assert.equal(e.state,'fly');
   const back=duel(index,-38);axis.x=-1;advance(3);
   tap('hit',-1);assert.equal(p.act,'back');settle();assert(back.hp<300);
   const dash=duel(index,95);tap('jump',1,1);settle();assert(dash.hp<300);
   duel(index,-60);p.dir=-1;tap('jump',-1,1);assert.equal(p.act,'dash');
   advance(3);tap('jump');advance(5);assert(p.vz>0);tap('hit');assert.equal(p.act,'air');
   const low=duel(index,5);low.state='down';low.t=65;
   tap('hit',0,1);settle();assert(low.hp<300);assert.equal(low.state,'down');
   p.x=low.x;const hp=low.hp;
   tap('hit');settle();tap('hit');settle();assert.equal(low.hp,hp-2*p.hero.jab);
   tap('hit',0,-1);assert.equal(p.holding,low);
   tap('hit');advance(14);assert.equal(p.holding,low);
   tap('hit',-1);assert(low.thrown&&low.v<0);
   const star=duel(index);p.noise=4;tap('star');settle();
   assert.equal(p.noise,0);assert(star.hp<300);
 }
 let foe=duel(0,170);
 tap('hit');settle();assert.equal(p.chain,0);
 foe.x=p.x+40;tap('hit');assert.equal(p.combo,0);settle();
 foe.x=p.x+160;tap('hit');settle();assert.equal(p.chain,0);
 foe=duel(0,45,4);foe.state='walk';tap('hit');settle();assert.equal(p.chain,0);
 duel();held.hit=true;tap('hit');advance(32);assert.equal(p.combo,0);
 held.hit=false;advance(1);assert.equal(p.act,'heavy');
 duel();tap('jump',-1,1);assert(p.vz>0);advance(7);tap('hit',0,1);
 assert.equal(p.airMove,'dive');assert(p.vz<0);
 foe=duel(0,-40);tap('jump');advance(7);tap('hit',-1);advance(3);assert(foe.hp<300);
 foe=duel(3,30);axis.x=1;advance(6);assert(p.holding&&p.x>205);
 tap('hit',0,-1);assert(foe.thrown);assert.equal(foe.hp,250);
 for(const y of [0,-1]){
   foe=duel(3,45);axis.x=1;buffer('jump');advance(12);assert(p.airGrab&&p.holding===foe);
   tap('hit',0,y);assert(foe.thrown);assert.equal(foe.hp,y?238:244)
 }
 duel(0,120);p.x=270;p.y=181;tap('jump',0,-1);advance(5);tap('jump');
 assert(p.rebound&&p.airMove==='wall');assert(p.y>181);
 duel(0,120);p.x=175;p.y=181;tap('jump',0,-1);advance(5);tap('jump');assert(!p.rebound);
 duel(0,120);p.x=396;tap('jump',1);advance(5);tap('jump');assert(!p.rebound);
 duel(0,120);level=3;p.x=25;tap('jump',-1);advance(5);tap('jump');assert(p.rebound&&p.dir===1);
 console.log('OK: hit confirms, combos, dash, jumps, walls, knockdowns, grapples and specials');
 // Lock the aim, then cross behind, dodge, jump, change lanes or obstruct the chain.
 for(const d of [-1,1])for(const action of ['hit','behind','far','lane','jump','dodge','cart','cancel']){
   const hook=duel(0,-d*112,5);
   hook.x=d===1?101:331;hook.y=p.y;hook.dir=d;
   p.x=hook.x+d*176;
   telegraph(hook,'hook',2);advancedAI(hook);advancedAI(hook);
   assert.equal(hook.state,'cast');assert.equal(p.hp,p.hero.hp);
   if(action==='behind')p.x=hook.x-d*25;
   if(action==='far')p.x=hook.x+d*(hookRange+1);
   if(action==='lane')p.y+=hookDepth;
   if(action==='jump')p.z=20;
   if(action==='dodge')p.inv=30;
   if(action==='cart')item(12,hook.x+d*95,p.y);
   if(action==='cancel')hitEnemy(hook,1,d);
   for(let j=0;j<20&&hook.state==='cast';j++)advancedAI(hook);
   assert.equal(p.hp,p.hero.hp-(action==='hit'?13:0),action);
   if(action==='cart')assert.equal(objects[0].v,-d*7);
   if(action==='hit'){
     assert.equal(hook.tip,p.x);
     for(let j=0;j<12;j++)advancedAI(hook);
     assert.equal(p.x,hook.x+d*35);
   }
 }
 for(const type of [0,1,2,4]){
   for(const outside of [false,true]){
     const e=duel(0,40,type);e.state='swing';e.t=14;
     p.x=e.x-meleeReach(e)+(outside?0:1);
     ai(e,0);assert.equal(p.hp===p.hero.hp,outside);
   }
 }
 for(const dy of [0,14]){
   const e=duel(0,133,3);telegraph(e,'can',1);advancedAI(e);
   const bolt=world.bolts[0];
   item(17,bolt.x,bolt.y+dy);objects[0].up=true;projectiles();
   assert.equal(!!bolt.friend,!dy)
 }
 const king=duel(0,180,8);
 Object.assign(king,{state:'dive',alt:0,dir:1,x:405,t:1,again:true});
 advancedAI(king);assert.equal(king.state,'aim');assert.equal(king.dir,-1);
 assert.equal(king.ty,p.y);assert(king.returning);
 const hammer=duel(0,130,9);
 hammer.hp=80;telegraph(hammer,'hammer',1);
 const lanesAtAim=hammerLanes(hammer);advancedAI(hammer);
 assert.deepEqual(world.bolts.map(b=>b.y),lanesAtAim);
 for(let i=0;i<70;i++)projectiles();
 assert(world.bolts.every(b=>b.back&&b.v>0));
 for(const act of ['heavy','air','punch']){
   duel();p.x=200;
   const m={x:p.x,y:p.y,t:1,act};m.x+=echoWidth(m);
   enemy(10,350,195);world.tapes=[m];imitators();assert.equal(p.hp,p.hero.hp);
   m.x--;m.t=1;imitators();assert(p.hp<p.hero.hp)
 }
 console.log('OK: melee endpoints, moving hook, carts, cans, return dive, split wave and DJ echo');
 const enter=(level,wave=0)=>launch({level,wave,score:740,noise:3});
 const prop=id=>objects.find(o=>o.id===id);
 for(const id of Object.keys(durability).map(Number)){
   enter(0);objects=[];item(id,200,200);
   const o=prop(id);
   hitProps(o,3,1);
   assert(o.hp>0&&o.hp<durability[id], 'damage stage '+id);
   hitProps(o,3,1);
   assert.equal(o.hp,0);assert.equal(world.wrecks.length,1);
   const points=score;
   smashProp(o,3,1);
   assert.equal(score,points);assert.equal(world.wrecks.length,1)
 }
 launch({level:0,wave:2,headliner:true,score:740,noise:3});assert(!prop(36),'No gate on the station kiosk');
 for(const [stage,room,dir] of [[0,2,1],[4,0,-1]]){
   if(room===2){launch({level:stage,wave:room,headliner:true,score:740,noise:3});advance(112)}else enter(stage,room);
   const car=prop(FIAT);
   objects=[car];enemies=[];world.plan=[];world.headliner=null;p.dir=dir;p.y=car.y;p.x=car.x-dir*65;
   resolveScenery(p,p.x-dir,p.y);
   assert.equal((car.x-p.x)*dir,66);
   for(let hp=5;hp>=0;hp--){
     tap('hit');settle();assert.equal(car.hp,hp)
   }
   assert(!prop(FIAT));assert.equal(world.wrecks[0].id,FIAT);
   axis.x=dir;advance(75);assert((p.x-car.x)*dir>0)
 }
 console.log('OK: damaged props, Fiat collisions, both bumpers and passable wrecks');
 enter(0);p.x=123;p.y=185;
 for(let n=0;n<3;n++)tap('hit');
 assert.equal(world.buttons,3);
 const gate=prop(36);p.x=gate.x;p.y=gate.y;
 enemies=[];objects=[gate];
 for(const x of [130,220,350]){enemy(0,x,192);dizzy(enemies.at(-1),200)}
 const hp=p.hp;tap('hit');
 assert(!prop(36));assert.equal(enemies[0].hp,14);assert.equal(enemies[1].hp,14);
 assert.equal(enemies[2].hp,46);assert.equal(enemies[0].state,'dizzy');
 useObject(gate,1,true);advance(64);
 assert.equal(p.hp,hp);assert.equal(enemies[0].hp,14);assert(!prop(36));
 duel();item(4,p.x+35,p.y);tap('hit');assert.equal(p.act,'punch');assert(!p.bat);
 settle();assert.equal(world.boxes.length,0);
 duel();item(4,p.x,p.y);tap('hit');assert.equal(p.act,'punch');settle();
 tap('hit');assert.equal(p.combo,1);assert(!p.bat);
 duel();item(4,p.x,p.y);held.hit=true;tap('hit');advance(9);assert(!p.bat);
 advance(1);assert.equal(p.bat,2);held.hit=false;advance(1);
 const chargeThrow=dir=>{
   held.hit=true;tap('hit',dir);advance(26);
   assert.equal(p.weaponPress.time,27);assert(p.bat);assert(!p.act);
   held.hit=false;advance(1)
 };
 chargeThrow(1);assert(!p.bat);assert(world.bolts.some(b=>b.friend&&b.v>0));
 duel();item(6,p.x,p.y);tap('hit');assert.equal(p.act,'punch');
 duel();book.hitboxes=true;tap('hit');advance(4);
 assert(world.boxes.some(b=>b.kind==='player'&&b.x+b.halfWidth===p.x+p.hero.reach));
 book.hitboxes=false;settle();assert(!world.boxes.length);
 duel(0,65);item(4,p.x,p.y,'bottle');held.hit=true;tap('hit');advance(30);
 assert.equal(p.bat,1);held.hit=false;advance(1);assert(!p.act);
 held.hit=true;tap('hit',1,-1);advance(25);held.hit=false;advance(1);
 assert.equal(p.act,'bat');assert.equal(world.bolts.length,0);advance(8);assert(!p.bat);
 duel(0,120);item(4,p.x,p.y,'bottle');tap('hit');chargeThrow(0);
 assert.equal(world.bolts[0].weapon,'bottle');
 duel(0,120);item(4,p.x,p.y,'bottle');tap('hit');held.hit=true;tap('hit');advance(29);
 setMode('paused');setMode('play');advance(1);assert.equal(p.bat,1);assert(!p.act);assert(!world.bolts.length);
 enter(3);const valve=prop(22);useObject(valve,1,true);assert.equal(world.line,185);
 assert(world.steam);useObject(valve,1,true);assert.equal(world.line,215);
 const pipes=objects.filter(o=>o.id===23);
 useObject(pipes[0],1);assert.equal(world.pipes,1);useObject(pipes[0],1);
 assert(world.note);assert.equal(objects.filter(o=>o.weapon==='pipe').length,1);
 useObject(pipes[1],1);useObject(pipes[2],1);assert.equal(world.pipes,3);
 duel(0,120);item(20,p.x,p.y);assert.equal(objectAction(objectTarget()),'BARSZCZ / HAŁAS +1');tap('hit');assert.equal(p.noise,2);
 assert(fx.some(f=>f.text==='HAŁAS +1'));
 console.log('OK: contextual attack, weapon throw, one-shot gate and hitboxes');
 duel();p.hp=30;item(6,p.x,p.y);held.hit=true;tap('hit');advance(3);held.hit=false;
 advance(1);assert.equal(p.act,'punch');assert.equal(p.hp,30);
 duel(0,120);item(4,p.x,p.y);tap('hit',0,1);assert.equal(p.act,'low');assert(!p.bat);
 duel();item(4,p.x,p.y);held.hit=true;tap('hit');tap('dodge');advance(20);assert(!p.bat);
 duel();item(4,p.x,p.y);held.hit=true;tap('hit');advance(7);setMode('paused');setMode('play');
 advance(10);assert(!p.bat&&!p.act);
 // Exercise real placements, including the offset of later rooms.
 for(const [stage,room,kind] of [[0,0,'gutter'],[0,0,'stone'],[2,0,'tree'],[3,1,'wrench'],[4,0,'fish'],[4,0,'buoy'],[4,1,'cymbal']]){
   enter(stage,room);
   const o=objects.find(o=>o.weapon===kind),w=weapons[kind];
   p.x=o.x;p.y=o.y;enemies=[];
   const dir=p.x-left>216?-1:1;
   enemy(0,p.x+dir*80,p.y);dizzy(enemies[0],160);
   assert.equal(objectTarget(),o);tap('hit');
   assert.equal(p.weapon,kind);assert.equal(p.bat,w.uses);
   assert.equal(world.remnants.includes(o),!!o.fixed);
   // Keep the second target clear of the first opponent's knockback.
   if(kind==='cymbal'){enemy(0,p.x+dir*150,p.y-23);dizzy(enemies[1],160)}
   // Holding takes priority over a nearby interaction.
   item(13,p.x,p.y);chargeThrow(dir);
   assert(!p.bat);assert.equal(world.bolts[0].weapon,kind);
   advance(40);
   for(const e of enemies)assert.equal(e.hp,e.max-w.damage,kind);
   const loose=objects.find(a=>a.weapon===kind);
   if(w.uses===1)assert(!loose);
   else{assert.equal(loose.uses,w.uses-1);assert(!loose.fixed)}
 }
 for(const id of [BIKE,BIN]){
   enter(0);const o=prop(id);objects=[o];enemies=[];
   p.x=o.x-28;p.y=o.y;enemy(0,o.x-100,o.y);dizzy(enemies[0],120);
   tap('hit',-1);assert(o.v<0);advance(20);
   assert.equal(enemies[0].hp,7);advance(65);
   assert(!prop(id));if(id===BIN)assert(objects.some(a=>a.weapon==='can'))
 }
 enter(1,1);world.brake=2;advance(12);
 settle();p.x=world.spud.x;p.y=world.spud.y;
 assert.equal(objectTarget(),world.spud);tap('hit');
 assert.equal(p.weapon,'potato');assert(!world.spud.hp);
 console.log('OK: uprooting, throws, durability, rolling props, cymbal and tram potato');
 enter(1);useObject(prop(13),1,true);
 world.brake=16;held.hit=true;const x=p.x;advance(15);assert.equal(p.x,x);
 enter(1);world.brake=16;advance(14);assert(p.x>x);
 function enterBoss(stage){
   enter(stage,2);
   assert(world.headliner);
   enemies=[];world.plan=[];advance(1);assert.equal(world.walk.kind,'boss');
   axis.x=1;advance(310);assert(cam>5*W);
   launch({...checkpoint,headliner:true});
   assert.equal(world.intro,112);
   const hp=p.hp;advance(112);assert.equal(p.hp,hp);assert.equal(world.intro,0);
   launch(checkpoint);assert.equal(world.intro,112);advance(112);
 }
 enterBoss(1);hitEnemy(enemies[0],10000,1,3);useObject(prop(16),1,true);
 enterBoss(2);
 const cafeBoss=enemies[0],tables=objects.filter(o=>o.id===17);
 const positions=tables.map(o=>o.x);
 assert.equal(tables.length,2);
 cafeBoss.hp=cafeBoss.max*.4;cafeBoss.cd=0;advancedAI(cafeBoss);
 assert.equal(cafeBoss.state,'aim');
 assert.deepEqual(tables.map(o=>o.x),positions,'wind-up must not move tables');
 useObject(tables[0],1,true);assert(tables[0].v>0);
 enter(2,1);useObject(prop(33),1,true);smashProp(prop(17),3,1);
 enter(3);for(const pipe of objects.filter(o=>o.id===23))useObject(pipe,1);
 enter(4);smashProp(prop(30),4,1);
 enter(4,1);useObject(prop(27),1);
 assert.equal(book.stamps,31);assert.equal(book.discs,0);
 const cp=JSON.parse(localStorage.getItem(saveKey)).next;
 score=0;p.noise=0;launch(cp);
 assert.equal(wave,1);assert.equal(level,4);assert.equal(score,740);assert.equal(p.noise,3);
 enterBoss(4);const dj=enemies[0];hitEnemy(dj,200,1,3);assert.equal(dj.hp,dj.max);
 for(const box of objects.filter(o=>o.id===28)){world.tapes.push({t:1,x:box.x,y:box.y});imitators()}
 assert.equal(dj.hp,dj.max/2);
 for(let n=0;n<15;n++){
   enter(Math.floor(n/3),n%3);
   enemies=[];advance(1);const control=prop(SWITCH);
   assert(control);p.x=control.x;p.y=control.y;left=cam=p.x-100;
   assert.equal(objectTarget(),control);interact(control,1);
   assert(!control.hp);
   if(level===0||level===4)assert(!objects.some(o=>o.barrier&&o.hp));
   if(level===4){
     assert.equal(world.crate,0);
     assert(objects.some(o=>o.weapon==='chain'&&o.hp));
     assert(fx.some(f=>f.name==='hoist'))
   }
   if(level===1)assert(world.locked);
   if(level===2)assert.equal(p.noise,4);
   if(level===3)assert(world.ventOff);
 }
 console.log('OK: all 15 passage controls');
 assert.equal(records.length,5);
 for(let l=0;l<5;l++){
   const ix=l*3;
   const {links,cover}=records[l];
   assert(/^https:\/\/open\.spotify\.com\/album\/[a-zA-Z0-9]{22}$/.test(links.Spotify));
   assert.equal(links.Bandcamp,'https://godbite.bandcamp.com/album/'+cover);
   const video=[undefined,'j8-BAucyfOA','thmmYZBgWyI','YN1np0QDVSE','y5Bw0fB5nU8'][l];
   const list=[1,2].includes(l)?'PLApLnRxRWEkpiqacnkRwS5Nb-4Ii8PTtm':l===3?'PLApLnRxRWEko7BaZJPDbWdZ6A10CEW-ti':null;
   assert.equal(links.YouTube,video && 'https://www.youtube.com/watch?v='+video+(list?'&list='+list:''));
   assert.equal(links['Original Experience'],l===1?'https://godbite-band.github.io/the-aristocrats/':undefined);
   const walk=paths[ix].some(o=>o[0]===RECORD);
   enter(l,walk?0:1);
   if(walk)startWalk('path',endPanel[wave]);
   const disc=prop(RECORD);
   const before=score;
   p.x=disc.x;p.y=disc.y;assert.equal(objectTarget(),disc);
   held.hit=true;tap('hit');advance(10);held.hit=false;assert.equal(score,before+500);
   assert(book.discs&1<<l);assert.equal(disc.hp,0);assert.equal(checkpoint.score,before+500);
   interact(disc,1);assert.equal(score,before+500);
   enter(l,walk?0:1);if(walk)startWalk('path',endPanel[wave]);
   assert(!objects.some(o=>o.id===RECORD))
 }
 assert.equal(JSON.parse(localStorage.getItem(saveKey)).discs,31);
 for(let l=0;l<5;l++)for(let w=0;w<2;w++){
   enter(l,w);
   const e=enemies.find(f=>f.perch);
   assert(e&&[0,1,3,4].includes(e.type));
   for(let j=0;j<320;j++)ai(e,1);
   assert.equal(e.state,'idle');p.x=e.x-75;ai(e,1);
   assert.equal(e.state,'rise');
   for(let j=0;j<25;j++)ai(e,1);
   assert.equal(e.state,'walk')
 }
 console.log('OK: 5 stickers, 5 persistent records, 10 rest cues, resume, brakes, DJ shields');
 for(let index=0;index<5;index++){
   globalThis.finish=false;selected=index;
   launch({level:0,wave:0,noise:1,score:0});
   let panels=new Set(),rooms=new Set(),fail=0,stuck=0,last=-1,log=[];
   for(let i=0;i<100000&&!globalThis.finish;i++){
     if(mode==='lost'){
       ++fail;stuck=0;launch(checkpoint);
       if(fail>15)break;
     }
     panels.add(level*8+Math.floor(cam/W));
     const id=level*3+wave;
     if(id!==last){last=id;stuck=0;rooms.add(id);log.push(id)}
     if(++stuck>7500)break;
     const near=(a,b)=>abs(p.x-a.x)-abs(p.x-b.x);
     let e=enemies.filter(e=>e.hp).sort(near)[0];
     let target=e||objects.find(o=>o.id===11||o.id===29)||{x:left+500,y:201};
     if(id===14&&e?.type===10&&objects.some(o=>o.id===28&&o.hp))target=objects.find(o=>o.id===28&&o.hp);

     if(world.walk){
       const obstacle=objects.find(o=>o.hp&&(o.barrier||[0,2,7,BIN,FIAT].includes(o.id))&&o.x>=p.x&&o.x-p.x<99);
       if(obstacle)target={x:left+500,y:obstacle.y>201?182:223}
     }
     const dx=target.x-p.x,dy=target.y-p.y;
     let gap=target.type!=null?32:target.id===29?24:6;
     axis={x:abs(dx)>gap?Math.sign(dx):0,y:abs(dy)>4?Math.sign(dy):0};
     const attacking=(target.type!=null||target.id===29)&&abs(dx)<p.hero.reach;
     if(target.id===29&&abs(dx)<9)axis.x=dx>=0?-1:1;
     if(e&&e.type===4&&!p.holding&&!p.bat)axis.x=Math.sign(dx);
     else if(attacking&&!p.act&&!p.jab&&abs(dy)<20){
       if(!p.holding)axis={x:0,y:0};
       buffer('hit');
     }
     if(e&&e.alt>30&&abs(dx)<60&&!p.z&&!p.act)press.jump=10;
     if(e&&e.state==='aim'&&e.t===19)press.jump=10;
     // On a retry save the special until the King lands after his dive.
     if(p.noise===4&&e&&abs(dx)<135&&(!fail||e.type!==8||e.state==='dizzy'))press.star=10;
     update();
   }
   console.log(band[index].id,'arenas',rooms.size,'retries',fail,mode,score,globalThis.finish);
   if(!globalThis.finish)console.log(level,wave,Math.round(p.x-left),p.y,enemies.map(e=>[e.type,e.hp,e.state,Math.round(e.x-left),Math.round(e.y)]),objects.map(o=>[o.id,Math.round(o.x-left),o.hp]));
   assert.equal(globalThis.finish,true);assert.equal(rooms.size,15);assert.equal(panels.size,40)
 }
}
