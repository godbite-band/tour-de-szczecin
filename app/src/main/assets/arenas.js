'use strict';
function plate(name,x=0,y=0,w=W,h=H){c.drawImage(art[name],Math.floor(x),Math.floor(y),w,h)}
function tramPart(sx,sy,sw,sh,x,y,w,h,mirror=false){
 c.save();c.translate(x+(mirror?w:0),y);if(mirror)c.scale(-1,1);
 c.drawImage(art.tram,sx,sy,sw,sh,0,0,w,h);c.restore()
}
function bellows(x){
 // Recessed rubber folds below a continuous overhead rail.
 rect(x,53,72,141,'#201e2a');
 for(let i=0;i<9;i++){
   const u=x+8*i;
   rect(u+1,60,6,131,'#3f3742');rect(u+1,61,2,130,'#645767');
   rect(u+4,62,1,128,'#302b3b');
   rect(u,55,7,5,'#514553');rect(u,186,6,4,'#27202b');
 }
 for(const dx of [0,66])tramPart(29,93,12,244,x+dx,53,6,141);
 tramPart(213,40,67,10,x,137,72,5);
 tramPart(161,307,80,29,x,182,72,12);
}
function drivingCab(x){
 tramPart(307,93,186,143,x,53,108,82);
 // Steel kick plate, padded dash, the same enamel and screws as the door.
 tramPart(312,307,168,30,x,161,108,33);
 for(let i=0;i<3;i++)tramPart(684,247,56,86,x+36*i,121,36,49);
 tramPart(309,285,182,21,x,118,108,12);
 for(const dx of [0,100])tramPart(26,94,15,244,x+dx,53,8,141);
 tramPart(71,55,44,43,x+9,60,21,20);
 for(const dx of [16,49]){
   c.save();c.beginPath();c.arc(x+dx+10,134,10,0,Math.PI*2);c.clip();
   c.drawImage(art.boiler,466,67,51,51,x+dx,124,20,20);c.restore();
   for(let i=0;i<3;i++){
     rect(x+dx+i*7,149,6,6,ink);rect(x+dx+1+i*7,150,4,3,['#84e65c',gold,'#c0492c'][i])
   }
 }
 tramPart(27,235,13,74,x+80,106,6,36);
 tramPart(112,189,19,30,x+77,102,12,16)
}
function carriage(n){
 const {bays,poles}=tramPlan[n];
 for(const {part,x,w,sx,sw,mid} of bays){
   if(part==='J')bellows(x);
   else if(part==='K')drivingCab(x);
   else if(part==='G'){
     tramPart(678,236,74,99,x,53,w,70);
     tramPart(678,236,74,99,x,123,w,71);
     tramPart(79,50,37,48,x+7,70,21,28);
   }else{
     tramPart(sx,93,sw,244,x,53,w,141,part==='L');
     if(part==='P'&&world.wrecks.some(o=>o.id===14&&o.x===n*W+mid)){
       tramPart(681,236,48,19,x+1,60,34,65);
       for(const dx of [-12,11])rect(mid+dx,65,2,2,ink)
     }
     // Remove the printed cushion too when the centre seat has been torn out.
     if(world.wrecks.some(o=>o.id===15&&o.x===n*W+mid)){
       rect(mid-17,136,35,41,'#382632');
       rect(mid-16,138,33,36,'#6d403c');
       for(const dx of [-12,11]){
         rect(mid+dx,142,3,31,'#412f34');rect(mid+dx,142,2,2,'#d7ad85')
       }
     }
   }
 }
 tramPart(117,0,547,96,0,0,W,55);
 tramLife(n,tick);
 for(const u of poles)tramPart(26,39,15,303,u-4,22,8,173);
 if(n===6){
   // Luggage shelf on the bulkhead, clear of the seat backs.
   tramPart(201,301,60,7,106,82,140,5);
   prop(7,146,82,32);prop(7,178,82,30)
 }
}
function windowScene(){
 const brake=braking();
 const view=Math.floor(world.rail+cam*.43);
 for(let i=Math.floor(view/W);i<=Math.floor(view/W)+1;i++){
   c.save();c.translate(i*W-view+(i%2?W:0),0);if(i%2)c.scale(-1,1);
   plate('avenue',0,-9,W,196);c.restore()
 }
 for(let j=0;j<3;j++)rect(460-(Math.floor(world.rail*3)+cam+j*188)%550,0,4,162,'#36243a');
 for(let n=Math.floor(cam/W);n<=Math.min(7,Math.floor((cam+W-1)/W));n++){
   c.save();c.translate(n*W-cam,0);
   tramPart(0,342,756,83,0,pavementY-2,W,H-pavementY+2,!!(n%2));
   // The lowest pole ends at 195 in the original carriage.
   c.translate(0,pavementY-195);
   carriage(n);c.restore()
 }
 if(brake)for(let j=0;j<7;j++)label('>>',28+j*63,226,2,gold)
}
// Source coordinates throughout are in the original plates' native pixels.
// Standing height, paving and light are shared for the entire district.
const districts=[
 ['bg','yard','street'],null,['pub','walk','fries'],['vault','cellar','boiler'],['quay','dock','live']
];
const horizons={bg:355,street:334,pub:305,fries:304,vault:307,boiler:307,quay:298,live:290};
const skyline={yard:[320,304,323],walk:[324,313,306],cellar:[319,298,291],dock:[325,298,296]};
const pavementY=lanes[0]-4;
function piece(k,sx,sy,sw,sh,x,y,w,h,flip=false){
 if(x+w<cam||x>cam+W)return;
 const img=typeof k==='string'?art[k]:k;
 c.save();c.translate(x+(flip?w:0),y);if(flip)c.scale(-1,1);
 c.drawImage(img,sx,sy,sw,sh,0,0,w,h);c.restore()
}
function facade(k,x,w,sx=0,sw=art[k].width,flip=false){
 piece(k,sx,0,sw,horizons[k],x,0,w,pavementY+1,flip)
}
function vista(row,x,end,u=0,v=500){
 const source=districts[level][1];
 piece(source,u*2.508,418*row+4,(v-u)*2.508,skyline[source][row]-4,x,0,end-x,pavementY+1)
}
function cutout(k,x,y,points,flip=false,scale=1){
 const s=scale*.57;
 c.save();c.translate(x,y);c.scale(flip?-s:s,s);
 c.beginPath();
 for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
 c.closePath();c.clip();c.drawImage(art[k],0,0);c.restore()
}
// Silhouettes along the old street: branches, the kiosk and flowering ivy.
function chestnut(x,flip=false){
 if(x<cam-240||x>cam+W+240)return;
 cutout('street',x,0,[0,0,288,0,263,18,207,21,192,43,171,35,144,72,105,66,79,111,41,134,30,179,29,281,55,322,0,324],flip,.98)
}
function vine(x){
 if(x<cam-100||x>cam+W+90)return;
 cutout('pub',x-258,0,[375,0,487,0,469,37,506,46,484,119,515,131,522,185,481,183,473,299,450,305,442,207,426,161,402,149,423,97,399,59,360,61,391,33])
}
function niebuszewo(){
 facade('bg',0,W);
 vista(0,W,1140,0,393);
 vista(0,1140,1350,385,500);
 vista(1,1350,2070);
 vista(2,2070,7*W);
 facade('street',7*W,W);
 chestnut(W-3);chestnut(W+3,true);
 chestnut(1353,true);chestnut(1347);
 // The service stair and rails run behind the original station kiosk.
 chestnut(2073,true);chestnut(2067);
 cutout('street',1998,0,[26,321,25,174,90,165,175,182,178,224,174,321],false,.96);
 chestnut(7*W+5,true);
 for(const x of [1140,2492]){
   if(x<cam-50||x>cam+W+50)continue;
   cutout('street',x-126,0,[228,0,249,0,249,217,259,220,254,265,261,321,215,321,222,266,217,218,228,215],false,.94)
 }
}
function promenade(){
 facade('pub',0,W);
 vista(0,W,1228);
 facade('pub',1228,238,342,414);
 vista(1,1466,2180,0,486);
 vista(2,2180,2900);
 facade('fries',2900,124,104,219);
 facade('fries',7*W,W);
 vine(W);vine(1228);vine(1466);vine(2900);
 chestnut(2183,true);
 // Lamps continue from the pub, including over the fountain.
 const start=Math.max(436,Math.floor((cam-436)/216)*216+436);
 for(let x=start;x<Math.min(3024,cam+W+110);x+=4){
   const y=13+Math.sin((x-436)*Math.PI/108)*8;
   rect(x,y,5,1.5,ink);
   if((x-436)%24===0){
     const lit=(Math.floor(tick/14)+(x-436)/24)%8<2;
     rect(x,y+1,3,4,ink);rect(x,y+3,3,3,lit?cream:gold);rect(x+1,y+3,1,2,cream);
     if(lit)oval(x+1,y+4,5,5,'#ffdc733b')
   }
 }
}
function shelter(){
 facade('vault',0,W);
 vista(0,W,1256);
 facade('vault',1256,192,0,332);
 vista(1,1448,2170);
 vista(2,2170,7*W);
 facade('boiler',7*W,W);
 for(const x of [W,1256,1448,2170,7*W]){
   if(x<cam-100||x>cam+W+100)continue;
   // Paired riveted arches and their curved overhead brackets.
   for(const d of [-1,1])cutout('boiler',x,0,[0,0,170,0,170,14,125,18,74,45,47,83,43,128,35,132,35,286,50,290,50,312,0,312],d<0)
 }
 // Connect the overhead steel beam across the warehouse.
 for(let x=1448;x<2170;x+=180)piece('boiler',182,0,273,15,x,0,Math.min(180,2170-x),8)
}
function harbour(){
 facade('quay',0,W);
 vista(0,W,1296);
 vista(1,1296,2220);
 vista(2,2220,3024);
 facade('live',7*W,W);
 // Keep one waterline with the original reflections and mooring chains.
 for(let j=1;j<=4;j++){
   const x=j*W;
   if(x>=2220)break;
   piece('quay',0,221,756,78,x,131,W,47,!!(j%2))
 }
 piece('quay',0,221,105,78,2160,131,60,47);
 for(const x of [W,1296,2220,3024]){
   if(x<cam-125||x>cam+W+125)continue;
   if(x<2000){
     // The old tower cranes sit in front of the distant harbour.
     cutout('quay',x-92,0,[92,224,118,148,104,144,107,94,136,82,163,58,224,0,252,0,167,90,186,96,189,144,177,154,219,224]);
   }else{
     piece('live',0,0,48,304,x-14,0,28,181);
     piece('live',66,0,240,26,x,0,123,14);
     piece('live',66,0,240,26,x-123,0,123,14,true)
   }
 }
}
function paving(){
 const [from,,to]=districts[level];
 for(let n=Math.floor(cam/W);n<=Math.min(7,Math.floor((cam+W-1)/W));n++){
   const k=!level?'street':level===4&&n>=5?to:from;
   const y=horizons[k]+(k==='live'?20:0),w=art[k].width;
   // Use the centre paving run. Avoid the wheels and truss feet in the plates.
   piece(k,0,y,w,art[k].height-y,n*W,pavementY,W,H-pavementY,false)
 }
 if(!level&&cam<130){
   // The front tyre and bumper project into the playable lane.
   c.save();c.beginPath();c.moveTo(0,177);c.lineTo(99,177);c.lineTo(99,181);
   c.lineTo(37,185);c.lineTo(26,208);c.lineTo(0,211);c.closePath();c.clip();
   c.drawImage(art.bg,0,355,864,131,0,177,W,66);c.restore()
 }
 if(level===4&&cam>4*W-52&&cam<6*W){
   // The wooden stage starts with a metal access ramp.
   c.save();c.translate(5*W+59,177);c.transform(1,0,-.55,1,0,0);
   c.drawImage(art.quay,510,298,240,127,-120,0,120,66);
   c.drawImage(art.live,90,322,142,103,0,0,78,66);
   c.drawImage(art.live,0,128,26,109,-8,0,16,66);
   c.restore()
 }
}
function routeBackground(){
 if(level===1){windowScene();return}

 c.save();c.translate(-cam,0);
 [niebuszewo,null,promenade,shelter,harbour][level]();
 paving();
 for(let n=Math.floor(cam/W);n<=Math.min(7,Math.floor((cam+W-1)/W));n++){
   c.save();c.translate(n*W,0);
   streetLife[level](n,tick);c.restore()
 }
 c.restore();
 if(level===3){
   for(const x of [-cam,(bossPanel+1)*W-15-cam]){
     rect(x,0,15,229,ink);
     for(let j=0;j<19;j++)rect(x+1,j*12,13,11,j%3?'#793a30':'#64302d')
   }
 }
}
function gear(id,x,y,w){
 sprite('gear',id-12,x,y,w||[58,22,35,39,28,47,63,12,15,20,29,30,30,45,12,47,48,38,53,22,20,21,54,60,44][id-12])
}
function drawFixture(a){
 const {x,y,weapon,hp}=a;
 if(weapon==='tree'){
   shadow(x,y,28);
   if(hp)sprite('scenery',3,x,y-9,48);
   sprite('scenery',11,x,y,29);
 }else if(weapon==='gutter'){
   const top=y-47;
   rect(x-8,top,12,48,'#543241');
   rect(x-6,top,9,47,level?'#ab5750':'#b57659');
   if(hp)sprite('scenery',7,x,y,22);
   else rect(x-8,top,12,3,ink);
   const dx=x+(hp?8:-2),dy=(tick%36)**2/26;
   rect(dx,hp?y-3+dy*.28:top+dy,2,3,'#a1f4ff');
   if(dy>38)for(const d of [-1,1])rect(dx+d*4,y+3,3,1,'#a1f4ff');
 }else{
   oval(x,y,12,5,'#482b35');oval(x,y-1,9,3,ink);
   if(hp)sprite('scenery',4,x+2,y,22);
 }
}
// Split the car at its pillars so the hood and roof crumple independently.
function drawFiat(a,x,y){
 const wreck=!a.hp,bad=a.hp<=3;
 shadow(x,y,116);
 c.save();c.translate(x,y);
 if(!bad)sprite('scenery',0,0,0,120);
 else {
   const part=(sx,sy,sw,sh,dx,dy,w,h)=>c.drawImage(art.scenery,sx,sy,sw,sh,dx,dy,w,h);
   const base=wreck?23:35;
   part(0,87,284,84,-60,-base,120,base);
   part(0,0,204,87,-60,-base-(wreck?10:29),86,wreck?10:29);
   c.save();c.translate(26,-base);
   c.rotate(wreck?.12:-.14);
   part(204,0,80,87,-1,wreck?-18:-30,34,wreck?21:35);
   c.restore();
   rect(30,-base-2,18,5,ink);
   rect(35,-base-4,9,3,'#574351');
 }
 if(!wreck&&a.hp<durability[FIAT]){
   // Dented door, exposed metal and a spiderweb in the side window.
   for(let j=0;j<7;j++){
     const w=12-abs(j-3)*3;
     rect(-3-w,j-34,w*2,2,j<4?'#752f29':'#ffb44c');
     rect(-3-w,j-34,w+3,1,ink)
   }
   const cy=bad?-49:-55;
     for(let j=-7;j<=7;j++){
       rect(2+j,cy+Math.round(j*.68),2,1,'#ebffff');
       rect(3+Math.round(j*.46),cy-j,1,2,'#bdeaff')
     }
   rect(1,cy-2,5,5,ink)
 }
 if(bad){
   if(wreck){
     rect(-48,-24,87,7,'#261625ba');
     rect(-14,-29,27,6,ink);
     rect(25,-16,24,12,'#201726');
     c.drawImage(art.scenery,31,104,64,65,34,-18,25,22)
   }
   for(let j=0;j<6;j++){
     const age=(tick+j*10)%60,size=3+Math.floor(age/7);
     c.globalAlpha=(1-age/60)*.86;
     const sx=40+Math.round(Math.sin(age*.12)*4+age*.13),sy=(wreck?-24:-39)-age*.83;
     rect(sx-size/2,sy,size,size,j%2?'#362a40':'#63566a');
     rect(sx-size/2+1,sy,size-2,2,'#98849a')
   }
 }
 c.restore()
}
function drawDamage(a,x,y){
 const wood=[0,12,30].includes(a.id);
 const top=y-([18,28].includes(a.id)?49:a.id===34?28:32);
 const severe=a.hp<=1&&durability[a.id]>2;
 for(let j=0;j<(severe?19:13);j++){
   const dx=x+Math.floor(j/4)*3-(j%4)*2;
   rect(dx-4,top+j,5,2,ink);
   rect(dx,top+j,2,1,wood?'#ffcd72':'#eee6cc');
   if(j>6&&j<12)rect(x+5-j,top+j+1,3,2,ink)
 }
 if(severe){rect(x-9,top+7,10,6,ink);rect(x-7,top+13,8,2,'#995348')}
}
function drawWreck(a){
 const age=tick-a.brokenAt;
 if(a.id===FIAT){drawFiat(a,a.x,a.y);return}
 // Even a single powerful impact shows the damaged sprite before it collapses.
 if(age<22&&a.id!==36){
   c.save();c.translate(a.x,a.y);
   c.rotate(.012*age);c.scale(1,1-age*.023);
   drawObject({...a,x:0,y:0,hp:1,shake:age<8?age:0},null);
   c.restore()
 }else{
   const wood=[0,12,30,36].includes(a.id);
   const colors=a.id===15?['#8e211c','#dd6141','#ffbc75']:wood?['#713528','#c57539','#ffc16d']:['#46394b','#877781','#c7b9ba'];
   shadow(a.x,a.y,45);
   for(let j=0;j<9;j++){
     const x=a.x+(j*19+a.id)%47-23,y=a.y-((j*7)%9);
     rect(x-1,y-1,6+j%6,4,ink);rect(x,y,4+j%6,2,colors[j%3])
   }
 }
}
function drawObject(a,target){
 const i=a.id,lift=!a.fixed&&[4,5,6,11,16,20,21].includes(i)?4+Math.sin(tick*.11)*2:0;
 let x=a.x+(a.shake%2)*3,y=a.y-lift;
 if(i===RECORD){
   shadow(x,y,32);y-=6+Math.sin(tick*.09)*3;
   oval(x+7,y-12,12,12,ink);oval(x+7,y-12,6,6,gold);
   const angle=tick*.08;
   for(let j=7;j<11;j++)rect(x+7+j*Math.cos(angle),y-12+j*Math.sin(angle),1,2,cream);
   rect(x-17,y-25,26,26,ink);rect(x-16,y-24,24,24,gold);sprite('covers',level,x-4,y-1,22);
   label(a===target&&!pickupThreat()?'A':'PŁYTA',x,y-38,1,gold,true,1);
   return
 }
 if(level===1&&(i===13||i===SWITCH)){
   rect(x-9,y-75,18,24,ink);gear(13,x,y-52,20);
   rect(x-5,y-50,10,3,i===SWITCH?'#ff634d':'#7aeaf1');
   if(a===target)label('A',x,y-88,1,gold);
   return
 }
 if(i===14){
   rect(x-16,y-138,32,56,ink);rect(x-15,y-137,30,54,'#92392c');
   gear(14,x,y-105,30);label('5 ZŁ',x,y-98,1,cream);
   if(a.hp===1){rect(x-9,y-109,15,3,ink);rect(x+4,y-113,5,4,cream)}
   return
 }
 if(i===15){
   // Match the footprint and height of the built-in bench, including its vent.
   tramPart(187,236,57,70,x-17,y-63,34,41);
   rect(x-15,y-35,30,2,gold);
   if(a.hp===1)drawDamage(a,x,y-23);
   return
 }
 if(i===SWITCH){
   if(level===4){shadow(x,y,46);sprite('machinery',4,x,y,48);return}
   shadow(x,y,28);rect(x-4,y-29,8,28,ink);rect(x-2,y-26,3,24,'#aaa0ab');
   rect(x-11,y-4,22,4,ink);rect(x-13,y-44,26,22,ink);
   if(level===0){
     rect(x-11,y-42,22,18,'#57556a');rect(x-9,y-40,18,14,ink);
     rect(x-6,y-38,12,10,'#da3524');rect(x-4,y-38,8,2,'#ffb25b')
   }else gear([0,13,31,22][level],x,y-22,22);
   if(a===target)label('A',x,y-58+Math.sin(tick*.14)*2,1,gold);
   return
 }
 if(i===FIAT){drawFiat(a,x,y);return}
 const w=weapons[a.weapon];
 if(i!==36&&!a.fixed)shadow(x,a.y,i===BIKE?62:[5,6,16,20,21,33].includes(i)?15:35);
 if(a.fixed)drawFixture(a);
 else if(i===BIN||i===BIKE){
   c.save();c.translate(x,y);
   if(a.v)c.rotate(Math.sign(a.v)*(i===BIKE?.08:.18)*Math.sin(tick*.56));
   sprite('scenery',i===BIKE?1:2,0,0,i===BIKE?71:38,Math.sign(a.v)||1);
   c.restore();
 }else if(w?.frame){
   const flop=a.weapon==='fish'?Math.max(0,Math.sin(tick*.17)):0;
   const [,,width,height]=frames.scenery[w.frame];
   c.save();c.translate(x,y-(w.vertical?width:height)/4-flop*9);
   c.rotate(a===world.spud?tick*.17:flop*.78-.12);
   if(w.vertical)c.rotate(Math.PI/2);
   sprite('scenery',w.frame,0,height/4,width/2);
   c.restore();
 }else if(a.weapon==='chain')gear(24,x,y,35);
 else if(a.weapon)weaponSprite(a.weapon,a.x-w.length/2+4,a.y-lift-6,1,-.23,false);
 else if(a.pickle)pickle(x,y);
 else if(i===0&&(level===1||level===3)){
   sprite('harbourart',a.hp===1?9:8,x,y,48)
 }
 else if(i===18&&a.open>0)gear(18,x,y,86);
 else if(i===17&&a.up){c.save();c.translate(x,y-23);c.rotate(Math.PI/2);gear(i,0,24);c.restore()}
 else if(i===36){if(!wave)c.drawImage(art.gear,...frames.gear[24],x-34,64,71,116);else gear(i,x,y,66)}
 else if(i===23)gear(i,x,y,[39,29,22][a.order]);
 else if(i===33&&level===2)sprite('machinery',a===target||tick%148>72?1:0,x,y,50);
 else if(i===30)gear(29,x,y,48);
 else if(i===29)gear(30,x,y,40);
 else prop(i===2&&a.hp<3?3:i===0&&a.hp<2?1:i,x,y);
 if(i!==0&&(a.hp<durability[i]||a.brokenAt!=null)&&!a.up)drawDamage(a,x,y);
 if(i===27)label(a.dir===1?'>>':'<<',x,y-22);
 if(i===23&&!wave)label(String(a.order+1),x,y-42,1,a.order<world.pipes?'#8cff95':gold);
 if(i===30&&!a.brokenAt)label('KAKAO',x,y-51,1,gold);
 if(i===16||i===11||i===29)label(i===29?'CIOS':'V',x,y-50,1,gold);
 if(i===33&&!level)label('?',x,y-34,1,gold);

 if(w?.frame&&!p.bat&&tick%70<16){
   const dx=x+9,dy=y-(a.fixed&&a.weapon==='tree'?53:21);
   rect(dx-3,dy,7,1,gold);rect(dx,dy-3,1,7,cream);
 }
 if(target===a){const y0=y+4;for(const dx of [-16,10])rect(x+dx,y0,7,2,cream);label('V',x,y-11,1,'#fff')}
}
function sheetFor(t){return t===6?['items',8]:t<3?['foes',4*t]:t<6?['crew',(t-3)*4]:['bosses',(t-7)*4]}
const enemyHeight=[88,88,111,86,94,94,32,104,89,113,102];
function enemySprite(e,pose,y){
 const [sheet,index]=sheetFor(e.type);
 if(e.type===6){
   c.save();c.translate(Math.round(e.x),Math.round(y-17));
   c.rotate(e.dir*(pose===3?e.t*.21:pose===2?.55:pose===6?-.6:pose===7?1.1:0));
   sprite('items',8+((tick>>(pose===5?2:3))%2),0,17,44,-e.dir);c.restore();return
 }
 const h=enemyHeight[e.type];
 if(pose>=4){
   const key=e.type<3?'reactone':e.type<6?'reacttwo':'reactthree';
   const n=(e.type<3?e.type:e.type<6?e.type-3:e.type-7)*4+pose-4,a=frames[key][n];
   sprite(key,n,e.x,y,h*(pose===7?(e.type===8?.52:.74):pose===6?.92:.98)*a[2]/a[3],e.dir,pose===5?.58:.5);
   return
 }
 const w=frames[sheet][index+pose][2]*h/frames[sheet][index][3];
 sprite(sheet,index+pose,e.x,y,w,e.dir,pose===2?.37:.5)
}
function electricArc(x,y,endX,endY,phase){
 const steps=12;
 c.save();c.beginPath();c.moveTo(x,y);
 for(let i=1;i<steps;i++){
   const offset=Math.sin(i*31.7+phase*2.9)*7;
   c.lineTo(Math.round(x+(endX-x)*i/steps+offset*.55),Math.round(y+(endY-y)*i/steps+offset));
 }
 c.lineTo(endX,endY);
 c.strokeStyle='#1f8cff';c.lineWidth=4;c.stroke();
 c.strokeStyle='#ddffff';c.lineWidth=1.5;c.stroke();c.restore();
}
function gateDebris(f){
 const age=f.total-f.t,[sx,sy,sw,sh]=frames.gear[24];
 const width=wave?66:71,height=wave?84:116;
 for(let i=0;i<12;i++){
   const col=i%3,row=Math.floor(i/3),vx=(col-1)*1.8+Math.sin(i*8)*1.3;
   const dy=age*(age*.21-2.8-(i%4)*.48);
   const x=f.x+(col-1)*width/3+vx*age,y=f.y-4-(3.5-row)*height/4+dy;
   c.save();c.translate(Math.round(x),Math.round(Math.min(f.y+7,y)));
   c.rotate(vx*age*.09);c.globalAlpha=Math.min(1,f.t/10);
   c.drawImage(art.gear,sx+col*sw/3,sy+row*sh/4,sw/3,sh/4,-width/6,-height/8,width/3,height/4);
   c.restore();
 }
 if(age<14)for(const d of [-1,1])electricArc(f.x,f.y-100,f.x+d*(26+age*2),f.y-6,age+d);
}
function drawHitboxes(){
 if(!book.hitboxes)return;
 const colors={player:'#42eaff',enemy:'#ff4654',trap:'#ffd449'};
 for(const {x,y,halfWidth:w,depth:h,kind} of world.boxes){
   const color=colors[kind];
   rect(x-w,y-h,2*w,2*h,color+'36');
   for(const d of [-1,1]){
     rect(x-w,y+d*h,2*w,1,color);
     rect(x+d*w,y-h,1,2*h,color);
   }
 }
 for(const a of [p,...enemies])if(a.hp){
   const tint=a===p?colors.player:colors.enemy;
   rect(a.x-3,a.y-1,7,3,ink);rect(a.x-2,a.y,5,1,tint);rect(a.x,a.y-2,1,5,tint)
 }
}
function chapterHud(target){
 label('ETAP '+(level+1)+'-'+(wave+1),216,28,1,gold);
 if(p.counter){
   label('KONTRA',291,28,1,frost);
   rect(269,33,44,4,ink);rect(270,34,42*p.counter/counterTime,2,frost);
 }
 const charge=p.weaponPress?.time||p.charge;
 if(p.pickupPress){
   rect(269,33,44,4,ink);rect(270,34,42*p.pickupPress.time/pickupTicks,2,gold)
 }
 if(charge){
   rect(100,30,62,5,ink);rect(101,31,Math.min(1,charge/chargeTicks)*60,3,p.hero.color);
   if(charge>=chargeTicks)label('PUŚĆ!',131,29,1,cream);
 }
 if(world.hits>1){
   const age=tick-world.lastHit;
   const remaining=comboTime-(tick-world.comboAt);
   const tint=world.hits>=10?'#ff7ab6':world.hits>=5?gold:frost;
   burstText(world.hits+' HIT',296,12,tint,age,remaining,'combo',world.hits);
   rect(269,20,54,4,ink);rect(270,21,52*remaining/comboTime,2,tint);
   const rank=styleRanks.find(([threshold])=>world.hits>=threshold);
   if(rank)label('X'+rank[1],341,10,1,tint);
 }
 if(book.discs&1<<level){oval(211,41,4,4,gold);oval(211,41,2,2,ink)}
 const down=!p.z&&nearEnemy(35,17,e=>e.state==='down');
 const wall=p.z>=9&&!p.rebound&&(sideWall()||atBackWall());
 const pickup=loosePickup(target);
 const hold=pickup&&(p.pickupPress||pickupThreat()||axis.x||axis.y);
 const tip=p.holding?(p.airGrab?'A / BOMBA    ↑ + A / ATOMOWA':'A / CIOS    ←/→/↓ + A / RZUT'):
   wall?'J / ODBICIE':p.weaponPress?(charge>=chargeTicks?'PUŚĆ A / RZUT':'TRZYMAJ A / RZUT'):down?(canLift(down)?'A / DOBIJ    ↑ + A / PODNIEŚ':'A / DOBIJ'):
   pickup&&(p.chain||p.counter)?null:
   target?((hold?'STAŃ I TRZYMAJ A / ':'A / ')+objectAction(target)):p.bat&&!p.act&&!p.z&&p.pickup&&tick-p.pickup.tick<115?'PRZYTRZYMAJ A I PUŚĆ / RZUT':null;
 const boxes=popObstacles();
 if(world.triumph||world.victoryUntil>tick)hudMessage(boxes,'NAJLEPSZA SERIA '+world.best+' HIT',60,gold);
 if(world.walk||cleared)boxes.push({x:355,y:93,w:44,h:12});
 const showBanner=notice.t&&(!tip||braking()||/NOWA PŁYTA|WLEPKA|DŹWIG|KOMPLET|ŁADUJ HAŁAS/.test(notice.s));
 if(showBanner)banner(boxes);
 if(tip&&!braking()){
   hudMessage(boxes,tip,showBanner?88:69,gold)
 }else if(!notice.t&&!cleared){
   const hint=['ZEJDŹ Z TORU SZARŻY','OMIŃ SZCZĘKI / BIJ PO ZATRZAŚNIĘCIU','ZEJDŹ Z TORU LOTU','PRZESKOCZ FALĘ I JEJ POWRÓT','ZWAB ECHO POD OBA GŁOŚNIKI'][level];
   if(wave===2&&!world.headliner&&!world.victoryUntil&&(level!==4||objects.some(o=>o.id===28&&o.hp)))hudMessage(boxes,hint,61,cream);
 }
 floatingText(boxes);
 if(world.walk){
   label('>>',368+Math.sin(tick*.12)*4,87,2,gold,true,1);
   const length=124;
   rect(154,49,length,4,ink);rect(155,50,Math.round((length-2)*cam/(bossPanel*W)),2,gold);
   for(const n of [...startPanel,bossPanel])rect(155+Math.round((length-2)*n/bossPanel)-1,48,3,6,cream);
 }else if(cleared){
   const special=wave===2&&(!level||level===4);
   label(special?(level?'ROZBIJ PLAY':'PODNIEŚ KLUCZ'):'DALEJ >>',special?216:354,86,2,tick%40<24?gold:cream,true,1);
 }
}
