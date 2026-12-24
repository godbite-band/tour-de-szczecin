'use strict'
// Each step in the demonstration uses the same pose lookup as combat.
function lessons(hero) {
 const moves = []
 const add = (title,buttons,text,...steps) => moves.push({title,buttons,text,steps})
 const taps = hero.combo.map(()=>'A').join(' · ')
 add('Seria ciosów',taps,'Naciskaj A po każdym trafieniu. Jeśli chybisz, zaczniesz serię od początku.',...hero.combo)
 add('Poruszanie się','Gałka','Poruszaj się w ośmiu kierunkach. Muzyk na pokazie patrzy →. Gdy patrzysz ←, zamień strony.','walk','walk')
 const heavy={
   hero:'Kabel przyciągnie wroga.',szoplik:'Odepchniesz wroga akordem.',
   rykaczewski:'Wybijesz wroga w górę.',tomczak:'Przełamiesz tarczę.',horacy:'Uderzysz obiema pałkami.'
 }
 add('Mocny cios','Przytrzymaj A i puść','Bez broni trzymaj A do sygnału i puść. '+heavy[hero.id],'charge','heavy')
 if(hero.id==='szoplik') add('Blok','Trzymaj A','Bez broni stań przodem do wroga. Zablokujesz jeden słaby cios. Puść A przed następnym blokiem.','block')
 if(hero.id==='rykaczewski'){
   add('Furia',taps,'Stój w miejscu i szybko naciskaj A. Od trzeciego trafienia kopiesz mocniej.',...hero.combo)
   add('Pościg w powietrzu','Puść A · J · A','Wybij wroga mocnym ciosem. Od razu skocz za nim i kopnij.','heavy','jump','air')
 }
 add('Podbródkowy','↑ + A','Podejdź bez broni. Wciśnij ↑ + A.','lift')
 add('Niski atak','↓ + A','Uderz nisko. Trafisz też przeciwnika na ziemi.','low')
 add('Cios za plecy','← + A','Gdy patrzysz →, wciśnij ← + A. Gdy patrzysz ←, użyj → + A.','back')
 add('Unik','UNIK','Wskaż kierunek, żeby uskoczyć. Bez kierunku odskoczysz do tyłu.','dodge')
 add('Kontra','→ + UNIK · A','Tuż przed ciosem zrób unik przez wroga. Puść kierunek i naciśnij A. Traf, zanim zniknie pasek KONTRA.','evade','counter')
 add(hero.dash.name,'↘ + J','Gdy patrzysz →, użyj ↘ + J. Gdy patrzysz ←, użyj ↙ + J.'+(hero.id==='horacy'?' Trafiasz dwa razy.':''),'dash')
 add('Skok z szarży','↘ + J · J','W trakcie szarży ponownie wciśnij skok.','dash','jump')
 add('Skok','J','Wskaż kierunek przed skokiem, żeby przeskoczyć przeszkodę.','jump')
 add('Kopnięcie w locie','J · A','Skocz i zaatakuj, zanim wylądujesz.','jump','air')
 add('Atak z góry','J · ↓ + A','Nad przeciwnikiem naciśnij ↓ + A.','jump','dive')
 add('Kopnięcie za plecy','J · ← + A','W locie wybierz kierunek za plecy i zaatakuj.','jump','reverse')
 add('Odbicie od ściany','J · J','Skocz na ścianę. Przy samej ścianie ponownie wciśnij skok.','wall','rebound')
 add('Dobijanie','A','Stań nad leżącym wrogiem. Puść kierunek i naciskaj A.','stomp','stomp')
 add('Podniesienie wroga','↑ + A','Stań nad powalonym wrogiem i podnieś go do chwytu.','pickup','hold')
 add('Chwyt','W stronę wroga','Podejdź do wroga bez broni. Złapiesz go automatycznie.'+(hero.id==='tomczak'?' Możesz z nim chodzić.':''),'walk','hold')
 add('Ciosy w chwycie','A · A · A','Trzymaj wroga i atakuj bez kierunku. Trzeci cios kończy chwyt.','hold','jab','jab','upper')
 add(hero.id==='tomczak'?'Rzut o bruk':'Rzut przez ramię','→ + A','W chwycie pchnij wroga przed siebie.','hold','throw')
 add('Suples','← + A','Złap przeciwnika i rzuć go za siebie.','hold','suplex')
 add(hero.id==='tomczak'?'Bomba':'Przewrót','↓ + A','W chwycie wciśnij ↓ + A, żeby cisnąć wrogiem o ziemię.','hold','slam')
 if(hero.id==='tomczak'){
   add('Łamacz','↑ + A','Najpierw złap wroga na ziemi. Potem wciśnij ↑ + A.','hold','breaker')
   add('Bomba z lotu','→ + J · A','Skocz bez broni na wroga. Kiedy go złapiesz, wciśnij A w locie.','jump','catch','bomb')
   add('Atomowa bomba','→ + J · ↑ + A','Złap wroga w skoku. Jeszcze w powietrzu wciśnij ↑ + A.','jump','catch','atom')
 }
 add('Przedmioty','A','Stań przy przedmiocie. Gdy wróg jest blisko, puść gałkę i przytrzymaj A poza serią. Krótkie A uderza.','take','carry')
 add('Atak bronią','A','Z bronią w ręku podejdź do wroga i uderz.','carry','bat')
 add('Rzut bronią','Przytrzymaj A i puść','Z bronią trzymaj A do sygnału i puść. Możesz wskazać ← lub →. Krótkie A uderza.','carry','toss')
 add('Pchnięcie','(← lub →) + A','Przy rowerze albo koszu wskaż stronę i pchnij przedmiot na wrogów.','push')
 add('Hamowanie','Trzymaj A','W tramwaju trzymaj A podczas hamowania, żeby nie stracić równowagi.','brace')
 const special={
   hero:'Ryk przyciągnie wrogów i odrzuci ich na boki.',
   szoplik:'Odepchniesz wrogów i odbijesz puszki.',
   rykaczewski:'Przebijesz się przez grupę w trzech susach.',
   tomczak:'Uderzysz w ziemię po obu stronach.',
   horacy:'Możesz się poruszać między trzema uderzeniami.'
 }
 add(hero.special,'MASKA','Zmieniaj ataki, by ładować HAŁAS. Przy 4/4 naciśnij maskę. '+special[hero.id],'star')
 return moves
}

