'use strict';
// A single timeline drives the game and the seekable, silent atlas preview.
const reelNames=[
 ['OSTATNIE METRY','KLUCZ DO BRAMY'],
 ['DWÓJKA NADJEŻDŻA','KONIEC KONTROLI'],
 ['ZŁODZIEJ OPASEK','FRYTKA ZA OPASKI'],
 ['ZJAZD DO SCHRONU','CZWARTE KÓŁKO'],
 ['ŚWIATŁA PORTU','SCENA JEST NASZA']
];
const reelLength=(n,out)=>out?5350:[4850,4050,4050,3980,4360][n];
const portion=(t,a,b)=>clamp((t-a)/(b-a),0,1);
function ease(t,a,b){const u=portion(t,a,b);return u*u*(3-2*u)}
let projection;
function startFilm(n,out,done){
 projection={n,out,done,age:0,last:performance.now()};
 setMode('cinema')
}
function endFilm(){
 if(mode!=='cinema'||!projection)return;
 const {done}=projection;projection=null;done()
}
function filmFrame(now){
 const f=projection,{n,out,age}=f;
 f.age+=clamp(now-f.last,0,85);f.last=now;
 if(f.age>=reelLength(n,out)){endFilm();return}
 const cue=at=>age<=at&&f.age>at;
 if(out){
   if(cue(860))propSound(n);
   if(cue(2260)||cue(2770))smash();
   for(let j=0;j<5;j++)if(cue(3400+j*90)){
     const hz=[196,220,247,261,294][n]*[1,1.25,1.5,2,2.5][j];
     tone(hz,hz,.52,.056,'triangle')
   }
 }else{
   if(cue(0)){
     if(n===0)tone(58,149,2,.09,'sawtooth');
     if(n===1)sample('streetcar',.26,1,'filmTram',0,0,[-.8,.08,2.1]);
     if(n===2)sample('gull2',.21,1,'filmBird',0,0,.78);
     if(n===3)sample('chain',.21,.69,'filmLift');
     if(n===4)sample('boat',.12,1,'filmBoat',0,0,[.48,-.1,3])
   }
   if(n===0&&cue(1670))tone(970,179,.53,.065,'sawtooth');
   if(n===0&&cue(2220)){sample('scrap',.32,.82,'filmCrash');smash(true);rumble('heavy',4);tone(83,27,.56,.18,'sine')}
   if(n===1&&cue(1720))tone(885,285,.58,.06,'triangle');
   if(n===2&&cue(1540))sample('squawk',.24,.93,'filmBird',0,0,[.26,-.8,1]);
   if(n===3&&cue(2190))smash(true);
   if(n===4&&cue(2900))tone(110,220,.61,.09,'sawtooth')
 }
 drawReel(n,out,f.age,selected)
}
function sparks(x,y,t,count=18,color=gold){
 if(t<0||t>600)return;
 const u=t/600;
 c.save();c.globalAlpha=1-u;
 for(let j=0;j<count;j++){
   const a=j*2.4,r=(j%5+3)*17*u;
   rect(x+Math.cos(a)*r,y+Math.sin(a)*r+55*u*u,2+j%5,2+j%3,j%3?color:cream)
 }
 c.restore()
}
function onFoot(id,x,y,dir,t,walking=true,scale=1){
 shadow(x,y,56*scale);
 man(walking?[1,2,1,0][Math.floor(t/95)%4]:0,x,y-(walking?Math.abs(Math.sin(t*.016))*2:0),dir,scale,band[id].id)
}
function crashReel(t){
 const hit=t-2220,brake=ease(t,1650,2220),roll=Math.min(t,2220);
 const move=Math.min(roll,1670)*.215+Math.max(0,roll-1670)*(.215-brake*.06);
 c.save();
 if(hit>=0&&hit<350)c.translate(Math.sin(hit*.125)*8*(1-hit/350),5*Math.cos(hit*.09)*(1-hit/350));
 plate('avenue',-move,-28,912,271);
 for(let j=0;j<6;j++)rect(j*164-(move*2)%164,207,96,4,'#ffecbbba');
 const x=hit<0?-138+309*ease(roll,-830,1820)+42*brake:213-11*ease(hit,0,220);
 const y=202+(hit<0?Math.sin(t*.044)*1.5:-Math.sin(portion(hit,0,335)*Math.PI)*6);
 shadow(x,202,303);
 const pit=281+Math.max(0,-hit)*.195;
 oval(pit,202,29,6,'#392332');oval(pit,201,23,4,ink);
 if(hit<0){
   c.save();c.translate(x,y);c.rotate(.042*brake);
   sprite('transit',0,0,0,312);
   for(const wx of [-90,68]){
     c.save();c.translate(wx,-19);c.rotate(t*.016);
     for(let i=0;i<5;i++){c.rotate(Math.PI*2/5);rect(6,-1,4,2,'#f3c27b99')}
     c.restore()
   }
   c.restore()
 }else{
   sprite('transit',1,x,y,320);
   // As each musician gets out, reveal the tinted glass and seat behind him.
   c.save();c.translate(x-160,y-146);c.scale(320/860,320/860);
   const panes=[[[24,196],[49,111],[185,110],[180,196]],[[193,196],[196,110],[300,110],[300,196]],
     [[312,196],[313,110],[407,110],[407,196]],[[418,196],[418,110],[519,110],[519,196]],
     [[530,196],[530,110],[623,110],[667,196]]];
   for(const [j,pts] of panes.entries()){
     if(hit<510+(4-j)*165)continue;
     c.save();c.beginPath();for(const [a,b] of pts)c.lineTo(a,b);c.closePath();c.clip();
     rect(0,101,690,102,'#26233a');
     rect(pts[0][0]+12,153,42,49,'#542d36');
     for(let k=0;k<88;k++)rect(pts[0][0]+84-k*.68,110+k,23,1,'#515271');
     c.restore()
   }
   c.restore();
   c.save();c.translate(x+18,y-235);c.scale(1.33,1.33);engineSmoke(hit/14);c.restore();
   sparks(x+132,177,hit,30);
   const u=portion(hit,0,1250);
   wheel(281+115*u,198-59*Math.abs(Math.sin(2.6*Math.PI*u))*(1-u),115*u/(12*.015),12);
   if(hit<83)rect(-10,-10,460,270,'#ffefcc99');
   for(let j=0;j<5;j++){
     const a=hit-510-j*165;
     if(a<0)continue;
     const v=ease(a,0,740),px=139+(365-j*75-139)*v;
     onFoot(j,px,211+j%2*9-19*Math.sin(Math.PI*v),px<205?1:-1,t,v<1,.92)
   }
 }
 // Kerbside posts pass faster than the facades.
 if(hit<0)for(let k=0;k<2;k++){
   const u=465+k*502-move*2.72;
   rect(u,0,11,232,ink);rect(u+2,0,6,229,'#50424d');rect(u-3,194,17,38,ink)
 }
 c.restore()
}
function tramReel(t,hero){
 plate('avenue');rect(0,47,W,2,ink);
 for(let x=45;x<W;x+=200)rect(x,40,4,139,'#322339');
 for(const y of [173,191]){rect(0,y,W,3,ink);rect(0,y,W,1,'#d7c6bb')}
 const a=1-(1-portion(t,100,2150))**2,x=-245+482*a;
 shadow(x,190,420);sprite('transit',2,x,190,429);
 for(let i=0;i<2;i++)sparks(x+93+i*50,187,t-1680-i*120,9);
 if(t>2210){
   const u=ease(t,2210,2690);
   rect(x-26-16*u,108,32*u,66,'#1b1123');
   for(let i=0;i<3;i++)rect(x-26-16*u,165+i*4,32*u,2,'#b69165')
 }
 for(let j=4;j>=0;j--){
   const u=ease(t-j*175,840,2870);
   onFoot((hero+j)%5,-45+(225-j*39)*u,213-j%2*13,1,t+j*115,u<1,.86)
 }
 const cart=-29+252*ease(t,840,2870);
 prop(7,cart,215,51)
}
function bandsAt(x,y,t){
 for(let j=0;j<5;j++){
   const u=Math.sin(t*.02+j);
   rect(x+j*5,y+u,5,21,ink);rect(x+1+j*5,y+u,3,19,band[j].color);rect(x+1+j*5,y+u+4,3,2,cream)
 }
}
function gullReel(t,hero,out){
 // One locked shot. The bird takes the bands in its claws and exits left.
 plate('fries');
 prop(17,283,185,64);
 const a=out?1:ease(t,430,1550),b=out?ease(t,950,1990):ease(t,1550,3300);
 const x=480-197*a+(out?222:-350)*b,y=42+91*a-78*b;
 const pose=out&&t<950?0:Math.floor(t/106)%2;
 enemySprite({type:8,x,dir:out&&t>=950?1:-1},pose,y);
 if(!out){
   bandsAt(t<1550?271:x-12,t<1550?129:y-4,t);
   const run=ease(t,2190,3890);
   onFoot(hero,-60+240*ease(t,0,1640)-237*run,216,t<2070?1:-1,t,t<1640||t>2190)
 }else{
   const u=portion(t,230,850),v=portion(t,850,1530);
   if(t<1530)bandsAt(271-62*v,129+28*v-31*Math.sin(v*Math.PI),t);
   const tip=t<950?x-22:x+(pose?29:22);
   const px=t<850?230+31*u:tip,py=t<850?150-84*u-29*Math.sin(Math.PI*u):y-(pose?61:67);
   rect(px-11,py-2,23,6,ink);rect(px-10,py-1,21,3,gold)
 }
 sparks(282,132,t-(out?850:1550),13)
}
function elevatorReel(t,hero){
 const u=ease(t,0,2190);
 const shaft=-Math.round(2*H*u);
 for(let j=0;j<=2;j++)plate(j===2?'vault':'boiler',0,shaft+j*H,W,H);
 rect(0,0,W,H,'#0e0b23a8');
 rect(0,183,W,25,'#4e4149');
 for(let i=0;i<24;i++)rect(i*19,183,2,25,'#302632');
 for(let i=0;i<5;i++)onFoot((hero+i+3)%5,72+i*72,201, i>2?-1:1,t,false,.95);
 for(let j=0;j<2;j++){
   const x=(j?217:0)+(j?1:-1)*222*ease(t,2190,3320);
   for(let k=0;k<9;k++){rect(x+24*k,0,6,205,ink);rect(x+24*k,0,2,205,'#948282')}
   for(const y of [41,171,199]){rect(x,y,218,8,ink);rect(x,y,218,2,'#a06b44')}
 }
 for(let j=0;j<2;j++)sparks(j?407:24,199,t-2190,16);
 rect(0,208,W,35,ink);
 for(let j=0;j<24;j++)rect(j*19,209,11,6,'#c38c46');
 panel(184,40,64,23);label(String(-Math.round(4*u)),216,44,2,u===1?'#8afcca':gold)
}
function riverReel(t,hero){
 const u=ease(t,0,3420);
 // The ropes and both bollards belong to the same quay as the moored ferry.
 const pan=Math.round(120*u);
 plate('quay',-pan,-16,552,259);
 for(let j=0;j<34;j++){
   const x=j*83%552+9*Math.sin(t*.002+j)-pan;
   rect(x,139+j%9*3,11,1,j%2?'#9ae4ff9a':'#ffe795bf')
 }
 const x=317-pan;
 sprite('transit',3,x,176,259);mist(x-29,103,t*.06,'#dbc9c3',-18);
 for(let j=4;j>=0;j--){
   const age=t-j*268,run=ease(age,340,3240);
   onFoot((hero+j)%5,-48+run*(411-68*j),215-j*3,1,t+j*112,run<1,.91)
 }
}
function finaleBackdrop(n,t,hero){
 if(n===2){gullReel(t,hero,true);return}
 plate(['street','avenue','fries','boiler','live'][n]);
 if(n===0){
   const u=portion(t,0,1460);if(u===1){sparks(216,149,t-1460);return}
   c.save();c.translate(390-175*u,151-108*Math.sin(Math.PI*u));c.rotate(Math.PI*4*u);
   oval(0,0,14,14,ink);oval(0,0,12,12,gold);oval(0,0,7,7,ink);
   rect(11,-5,42,11,ink);rect(10,-3,41,7,gold);
   for(let j=0;j<2;j++)rect(36+10*j,3,5,8,gold);
   c.restore()
 }else if(n===1){
   const x=216+458*ease(t,780,2860);
   shadow(x,190,420);sprite('transit',2,x,190,429);
   for(let i=0;i<17;i++){
     c.save();c.translate(20+i*24+18*Math.sin(t*.005+i),((t+i*415)%2490)*.1);
     c.rotate(t*.005+i);rect(-10,-5,20,10,ink);rect(-9,-4,18,8,cream);
     rect(-7,-3,4,6,'#ad2a36');rect(-1,-2,8,1,ink);rect(-1,1,6,1,ink);c.restore()
   }
 }else if(n===3){
   const x=273+234*ease(t,1050,2290);
   for(let j=0;j<2;j++)gear(28,x-32+j*64,173,62);
   rect(x-70,172,140,8,ink);rect(x-70,173,140,2,gold);
   const roll=(x-273)/(.015*9),attach=ease(t,0,860);
   wheel(x+49,188,roll,9);
   wheel(x-49-183*(1-attach),188-48*Math.sin(Math.PI*portion(t,0,860)),roll+183*attach/(.015*9),9);
   sparks(x-49,188,t-860,24,'#7bf4ff')
 }else{
   for(let i=0;i<6;i++)for(let j=0;j<26;j++)rect(60+i*63+j*3*Math.sin(t*.003+i)-j,27+j*7,4+2*j,7,['#ff5fd75a','#75f9e446','#ffcf4f50'][i%3]);
   if(t<1600)for(const d of [-1,1]){
     const u=portion(t,450,1600);
     c.save();c.translate(216+d*(28+235*u),114-80*Math.sin(Math.PI*u)+u*130);
     c.rotate(d*3*u);c.beginPath();c.rect(d<0?-28:0,-20,28,40);c.clip();gear(31,0,18,56);c.restore()
   }
   sparks(216,114,t-450,32,'#ff69d3')
 }
}
function salute(i,pose,x,y,d,scale=1){
 const row=i===2&&book.suit&&book.stamps===31?5:i;
 const k=row*4+pose,f=frames.triumph[k];
 sprite('triumph',k,x,y,f[2]*scale*.405,d)
}
function victoryReel(n,t,hero){
 finaleBackdrop(n,t,hero);
 const order=[(hero+3)%5,(hero+4)%5,hero,(hero+1)%5,(hero+2)%5];
 const enter=ease(t,800,2080);
 for(const slot of [0,4,1,3,2]){
   const i=order[slot],side=Math.sign(slot-2);
   const shift=slot===2?0:side*(1-enter)*337;
   const x=216+(slot-2)*78+shift,y=216-Math.abs(slot-2)*6;
   const slap=t>=2220&&t<2560?-1:t>=2730&&t<3060?1:0;
   const a=t-3360-80*slot;
   if(side&&enter<1){onFoot(i,x,y,-side,t+slot*92);continue}
   if(slap&&(!side||slot===2+slap)){
     shadow(x,y,59);salute(i,0,x,216,side?-side:slap);continue
   }
   if(a<0){
     if(t>3050||!side&&n!==2&&t<890)salute(i,1,x,y,-side||1);
     else onFoot(i,x,y,-side||1,t,false);
     continue
   }
   const jump=i===2||i===4,u=portion(a,180,850);
   const height=(jump?44:12)*Math.sin(u*Math.PI);
   shadow(x,y,63-height*.49);
   const pose=a<180?2:jump&&a>842?(a<1010?2:a<1280?1:0):3;
   salute(i,pose,x,y-height+Math.sin(t*.011+i)*1.6,-side||1)
 }
 sparks(178,126,t-2250,18);sparks(254,126,t-2760,18);
 if(t>=3410){
   for(let j=0;j<55;j++){
     const a=t-3410+j*341;
     rect((j*193+a*.033)%W,(a*.13)%H,2+j%3,2+Math.sin(a*.01)*2,band[j%5].color)
   }
   const y=34-70*(1-ease(t,3410,3770));
   label('VICTORY!',216,y+3,4,'#c93238',true,2);
   label('VICTORY!',216,y,4,gold,true,2)
 }
}
function drawReel(n,out,t,hero){
 c.save();rect(0,0,W,H,ink);
 if(out)victoryReel(n,t,hero);
 else [crashReel,tramReel,gullReel,elevatorReel,riverReel][n](t,hero,false);
 rect(0,0,W,18,ink);rect(0,226,W,17,ink);
 label('0'+(n+1)+' / '+chapters[n],10,5,1,gold,false);
 label('POMIŃ >',394,5,1,cream);label(reelNames[n][+out],216,231,1,cream);
 c.globalAlpha=1-Math.min(portion(t,0,190),portion(reelLength(n,out)-t,0,240));
 rect(0,0,W,H,ink);c.restore()
}
