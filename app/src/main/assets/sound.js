'use strict';
let audio,noise,actionBus,beat=0,nextBeat=0;
const buses={},levels={music:.66,effects:.92};
function initMixer(context){
 audio=context;
 const mix=audio.createDynamicsCompressor();
 mix.threshold.value=-12;mix.knee.value=6;mix.ratio.value=8;
 mix.attack.value=.002;mix.release.value=.14;
 mix.connect(audio.destination);
 for(const key of Object.keys(levels)){
   const bus=buses[key]=audio.createGain();
   bus.gain.value=book[key]?levels[key]:0;
   bus.connect(mix)
 }
 actionBus=audio.createGain();actionBus.connect(buses.effects);
 noise=audio.createBuffer(1,Math.floor(audio.sampleRate*.35),audio.sampleRate);
 const data=noise.getChannelData(0);
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
}
function syncChannel(key){
 if(key==='effects'&&!book.effects){stopAmbience();stopLine()}
 if(!audio)return;
 const gain=buses[key].gain,t=audio.currentTime;
 const current=gain.value;
 gain.cancelScheduledValues(t);
 gain.setValueAtTime(current,t);
 gain.linearRampToValueAtTime(book[key]?levels[key]:0,t+.018);
}
function wake(){
 if(!window.AudioContext)return;
 if(!audio)initMixer(new AudioContext());
 if(audio.state==='suspended')audio.resume();
}
function musicTone(hz,end,len,volume,type,at){
 tone(hz,end,len,volume,type,at,'music')
}
function tone(hz,end,len,volume,type='square',at=0,bus='effects'){
 if(!audio||!book[bus])return;
 const t=audio.currentTime+at,g=audio.createGain(),s=type==='noise'?audio.createBufferSource():audio.createOscillator();
 if(type==='noise')s.buffer=noise;
 else {s.type=type;s.frequency.setValueAtTime(hz,t);s.frequency.exponentialRampToValueAtTime(end,t+len)}
 g.gain.setValueAtTime(volume,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);
 s.connect(g);g.connect(bus==='effects'?actionBus:buses.music);s.start(t);s.stop(t+len);
}
const clips=new Map(),quietUntil=new Map(),movingSounds=new Map();
async function loadAudio(){
 if(!window.OfflineAudioContext)return;
 const decoder=new OfflineAudioContext(2,1,48000);
 const files=Object.entries({...samples,...ambienceData,...lineFiles});
 async function decode(){
   while(files.length){
     const [key,path]=files.shift();
     try{
       const encoded=window.gameAudio?.[path];
       const bytes=encoded?Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)).buffer:
         await (await fetch(window.audioUrls?.[path]??path)).arrayBuffer();
       clips.set(key,await decoder.decodeAudioData(bytes))
     }catch(error){console.warn('Audio',path,error)}
   }
 }
 await Promise.all(Array.from({length:6},decode));
 delete window.gameAudio
}
function sampleBuffer(name){return clips.get(name)}
function screenPan(target){
 return clamp(((target.x-cam)/W*2-1)*.84,-.88,.88)
}
function followSounds(){
 if(!audio)return;
 for(const [pan,target] of movingSounds){
   pan.setTargetAtTime(screenPan(target),audio.currentTime,.028)
 }
}
// Numbers are fixed cues, arrays are screen-space sweeps, actors follow the camera.
function routeSound(source,gain,output,position){
 source.connect(gain);
 if(!position||!audio.createStereoPanner){gain.connect(output);return}
 const stereo=audio.createStereoPanner(),pan=stereo.pan;
 if(Array.isArray(position)){
   const [from,to,duration]=position;
   pan.setValueAtTime(from,audio.currentTime);
   pan.linearRampToValueAtTime(to,audio.currentTime+duration)
 }else if(typeof position==='number')pan.value=position;
 else{
   pan.value=screenPan(position);
   movingSounds.set(pan,position);
   source.addEventListener('ended',()=>movingSounds.delete(pan),{once:true})
 }
 gain.connect(stereo);stereo.connect(output)
}
// A single speaking part at a time. Never queue stale reactions.
let speaking=null,nextLine=0;
const lastLine=new Map();
function stopLine(){
 if(!speaking)return;
 const {source,gain,ctx}=speaking,t=ctx.currentTime;
 speaking=null;
 gain.gain.setTargetAtTime(0,t,.006);
 source.stop(t+.04);
 actionBus.gain.cancelScheduledValues(t);
 actionBus.gain.setTargetAtTime(1,t,.04)
}
function playLine(role,event,actor=null,preview=false){
 if(!audio||!book.effects)return false;
 const key='pl'+role+'_'+event,buffer=clips.get(key),t=audio.currentTime;
 if(!buffer)return false;
 if(preview)stopLine();
 else{
   if(mode!=='play'||speaking||t<quietUntil.get('scream'))return false;
   const important=role>=5&&boss(role-5)&&(event===0||event===3);
   if(!important&&(t<nextLine||t<lastLine.get(key)))return false;
   if(!important&&role>=5&&Math.random()>(event===1 ? .19 : .36))return false;
 }
 const source=audio.createBufferSource(),gain=audio.createGain();
 source.buffer=buffer;
 source.playbackRate.value=1;
 const duration=buffer.duration/source.playbackRate.value;
 gain.gain.value=.78;
 routeSound(source,gain,buses.effects,actor);
 speaking={source,gain,ctx:audio,actor:preview?null:actor,start:t,duration};
 source.onended=()=>{if(speaking?.source===source)speaking=null};
 const duck=actionBus.gain;
 duck.cancelScheduledValues(t);
 duck.setTargetAtTime(.57,t,.018);
 duck.setTargetAtTime(1,t+duration,.13);
 if(!preview){
   nextLine=t+duration+3.4;
   lastLine.set(key,t+24)
 }
 source.start();
 return true
}
function attackVoice(e){
 if(!playLine(5+e.type,1,e))voice(5+e.type,false,false,e)
}
// Relative trims from the loudest 80 ms of each recording. Preserve the
// attack on short hits and keep sustained voices below the impact.
const trim={
 smack:.92,jab:1,hook:1.16,boot:1.17,crack:1.1,air:1,swing:.9,
 kick:.61,chord:.77,chop:.74,ha:.89,hu:.96,he:.96,roar:.65,
 ow:.5,uh:.62,ouch:.55,grunt:.58,yell:.9,laugh:.76,mad:.61,
 wilhelm:.61,cat:.84,meow:.48
};
// Detune foley slightly, keeping musical intervals and the concert in tune.
function variedRate(rate,channel){
 return channel==='solo'?rate:rate*(.968+Math.random()*.064)
}
function sample(name,gain=.42,rate=1,channel=name,gap=0,delay=0,pan=0){
 if(!audio||!book.effects||!clips.has(name)||audio.currentTime<quietUntil.get(channel))return false;
 const s=audio.createBufferSource(),g=audio.createGain();
 s.buffer=sampleBuffer(name);s.playbackRate.value=variedRate(rate,channel);g.gain.value=gain*(trim[name]??extraTrim[name]);
 routeSound(s,g,actionBus,pan);
 s.start(audio.currentTime+delay);
 if(gap)quietUntil.set(channel,audio.currentTime+gap);
 return true
}
// Short transients have less sustained energy than the body of a slap.
const hitBanks=[
 [['jab',.56],['smack',.43],['hook',.59],['punch',.52]],
 [['boot',.86],['crack',.79],['hook',.74]]
];
// In band and enemy order. Each role has its own takes, pitch and recovery.
const castVoices=[
 [1.01,['ha','hu','he'],['pain1','ow','ouch']],
 [.88,['cry1','cry2','cry3'],['low1','grunt']],
 [1.14,['effort1','effort2','effort3'],['pain3','pain5']],
 [.78,['brawl1','brawl2'],['low2','yell','low5']],
 [1.07,['cry4','cry5','cry6'],['pain7','uh']],
 [1.18,['cry7','cry8'],['pain4','pain6']],
 [.94,['effort4','effort5'],['brawl3','brawl4']],
 [.71,['effort6','effort7'],['low3','low4']],
 [1.23,['effort8','effort9'],['pain8','pain9']],
 [.81,['cry9','cry10'],['brawl5','brawl6']],
 [.91,['cry11','cry12'],['pain2','pain10']],
 [1.12,['squawk','gull4'],['gull5']],
 [.85,['effort10','effort11'],['low6']],
 [.73,['gull1','gull2'],['gull3']],
 [.68,['cry13','cry14'],['pain11']],
 [1.04,['effort12','effort13','effort14'],['mad']]
];
const lastTake=new Map();
function nextTake(bank){
 const last=lastTake.get(bank);
 let index=Math.floor(Math.random()*bank.length);
 if(index===last)index=(index+1)%bank.length;
 lastTake.set(bank,index);return bank[index]
}
function voice(role,hurt=false,preview=false,actor=null){
 if(!audio||!book.effects)return;
 if(speaking&&!preview)return;
 const [rate,attack,pain]=castVoices[role],hero=role<5;
 const channel=preview?'preview':hero?'heroVoice':'enemyVoice';
 if(!preview&&audio.currentTime<quietUntil.get(channel))return;
 const take=nextTake(hurt?pain:attack);
 sample(take,hero ? .38:.31,rate*(hurt ? .96:1),channel,preview?0:hurt ? .52:.43,0,actor);
 if(role===15)sample(take,.13,rate*.85,'echo',0,.12,actor)
}
const surfaces=['stone','iron','stone','iron','board'];
const footTakes={stone:['stoneA','stoneB','stoneC'],iron:['ironA','ironB','ironC'],board:['boardA','boardB','boardC']};
function footstep(a,x,y){
 if(!audio||!book.effects)return;
 const hero=a===p;
 if(hero?(a.z||a.vz||a.act||!a.moving):a.type===6||a.type===8||!['walk','rush'].includes(a.state))return;
 const dist=Math.hypot(a.x-x,a.y-y);
 if(!dist||dist>8)return;
 a.stride=(a.stride??19)+dist;
 if(a.stride<24)return;
 a.stride%=24;
 const rate=castVoices[hero?selected:a.type+5][0];
 sample(nextTake(footTakes[surfaces[level]]),hero ? .175:.078,rate,hero?'steps':'crowdSteps',hero ? .09:.145,0,a)
}
const rolls=['cartA','cartB','cartC'];
function rollSound(o){
 if(!audio||!book.effects||o.x<cam-35||o.x>cam+W+35)return;
 if(tick<o.rollAt)return;
 o.rollAt=tick+14;
 const key=o.id===17?'scuff':o.id===BIKE?'chain':nextTake(rolls);
 sample(key,o.id===35 ? .24:.19,o.id===35 ? .8:o.id===BIKE?1.4:1,'rolling',.19,0,o)
}
let punches=0,swings=0,tosses=0;
function smash(big=false,position=0){
 const bank=hitBanks[big?1:0],[name,gain]=bank[punches%bank.length];
 if(!sample(name,gain,.96+punches%5*.023,'contact',.055,0,0,position))return;
 punches++;
 tone(190,big?27:50,big ? .29 : .14,big ? .23 : .115,'triangle');
}
function swingSound(strong){
 sample(strong?'swing':'air',strong ? .24 : .16,strong?1.12:1.28,'swing',.12,0,p);
 if(++swings%2===1||strong)voice(selected,false,false,p)
}
function throwSound(e){
 sample('swing',.35,.86,'throw',0,0,e);
 // Keep the punchline rare even if several throws land in a row.
 if(++tosses%5===3&&!speaking&&sample('wilhelm',.38,1,'wilhelm',28,0,e)){
   quietUntil.set('scream',audio.currentTime+1.16);
   quietUntil.set('enemyVoice',audio.currentTime+1.16);
 }else voice(5+e.type,true,false,e)
}
function specialSound(id,i,delay=0,actor=0){
 switch(id){
 case 'hero':sample(i?'kick':'roar',i ? .52 : .65,i ? .82 : 1,'solo',0,delay,actor);break;
 case 'szoplik':sample('chord',.56,1,'solo',0,delay,actor);break;
 case 'rykaczewski':sample('chop',.44,[.91,1,1.22][i],'solo',0,delay,actor);break;
 case 'tomczak':sample('chord',.49,.53,'solo',0,delay,actor);sample('kick',.6,.76,'solo',0,delay,actor);break;
 case 'horacy':sample('kick',.67,[1,1.26,.77][i],'solo',0,delay,actor);break;
 }
}
function riff(){
 if(!audio||!book.music||audio.currentTime<nextBeat)return;
 nextBeat=audio.currentTime+[.122,.107,.116,.147,.106][level];
 let i=beat++%32;
 if(i%4===2){musicTone(1,1,.14,.065,'noise');musicTone(160,77,.14,.08,'triangle')}
 if(i%2===0)musicTone(1,1,.044,.032,'noise');
 if(i%4===0||[5,13,19,29].includes(i))musicTone(130,33,.19,.17,'sine');
 const scoreLines=[
 [0,0,0,3,0,0,5,3,0,0,0,7,5,3,5,-2],
 [2,2,5,2,7,2,8,7,2,2,5,2,0,0,1,1],
 [0,4,7,11,7,4,2,-1,0,3,5,8,7,5,3,2],
 [-3,-3,-3,-2,-3,2,-3,0,-3,-3,-3,0,-3,-2,-1,0],
 [0,0,7,0,12,10,7,3,0,0,7,0,12,10,7,5]];
 let note=scoreLines[level][i>>1]+(wave===2?2:0);
 if(level===1&&i%4<2)musicTone(99,41,.12,.08,'triangle');
 if(level===3&&i%8===2)musicTone(176,63,.38,.085,'sine');
 if(!(i%2)||i===9||i===25){
  const f=55*2**(note/12);
  musicTone(f,f,.21,.048,'square');musicTone(f*3,f*3,.16,.026,'sawtooth');musicTone(f*2,f*2,.18,.033,'sawtooth');
 }
}
// Beds run on the audio clock, independent of the frame rate and music switch.
const locations=[
 {loop:'yard',volume:.115,details:['pigeon','pigeon','tram']},
 {loop:'rails',volume:.118,details:[]},
 {loop:'crowd',volume:.154,details:['toast','market','pigeon']},
 {loop:'plant',volume:.094,details:['drops','drops','clang']},
 {loop:'dock',volume:.17,details:['gull1','liner','gull2','boat']}
];
let ambience=null;
function stopAmbience(){
 const state=ambience;
 if(!state)return;
 ambience=null;
 const t=state.ctx.currentTime;
 state.output.gain.setTargetAtTime(0,t,.018);
 for(const source of state.sources)source.stop(t+.1)
}
function localSound(state,key,volume,loop=false,rate=1){
 const s=audio.createBufferSource(),g=audio.createGain();
 s.buffer=sampleBuffer(key);s.loop=loop;s.playbackRate.value=rate;
 g.gain.value=volume;
 const side=state.index%2?1:-1;
 const travel=key==='tram'||key.startsWith('gull');
 routeSound(s,g,state.output,loop?0:travel?[side*.72,-side*.65,s.buffer.duration/rate]:side*.44);
 state.sources.add(s);s.onended=()=>state.sources.delete(s);
 s.start();return s
}
function playAmbience(stage,panel,brake=0,busy=false){
 if(!audio||!book.effects){stopAmbience();return}
 followSounds();
 const t=audio.currentTime,place=locations[stage];
 if(!clips.has(place.loop)||stage===1&&!clips.has('rumble'))return;
 if(ambience?.stage!==stage||ambience.ctx!==audio){
   stopAmbience();
   const output=audio.createGain();
   output.gain.value=0;output.connect(actionBus);
   const state=ambience={stage,ctx:audio,output,sources:new Set(),next:t+1.15,index:0};
   state.bed=localSound(state,place.loop,place.volume,true);
   if(stage===1)state.motor=localSound(state,'rumble',.064,true);
 }
 const a=ambience;
 const speed=stage===1&&brake>0&&brake<=54?brake/54:1;
 if(a.speed!==speed){
   a.bed.playbackRate.setTargetAtTime(.35+.65*speed,t,.1);
   if(a.motor)a.motor.playbackRate.setTargetAtTime(.65+.35*speed,t,.12);
   a.speed=speed
 }
 // Leave room for warnings and hits, and bring up the bed slowly afterwards.
 const distance=stage===4&&panel>=5 ? .57:stage===2&&panel>=5 ? .74:1;
 const gain=distance*(busy ? .43:1)*(.18+.82*speed);
 if(a.target!==gain){
   a.output.gain.setTargetAtTime(gain,t,gain<a.target ? .036:.32);
   a.target=gain
 }
 if(!place.details.length||t<a.next||busy)return;
 let key=place.details[a.index++%place.details.length];
 if(stage===0&&panel>=5)key=a.index%2?'tram':'pigeon';
 if(stage===2&&panel>=5)key=a.index%2?'gull4':'market';
 if(stage===3&&panel>=5)key=a.index%2?'clang':'drops';
 const volume={pigeon:.119,tram:.105,toast:.076,market:.077,drops:.28,clang:.048,
   gull1:.047,gull2:.052,gull4:.051,liner:.12,boat:.11}[key];
 if(clips.has(key))localSound(a,key,volume,false,variedRate(1,'background'));
 a.next=t+5.4+Math.random()*4+(key==='liner'?3:0)
}