function showMoves(phone) {
 const el = id=>document.getElementById(id)
 const guide=el('guide'), hero=band[selected], moves=lessons(hero)
 const legend={title:'Klawiatura',buttons:'Strzałki = ruch',steps:['walk'],text:'CTRL = A (atak)\nSPACE = J (skok)\nALT = UNIK\nZ = maska konia (atak specjalny)'}
 const shortcuts=[
   {title:'Pauza i opcje',buttons:'P / Esc / O',text:'H otwiera sterowanie. M przełącza muzykę. W pauzie Q wraca do menu.',steps:['walk']},
   {title:'Menu i wybór',buttons:'T · B · 1–5',text:'T otwiera etapy, B album. Cyfrą wybierz etap lub muzyka. Enter zatwierdza wybór.',steps:['walk']}
 ]
 const ctx=el('demo').getContext('2d')
 ctx.setTransform(3,0,0,3,0,0)
 ctx.imageSmoothingEnabled=false
 const keyboardSlides=[legend,...moves,...shortcuts]
 let slides=moves, index=0, keyboard=false, start, animation
 function render(step=0){
   index=(index+step+slides.length)%slides.length
   const move=slides[index]
   el('guideTitle').textContent='STEROWANIE / '+hero.name
   el('position').textContent=(index+1)+' / '+slides.length
   el('inputType').textContent=keyboard?'DOTYK':'KLAWIATURA'
   el('moveTitle').textContent=move.title
   el('moveTitle').style.color=hero.color
   el('command').textContent=keyboard&&move.buttons==='Gałka'?'Strzałki':move.buttons
   el('description').textContent=move.text
   start=performance.now()
 }
 function animate(now){
   if(!guide.open)return
   const steps=slides[index].steps
   const time=Math.max(0,now-start)/460%(steps.length+1)
   drawExample(ctx,hero,steps,Math.floor(time),time%1)
   animation=requestAnimationFrame(animate)
 }
 el('prevMove').onclick=()=>render(-1)
 el('nextMove').onclick=()=>render(1)
 el('inputType').onclick=() => {
   keyboard=!phone&&!keyboard
   slides=keyboard?keyboardSlides:moves
   index=0
   render()
 }
 let x
 guide.onpointerdown=e=>{x=e.clientX}
 guide.onpointerup=e=>{if(Math.abs(e.clientX-x)>48)render(e.clientX<x?1:-1)}
 guide.onclose=()=>cancelAnimationFrame(animation)
 render()
 animation=requestAnimationFrame(animate)
}

