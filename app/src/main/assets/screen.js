'use strict';
const canvas=document.querySelector('canvas'),c=canvas.getContext('2d',{alpha:false}),art={};
c.scale(canvas.width/W,canvas.height/H);
c.imageSmoothingEnabled=false;
const ink='#160f20',gold='#ffd045',cream='#fff5cd';
const glyphs={'↑':[4,14,21,4,4,4,4],'↓':[4,4,4,4,21,14,4],'←':[0,4,8,31,8,4,0],'→':[0,4,2,31,2,4,0],',':[0,0,0,0,0,4,8],'„':[0,0,0,0,0,10,20],'”':[10,20,0,0,0,0,0]};
'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!?.+-/<>:'.split('').forEach((ch,i)=>{
 const hex=('0e11111f111111 1e11111e11111e 0f10101010100f 1e11111111111e 1f10101e10101f 1f10101e101010 0f10101711110f 1111111f111111 0e04040404040e 0702020212120c 11121418141211 1010101010101f 111b1515111111 11191513111111 0e11111111110e 1e11111e101010 0e11111115120d 1e11111e141211 0f10100e01011e 1f040404040404 1111111111110e 11111111110a04 11111115151b11 11110a040a1111 11110a04040404 1f01020408101f 0e11131519110e 040c040404040e 0e11010204081f 1e01010e01011e 02060a121f0202 1f10101e01011e 0e10101e11110e 1f010204080808 0e11110e11110e 0e11110f01010e 04040404040004 0e110102040004 00000000000606 0004041f040400 0000001f000000 01010204081010 02040810080402 08040201020408 00040000000400').split(' ')[i];
 glyphs[ch]=hex.match(/../g).map(a=>parseInt(a,16));
});
const letters={Ł:'L',Ń:'N',Ą:'A',Ę:'E',Ó:'O',Ś:'S',Ż:'Z',Ź:'Z',Ć:'C'};
function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
// A score or location can contain hundreds of glyph pixels. Reuse its
// pixel grid between frames; the 3x game canvas draws it without filtering.
const labels=new Map();
function label(s,x,y,size=1,color=cream,center=true,bold=0,ctx=c){
 if(!s)return;
 const key=[size,color,bold,s].join('|');
 let img=labels.get(key);
 if(!img){
   img=document.createElement('canvas');
   img.width=Math.ceil(s.length*6*size+bold+3);
   img.height=Math.ceil(11*size+5);
   paintLabel(s,1,3*size+1,size,color,false,bold,img.getContext('2d'));
   if(labels.size>=192)labels.delete(labels.keys().next().value);
   labels.set(key,img)
 }
 ctx.drawImage(img,Math.round(x-(center?(s.length*6*size-size)/2:0))-1,Math.round(y)-3*size-1)
}
function paintLabel(s,x,y,size,color,center,bold,ctx){
 x=Math.round(x-(center?(s.length*6*size-size)/2:0));y=Math.round(y);
 for(let pass=0;pass<2;pass++){
   ctx.fillStyle=pass?color:ink;
   const dot=(a,b)=>ctx.fillRect(a-(1-pass),b-(1-pass),size+bold+2*(1-pass),size+3*(1-pass));
   for(let i=0;i<s.length;i++){
     let ch=s[i],g=glyphs[letters[ch]||ch],xx=x+i*6*size;
     if(!g)continue;
     for(let j=0;j<7;j++)for(let k=0;k<5;k++)if(g[j]&(16>>k))dot(xx+k*size,y+j*size);
     if('ŃÓŚŹĆŻ'.includes(ch)){dot(xx+2*size,y-2*size);if(ch!=='Ż')dot(xx+3*size,y-3*size)}
     if('ĄĘ'.includes(ch))dot(xx+3*size,y+7*size);
     if(ch==='Ł'){dot(xx+size,y+3*size);dot(xx+size*2,y+size*2)}
   }
 }
}
function sprite(sheet,i,x,y,w,d=1,anchor=.5,ctx=c){
 const a=frames[sheet][i],h=Math.round(w*a[3]/a[2]);
 ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(d,1);
 const crop=art[sheet].width===960?a:nativeCrops[sheet]?.[i]||a;
 ctx.drawImage(art[sheet],...crop,-Math.round(anchor*w),-h,Math.round(w),h);ctx.restore();
}
function shadow(x,y,w){
 rect(x-w/2,y-2,w,4,'#200f24a6');rect(x-w*.35,y-4,w*.7,2,'#200f2477');rect(x-w*.35,y+2,w*.7,2,'#200f2477');
}
const anchors=[.5,.5,.5,.5,.46,.39,.33,.51,.5,.46,.5,.49];
function man(i,x,y,d=1,scale=1,id='hero',ctx=c){
 if(id==='rykaczewski'&&book.suit&&book.stamps===31)id='suit';
 if(i>=12)return extendedPose(id,i,x,y,d,scale,ctx);
 const h=frames[id][0][3],f=frames[id][i];
 const anchor=anchors[i];
 sprite(id,i,x,y,f[2]*(id==='tomczak'?100:94)/h*scale,d,anchor,ctx);
}
function foe(i,x,y,d=-1){
 sprite('foes',i,x,y,frames.foes[i][2]*(i>=8?.625:.535),d,[.5,.5,.375,.5,.5,.5,.45,.5,.5,.47,.35,.5][i]);
}
function prop(id,x,y,w){if(id>=12)return gear(id,x,y,w);sprite('items',id,x,y,w||[51,57,58,58,42,15,32,49,32,32,34,32][id])}
// Palm centres in local atlas pixels: idle, three steps, wind-up, strike, jump, hurt.
const palms={
 hero:[[94,36],[81,76],[58,55],[85,51],[128,64],[149,35],[90,30],[118,43]],
 szoplik:[[82,48],[83,48],[63,53],[88,48],[126,70],[126,39],[67,42],[100,44]],
 rykaczewski:[[80,52],[85,54],[60,56],[88,55],[110,76],[130,41],[70,50],[105,51]],
 tomczak:[[101,48],[80,87],[51,70],[85,70],[121,73],[148,43],[94,36],[113,55]],
 horacy:[[95,62],[76,73],[52,73],[85,67],[106,84],[142,49],[90,57],[114,58]]
};
// Stamp square pixels along the shaft so even diagonal poses stay crisp.
function weaponSprite(kind,x,y,d,angle,hand){
 c.save();c.translate(Math.round(x),Math.round(y));c.scale(d,1);
 const cos=Math.cos(angle),sin=Math.sin(angle),end=weapons[kind].length;
 function line(from,to,offset,width,color){
   for(let j=from;j<=to;j++)rect(j*cos-offset*sin-(width>>1),j*sin+offset*cos-(width>>1),width,width,color);
 }
 const w=weapons[kind];
 if(w.frame){
   const [,,width,height]=frames.scenery[w.frame];
   c.save();c.rotate(angle);
   if(w.vertical){
     c.rotate(Math.PI/2);
     sprite('scenery',w.frame,kind==='gutter'?2:0,height/2-end,width/2);
   }else sprite('scenery',w.frame,end-width/4,height/4,width/2);
   c.restore();
 }else if(w.pic){
   if(kind==='chain'){
     for(let i=0;i<end;i+=5){line(i,i+3,0,6,ink);line(i,i+3,0,4,'#aaa4af');line(i,i+2,0,2,ink)}
   }else{
     c.save();c.rotate(angle+(kind==='bottle'?1.57:kind==='can'?1.57:.77));
     const w=kind==='bottle'?10:kind==='can'?14:kind==='oar'?43:30;
     gear(weapons[kind].pic,w*.43,5,w);c.restore();
   }
 }else if(kind==='board'){
   line(-6,end,0,9,ink);line(-6,end,0,7,'#924421');line(-6,end,-1,5,'#da8139');
   line(-7,end,-3,1,'#ffdf86');line(11,28,0,1,'#ac5026');
   for(const j of [end-7,end]){line(j,j,0,3,ink);line(j,j,-1,1,cream)}
 }else if(kind==='bar'){
   for(const [w,col] of [[6,ink],[4,'#be3440'],[1,'#ff9972']]){
     line(-7,end,0,w,col);
     for(let j=0;j<=7;j++)line(end-Math.round(j*j/13),end-Math.round(j*j/13),j,w,col);
   }
   line(-7,1,0,3,'#9dacbe');
 }else{
   line(-7,6,0,6,ink);line(-6,5,0,3,'#ac4c29');
   for(let j=6;j<=end;j++)line(j,j,0,Math.min(9,2*(end-j)+1),ink);
   for(let j=7;j<end;j++)line(j,j,0,Math.min(7,2*(end-j)-1),'#93accc');
   line(8,end-4,-2,2,cream);line(5,6,0,10,ink);line(5,6,0,7,gold);
 }
 if(hand){
   rect(-5,-4,10,9,ink);rect(-4,-5,7,11,ink);rect(-4,-3,8,7,'#b65532');
   for(let j=-3;j<=2;j+=2)rect(j,-4,1,5,'#ffb36b');
   rect(0,-2,4,3,'#ffcd85');rect(-3,3,6,1,'#793125');
 }
 c.restore();
}
function armedPose(i,y){
 const id=p.hero.id,a=frames[id][i],s=(id==='tomczak'?100:94)/frames[id][0][3];
 const [u,v]=palms[id][i>=8?i-2:i],d=p.dir;
 let x=p.x+d*(Math.round(u*s)-Math.round(a[2]*s*anchors[i])),yy=y+(v-a[3])*s;
 let angle=i===4?-1.61:i===5?Math.min(.52,(21-p.t)*.09):i===9?.65:-1.04;
 if(p.act==='bat'){
   if(i===4)angle=-2.28+(24-p.t)*.62;
   if(p.t<=14&&p.t>=7)angle=.62-(14-p.t)*.22;
   if(i===5&&p.weapon==='chain'){
     const tip=p.x+d*(weapons.chain.reach-10-Math.min(6,p.contact)*6);
     linkLine(x,yy,tip,yy+p.contact*2,2+p.contact);
     gear(24,tip,yy+p.contact*2+4,15);return
   }
 }
 const lift=p.pickup&&p.act===''?clamp((tick-p.pickup.tick)/7,0,1):1;
 if(lift<1){
   const w=weapons[p.weapon],upright=p.pickup.fixed&&w.vertical;
   const fromX=upright?p.pickup.x:p.pickup.x+(4-w.length/2)*d;
   const fromAngle=upright?-Math.PI/2:-.23;
   x+=(fromX-x)*(1-lift);yy+=(p.pickup.y-(upright?21:11)-yy)*(1-lift);
   angle=fromAngle+(angle-fromAngle)*lift;
 }
 weaponSprite(p.weapon,x,yy,d,angle,lift===1);
}
// Horizontal spans keep curved silhouettes on the game's pixel grid.
function oval(x,y,rx,ry,color){
 x=Math.round(x);y=Math.round(y);
 for(let row=-ry;row<=ry;row++){
   const half=Math.round(rx*Math.sqrt(1-(row/(ry+.35))**2));
   rect(x-half,y+row,2*half+1,1,color);
 }
}
function engineSmoke(t){
 // Overlapping lobes rise from the exposed engine, curl in the breeze and fade.
 c.save();
 for(let i=8;i>=0;i--){
   const age=t%13+i*13,seed=Math.floor(t/13)-i,f=age/117;
   const x=82+f*35+Math.sin(age*.084+seed*.57)*(2+f*6);
   const y=131-77*f-7*f*f+Math.sin(seed*1.9)*f*6;
   const r=Math.round(2+f*(9+2*Math.cos(seed*2)));
   const curl=Math.sin(seed*2+age*.048)*r*.65;
   c.globalAlpha=.86*(1-f)**1.35*Math.min(1,age/6);
   oval(x,y,r,r,'#524759');
   oval(x+curl,y-r*.6,r,r,'#827789');
   oval(x-r*.62,y-r*.32,Math.ceil(r*.68),Math.ceil(r*.7),'#ab9fa5');
   oval(x+curl-r*.23,y-r,Math.ceil(r*.68),Math.ceil(r*.53),'#d0c4bd');
   oval(x+curl-r*.41,y-r*1.25,Math.ceil(r*.36),Math.ceil(r*.21),'#f4dfc6');
 }
 c.restore();
}
function tomato(x,y){
 oval(x,y,5,4,'#50142a');oval(x,y,4,3,'#c71a1b');
 oval(x-1,y-1,3,2,'#fa4221');rect(x-3,y-2,2,1,'#ffce87');
 rect(x-2,y-4,5,1,'#4e731c');rect(x,y-5,1,3,'#b5ce41');
}
function neighbour(t){
 // Patch only the baked-in pan, forearm and extra hand on the sill.
 const patch=(sx,sy,w,h,x,y)=>c.drawImage(art.bg,2*sx,2*sy,2*w,2*h,x,y,w,h);
 for(let x=307;x<322;x+=5)patch(300,0,5,11,x,0);
 rect(307,11,11,13,'#231514');rect(310,23,8,12,'#231514');
 patch(318,23,6,12,318,11);
 rect(307,43,10,7,'#211315');patch(297,50,12,3,306,50);
 const cycle=Math.floor(t/420),phase=t%420;
 // The right elbow stays planted. Two quick waves, then a short rest.
 const wave=t%152,beat=wave<96?Math.sin(wave*Math.PI/24):0;
 const a=.39+.54*beat,dx=Math.sin(a),dy=-Math.cos(a);
 const hx=312+dx*8,hy=35+dy*8,px=hx+dx*14,py=hy+dy*14;
 function rod(x,y,u,v,size,color){
   const n=Math.ceil(Math.max(abs(u-x),abs(v-y)))||1;
   for(let j=0;j<=n;j++)rect(x+(u-x)*j/n-(size>>1),y+(v-y)*j/n-(size>>1),size,size,color);
 }
 function arm(x,y,u,v){
   rod(x,y,u,v,6,'#501e29');rod(x,y,u,v,4,'#d87243');rod(x-1,y,u-1,v,2,'#ffb272');
   oval(u,v,3,3,'#712c24');oval(u,v,2,2,'#ffae6a');rect(u-1,v-1,3,1,'#ffe0a6');
 }
 rod(hx-3*dx,hy-3*dy,px,py,4,ink);rod(hx-3*dx,hy-3*dy,px,py,2,'#955336');
 const width=Math.round(7-2*beat);
 oval(px,py,width+1,9,ink);oval(px,py,width,8,'#be7950');
 oval(px,py,width-1,7,'#271a29');oval(px,py+1,width-2,5,'#493044');
 rect(px-2,py-8,5,1,'#ffda9d');rect(px-width+2,py+1,1,3,'#9b7281');
 arm(312,35,hx,hy);rect(hx-2,hy+1,4,1,'#c35c3c');
 // Left hand reaches behind the geraniums, draws back and snaps forward.
 const poses=[[0,285,40],[40,285,40],[57,282,32],[77,288,22],
              [89,288,22],[96,274,31],[101,273,36],[123,285,40]];
 if(phase<123){
   const i=poses.findIndex(k=>k[0]>phase),[start,x,y]=poses[i-1],[end,u,v]=poses[i];
   const f=(phase-start)/(end-start),tx=x+(u-x)*f,ty=y+(v-y)*f;
   if(phase>=40){
     c.save();
     c.globalAlpha=Math.min(1,(phase-40)/6,(123-phase)/6);
     const ex=286+(tx-286)*.53,ey=35+(ty-35)*.38;
     rod(289,32,ex,ey,8,'#531442');rod(289,32,ex,ey,6,'#952662');
     rod(289,31,ex,ey-1,3,'#bc4076');arm(ex,ey,tx,ty);
     if(phase<96){tomato(tx-2,ty-3);rect(tx-3,ty,5,1,'#ffb577')}
     c.restore();
   }
   if(phase>=50&&phase<94)label(['CISZEJ!','MOJE OKNA!','BIS!'][cycle%3],366,25,1,gold);
 }
 const landing=[196,136,228][cycle%3];
 if(phase>=96&&phase<154){
   const f=(phase-96)/58;
   tomato(272+(landing-272)*f,28-68*f+219*f*f);
 }else if(phase>=154&&phase<204){
   const age=phase-154;
   oval(landing,179,Math.min(10,age+3),2,'#9c1924');
   rect(landing-4,178,8,1,'#ff5525');
   if(age<18)for(let j=-3;j<=3;j++){
     rect(landing+j*age*.45,178-(1+abs(j)%3)*age*(18-age)*.05,3,2,'#e73821');
   }
 }
}
function courtyard(t){
 engineSmoke(t);
 neighbour(t);
}
function station(t){
 // A black cat naps on the tram, then tries to catch a passing butterfly.
 const n=t%240,jump=Math.max(0,1-((n-105)/17)**2);
 const x=341+Math.round(jump*8),y=76-Math.round(23*jump);
 const pose=jump?3:n>=81&&n<=134?2:n>=48&&n<161?1:0;
 extra('harbourart',pose,x,y,.123);
 extra('harbourart',12+(t>>2)%2,474-n*1.08,36+Math.sin(t*.14)*5,.048);
 if(t%90<42){rect(332,130,7,4,'#ffcd49');rect(333,129,5,5,'#fffada')}
 if(t%127<9)for(let j=0;j<8;j++){
   const r=(t%127)*1.6;
   rect(367+r*Math.cos(j*.79),44+r*Math.sin(j*.79),2,2,j%2?cream:'#68e4ff');
 }
}
function background(cam,t=tick){
 c.drawImage(art.bg,-cam,0,W,H);
 if(cam>0){
   c.drawImage(art.street,W-cam,0,W,H);
   let x=W-cam;
   rect(x-5,0,10,180,'#3f2634');rect(x-3,0,4,179,'#86605c');rect(x-3,0,1,179,'#d58f64');
   for(let y=13;y<180;y+=40){rect(x-6,y,12,4,ink);rect(x-6,y,11,2,'#c0886b')}
 }
 c.save();c.translate(-cam,0);
 if(cam<W)courtyard(t);
 if(cam>0){c.save();c.translate(W,0);station(t);c.restore()}
 for(let j=0;j<12;j++){
   const age=(t+j*47)%220,x=(j%2)*W+12+(j*37)%140+age*.28+Math.sin(age*.07+j)*13;
   const y=age*.82;
   rect(x,y,4,2,'#88531f');rect(x+1,y-1,1+((age>>3)%3),2,j%3?gold:'#a6bd38');
 }
 c.restore();
}
function meter(x,y,w,h,hp,max){
 rect(x-2,y-2,w+4,h+4,ink);rect(x-1,y-1,w+2,h+2,cream);
 rect(x,y,w,h,'#b20f29');let n=Math.ceil(w*hp/max);
 rect(x,y,n,h,'#ffa115');rect(x,y,n,h-2,'#ffde20');rect(x,y,n,1,'#fff78b');
}
// Keep cover frames, collection bits and chapters indexed by stage.
const listeningOrder=records.map((_,i)=>i).sort((a,b)=>records[b].year-records[a].year);

