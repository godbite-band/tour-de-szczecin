'use strict';
// A page is one speaker and one uninterrupted shot. Portrait numbers match the face sheet.
const cast=['ZIELIŃSKI','SZOPLIK','RYKACZEWSKI','TOMCZAK','HORACY','MARTA / REALIZATORKA','PANI HALINA','KLUCZNIK','KASOWNIK','KRÓL MEW','SPAWACZ POGŁOS','DJ DAREXXX','ŁASZTOWNIA','BUS'];
const chaptersFilm=['PIĄTEK / NIEBUSZEWO','LINIA 2 / DWORZEC NIEBUSZEWO','PLAC RODŁA / TELEFON Z KLUBU','DEPTAK BOGUSŁAWA / ODBIÓR','MOST DŁUGI / W DRODZE NA SCENĘ','ŁASZTOWNIA / PRÓBA SIŁ','ŁASZTOWNIA / CZWARTE UDERZENIE','PO KONCERCIE / BIS'];
const dialogue=[
 [
 ['couch',5,'Chłopaki, gdzie jesteście? Pod sceną już śpiewają wasz refren!'],
 [0,1,'Właśnie ruszamy. Kolumny już w drodze, a my tylko wrzucimy kufer do busa.'],
 ['couch',2,'Kto ma kluczyki?'],
 ['couch',0,'Ja. Wsiadajcie!'],
 [1,13,'Krr... Krr... Krr...'],
 [1,1,'No, to dojechaliśmy. Wysiadka.'],
 [0,4,'Czekaj, to brzmi jak początek naszego numeru! Nagrałem. Marta, sprawdź czat.'],
 [2,11,'Też jestem na tym czacie. Fajny wstęp. Dokleję go do waszej próby i puszczę zamiast koncertu.'],
 [2,2,'Tej z kuchni? Przecież w drugiej zwrotce słychać lodówkę!'],
 [0,3,'Ale jak równo buczy.'],
 [2,5,'On mówi serio! DJ DAREXXX zajął mi konsoletę. Przyjedźcie, zanim włączy taśmę!'],
 [1,7,'A wy dokąd? Całą noc graliście mi pod oknem. Klucz do bramy oddam za pięć minut ciszy!'],
 [1,0,'Dobra, najpierw odzyskamy klucz. Potem z kufrem na przystanek. Dwójką dojedziemy do placu Rodła.']
 ],
 [
 [3,2,'Brama otwarta! Tylko jak my ten kufer wciągniemy do tramwaju?'],
 [3,1,'Łap za uchwyt. Na trzy. Raz, dwa...'],
 [3,2,'Au! Miałeś czekać do trzech!'],
 [3,1,'A ty miałeś zabrać nogę.'],
 [3,3,'Panowie, zgubiliśmy kółko. Schowam do kieszeni, w klubie je przykręcę.'],
 [4,8,'Bilety do kontroli! A te kolorowe paski? Też skasuję.'],
 [4,4,'Ej, co pan robi?! To opaski na festiwal!'],
 [4,8,'No popatrzcie. Wszystkie pięć za jednym kłapnięciem.'],
 [4,0,'Złapcie go! Może jeszcze da się je skleić.']
 ],
 [
 ['avenue',0,'Marta, jesteśmy na placu Rodła. Kontroler pociął nam opaski. Wpuścisz nas bez nich?'],
 [5,5,'Ochrona was nie puści. Ale w klubie na Bogusława mają zapasowe. Pytajcie w okienku przy barze.'],
 [5,5,'I pospieszcie się. DJ DAREXXX już sprawdza taśmę na dużych głośnikach.'],
 ['pub',2,'Słyszycie to buczenie? Tu, na deptaku?'],
 ['pub',1,'Poznaję. Nasza lodówka.'],
 [6,4,'Patrzcie, tam jest okienko! A na naszych opaskach siedzi mewa. W koronie.'],
 [6,9,'Kraaa!'],
 [6,3,'Porwała opaski! Gońcie ją, a ja kupię porcję frytek. Mam pomysł.']
 ],
 [
 [6,2,'Jak ty go namówiłeś, żeby oddał wszystkie pięć?'],
 [6,3,'Dałem mu najdłuższą frytkę.'],
 ['fries',1,'Zaraz, tu jest jeszcze kwit. Zwrot kolumn? Marta, przecież miały jechać na scenę!'],
 [5,5,'DJ DAREXXX zawrócił kierowcę. Wasze kolumny leżą w magazynie pod Dworcem Głównym.'],
 ['fries',2,'I co, mamy je teraz targać przez pół miasta?'],
 [7,3,'Połóżmy je na kufrze. Trzy kółka jeszcze ma.'],
 ['vault',0,'To tutaj. Dzień dobry! My po kolumny! Mamy kwit!'],
 [7,10,'Co?! Po kominy?! Tu się nic nie da usłyszeć!'],
 [7,4,'To może pan na chwilę wyłączy tę spawarkę?!']
 ],
 [
 [7,10,'A, kolumny! Już wam pomogę. I dorobię czwarte kółko, bo daleko tak nie zajedziecie.'],
 [8,1,'Wreszcie most! Stąd już widać scenę. Arek, ty słyszysz, kto śpiewa?'],
 [8,0,'To ja. Zaraz usłyszycie, jak zapominam tekstu.'],
 [8,4,'Spokojnie. Do zwrotki nie dojdziesz.'],
 [8,3,'A skąd wiesz?'],
 [2,0,'Jak się macie, Szczecin?! Jak się macie, Szczecin?! Jak się...'],
 [8,1,'Bo puścił w kółko te same pięć sekund. Ludzie nawet nie zdążą krzyknąć!'],
 [5,5,'Wejdźcie od nabrzeża. Ja podłączę mikrofony, a wy dorwijcie się do magnetofonu.']
 ],
 [
 [9,11,'Mam wasze głosy, gitary, nawet ten wasz zepsuty bus. Czego mi jeszcze do koncertu brakuje?'],
 [9,4,'Puść ten rozrusznik. Policzmy razem.'],
 [2,13,'Krr... Krr... Krr...'],
 [9,0,'Słyszysz tę ciszę po trzecim? Na koncercie cały tłum krzyczy wtedy „cztery”!'],
 [5,5,'Uwaga, ten różowy cień powtarza wasze ciosy! Zamachnijcie się przy głośniku i odskoczcie.'],
 [9,1,'Niech rozbije oba głośniki. Potem zajmiemy się didżejem i rozwalimy ten czerwony PLAY!']
 ],
 [
 [9,5,'Nareszcie cisza! Mikrofony działają. Arek, scena jest wasza.'],
 [0,4,'Zaczniemy tak jak dziś na podwórku. Raz! Dwa! Trzy!'],
 [10,0,'Szczecin, a co jest po trzech?!'],
 [10,12,'Czteeeery!']
 ],
 [
 [10,0,'Chcecie bis?! Dobra, jeszcze raz ten o busie. Tym razem całą zwrotkę śpiewacie sami!'],
 [5,5,'Mam to na nagraniu. W drugiej zwrotce ani jednego dźwięku ze sceny. Tylko tłum!'],
 [10,2,'Wyślij mi to. Puszczę lodówce, niech wie, kto ją zastąpił.'],
 [11,9,'Kra?'],
 [11,13,'Brrrrum!'],
 [11,1,'Odpalił! Szybko, wszyscy do busa!'],
 [11,3,'Ej, a to stare kółko? Zostawić na zapas czy montujemy piąte?']
 ]
];
let story,routeIndex=0,showBeat=0,lastPulse=0;
function comic(id,done){
 story={id,page:0,done};setMode('comic');startShot()
}
function startShot(){
 story.born=performance.now();
 const [pic,who]=dialogue[story.id][story.page];
 if(who===13){
   if(pic===11){tone(43,159,.6,.095,'sawtooth');tone(78,182,.41,.06,'triangle',.28)}
   else for(let j=0;j<3;j++){tone(80,29,.19,.15,'sawtooth',j*.38);tone(1,1,.1,.065,'noise',j*.38)}
 }else if(who===9){tone(920,1470,.18,.04);tone(1175,690,.28,.03,'square',.095)}
 else if(who===12&&pic===10){smash(true);for(let n of [220,330,440,554])tone(n,n*1.04,.55,.033,'sawtooth')}
 else if(who===8)smash(true);
 else if(who===5){tone(440,660,.085,.04);tone(880,990,.08,.04,'triangle',.08)}
 else tone(182+who*11,310,.09,.04,'triangle');
}
function turnPage(skip,back=false){
 if(back){story.page=Math.max(0,story.page-1);startShot();return}
 if(skip||story.page+1>=dialogue[story.id].length){story.done();return}
 story.page++;
 if(story.id===0&&story.page===4){
   openingShown=true;
   startFilm(0,false,()=>{setMode('comic');startShot()})
 }else startShot()
}
function linesOf(text,max=43){
 const lines=[''];
 for(let word of text.toUpperCase().split(/ +/)){
   let row=lines.length-1;
   if(lines[row].length+word.length+1>max)lines.push(word);
   else lines[row]+=(lines[row]?' ':'')+word
 }
 return lines;
}
function portrait(face,x,y,size,flip=false){
 if(face>=12)return;
 const [sx,sy,sw,sh]=frames.faces[face];
 c.save();c.translate(x+(flip?size:0),y);if(flip)c.scale(-1,1);
 c.drawImage(art.faces,sx,sy,sw,sh,0,0,size,size);c.restore();
}
function sceneCard(t){
 const {id,page,born}=story,[pic,who,line]=dialogue[id][page],age=Math.max(0,t-born);
 const n=dialogue[id].length;
 const tint=band[who]?.color||['#76f1d0','#ffc85d','#ffd978','#ff9956','#ffdb62','#80e4ff','#ff7eac','#ffc33e','#f3d171'][who-5];
 const frame=typeof pic==='number'?frames.comics[pic]:null;
 const image=frame?art['comic'+(1+Math.floor(pic/4))]:art[pic];
 const src=frame||[0,0,image.width,image.height];
 const scale=Math.min(W/src[2],H/src[3]),w=Math.round(src[2]*scale),h=Math.round(src[3]*scale);
 rect(0,0,W,H,ink);
 c.drawImage(image,...src,Math.floor((W-w)/2),Math.floor((H-h)/2),w,h);
 c.save();
 if(pic===1){c.save();c.translate(110,6);engineSmoke(Math.floor(age*.065));c.restore()}
 if(id===0&&who===11)label('GODBITE / PRÓBA W KUCHNI',306,134,1,cream);
 if(id===0&&page===6)label('CZAT EKIPY / DJ DAREXXX POBRAŁ PLIK',211,139,1,gold);
 if(who===13&&pic!==11)for(let i=0;i<3;i++)if(age>380*i)label('KRR',105+i*106,122-i%2*13,2,gold,true,1);
 if(pic===11&&who===13&&age>120)label('BRRRUM!',123,118,2,gold,true,1);
 if(pic===3&&page===4){
   const u=ease(age,0,2260);
   wheel(60+330*u,145-abs(Math.sin(age*.009))*12*(1-u),330*u/(8*.015))
 }
 if(pic===2||pic===9){
   for(let j=0;j<13;j++)rect(154+j*10,146-((j+Math.floor(age/180))%5)*2,6,2,j%2?'#ff709a':gold);
   if(who===13&&age>1120)label('...?',216,91,3,gold,true,1);
 }
 if(pic===10)for(let j=0;j<35;j++)rect((j*79+age*.019)%W,(j*103+age*.036)%180,2,4,[gold,'#fd4566',cream][j%3]);
 if(pic===11&&who===13&&age<125)c.globalAlpha=.6,rect(0,0,W,H,cream);
 if(age<160)for(let j=0;j<17;j++)rect(0,j*15,W,Math.max(0,15-age*.1),ink);
 c.restore();
 rect(0,0,W,20,'#100d20ae');rect(0,20,W,1,tint);
 label(chaptersFilm[id],11,7,1,gold,false);
 label((page+1)+'/'+n,313,7);label('POMIŃ >>',391,7,1,cream);
 rect(0,153,W,90,'#160f20c4');rect(0,153,W,2,tint);
 const face=who<12;
 if(face){
   rect(8,160,74,75,tint);rect(9,161,72,73,ink);
   portrait(who,10,162,70);
 }
 const x=face?92:16,rows=linesOf(line,face?43:51);
 label(cast[who],x,162,1,tint,false);
 rect(x+cast[who].length*6+5,165,410-x-cast[who].length*6,1,'#674351');
 // Enlarge the bitmap as a whole to avoid subpixel strokes.
 const strip=story.strip||(story.strip=document.createElement('canvas'));
 if(story.rendered!==born){
   strip.width=face?260:310;strip.height=37;
   const dest=strip.getContext('2d');
   rows.forEach((s,j)=>label(s,1,3+j*12,1,cream,false,0,dest));
   story.rendered=born
 }
 c.drawImage(strip,x,175,face?324:395,48);
 if(page)label('< WSTECZ',x,230,1,'#c0bad1',false);
 label('DALEJ',371,230,1,gold);label('>>',409+Math.round(Math.sin(age*.008)*2),230,1,gold)
}
function routeMenu(){
 plate('couch');rect(0,0,W,H,'#130d24df');
 label('TOUR DE SZCZECIN',216,13,2,gold,true,1);
 for(let j=0;j<5;j++){
   let y=41+29*j,available=j<=1||book.done&1<<(j-1)||book.done&1<<j||book.next?.level===j;
   panel(36,y,360,23);
   label((j===routeIndex?'> ':'  ')+(j+1)+' / '+chapters[j],45,y+8,1,available?(j===routeIndex?gold:cream):'#9d8c96',false);
   label(!available?'ZAMKNIĘTE':book.done&1<<j?'BIS':'GRAJ',340,y+8,1,available?gold:'#9d8c96');
 }
 label('WYBÓR ETAPU NIE ZMIENIA ZAPISU TRASY',216,191,1,cream);
 label('< WRÓĆ',58,219);label('WLEPKI / BIS',211,219,1,gold);label('OPCJE',357,219);
}
let openingShown=false;
// Pixel coordinates were projected with the same north-up transform as the OSM geometry.
const locationIndex=[[0,5,5],[1,9,6],[2,2,2],[3,3,3],[4,7,8]];
let mapStart,mapCheckpoint,albumNote='',albumUntil=0;
function showMap(cp){
 mapCheckpoint=cp;mapStart=performance.now();setMode('map');
 tone(330,494,.12,.064);tone(494,660,.19,.05,'triangle',.15)
}
function leaveMap(){
 if(mode!=='map')return;
 const cp=mapCheckpoint;
 if(!cp.wave&&!cp.second&&!cp.headliner&&(cp.level||!openingShown))startFilm(cp.level,false,()=>launch(cp));
 else launch(cp);
 openingShown=false
}
function cityMap(n,age,room=0){
 const index=locationIndex[n][room],point=cityPoints[index],mint='#75f8cc';
 const t=clamp((age-490)/2150,0,1),z=t*t*(3-2*t),scale=.184+z*.32;
 const cx=1210+(point[4]-1210)*z,cy=1030+(point[5]-1030)*z;
 // Ease the viewing angle up as the camera gets closer. Keep all five stops above the legend.
 const vertical=.148+z*.356;
 const dx=214-scale*cx,dy=114+11*z-vertical*cy;
 c.save();c.imageSmoothingEnabled=true;
 c.drawImage(art.szczecin,dx,dy,art.szczecin.width*scale,art.szczecin.height*vertical);
 c.restore();
 const x=dx+point[4]*scale,y=dy+point[5]*vertical;
 if(z>.52){
   c.save();c.globalAlpha=portion(z,.52,.9);
   const labels=[];
   for(const j of [5,6,8,10,11,12,13,14,15]){
     const [txt,,,,px,py]=cityPoints[j],u=dx+px*scale,v=dy+py*vertical;
     const w=txt.length*3+4;
     if(u<w||u>W-w||v<53||v>187||abs(u-x)<w+16&&v>y-36&&v<y+24)continue;
     if(labels.some(([a,b,r])=>abs(a-u)<r+w&&abs(b-v)<26))continue;
     if(cityPoints.slice(0,5).some((a,k)=>k!==n&&abs(dx+a[4]*scale-u)<w+7&&abs(dy+a[5]*vertical-v)<12))continue;
     labels.push([u,v,w]);oval(u,v,3,3,ink);oval(u,v,1,1,mint);
     rect(u-w,v-17,w*2,12,'#150d22df');label(txt,u,v-15,1,cream)
   }
   c.restore()
 }
 for(let j=0;j<5;j++){
   if(n===j)continue;
   const a=cityPoints[j],u=dx+a[4]*scale,v=dy+a[5]*vertical;
   oval(u,v,7,7,ink);label(String(j+1),u,v-4,1,j<n?mint:cream)
 }
 c.save();c.strokeStyle=gold;c.lineWidth=1.5;
 const pulse=(age%950)/950;c.globalAlpha=1-pulse;
 c.beginPath();c.ellipse(x,y,9+22*pulse,5+14*pulse,0,0,Math.PI*2);c.stroke();c.restore();
 oval(x,y,6,3,ink);oval(x,y,4,2,gold);
 const drop=24*(1-clamp(age/450,0,1))**2;
 c.save();c.translate(Math.round(x),Math.round(y-drop));
 for(let k=0;k<16;k++)rect(-1-k*.53,-k-1,2+1.06*k,2,ink);
 for(let k=2;k<16;k++)rect(-k*.47,-k-1,k*.94,2,'#ef423b');
 oval(0,-19,12,12,ink);oval(0,-19,10,10,'#ef423b');oval(0,-19,7,7,gold);
 label(String(n+1),0,-23,1,cream);c.restore();
 panel(8,8,138,36);label('SZCZECIN',17,12,2,gold,false,1);label('TRASA GODBITE  /  0'+(n+1),17,32,1,cream,false);
 panel(393,8,30,42);label('N',408,14,1,cream);
 for(let j=0;j<16;j++){rect(408-j*.48,24+j,1+j*.48,1,cream);rect(409,24+j,1+j*.48,1,'#fa4a41')}
 const name=index===0?'OSIEDLE NIEBUSZEWO':point[0];
 rect(0,193,W,50,'#140f21f2');rect(0,193,W,1,gold);
 label(name,11,200,2,gold,false,1);
 label(point[3].toFixed(5)+' N  /  '+point[2].toFixed(5)+' E',11,218,1,mint,false);
 label('DALEJ >',386,209,1,cream);
 c.save();c.font='7px monospace';c.fillStyle='#efe1d2';
 c.fillText('© OpenStreetMap contributors  /  openstreetmap.org/copyright',11,237);c.restore();
 rect(0,241,432*clamp(age/3950,0,1),2,mint)
}
function album(){
 background(0,20);rect(0,0,W,H,'#120b21ed');
 const mint='#78efc3',muted='#c8adca';
 label('WLEPKI',102,10,2,gold,true,1);label('PŁYTY GODBITE',311,10,2,mint,true,1);
 label('DOTKNIJ PO WSKAZÓWKĘ',103,33);
 label('DOTYK LUB 1-5 / POSŁUCHAJ',315,33);
 for(let j=0;j<5;j++){
   const y=49+j*25,bit=1<<j,got=book.stamps&bit,rec=book.discs&bit;
   rect(8,y,191,22,got?'#583040':'#30223b');rect(8,y,3,22,got?gold:'#7e607e');
   label(got?decals[j]:['DOMOFON X3','BILET PO WALCE','POGŁASZCZ GACKA','RURY OD NAJGRUBSZEJ','ROZBIJ SKRZYNIĘ KAKAO'][j],104,y+8,1,got?gold:muted);
   rect(206,y,218,22,rec?'#183d42':'#30223b');
   label(String(j+1),216,y+8,1,mint);
   if(rec)sprite('covers',j,236,y+21,20);
   else{oval(236,y+11,8,8,ink);oval(236,y+11,3,3,muted)}
   label(rec?records[j].title.toUpperCase():discHints[j],250,y+8,1,rec?cream:muted,false);
   label('>',415,y+8,1,gold)
 }
 const tip=book.discs===31?'KOMPLET / WSZYSTKIE PŁYTY GODBITE':'SZUKAJ OKŁADEK NA TRASIE / A PRZY PŁYCIE +500';
 label(performance.now()<albumUntil?albumNote:tip,216,178,1,mint);
 label(book.stamps===31?'GARNITUR RYKACZEWSKIEGO / G LUB DOTYK / '+(book.suit?'WŁ.':'WYŁ.'):'5 WLEPEK ODBLOKUJE GARNITUR RYKACZEWSKIEGO',216,195,1,gold);
 label('< MENU',52,222);
 if(book.done&16)label('ZAGRAJ BIS >',318,216,2,gold);
 else label('BIS PO FINALE NA ŁASZTOWNI',309,222,1,muted)
}
function concert(){
 setMode('concert');showBeat=-1;lastPulse=0;
}
function concertBeat(){
   const n=showBeat%16,bar=showBeat>>4;
   if(n%4===0)musicTone(135,36,.25,.19,'sine');
   if(n%4===2){musicTone(1,1,.16,.095,'noise');musicTone(185,72,.16,.11,'triangle')}
   const note=[55,65,73,55,82,73,65,49][bar];
   if(n%2===0){musicTone(note,note,.36,.069,'square');musicTone(note*3,note*3,.22,.036,'sawtooth')}
   if(n%4===1)musicTone(note*([4,6,8,7][n>>2]),note*4,.31,.05,'triangle');

}
function live(t){
 if(t-lastPulse>=135){
   lastPulse=t;showBeat++;
   if(showBeat>=128){comic(7,()=>setMode('album'));return}
   if(book.music)concertBeat();
 }
 plate('live');
 for(let i=0;i<7;i++){
   const x=i*76-14;
   for(let j=0;j<20;j++)rect(x+j*3*Math.sin(t*.002+i)-j,36+j*7,4+j*2,7,['#ffd45531','#fb479d35','#71fff63a'][(i+(showBeat>>2))%3])
 }
 const b=showBeat%4;
 for(const i of [4,1,3,2,0]){
   const x=[216,65,363,285,142][i],floor=[215,204,205,186,172][i];
   const y=floor-(i===2&&b===2?10:b*2);
   shadow(x,floor,55);
   man(i===4?[19,5,11,19][b]:[19,19,11,12][(b+i)%4],x,y,x<225?1:-1,i===4?.82:.97,band[i].id);
   if(i===4){
     oval(x,157,24,24,ink);oval(x,157,21,21,gold);oval(x,157,19,19,'#412142');label('GB',x,151,2,cream);
     for(const d of [-1,1]){rect(x+27*d,122,2,47,ink);oval(x+27*d,121+(d>0?b:3-b),15,3,gold)}
   }
 }
 for(let i=0;i<24;i++){
   const x=i*19,y=216-6*Math.sin(i+showBeat*.7);
   oval(x,y,10,9,ink);
   if(i%3===0){rect(x+7,y-14-b*2,6,21,ink);rect(x+7,y-18-b*2,2,6,ink);rect(x+12,y-19-b*2,2,7,ink)}
 }
 for(let i=0;i<50;i++)rect((i*73+Math.floor(t/35))%W,(i*123+Math.floor(t/14))%H,2,4,[gold,cream,'#fc4944'][i%3]);
 label('GODBITE',216,21,4,gold,true,2);label('ŁASZTOWNIA  /  NA ŻYWO',216,59);
 rect(0,218,432,25,'#1b1024de');label('DZIĘKI SZCZECIN!',178,227,1,gold);label('DALEJ >',386,227);
}
function selectRun(cp,standalone){
 retry=false;practice=standalone;pending=cp;
 if(cp.selected!=null)selected=cp.selected;
 setMode('select');
}
function routePick(j){
 if(j===0||j===1||book.done&1<<(j-1)||book.done&1<<j||book.next?.level===j){
   routeIndex=j;selectRun({level:j,wave:0,score:0,noise:j?2:1},true)
 }else tone(100,50,.12,.08)
}
function specialUI(x,y){
 if(mode==='cinema'){endFilm();return true}
 if(mode==='map'){leaveMap();return true}
 if(mode==='title'){
   if(y>=139&&y<171&&x>=126&&x<=306){openRecords();return true}
   openingShown=false;
   if(y>210){if(x<200)setMode('routes');else setMode('album')}
   else if(book.next&&x>214&&y>166)selectRun(book.next,false);
   else comic(0,()=>selectRun({level:0,wave:0,score:0,noise:1},false));
 }else if(mode==='comic')turnPage(y<31&&x>346,y>214&&x<186);
 else if(mode==='routes'){
   if(y>201){
     if(x<112)setMode('title');
     else if(x<287)setMode('album');
     else openOptions()
   }else if(y>=38&&y<184)routePick(Math.floor((y-38)/29))
 }else if(mode==='album'){
   if(y>=207){if(x<171)setMode('title');else if(book.done&16)concert()}
   else if(y>=188){if(book.stamps===31){book.suit=!book.suit;save()}}
   else if(y>=49&&y<174){
     const n=Math.floor((y-49)/25);
     if(x>=206)openRecords(n);
     else{
       albumNote=['NIEBUSZEWO / TRZY RAZY UŻYJ DOMOFONU PRZY BRAMIE',
         'DWÓJKA / PODNIEŚ BILET PO WALCE Z KASOWNIKIEM',
         'DEPTAK / W DRUGIEJ WALCE NACIŚNIJ A PRZY KOCIE W KARTONIE',
         'SCHRON / UDERZ W RURY PO KOLEI OD 1 DO 3',
         'ŁASZTOWNIA / ROZBIJ SKRZYNIĘ KAKAO PRZY NABRZEŻU'][n];
       albumUntil=performance.now()+3600
     }
   }
 }else if(mode==='concert'){if(y>193||showBeat>=32)comic(7,()=>setMode('album'))}
 else return false;
 return true
}
function mirror(){document.documentElement.classList.toggle('lefty',book.mirror)}
mirror();