function drawExample(ctx,hero,steps,i,u){
 ctx.clearRect(0,0,240,140)
 const action=steps[i]||'', prev=steps[i-1]
 const airborne=['jump','air','dive','reverse','wall','rebound','catch','bomb','atom']
 const throwing=['throw','slam','suplex','breaker','bomb','atom'].includes(action)
 const grab=['hold','jab','catch'].includes(action)
 const dir=['back','reverse','suplex','rebound','counter'].includes(action)||prev==='counter'?-1:1
 let x=100,z=0,act=action
 if(action==='walk')x=65+32*(i+u)
 if(action==='star'&&hero.id==='rykaczewski')x=56+35*Math.min(3,Math.floor(u*4))
 if(action==='dash')x=55+88*u
 if(action==='dodge')x=138-68*u
 if(steps[0]==='evade'){
   const landed=action==='counter'&&u>.29
   x=action==='evade'?82+68*u:150
   if(action)act=action==='evade'?'dodge':hero.combo[0]
   const pose=landed?3:action==='evade'?2:0
   sprite('foes',pose,114-(landed?12:0),115,frames.foes[pose][2]*80/frames.foes[0][3],-1,.5,ctx)
   if(action&&(i||u>.21))label(landed?'KONTRA +10':'KONTRA',120,12,1,hero.color,true,0,ctx)
 }
 if(action==='low'||action==='slide')x+=25*u
 if(action==='wall'||action==='rebound'){
   ctx.fillStyle='#885271';ctx.fillRect(190,0,9,116)
   x=action==='wall'?90+65*u:155-65*u
 }
 if(airborne.includes(action)){
   const up=airborne.includes(prev),down=airborne.includes(steps[i+1])
   z=up&&down?27:27*Math.sin(Math.PI*(up?(1+u)/2:down?u/2:u))
   if(action==='jump'&&prev==='dash')x=143+24*u
 }
 if(['air','dive','reverse','rebound'].includes(action))act='air'
 if(['jump','wall','walk','charge','block','carry'].includes(action))act=''
 if(['take','pickup','brace'].includes(action))act='low'
 if(action==='toss'||action==='push')act='straight'
 if(throwing)act='throw'
 const duration={star:37,dash:21,stomp:10,dodge:14,back:15}[act]||19
 const t=Math.ceil(duration*(1-u))
 const sample={hero,act,t,combo:i,basic:steps.length===hero.combo.length&&steps.every((v,n)=>v===hero.combo[n])&&i<steps.length,windup:3,contact:Math.floor(u*13)-3,strike:u<.23?t-3:-1,
   beats:hero.id==='hero'?[33,28]:['horacy','rykaczewski'].includes(hero.id)?[30,21,12]:[30],airMove:action,holding:grab,jab:action==='jab'&&u<.65,
   moving:action==='walk',walk:u*6,z,roll:action==='slam'&&hero.id!=='tomczak',charge:action==='block'?30:0}
 const pose=combatFrame(poseFor(sample,selected,0),sample)
 ctx.fillStyle='#160f20aa';ctx.fillRect(x-31,113,62,5)
 if(grab||throwing||action==='pickup'||action==='stomp'){
   const prone=action==='pickup'||action==='stomp'
   const drift=throwing?u*76:0
   ctx.save()
   ctx.translate(x+dir*(32+drift),85-z-(throwing?36*Math.sin(Math.PI*u):0)+(prone?16:0))
   ctx.rotate(throwing?dir*u*4.7:0)
   if(prone)sprite('fallen',0,0,16,79,-dir,.5,ctx)
   else sprite('foes',0,0,32,42,-dir,.5,ctx)
   ctx.restore()
 }
 if(action==='star'||action==='charge'){
   ctx.strokeStyle=hero.color;ctx.lineWidth=3
   ctx.beginPath();ctx.arc(x,69,action==='star'?20+u*75:48-19*u,0,Math.PI*2);ctx.stroke()
 }
 strikeSprite(pose,x,115-z,dir,.86,ctx)
 if(action==='carry'&&steps[i+1]==='toss'){
   const progress=Math.min(1,u*1.35)
   ctx.fillStyle='#160f20';ctx.fillRect(85,7,70,10)
   ctx.fillStyle=hero.color;ctx.fillRect(87,9,66*progress,6)
   label(progress===1?'PUŚĆ!':'TRZYMAJ A',120,9,1,cream,true,0,ctx)
 }
 if(['carry','bat','take','toss'].includes(action)){
   ctx.save()
   ctx.translate(x+32+(action==='toss'?100*u:0),action==='take'?105-44*u:61)
   ctx.rotate(action==='bat'?u*2:action==='toss'?u*8:0)
   sprite('items',4,0,18,42,1,.5,ctx)
   ctx.restore()
 }
 if(action==='push')sprite('scenery',1,144+64*u,116,68,1,.5,ctx)
 if(steps.length>1)steps.forEach((_,n)=>{
   ctx.fillStyle=i===n?hero.color:'#86536d'
   ctx.fillRect(120-steps.length*10+n*20,129,16,4)
 })
}