// Horse mask, 28 × 24. Each charge colours six rows from the bottom.
const horseMask=[
 '..................##........',
 '.................#g#......##',
 '..............####rg#...##g#',
 '............##gwwggg####gs#.',
 '..........##gwwwgrrggrrgr#..',
 '.........#rgwwgrrrrgrrrs#...',
 '........#gwwgrr####rgrrrg#..',
 '.......#gwwrrs#w#w#srrrsg#..',
 '......#gwwrrrs#w##wsrrrsg#..',
 '.....#gwwrrrrrswwwsrrgrsg#..',
 '...###wgrrrrrrrssrrrggssg#..',
 '..#bhhwrgrrrrrrrrrrgggrsg#..',
 '.#hb##drrrrssrrrrrgggrssg#..',
 '.#b#s#drrssrrrrrrgggrrss#...',
 '#bd###dbssrrrrrrgggrrsss#...',
 '#dbbbbdh#srrrrrrrgrrrrss#...',
 '.#########srrrrrrrrrrsss#...',
 '...#w#####hsrrrrrrrrssss#...',
 '..#dwwww#d#ssrrrrrrrssss#...',
 '..#####dd#..#ssrrrrsssss#...',
 '...#ddd##...#sssssssss##....',
 '....###....#rsssss####......',
 '...........#ss####..........',
 '...........###..............'
];
function drawHorseMask(ctx,charge){
 const muted={'#':'#191327',d:'#373049',b:'#655f79',h:'#aaa6bf',s:'#645a72',r:'#8b8199',g:'#b6adbd',w:'#efe8df'};
 const lit={'#':'#220f21',d:'#2d2137',b:'#49405a',h:'#8c8da4',s:'#a33824',r:'#f47628',g:'#ffca43',w:'#fffbd2'};
 ctx.clearRect(0,0,28,24);
 horseMask.forEach((row,y)=>{
   const palette=y<24-charge*6?muted:lit;
   for(let x=0;x<row.length;x++)if(row[x]!=='.'){
     ctx.fillStyle=palette[row[x]];ctx.fillRect(x,y,1,1);
   }
 });
}
function updateHorseMask(){
 const mask=$('horseMask');
 if(!mask||mask.dataset.charge===String(p.noise))return;
 mask.dataset.charge=p.noise;
 drawHorseMask(mask.getContext('2d'),p.noise);
 $('star').setAttribute('aria-label',p.hero.special+' · Hałas '+p.noise+'/4'+(p.noise===4?' · Gotowy':''));
}
function hud(target){
 updateHorseMask();
 const side=(p.x-cam)/W;
 $('actions').style.opacity=(book.mirror?side<.31:side>.69)?'.67':'1';
 $('stick').style.opacity=(book.mirror?side>.76:side<.24)?'.58':'1';
 rect(9,5,31,31,p.hero.color);portrait(selected,10,6,29);
 if(p.idle>162&&selected===0&&p.idle%240<42)man(19,31,39,1,.29);
 label(p.hero.name,42,8,1,cream,false);
 meter(42,18,112,7,p.hp,p.hero.hp);
 label('HAŁAS '+p.noise+'/4',42,29,1,p.noise===4?gold:cream,false);
 if(p.bat&&!p.weaponPress)label(weapons[p.weapon].name+' X'+p.bat,102,29,1,cream,false);
 const e=focus&&focus.hp?focus:enemies.find(e=>e.hp);
 if(e){
    rect(11,39,20,20,ink);const [sheet,index]=sheetFor(e.type),a=frames[sheet][index];
    if(boss(e.type))portrait(e.type===2?7:e.type+1,12,40,18,true);
    else c.drawImage(art[sheet],a[0]+a[2]*.38,a[1],a[2]*.53,a[2]*.53,12,40,18,18);
    label(names[e.type],35,41,1,boss(e.type)?gold:cream,false);
    meter(35,51,boss(e.type)?146:80,5,e.hp,e.max);
 }
 label(String(score).padStart(6,'0'),216,9,2,cream,true,1);
 chapterHud(target);
}
function scene(){
 c.save();
 if(shake){
   rect(0,0,W,H,ink);
   const kick=world.kick||1,phase=(stun+shake)%2?1:-1;
   c.translate(Math.round(kick*phase*shake*.55),Math.round(Math.sin(stun+shake)*shake*.26));
 }
 routeBackground();
 c.translate(-cam,0);
 for(const a of world.remnants)drawFixture(a);
 for(const {x,y} of world.seats){
   shadow(x,y,36);sprite('harbourart',8,x,y,32)
 }
 for(const wreck of world.wrecks)drawWreck(wreck);
 if(level===4&&world.control)sprite('machinery',5,world.control.x,world.control.y,48);
 markers();const target=objectTarget();

 // Keep the hero readable during a cross-through or recoil. The small
 // rendering bias never changes the contact lane or the fighters' feet.
 const depth=a=>a===p&&p.inv?p.y+12:a.y;
 const stack=[...objects,...enemies,p,...world.incoming];
 if(world.waiting)stack.push(world.waiting);
 if(world.entry)stack.push(world.entry);
 stack.sort((a,b)=>depth(a)-depth(b));
 for(let a of stack){
   if(a===p)drawPlayer();
   else if(a.from!=null)drawArrival(a);
   else if(a.type!=null){
     c.save();
     const reach=a.state==='swing'||a.state==='rush'?53:35;
     if(!a.alt&&a.y>depth(p)&&a.y-p.y<40&&abs(a.x-p.x)<reach)c.globalAlpha=.55;
     if(!world.intro)drawEnemy(a);c.restore();
   }
   else if(a!==target)drawObject(a,target);
 }
 if(target)drawObject(target,target);
 missiles();
 if(!world.intro)drawSpeaker();
 drawThreats();
 for(let f of fx){
   if(f.kind==='arc'){electricArc(f.x,f.y,f.target.x,f.target.y-46,f.t);continue}
   if(f.kind==='gag'&&f.name==='gate'){gateDebris(f);continue}
   if(f.kind==='gag'){visualJoke(f);continue}
   if(f.kind==='label')continue;
   if(f.kind==='beat')beatImpact(f);
   if(f.kind==='hit')prop(10,f.x,f.y+16,Math.max(8,f.t*(f.big?5:3)));
   if(f.kind==='chip'||f.kind==='piece')rect(f.x,f.y,f.kind==='piece'?8:3,3,f.t%2?gold:'#c76524');
   if(f.range)drawSpecial(f);
 }
 drawHitboxes();
 c.restore();
 if(world.intro)drawEntrance(enemies[0],world.intro);
 else hud(target);
}

