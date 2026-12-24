'use strict';
// Keep warning particles independent of combat randomness and the hitbox overlay.
const danger='#ff5146',frost='#80f4ff';
function warningDust(x,y,w,h,urgent,dir){
 const count=Math.max(4,Math.ceil(w/8));
 const stride=2*w/count;
 for(let i=0;i<count;i++){
   // Stagger small puffs across the footprint, drifting along the attack.
   const age=((tick+i*13)%22)/22;
   const drift=dir||(i<count/2?-1:1);
   const px=x-w+stride*(i+.5+drift*(age-.5)*.85);
   const py=y+h*((i*7%11)-5)*.15-age*age*(urgent?5:3);
   const size=Math.round((urgent?4:3)*Math.sin(Math.PI*age));
   if(!size)continue;
   rect(px-size,py+1,2*size,1,'#39273670');
   rect(px-size,py,2*size,1,urgent?'#ffcd91bd':'#e5c7a485');
   rect(px-1,py-1,Math.min(size,3),1,urgent?'#fff1c8e0':'#fff1c8a0');
   if(urgent)rect(px+drift*2,py-2-age*3,1,1,'#ffe2b7ce')
 }
}
function laneMark(x,y,w,h,urgent,dir=0){
 if(!book.hitboxes)return warningDust(x,y,w,h,urgent,dir);
 const tint=urgent?danger:gold;
 rect(x-w,y-h,w*2,h*2,tint+'48');
 for(const sign of [-1,1]){
   const edge=y+sign*h;
   rect(x-w,edge-1,w*2,3,ink+'a0');
   rect(x-w,edge,w*2,1,tint);
   for(const side of [-1,1]){
     rect(x+side*w-1,edge-(sign>0?6:1),3,8,tint);
     rect(x+side*w-(side>0?9:0),edge,9,2,cream)
   }
 }
 for(let j=0;j<w*2-12;j+=28){
   const u=j+(tick>>1)%28;
   if(u>w*2-12)continue;
   const arrow=dir||(j<w?1:-1);
   for(let k=-3;k<=3;k++)rect(x+(dir<0?w-u-6:u-w+6)-arrow*abs(k),y+k,3,1,tint)
 }
}
function laneFrom(x,end,y,h,urgent){
 laneMark((x+end)/2,y,abs(end-x)/2,h,urgent,Math.sign(end-x))
}
function markers(){
 for(const e of enemies){
   const d=e.dir,border=left+(d>0?W:0);
   if(e.state==='warn'||e.state==='rush'||secondSwing(e)){
     const rush=e.state==='rush',extra=e.charge?(rush?e.t:rushTime(e))*rushSpeed(e):0;
     laneFrom(e.x-d*meleeBehind,clamp(e.x+d*(meleeReach(e)+extra),left,left+W),e.y,meleeDepth,rush||e.t<12);
   }
   if(e.state==='dive')laneMark(e.x,e.y,...diveSize,!e.alt,d);
   if(e.state!=='aim')continue;
   const urgent=e.t<=14;
   if(e.type===7){
     for(const i of [-1,1]){
       if(e.split&&i<0&&e.t<=17)continue;
       const x=e.tx+i*26;
       laneMark(x,e.ty,...jawSize,e.t<=36);
       if(e.t<=36)sprite('machinery',7,x,e.ty+7,51);
       label(i===1&&e.split?'2':'1',x,e.ty-15,1,cream)
     }
   }else if(e.type===5)laneFrom(e.x,hookEnd(e),e.ty,hookDepth,urgent);
   else if(e.type===9)for(const y of hammerLanes(e))laneFrom(e.x,border,y,waveSize[1],urgent);
   else if(e.type===3)laneFrom(e.x,border,e.ty,canSize[1],urgent);
   else{
     const ground=e.x+d*Math.ceil(e.alt/6)*5;
     laneFrom(clamp(ground-d*diveSize[0],left,left+W),border,e.ty,diveSize[1],urgent)
   }
 }
 if(world.steam>=49)laneMark(left+216,world.line,216,11,world.steam<66);
 if(world.steam&&world.steam<=50)for(let j=0;j<68;j++){
   const age=(tick+j*7)%34;rect(left+j*6.4,world.line-age,7,9,'#ebffff97')
 }
 if(world.awning>=17)laneMark(world.dropX,202,...awningSize,world.awning<33);
 if(world.crate>=35&&world.crate<114){
   const x=world.crateX??left+225;
   laneMark(x,201,...cargoSize,world.crate<66);
   shadow(x,201,Math.min(116,(114-world.crate)*2))
 }
 for(const m of world.tapes){
   if(m.t>0)laneMark(m.x,m.y,echoWidth(m),16,m.t<25);
   c.save();c.globalAlpha=m.t>0?.55:.93;c.filter='sepia(1) hue-rotate(270deg) saturate(5)';
   strikeSprite(m.t>19?0:m.t>8?4:m.t>0?16:m.act==='heavy'?heavyKeys[selected][2]:
     m.act==='air'||m.act==='kick'?6:m.act==='upper'?38:m.act==='low'?36:5,m.x,m.y,m.dir);
   c.restore();label('ECHO '+(m.i+1),m.x,m.y-103,1,'#ff69bf')
 }
}
function linkLine(x,y,tx,ty,sag=0){
 const count=Math.max(1,Math.ceil(Math.hypot(tx-x,ty-y)/5));
 for(let j=0;j<count;j++){
   const u=j/count,a=x+(tx-x)*u,b=y+(ty-y)*u+sag*u*(1-u)*4;
   const wide=j%2===0;
   rect(a-3,b-2,7,5,ink);rect(a-2,b-1,5,3,wide?'#a77152':'#6d5764');
   rect(a-2,b-1,4,1,wide?cream:'#e39243');
   if(wide)rect(a-1,b,3,1,ink)
 }
}
function flare(x,y,r,tint){
 for(let j=0;j<8;j++){
   const a=j*Math.PI/4,b=j%2?.72:1;
   for(let k=3;k<r*b;k+=2)rect(x+Math.cos(a)*k-1,y+Math.sin(a)*k,3,2,k<r*.62?cream:tint)
 }
}
// The tail points to the actor. Animate the dots on the audio clock, even during hitstop.
function speechBubble(ctx,x,y,side,phase){
 ctx.save();
 ctx.translate(Math.round(x),Math.round(y));ctx.scale(side,1);
 function bar(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
 bar(-2,-11,20,9,ink);bar(0,-13,16,13,ink);
 bar(0,-4,7,5,ink);bar(-1,1,5,2,ink);bar(-2,3,3,1,ink);
 bar(-1,-10,18,7,cream);bar(1,-12,14,11,cream);
 bar(1,-2,14,1,'#e1ae65');bar(1,-3,4,3,cream);bar(0,0,3,1,cream);bar(0,1,1,1,cream);
 bar(2,-11,10,1,'#fff');
 for(let i=0;i<3;i++){
   const active=(side>0?i:2-i)===phase;
   bar(3+i*4,active?-9:-7,2,2,ink)
 }
 ctx.restore()
}
function drawSpeaker(offset=0){
 const a=speaking?.actor;
 if(!a||mode!=='play'||!book.effects||speaking.ctx.state!=='running')return;
 const hero=a===p,age=speaking.ctx.currentTime-speaking.start;
 if(age<0||age>=speaking.duration||(!hero&&!enemies.includes(a)))return;
 if(a.x<cam||a.x>cam+W||hero&&!p.hp)return;
 const down=!hero&&(a.state==='down'||a.state==='ko'||a.state==='rise'&&a.landed!=null&&a.t>=10);
 const alert=!hero&&(a.state==='aim'||a.state==='warn'||a.state==='wait'||secondSwing(a));
 const lift=hero?a.z+soloLift():enemyLift(a)+(a.alt||0);
 const crouched=world.intro>24||a.state==='dizzy'&&a.t>5;
 const height=hero?(selected===3?100:94):down?37:enemyHeight[a.type]*(crouched ? .74:1);
 const top=a.y-lift-height;
 const side=a.x-cam<42?1:a.x-cam>W-42?-1:-a.dir;
 const minY=world.intro?46:a.x-cam<190?74:58;
 const sideShift=alert||top<minY+7||a.state==='dizzy'?20:5;
 const x=a.x-offset+side*(down?22:sideShift);
 const y=Math.max(minY,top-7);
 speechBubble(c,x,y,side,Math.floor(age*9)%4)
}
function drawThreats(){
 for(const e of enemies){
   const s=e.state,d=e.dir;
   if(s==='aim'||s==='warn'||secondSwing(e)){
     const hard=breaksBlock(e),mark=secondSwing(e)?'2':hard?'!!':'!';
     const y=Math.max(55,e.y-(e.alt||0)-(boss(e.type)?132:113));
     label(mark,e.x,y,2,hard?danger:e.t<8?cream:frost,true,1)
   }
   if(s==='cast'||s==='reel'){
     const x=e.tip,y=e.ty-53,hand=e.x+d*50;
     if((x-hand)*d>7)linkLine(hand,e.y-64,x,y,s==='cast'?6:1);
     sprite('machinery',6,x,y+11,21,-d);
     if(s==='cast')speedLines(x,y+5,d,3,'#ffab60');
     else if(e.t>8)flare(x,y,(e.t-8)*4,gold)
   }
   if(s==='rush'||s==='swing'&&tick-e.struck<5){
     const u=s==='rush'?0:(tick-e.struck)/5;
     const r=meleeReach(e),tint=e.type===4?frost:e.type===2?gold:'#ff714f';
     for(let j=-12;j<=12;j++){
       const h=j*2;
       rect(e.x+d*(r-abs(j)*.7)-2,e.y-54+h,4,2,j%4?tint:cream)
     }
     if(s==='swing')flare(e.x+d*r,e.y-54,(1-u)*16,tint)
   }
   if(book.hitboxes&&s==='dive'&&!e.alt)for(const sign of [-1,1])rect(e.x+sign*27-4,e.y-3,9,2,danger);
   if(e.type===10&&objects.some(o=>o.id===28&&o.hp)){
     for(const o of objects)if(o.id===28&&o.hp)label('V',o.x,o.y-78,2,'#ff73e3')
   }
 }
 for(const m of world.tapes)if(m.t<=0)for(const d of [-1,1]){
   const w=echoWidth(m);rect(m.x+(d<0?-w:0),m.y-42+m.t,w,4,'#ff69bf');flare(m.x+d*w,m.y-43+m.t,12+m.t,cream)
 }
 if(world.crate&&world.crate<114){
   const t=world.crate,x=world.crateX??left+225;
   const y=t>35?208-205*(1-clamp((90-t)/55,0,1)**2):208-215*((35-t)/35)**1.5;
   rect(x-2,0,5,Math.max(0,y-109),ink);rect(x,0,2,Math.max(0,y-109),'#aa816a');
   c.save();c.globalAlpha=t>35||t<30?.85:1;
   sprite('machinery',3,x,y,120);c.restore();
   if(t>35&&x>=cam&&x<=cam+W)label('KONTENER / ODSKOCZ!',clamp(x,cam+62,cam+370),Math.max(91,y-37),1,cream);
 }
 if(world.awning&&world.awning<42){
   const y=208-177*(Math.max(0,world.awning-17)/25)**1.6;
   c.save();c.globalAlpha=Math.min(1,world.awning/12);
   rect(world.dropX-53,y-27,106,28,ink);
   for(let j=0;j<10;j++){
     const x=world.dropX-50+j*10,color=j%2?cream:'#b83231';
     rect(x,y-25,10,20,color);oval(x+5,y-6,5,5,color)
   }
   rect(world.dropX-50,y-10,100,2,'#421a325c');c.restore()
 }
}
function missiles(){
 for(const b of world.bolts){
   const d=Math.sign(b.v),age=(b.wave?178:b.weapon?68:120)-b.t;
   const tint=b.wave?(b.back?frost:gold):b.friend?p.hero.color:'#ff7954';
   shadow(b.x,b.y,b.wave?27:22);
   if(b.wave){
     // The leading crest travels with the point that deals damage.
     const phase=[0,1,2,1][Math.floor(age/3)%4];
     sprite('breakers',phase+(b.back?3:0),b.x,b.y+2,42,d,.67);
     if(age<7){
       flare(b.x,b.y-8,20-age*2,cream);
       electricArc(b.source.x+d*52,b.source.y-59,b.x,b.y-7,age)
     }
     if(b.back&&abs(b.x-left-216)>185)flare(b.x,b.y-18,12,frost);
     continue
   }
   const kind=b.weapon||'can',w=weapons[kind],disc=kind==='cymbal',fish=kind==='fish';
   const release=b.source&&!b.friend?clamp(1-age/10,0,1):0;
   const y=b.y-44-11*Math.sin(Math.min(1,age/(b.weapon?55:82))*Math.PI)+release*((b.handY??b.y)-b.y-23);
   c.save();c.translate(Math.round(b.x),Math.round(y));c.scale(d,1);
   for(let j=1;j<=4;j++){
     const offset=(age+j*7)%9;
     rect(-11-j*5-offset,j*4-10,5+offset,1,j===2?cream:tint);
     if(kind==='can'||fish)rect(-j*9,offset-6,2,2,frost)
   }
   if(disc){
     oval(0,0,20,5,ink);oval(0,0,19,4,gold);rect(-17,0,34,2,cream);
     sprite('scenery',w.frame,0,4,36);
     flare(age%12*3-16,0,6,cream)
   }else{
     c.rotate(fish?Math.sin(age*.51)*.48:kind==='chain'?0:kind==='can'?age*.21:age*.32);
     if(w.frame){
       const [,,width,height]=frames.scenery[w.frame];
       sprite('scenery',w.frame,0,height/4,width/2)
     }else if(w.pic){
       const size=kind==='can'?14:kind==='chain'?26:kind==='bottle'?11:kind==='oar'?39:26;
       const [,,width,height]=frames.gear[w.pic-12];
       gear(w.pic,0,size*height/width/2,size)
     }else weaponSprite(kind,-w.length/2,0,1,0,false);
   }
   c.restore();
   rect(b.x-6,b.y-1,13,2,tint)
 }
}

// Impact is immediate across the whole span. The following frames dissipate inwards.
function beatImpact(f){
 const age=10-f.t,r=f.span;
 c.save();c.translate(f.x,f.y);c.scale(f.d,1);
 c.globalAlpha=f.t/10;
 for(let j=f.front?-22:-r;j<=r;j+=4){
   const q=j/r,h=Math.sin(q*Math.PI*4+age*.47);
   if(selected===0){
     const y=-52+Math.sin(j*.13+age)*8;
     rect(j,y,5,4,cream);rect(j,y-3,5,2,gold)
   }else if(selected===1){
     const height=26+Math.abs(h)*55;
     rect(j,-51-height/2,3,height,f.color+'87');rect(j,-52-height/2,3,4,cream)
   }else if(selected===2){
     const y=-48+(q-.5)*(f.i%2?78:-78);
     rect(j,y,6,6,f.color);rect(j,y,5,2,cream);
     if(j%3===0)rect(j,y+h*12,8,2,f.color)
   }else if(selected===3){
     const y=-3+h*4;
     rect(j,y,6,4,f.color);rect(j,y+1,4,1,cream);
     if((j+3)%12===0)rect(j,y-age*(3+h),4,5,cream)
   }else{
     const y=Math.sqrt(Math.max(0,1-q*q))*19;
     for(const side of [-1,1])rect(j,side*y,5,4,f.i===2?cream:f.color)
   }
 }
 for(const sign of f.front?[1]:[-1,1])flare(sign*r,selected>2?-5:-48,18-age,f.color);
 c.restore()
}
// Primary ink, shadow colour and resting tilt. Angles diminish on longer lines.
const popStyles={
 heal:['#96ff72','#13bc91',.085],guard:['#8afaff','#4084ff',.12],
 loot:['#ffe853','#ff8525',.11],power:['#ff7acb','#ac42ff',.19],
 impact:['#ff9651','#ff375a',.16],combo:['#fff498','#ee4278',.09],
 alert:['#ff845f','#e52556',.055],bonus:['#81ffcc','#3d9aff',.06]
};
function burstText(text,x,y,color,age,leftTime,style,seed){
 const [base,edge,tilt]=popStyles[style],dir=seed%2?1:-1;
 const enter=Math.max(0,1-age/9),exit=Math.max(0,1-leftTime/12);
 const spring=Math.sin(age*.65)*Math.exp(-age*.19);
 const small=style==='combo',wide=text.length>16;
 const scale=Math.min(380/(6*text.length),(wide?1.06:small?1.12:1.24)*
   (1+.37*spring-.5*enter**3-.62*exit**2));
 const angle=dir*Math.min(tilt+(seed%5)*.009,1.35/text.length)*
   (1+1.55*enter**2-.35*spring+exit);
 const margin=(text.length*3+1)*scale*(1+.1*spring)+3;
 c.save();c.translate(clamp(x,margin,W-margin),y);c.rotate(angle);
 c.scale(scale*(1+.1*spring),scale*(1-.12*spring));
 c.globalAlpha=Math.min(1,(age+1)/3,1-exit**2);
 const half=text.length*3;
 if(age<14&&!small){
   const r=age/14;
   for(const side of [-1,1]){
     const u=side*(half+4+7*r),v=side*5*r;
     if(style==='heal'||style==='loot'||style==='bonus'){
       rect(u-3,v-1,6,2,edge);rect(u-1,v-4,2,8,cream)
     }else for(let j=-1;j<=1;j++){
       rect(u-2,j*(3+4*r),5-r*4,2,j?edge:cream)
     }
   }
 }
 // Draw at double resolution for a thin outline around each glyph.
 c.scale(.5,.5);
 label(text,0,-6,2,edge,true,0);
 label(text,0,-8,2,age<2?cream:color||base,true,0);
 c.beginPath();c.rect(-half*2-2,-18,half*4+4,14);c.clip();
 label(text,0,-8,2,cream,true,0);
 c.restore()
}
function popObstacles(){
 const boxes=[{x:91,y:29,w:91,h:30},{x:224,y:23,w:91,h:23}];
 function body(x,y,height,width){
   boxes.push({x:x-cam,y:y-height/2,w:width,h:height/2})
 }
 body(p.x,p.y-p.z-soloLift(),110,38);
 for(const e of enemies){
   const lift=enemyLift(e);
   const h=e.state==='down'||e.state==='ko'?45:e.type===6?46:boss(e.type)?124:105;
   body(e.x,e.y-(e.alt||0)-lift,h,36);
   if(e.state==='warn'||e.state==='aim'||secondSwing(e))body(e.x,e.y,138,13)
 }
 return boxes
}
function popSlot(boxes,x,y,w,h,side,previous){
 const fits=(u,v)=>u>=w&&u<=W-w&&v>=h&&v<=H-h&&
   !boxes.some(b=>abs(b.x-u)<b.w+w&&abs(b.y-v)<b.h+h);
 if(previous&&fits(previous.x,previous.y))return previous;
 let best=null,cost=Infinity;
 for(let v=48;v<=141;v+=4)for(let u=w;u<=W-w;u+=6){
   const dx=u-x,dy=v-y;
   const score=(side?abs(dx)-w-26:dx)**2+dy*dy*2+(dx*side<0?640:0);
   if((!side||abs(dx)<w+96)&&score<cost&&fits(u,v)){cost=score;best={x:u,y:v,w,h}}
 }
 return best
}
function styleRise(style,age,enter,exit){
 if(style==='heal'||style==='loot')return 6*enter**2-7*age/52-2*exit;
 if(style==='guard')return -5*enter**2+4*exit**2;
 return 5*enter**2-4*Math.sin(age*Math.PI/52)+6*exit**2
}
function floatingText(boxes){
 for(const f of fx)if(f.kind==='label'){
   const age=52-f.t,side=f.seed%2?1:-1,x=f.x-cam;
   const w=Math.ceil(f.text.length*4.25)+7;
   if(abs(x-W/2)>W/2+w)continue;
   const y=clamp(f.y-22,72,113);
   // Reserve the entire arc so the letters don't shuffle during the bounce.
   const slot=popSlot(boxes,x,y,w,17,side,f.slot);
   if(!slot)continue;
   boxes.push(slot);f.slot=slot;
   const enter=Math.max(0,1-age/9),exit=Math.max(0,1-f.t/12);
   const dx=Math.sign(slot.x-x)*(3-9*enter**2+3*exit);
   const dy=styleRise(f.style,age,enter,exit);
   burstText(f.text,slot.x+dx,slot.y+dy,f.color,age,f.t,f.style,f.seed)
 }
}
function hudMessage(boxes,text,y,color){
 const w=text.length*3+4,h=8;
 const slot=popSlot(boxes,216,y,w,h,0,{x:216,y,w,h})||{x:216,y,w,h};
 label(text,slot.x,slot.y-3,1,color);
 boxes.push(slot)
}
function banner(boxes){
 const {s,t,total}=notice,age=total-t;
 const reward=/NOWA PŁYTA|HAŁAS|GARNITUR|WLEPKA|MASKA|KOMPLET/.test(s);
 const warning=/PARA!|HAMOWANIE|GŁOŚNIK|DŹWIG/.test(s);
 const color=/WLEPKA|MASKA/.test(s)?'#ff88ca':s.includes(' / ')?frost:null;
 const w=Math.min(208,Math.ceil(s.length*4.2)+6);
 const slot=popSlot(boxes,216,65,w,14,0,notice.slot||{x:216,y:65,w,h:14})||
   {x:216,y:65,w,h:14};
 notice.slot=slot;
 burstText(s,slot.x,slot.y-4*Math.max(0,1-age/8)**2,color,age,t,reward?'bonus':warning?'alert':'loot',s.length);
 boxes.push(slot)
}
