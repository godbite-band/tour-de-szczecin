'use strict';
// Draw in local coordinates of a fixed 432 px section. Only the simulation clock
// and visible props affect these loops, so pausing and seeking need no extra state.
const sights=[
 ['Pani Halina celuje pomidorem','Gołębie pod łukiem','Piekarz i gorący bochenek','Pszczoły u kwiaciarki','Kioskarka zerka znad gazety','Dyżurny ruchu daje sygnał','Semafor i ptaki przy moście','Kot poluje na motyla'],
 ['Pasażer zasypia nad gazetą','Pies wygląda z torby','Czytelniczka przewraca stronę','Meloman wystukuje rytm','Kibic macha szalikiem','Drzemka w drodze na plac Rodła','Kot na półce bagażowej','Motorniczy i wskaźniki kabiny'],
 ['Toast w ogródku pubu','Płyta w witrynie sklepu','Gołębie szukają okruszków','Motyle na rabacie','Kucharz podrzuca frytki','Mewy nad parkiem','Kaskady fontanny','Złodziej frytek pod markizą'],
 ['Mysz pod kratką wentylacji','Spawacz za balustradą','Kapiący strop śluzy','Próba wzmacniaczy','Mysz na szpuli kabla','Manometry i upust pary','Żar z paleniska','Pracujący kocioł'],
 ['Skoki płoci przy Dźwigozaurach','Holownik w marinie','Mewa nurkuje za rybą','Spawanie przy kontenerach','Sygnały statku i fala','Realizator przy konsolecie','Próba świateł nad perkusją','Publiczność i błyski aparatów']
];
function pixelLine(x,y,u,v,size,color){
 const n=Math.max(1,Math.ceil(Math.max(abs(x-u),abs(y-v))));
 for(let i=0;i<=n;i++)rect(x+(u-x)*i/n,y+(v-y)*i/n,size,size,color)
}
function glint(x,y,r,color=cream){
 rect(x-r,y,r*2+1,1,color);rect(x,y-r,1,r*2+1,color);rect(x,y,1,1,'#fff')
}
function mist(x,y,t,color='#fff0c3',drift=5){
 c.save();
 for(let i=0;i<5;i++){
   const h=(t+i*13)%65,f=h/65,r=1+Math.floor(f*5);
   c.globalAlpha=.72*(1-f);
   oval(x+drift*f+Math.sin(h*.16)*3,y-f*35,r,r,color)
 }
 c.restore()
}
// All poses of a character use the same source-to-world ratio. The anchor
// stays on the sill, cushion or paving even when a raised arm enlarges a crop.
function extra(sheet,i,x,y,scale,d=1,anchor=.5){
 sprite(sheet,i,x,y,frames[sheet][i][2]*scale,d,anchor)
}
function pigeon(x,y,t,d=1){
 const peck=(t+84)%84<24;
 shadow(x,y,16);
 extra('locals',peck?13:12,x,y,.095,d,peck?.6:.5)
}
function flock(x,y,t){
 for(let j=0;j<7;j++)rect(x-12+j*4,y-j%3,2,1,'#e5ad68');
 for(const d of [-1,1]){
   const u=(t+(d+1)*32)%220,hop=Math.max(0,Math.sin((u-80)*.105))*(u>=80&&u<140?1:0);
   pigeon(x+d*(24+8*Math.cos(u*Math.PI/110)),y-hop*7,t+d*12,-d)
 }
}
function wings(x,y,t,bees=false){
 for(let i=0;i<3;i++){
   const a=t*.036+i*2.1,u=x+Math.sin(a)*31,v=y+Math.cos(a*1.5)*12+3*Math.sin(t*.14+i);
   extra('harbourart',(bees?10:12)+(((t>>2)+i)%2),u,v,bees?.048:.06,Math.cos(a)>0?1:-1)
 }
}
function gull(x,y,t,w=24,d=1){
 sprite('items',8+Math.floor(t/10)%2,x,y,w,d)
}
function neighbourhood(n,t){
 // Only shed leaves below actual tree crowns.
 const crown=[390,50,0,45,358,0,392,45][n];
 if(crown)for(let j=0;j<5;j++){
   const h=(t+j*51)%255;
   if(h>188)continue;
   const x=crown+Math.sin(j*3.2+h*.06)*17-j*4+8;
   rect(x,h*.85,4,2,'#80402a');rect(x+1,h*.85-1,2+(h>>3)%2,2,j%2?'#d9b540':'#a0ae39')
 }
 if(n===0)courtyard(t);
 if(n===1)flock(329,173,t);
 if(n===2){
   const up=t%230>105;
   extra('locals',+up,365,145,.186,1,up?.43:.5);
   mist(up?385:379,up?108:119,t)
 }
 if(n===3)wings(303,108,t,true);
 if(n===4){
   c.save();c.beginPath();c.rect(300,118,60,31);c.clip();
   extra('locals',2+ +(t%197>114),332,151,.124);
   c.restore()
 }
 if(n===5)extra('locals',4+ +(t%154>90),189,77,.128);
 if(n===6){
   const green=t%310>190;
   rect(281,59,8,13,ink);glint(285,green?68:62,3,green?'#7bff91':'#ff423b');
   for(let j=0;j<3;j++)gull(460-((t+j*32)%472),49+Math.sin(t*.045+j)*6+j*8,t+j*20,15)
 }
 if(n===7)station(t)
}
function tramLife(n,t){
 const {windows,bays}=tramPlan[n];
 for(const b of windows){
   // Reflections pass behind passengers, confined to the glass.
   const phase=(world.rail+b.x+n*W)%211;
   if(phase>126)continue;
   for(let j=0;j<17;j++){
     const dx=114-j-phase;
     if(dx>9&&dx<89)rect(b.x+dx,67+j*4,9,4,'#ffe9c52b')
   }
 }
 // A route indicator is fixed to the header. Its lamps react to the actual brake.
 const door=bays.find(b=>b.part==='D'||b.part==='L');
 if(door){
   const u=door.mid;
   rect(u-24,33,48,17,ink);rect(u-23,34,46,15,'#343242');
   label(braking()?'STOP':'2',u,38,1,braking()?'#ff7850':gold);
   for(const d of [-1,1])rect(u+19*d-1,40,3,3,braking()?'#ff4632':'#70dbbc')
 }
 if(n===6){
   extra('commuters',12+ +(t%214>91||braking()),218,82,.178);
   return
 }
 if(n===7){
   extra('commuters',14+ +(braking()||t%182>135),389,120,.19);
   tramPart(309,285,182,21,332,118,92,12);
   for(const u of [350,383]){
     const a=braking()?2.5:1+Math.sin(t*.076+u)*.5;
     pixelLine(u,134,u+Math.cos(a)*7,134-Math.sin(a)*7,1,'#ff441e')
   }
   return
 }
 const bay=windows[[2,0,1,0,1,1][n]];
 // On the articulated section use the left cushion beside the destructible one.
 const x=n===3?bay.x+23:n===2?bay.x+27:bay.mid;
 const phase=t%[246,176,207,36,149,271][n];
 const alt=braking()?n===1||n===4:phase>=[108,99,156,18,98,93][n];
 const pose=n*2+Number(alt);
 if(n===1){
   extra('commuters',pose,x,166,.18);
 }else{
   shadow(x,193,43);
   extra('commuters',pose,x,194,n===3?.18:.22,n===0?-1:1);
 }
}
function fry(x,y){
 rect(x-2,y-9,5,12,'#8e3f22');rect(x-1,y-8,3,10,gold);rect(x-1,y-8,1,7,cream)
}
function cafeLife(n,t){
 if(n===0){
   const f=Math.max(0,Math.sin(t*.046));
   for(const d of [-1,1])extra('harbourart',6+ +(f>.73),109+d*(19-7*f),141-6*f,.079,-d);
   if(f>.94)glint(109,115,3)
 }
 if(n===1){
   const x=414,y=110;
   oval(x,y,12,12,ink);oval(x,y,4,4,'#d63430');
   for(let j=0;j<2;j++)for(let r=6;r<=10;r++){
     const a=t*.083+j*Math.PI;rect(x+r*Math.cos(a),y+r*Math.sin(a),2,2,'#a8b7ce')
   }
 }
 if(n===2)flock(264,174,t);
 if(n===3)wings(99,125,t);
 if(n===4){
   const flip=t%114>82;
   extra('locals',6+ +flip,171,129,.198);
   mist(flip?194:190,flip?83:108,t)
 }
 if(n===5)for(let j=0;j<2;j++)gull((t*1.25+j*62)%500-32,54+Math.sin(t*.05+j)*7+j*12,t+j*9,24,-1);
 if(n===6){
   for(const d of [-1,1])for(let i=0;i<21;i++){
     const u=((t+i*7)%46)/46;
     rect(99+d*(33+u*46),94+38*u-30*Math.sin(u*Math.PI),2,3,i%2?cream:'#b8eeff')
   }
   for(let j=0;j<17;j++)rect(16+(j*19)%158,132+Math.sin(t*.13+j)*2,6,1,'#c0faff')
 }
 if(n===7){
   const u=t%320,x=477-u*1.85,y=49+82*Math.exp(-(((u-48)/25)**2));
   if(u<48||u>284)fry(391,124);
   gull(x,y,t,33);
   if(u>=48&&u<276)fry(x-12,y-7)
 }
}
function mouse(x,y,t){
 const u=t%292,d=u<146?1:-1;
 x+=82*(ease(u,0,66)-ease(u,146,209));
 const running=u<66||u>=146&&u<209;
 extra('locals',running&&t%12<8?14:15,x,y,.119,d)
}
function welder(x,y,t,scale=.2){
 const u=t%218,lit=u<92&&u%13>3;
 extra('locals',8+ +lit,x,y,scale);
 if(!lit)return;
 x+=90*scale;y-=65*scale;
 glint(x,y,(3+u%4)*scale*5,'#bcf7ff');
 for(let i=0;i<10;i++){
   const k=(u+i*7)%16;
   rect(x+k*(i%5-2)*scale*5,y+(.19*k*k-k*(i%4))*scale*5,1,2,i%2?cream:gold)
 }
}
function gauge(x,y,t,r){
 const a=2.3+Math.sin(t*.046)*.78+.12*Math.sin(t*.33);
 oval(x,y,r+1,r+1,ink);oval(x,y,r,r,'#e2b783');
 for(let i=0;i<7;i++)rect(x+(r-1)*Math.cos(i*.59+2.9),y+(r-1)*Math.sin(i*.59+2.9),2,2,ink);
 pixelLine(x,y,x+r*Math.cos(a),y-r*Math.sin(a),2,'#a6291d');rect(x-1,y-1,3,3,ink)
}
function embers(x,y,t){
 for(let j=0;j<14;j++){
   const h=(t+j*11)%59;
   rect(x+(j*13)%43-21+Math.sin(h*.15+j)*4,y-h*.85,2,3,h>43?'#d94421':'#ffaf25')
 }
 rect(x-21,y-10,42,12,t%18<10?'#ff602033':'#ffdf7433')
}
function undergroundLife(n,t){
 if(n===0){
   mouse(42,176,t);mist(235,59,t,'#d4e5ef',-13)
 }
 if(n===1){
   welder(194,172,t)
 }
 if(n===2){
   const u=t%88;
   rect(103,45+Math.min(126,u*u*.052),2,5,'#99ceeb');
   if(u>49)for(const d of [-1,1])rect(103+d*(u-49)*.6,173-5*Math.sin(Math.PI*(u-49)/39),4,1,'#b0e8ff')
 }
 if(n===3){
   for(const [x,y] of [[315,104],[362,135],[245,95]]){
     rect(x-14,y-3,30,7,ink);
     for(let i=0;i<9+Math.sin(t*.19+x)*4;i++)rect(x-12+i*2,y-1,1,3,i>9?'#ff6d38':'#94ef83')
   }
 }
 if(n===4)mouse(126,139,t);
 if(n===5){
   gauge(129,43,t,12);gauge(183,71,t+39,8);
   if(!world.ventOff)mist(334,146,t,'#87fcf2',14)
 }
 if(n===6)embers(335,142,t);
 if(n===7){
   gauge(282,60,t,8);gauge(312,61,t+38,7);mist(323,38,t,'#ffdbc6',16);embers(323,145,t)
 }
}
function harbourLife(n,t){
 if(n<5){
   for(let j=0;j<24;j++){
     const h=Math.sin(t*.076+j);
     rect(9+(j*89)%414+4*h,136+(j*13)%26,6+4*h,1,j%2?'#ffda88b3':'#99deff99')
   }
 }
 if(n===0||n===2){
   const u=t%227,x=n===0?213:259;
   if(u<46){
     c.save();c.translate(x+u*1.6,149-23*Math.sin(u*Math.PI/46));c.rotate((u-23)*.048);
     sprite('scenery',5,0,4,17);c.restore()
   }
   if(u>=46&&u<68)for(const d of [-1,1])rect(x+74+d*(u-46),148,6,1,'#b3faff');
   if(n===2)gull(376-u*2.15,59+92*Math.exp(-(((u-43)/19)**2)),t,28)
 }
 if(n===1){
   const x=t%554-61,y=150+Math.sin(t*.11)*1.5;
   extra('harbourart',t%48<24?4:5,x,y,.219);
   mist(x-12,y-43,t,'#bac3cf',-20);
   for(let j=0;j<6;j++)rect(x-29-j*6,y+Math.sin(t*.2+j)*2,6,1,'#a6daff')
 }
 if(n===3)welder(162,130,t,.12);
 if(n===4){
   if(t%85<17)glint(311,77,3,'#ff6656');
   for(let j=0;j<6;j++)rect(285+j*6,101,3,2,(t+j*32)%157<98?'#ffde87':'#443440')
 }
 if(n===5){
   extra('locals',10+ +(t%232>164),157,112,.216);
   for(let j=0;j<10;j++)rect(253+j*2,111,1,-5-Math.sin(t*.17+j)*4,j>7?gold:'#77efa1')
 }
 if(n>=6){
   for(let i=0;i<4;i++){
     const x=(n===6?[104,153,286,342]:[70,158,270,361])[i];
     for(let j=0;j<17;j++)rect(x+j*3*Math.sin(t*.022+i)-j,27+j*7,4+2*j,7,['#ff5fd723','#75f9e426','#ffcf4f28'][i%3])
   }
   if(n===7)for(let j=0;j<6;j++){
     const x=66+j*59;
     extra('harbourart',14+Math.floor((t+j*37)/22)%2,x,161,.131,j%2?1:-1);
     if((t+j*47)%197<6)glint(x,137,5)
   }
 }
}
const streetLife=[neighbourhood,tramLife,cafeLife,undergroundLife,harbourLife];