function drawSpecial(f){
 const age=25-f.t,r=Math.round(f.range*(1-.28*Math.min(1,age/24))),tint=f.t%3?f.color:cream;
 c.save();c.translate(Math.round(f.x),Math.round(f.y));c.scale(f.d,1);
 c.globalAlpha=Math.min(1,f.t/8);
 if(f.kind==='pull'){
   for(let j=0;j<3;j++){
     c.strokeStyle=j?f.color:cream;c.lineWidth=2;c.beginPath();
     c.ellipse(0,-46,f.range*f.t/6+j*5,24+f.t*4,0,0,7);c.stroke()
   }
 }else if(f.kind==='ring'){
   const floor=p.hero.id==='horacy';
   c.strokeStyle=tint;c.lineWidth=f.i===2?5:3;c.beginPath();c.ellipse(0,floor?-5:-48,r,r*(floor?.25:.45),0,0,7);c.stroke();
 }else if(f.kind==='wall'){
   for(let j=0;j<20;j++)rect(r-(j-10)**2*.36,-106+j*5,4+j%3,6,tint);
 }else if(f.kind==='slash'){
   for(let j=0;j<42;j++)rect(j*5,-17-(f.i%2?j:41-j)*2,6,2+Math.min(5,f.t/4),tint);
 }else{
   for(let d of [-1,1])for(let n=0;n<6;n++){
     let h=4+((age+n*5)%7)*4;
     rect((r-n*6)*d,-h,5,h,tint);
   }
 }
 c.restore();
}
function panel(x,y,w,h){
 rect(x-2,y-2,w+4,h+5,ink);rect(x,y,w,h,'#ffe096');rect(x+1,y+1,w-2,h-2,'#24172b');
}
function menu(t){
 background(0,Math.floor(t*.06));
 shadow(92,214,78);man(5,92,214,1,1.22);foe(3,217,168,-1);prop(10,166,135,42);
 shadow(348,206,56);foe(4,348,206);prop(1,269,210,76);
 sprite('items',8+Math.floor(t/170)%2,278,112+Math.sin(t/300)*3,42);
 rect(0,0,W,77,'#240f2252');
 label('GODBITE',216,13,6,'#c13420',true,3);label('GODBITE',216,9,6,gold,true,3);
 panel(110,55,212,23);label('TOUR DE SZCZECIN',216,59,2,cream,true,1);
 label('5 MUZYKÓW   /   5 ETAPÓW',216,83,1,gold);
 for(let i=0;i<5;i++)if(book.stamps&1<<i){rect(4+i*8,149,7,9,band[i].color);label(String(i+1),7+i*8,150)}
 panel(133,143,166,24);label('POSŁUCHAJ GODBITE',216,151,1,'#83ffbd');
 if(book.next){
   panel(22,177,185,31);label('NOWA TRASA',114,185,2,cream,true,1);
   panel(225,177,185,31);label('WZNÓW '+(book.next.level+1)+'-'+(book.next.wave+1),317,185,2,gold,true,1);
 }else{
   panel(127,177,178,31);label('GRAJ  >',216,185,2,t%1200<900?gold:cream,true,1)
 }
 rect(0,214,W,29,'#160f20ed');label('ETAPY',95,222,2,gold,true,1);label('WLEPKI / BIS',306,224,1,cream);
}
let retry=false;
let audition=-5000,picks=0;
function choose(n){
 audition=performance.now();picks++;
 selected=(n+band.length)%band.length;
 const note=band[selected].note;
 [1,1.5,2,1.5].forEach((ratio,i)=>musicTone(note*ratio,note*ratio*.95,.18,.065,selected===4?'noise':'triangle',.095*i));
}
function selection(t){
 plate('couch');rect(0,0,W,H,'#0e071ba8');
 const h=band[selected];
 label(retry?'REWANŻ  /  WALKA '+(wave+1):'WYBIERZ MUZYKA',216,12,2,gold,true,1);
 for(let j=0;j<band.length;j++){
   const x=56+j*80,b=band[j],on=j===selected;
   const age=t-audition;
   const slip=picks>0&&picks%3===0&&age<650&&!on?Math.round(Math.sin(age*.00483)*(selected-j)*2):0;
   rect(x-39,35,78,111,ink);rect(x-38,36,76,108,on?b.color:'#885c65');
   rect(x-36,38,72,104,on?'#713338':'#231e35');
   if(on){
     for(let k=0;k<8;k++)rect(x-36,60+k*9,72,2,'#8f473c');
     shadow(x,124,52);
     const pose=age<110?15:age<230?12:age<820?19:Math.floor(t/1100)%2?0:12;
     man(pose,x,124+Math.round(Math.sin(t*.008)*2),1,.82,b.id);
     rect(x-36,38,14,12,gold);label('P1',x-29,40,1,cream)
   }else{
     portrait(j,x-35+slip,48,70);
     if(slip)label('EJ!',x,113,1,b.color);
   }
   rect(x-36,128,72,14,on?'#b53123':ink);
   label(b.name,x,132,1,on?gold:cream);
 }
 rect(0,150,W,93,'#150f23ee');
 label(h.role+'  /  '+h.hp+' HP  /  '+h.special,216,157,1,h.color);
 label(h.tip,216,172);
 panel(118,190,196,32);
 label(retry?'REWANŻ':'DO WALKI!',216,199,2,gold,true,1);
 label('<  WRÓĆ',55,203);
 label('1 - 5',372,203,1,h.color);
 label(h.id==='horacy'?'TOMASZ HORACY JURKIEWICZ':h.first+' '+h.name,216,230);
}
function overlay(){
 rect(0,0,W,H,'#130d24a6');
 panel(62,37,308,169);
 const win=mode==='won';
 label(win?'NIEBUSZEWO GÓRĄ!':'GLEBA!',216,56,2,gold,true,1);
 label(win?'KIERUNEK ŁASZTOWNIA!':'NIE LEŻ TAK. SĄSIEDZI PATRZĄ.',216,89);
 label(win?'KONIEC PROTOTYPU':'POWTÓRZ TĘ WALKĘ',216,107);
 label('WYNIK  '+score,216,126,1,gold);
 panel(118,147,196,28);
 label(win?'ZAGRAJ ZNOWU':'WYBÓR MUZYKA',216,154,2,gold,true,1);
 label('MENU GŁÓWNE',216,187);
}
function resume(){
 if(mode==='paused')setMode('play');
 else if(mode==='select'){
   delete $('horseMask').dataset.charge;
   if(retry)launch(checkpoint);else showMap(pending);
 }else if(['title','lost','won'].includes(mode)){retry=mode==='lost';setMode('select')}
}
window.pauseFight=()=>{if(mode==='play')window.openOptions()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseFight()});
window.addEventListener('blur',()=>pauseFight());
const touches=new Map(),keys=new Set(),stick=$('stick'),knob=$('knob');
let joystick=null;
function resetPad(){
 touches.clear();keys.clear();joystick=null;knob.style.transform='';
 document.querySelectorAll('button').forEach(b=>b.classList.remove('down'));
}
function begin(a){
 if(a==='pause'){pauseFight();return}
 if(!held[a])buffer(a);
 held[a]=true;$(a).classList.add('down');
}
function release(a){if(a&&['hit','jump','star','dodge'].includes(a)){held[a]=false;$(a).classList.remove('down')}}
function steer(ev){
 let b=stick.getBoundingClientRect(),x=ev.clientX-b.left-b.width/2,y=ev.clientY-b.top-b.height/2;
 const r=b.width*.34,angle=Math.round(Math.atan2(y,x)*4/Math.PI)*Math.PI/4;
 axis=Math.hypot(x,y)<r*.22?{x:0,y:0}:{x:Math.round(Math.cos(angle)),y:Math.round(Math.sin(angle))};
 const travel=r/Math.max(1,Math.hypot(axis.x,axis.y));
 knob.style.transform='translate('+axis.x*travel*(book.mirror?-1:1)+'px,'+axis.y*travel+'px)';
}
// A tap that opens a modal must finish on the canvas before its links become active.
let menuTap;
window.addEventListener('click',ev=>{
 const tap=menuTap;menuTap=null;
 if(tap&&tap.mode===mode&&tap.target===ev.target)specialUI(tap.x,tap.y)
});
window.addEventListener('pointercancel',()=>{menuTap=null});
window.addEventListener('pointerdown',ev=>{
 menuTap=null;wake();
 const b=canvas.getBoundingClientRect(),y=(ev.clientY-b.top)*H/b.height,x=(ev.clientX-b.left)*W/b.width;
 if(mode==='title'||mode==='album'){
   menuTap={mode,x,y,target:ev.target};return
 }
 ev.preventDefault();
 if(mode!=='play'){
   if(specialUI(x,y))return;
   else if(mode==='select'){
     if(x>=16&&x<416&&y>=32&&y<=148)choose(Math.floor((x-16)/80));
     else if(y>=182&&y<=228){
       if(x>=114&&x<=318)resume();
       else if(x<110)setMode(retry?'lost':'title');
     }
   }
   else if(x>95&&x<337){
     if(y>=180&&y<213)setMode('title');
     else if(y>=135&&y<180)resume();
   }
   return;
 }
 const button=ev.target.closest('button');
 if(button){
   touches.set(ev.pointerId,button.id);begin(button.id);
 }else if((book.mirror?ev.clientX>innerWidth*.58:ev.clientX<innerWidth*.42)&&joystick===null){
   joystick=ev.pointerId;steer(ev);
 }
});
window.addEventListener('pointermove',ev=>{if(ev.pointerId===joystick)steer(ev)});
function up(ev){
 if(ev.pointerId===joystick){axis={x:0,y:0};joystick=null;knob.style.transform=''}
 const a=touches.get(ev.pointerId);touches.delete(ev.pointerId);
 releaseIfUnused(a);
}
window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);
window.addEventListener('contextmenu',ev=>ev.preventDefault());
const codes={
 ControlLeft:'hit',ControlRight:'hit',Space:'jump',AltLeft:'dodge',AltRight:'dodge',KeyZ:'star',
 KeyA:'hit',KeyJ:'jump',KeyK:'jump',KeyU:'dodge',KeyI:'star'
};
function releaseIfUnused(action){
 if(action&&![...keys].some(code=>codes[code]===action)&&![...touches.values()].includes(action))release(action)
}
function arrows(){
 if(joystick!==null)return;
 axis={x:+keys.has('ArrowRight')-keys.has('ArrowLeft'),y:+keys.has('ArrowDown')-keys.has('ArrowUp')};
}
window.addEventListener('keydown',e=>{
 if(mode==='play'&&(codes[e.code]||e.code.startsWith('Arrow')))e.preventDefault();
 if(e.repeat)return;wake();
 if(mode==='title'){
   if(e.code==='KeyL')openRecords();
    if(e.code==='KeyT')setMode('routes');
   if(e.code==='KeyB')setMode('album');
   if(e.code==='Enter'||e.code==='Space')specialUI(book.next?310:130,185);
   return
 }
 if(mode==='routes'){
   if(e.code==='ArrowUp')routeIndex=(routeIndex+4)%5;
   if(e.code==='ArrowDown')routeIndex=(routeIndex+1)%5;
   if(/^[1-5]$/.test(e.key))routePick(+e.key-1);
   if(e.code==='Enter')routePick(routeIndex);
   if(e.code==='Escape')setMode('title');return
 }
 if(mode==='cinema'){
    if(['Escape','Enter','Space'].includes(e.code))endFilm();
    return
  }
  if(mode==='map'){
   if(['Escape','Enter','Space'].includes(e.code))leaveMap();
   return
 }
 if(mode==='comic'){
   if(['ArrowLeft','Backspace'].includes(e.code))turnPage(false,true);
   if(['ArrowRight','Escape','Enter','Space'].includes(e.code))turnPage(e.code==='Escape');
   return
 }
 if(mode==='album'||mode==='concert'){
   if(mode==='album'&&/^[1-5]$/.test(e.key))openRecords(+e.key-1);
   if(mode==='album'&&e.code==='KeyG')specialUI(216,194);
   if(e.code==='Escape'||e.code==='Enter')specialUI(e.code==='Escape'?55:345,219);
   return
 }
 if(mode==='select'){
   if(['ArrowLeft','KeyA'].includes(e.code))choose(selected-1);
   if(['ArrowRight','KeyD'].includes(e.code))choose(selected+1);
   if(/^[1-5]$/.test(e.key))choose(Number(e.key)-1);
   if(e.code==='Escape')setMode(retry?'lost':'title');
   if(e.code==='Enter'||e.code==='Space')resume();
   return;
 }
 if(e.code==='Escape'||e.code==='KeyP'){if(mode==='lost')setMode('title');else mode==='paused'?resume():pauseFight();return}
 if(mode==='paused'&&e.code==='KeyQ'){setMode('title');return}
 if(mode!=='play'){if(e.code==='Enter'||e.code==='Space')resume();return}
 if(codes[e.code]||e.code.startsWith('Arrow'))keys.add(e.code);
 arrows();if(codes[e.code])begin(codes[e.code]);
});
window.addEventListener('keyup',e=>{
 if(!keys.delete(e.code))return;
 e.preventDefault();arrows();releaseIfUnused(codes[e.code])
});
let last=0,elapsed=0;
function frame(t){
 const speed=mode!=='play'?1:!p.hp&&p.t>14?.39:world.triumph&&!stun?.5:1;
 elapsed+=Math.min(83,t-last)*speed;last=t;
 while(elapsed>=1000/60){elapsed-=1000/60;if(mode==='play')update()}
 if(mode==='title')menu(t);
 else if(mode==='select')selection(t);
 else if(mode==='routes')routeMenu();
 else if(mode==='map'){
   cityMap(mapCheckpoint.level,t-mapStart,mapCheckpoint.wave);
   if(t-mapStart>=3950)leaveMap()
 }
 else if(mode==='cinema')filmFrame(t);
  else if(mode==='album')album();
 else if(mode==='concert')live(t);
 else if(mode==='comic')sceneCard(t);
 else{
   scene();
   if(mode==='play'){
     riff();
     const busy=stun||world.intro||p.act==='star'||p.act==='hurt'||world.steam>0||
       world.crate>20&&world.crate<90||enemies.some(e=>['aim','warn','rush','swing','dive'].includes(e.state));
     playAmbience(level,Math.round(cam/W),world.brake,busy)
   }else if(mode!=='paused')overlay()
 }
 requestAnimationFrame(frame);
}
rect(0,0,W,H,ink);label('GODBITE',216,112,3,gold);
const audioReady=loadAudio();
Promise.all([...band.map(h=>h.id),'commuters','locals','harbourart','covers','waiting','triumph','transit','szczecin','accents','fallen','breakers','machinery','techniques','yard','walk','cellar','dock','foes','items','bg','street','portrait','crew','bosses','gear','scenery','suit','tram','avenue','pub','fries','vault','boiler','quay','live','couch','moveone','movetwo','movethree','reactone','reacttwo','reactthree','comic1','comic2','comic3','faces'].map(k=>new Promise((resolve,reject)=>{
 const im=art[k]=new Image();im.onload=resolve;im.onerror=()=>reject(k);im.src=window.gameImages?.[k+'.png'] || k+'.png';
}))).then(()=>{setMode('title');requestAnimationFrame(frame)}).catch(e=>{console.error(e);label('BŁĄD GRAFIKI',216,157)});
