import {save} from './save.js';

let ctx, paused=false, timer, note=0;
let localTrack, localFailed=false, localPlaying=false, localPending=false;
let voice, voicePrimed=false, voiceLine='';
const musicNodes=new Set(), sfxNodes=new Set(), niggunNodes=new Set();
const tune=[62,69,66,0,64,67,69,0,71,66,64,0,67,64,62,0,0,0,0,0];
const debug=window.__audioDebug={state:'uninitialized',unlocked:false,music:false,sfx:false,niggun:'idle',niggunSource:''};
export const niggunDuration=10;

let niggunEl, niggunPrimed=false, niggunBuffer=null, niggunBufferFailed=false;
let niggunSource=null, niggunPlaying=false, niggunGain=null;

function updateDebug(){
 debug.state=ctx?.state||'uninitialized';
 if(ctx?.state==='running')debug.unlocked=true;
 debug.music=!!timer||musicNodes.size>0||localPlaying;
 debug.sfx=sfxNodes.size>0;
 debug.niggunPlaying=niggunPlaying;
}

function tone(nodes,hz,duration,volume=.08,type='sine',delay=0,end=hz){
 const t=ctx.currentTime+delay,o=ctx.createOscillator(),g=ctx.createGain();
 o.type=type;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+duration);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(volume,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+duration);
 o.connect(g);g.connect(ctx.destination);nodes.add(o);
 o.onended=()=>{nodes.delete(o);o.disconnect();g.disconnect();updateDebug()};
 o.start(t);o.stop(t+duration+.01);updateDebug();
}

function stopSynth(){
 clearInterval(timer);timer=undefined;
 for(const node of musicNodes){try{node.stop()}catch{}}
 updateDebug();
}

function beat(){
 const n=tune[note++%tune.length];
 if(n)tone(musicNodes,440*2**((n-69)/12),.46,.033,'triangle');
}

function wantMusic(){return save.settings.music&&!paused&&!document.hidden}

function tryLocal(){
 if(niggunPlaying||localFailed||localPending||localPlaying)return;
 if(!localTrack){
  localTrack=new Audio('./audio-local/tune.mp3');localTrack.loop=true;
  localTrack.addEventListener('playing',()=>{
   if(!wantMusic()||niggunPlaying){localTrack.pause();return}
   localPlaying=true;stopSynth();
  });
  localTrack.addEventListener('error',()=>{
   localFailed=true;localPlaying=false;sync();
  });
 }
 localPending=true;
 localTrack.play().catch(()=>{}).finally(()=>{localPending=false});
}

export function sync(){
 if(niggunPlaying){
  if(!wantMusic()){stopNiggun({resume:false});localTrack?.pause();stopSynth()}
  updateDebug();
  return;
 }
 if(!wantMusic()){
  localTrack?.pause();localPlaying=false;stopSynth();return;
 }
 if(ctx&&!localPlaying&&!timer){
  // Context time stands still during resume, so the first note waits for output.
  beat();timer=setInterval(()=>{if(ctx.state==='running')beat()},480);
 }
 if(ctx)tryLocal();
 updateDebug();
}

// A one-sample PCM WAV lets the narration element acquire gesture permission.
const silentWav='data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAAAA==';

function primeNiggun(){
 if(!niggunEl){
  niggunEl=new Audio('./audio/padah-veshalom.mp3');
  niggunEl.preload='auto';
  niggunEl.addEventListener('error',()=>{});
 }
 if(!niggunPrimed){
  const wasMuted=niggunEl.muted;niggunEl.muted=true;
  niggunEl.play().then(()=>{
   niggunEl.pause();niggunEl.currentTime=0;niggunEl.muted=wasMuted;niggunPrimed=true;
  }).catch(()=>{niggunEl.muted=wasMuted});
 }
 if(ctx&&!niggunBuffer&&!niggunBufferFailed){
  fetch('./audio/padah-veshalom.mp3').then(r=>{
   if(!r.ok)throw new Error('missing niggun');
   return r.arrayBuffer();
  }).then(arr=>ctx.decodeAudioData(arr.slice(0))).then(buf=>{
   niggunBuffer=buf;debug.niggunPrimed=true;
  }).catch(()=>{niggunBufferFailed=true});
 }
}

export function unlock(){
 if(!voice){
  voice=new Audio(silentWav);
  // Missing narration leaves this page silent. The next page supplies a fresh src.
  voice.addEventListener('error',()=>{});
 }
 if(!voiceLine&&!voicePrimed){
  voice.play().then(()=>{voicePrimed=true}).catch(()=>{});
 }
 const AudioContextClass=window.AudioContext||window.webkitAudioContext;
 if(!AudioContextClass)return;
 const first=!ctx;
 if(first){
  ctx=new AudioContextClass();
  ctx.addEventListener('statechange',updateDebug);
 }
 if(first||ctx.state!=='running'){
  ctx.resume().then(updateDebug).catch(updateDebug);
  const silent=ctx.createBufferSource();silent.buffer=ctx.createBuffer(1,1,ctx.sampleRate);
  silent.connect(ctx.destination);silent.onended=()=>silent.disconnect();silent.start();
 }
 primeNiggun();
 sync();
}

function pauseBackground(){
 clearInterval(timer);timer=undefined;
 for(const node of [...musicNodes]){try{node.stop()}catch{}}
 if(localTrack){localTrack.pause();localPlaying=false}
}

function resumeBackground(){
 if(niggunPlaying||!wantMusic())return;
 sync();
}

function finishNiggun(){
 if(!niggunPlaying)return;
 niggunPlaying=false;debug.niggun='done';updateDebug();
 resumeBackground();
}

function startBufferNiggun(){
 const src=ctx.createBufferSource(),g=ctx.createGain();
 g.gain.setValueAtTime(1,ctx.currentTime);
 src.buffer=niggunBuffer;src.connect(g);g.connect(ctx.destination);
 src.onended=()=>finishNiggun();
 src.start();
 niggunSource=src;niggunGain=g;
 debug.niggun='playing-file';debug.niggunSource='buffer';debug.niggunNotes=1;
 updateDebug();
}

function startFileNiggun(){
 if(!niggunEl){startSynthNiggun();return}
 niggunEl.onended=()=>finishNiggun();
 niggunEl.onerror=()=>{if(niggunPlaying)startSynthNiggun()};
 try{niggunEl.currentTime=0}catch{}
 const play=niggunEl.play();
 if(play)play.then(()=>{debug.niggun='playing-file';debug.niggunSource='element';updateDebug()}).catch(()=>{if(niggunPlaying)startSynthNiggun()});
 else startSynthNiggun();
}

// A soft organ/flute phrase used only if the public recording cannot load.
function startSynthNiggun(){
 if(!ctx){niggunPlaying=false;debug.niggun='failed';return}
 if(ctx.state!=='running')ctx.resume().catch(()=>{});
 debug.niggun='playing-synth';debug.niggunSource='synth';
 const melody=[
  [64,0.7],[69,0.45],[69,0.45],[67,0.35],[69,0.45],[72,0.5],[71,0.4],[69,0.7],
  [67,0.4],[64,0.8],[64,0.4],[67,0.4],[69,0.55],[69,0.4],[72,0.5],[71,0.4],
  [69,0.7],[67,0.45],[64,0.9],[62,0.5],[64,1.2]
 ];
 let t=0,count=0;
 for(const [midi,dur] of melody){
  const hz=440*2**((midi-69)/12);
  tone(niggunNodes,hz,dur,.07,'sine',t,hz);
  tone(niggunNodes,hz*2,.95*dur,.025,'triangle',t,hz*2);
  t+=dur;count++;
 }
 debug.niggunNotes=count;
 setTimeout(()=>finishNiggun(),Math.ceil(t*1000)+80);
 updateDebug();
}

export function stopNiggun({resume=true}={}){
 const was=niggunPlaying;niggunPlaying=false;
 try{niggunSource?.stop()}catch{}
 niggunSource=null;
 if(niggunGain){try{niggunGain.disconnect()}catch{}niggunGain=null}
 for(const node of [...niggunNodes]){try{node.stop()}catch{}}
 niggunNodes.clear();
 if(niggunEl){niggunEl.pause();try{niggunEl.currentTime=0}catch{}niggunEl.onended=null;niggunEl.onerror=null}
 debug.niggun=was?'stopped':'idle';updateDebug();
 if(resume&&was)resumeBackground();
}

export function playNiggun(){
 stopNiggun({resume:false});
 if(!save.settings.music){debug.niggun='skipped-music-off';return}
 if(ctx&&ctx.state!=='running')ctx.resume().catch(()=>{});
 pauseBackground();
 niggunPlaying=true;debug.niggun='starting';debug.niggunSource='';updateDebug();
 if(niggunBuffer&&ctx){startBufferNiggun();return}
 startFileNiggun();
}

export function sound(name){
 if(!save.settings.sfx||!ctx)return;
 // Schedule against context time even when resume is waiting for this gesture.
 if(ctx.state!=='running')ctx.resume().catch(()=>{});
 const fx=(...args)=>tone(sfxNodes,...args);
 switch(name){
 case 'knock':for(const d of [0,.22,.48])fx(170,.12,.24,'triangle',d,62);break;
 case 'wheel':fx(570,.13,.1,'sawtooth',0,46);fx(117,.17,.15,'triangle',.09,48);break;
 case 'horse':fx(570,.27,.065,'sawtooth',0,780);fx(770,.38,.06,'triangle',.24,190);break;
 case 'water':for(const d of [0,.14,.39,.54])fx(380+d*300,.23,.035,'sine',d,180+d*90);break;
 case 'quill':for(const d of [0,.09,.24])fx(840,.065,.023,'sawtooth',d,340);break;
 case 'cheer':for(const [i,hz] of [330,415,494,660].entries())fx(hz,.28,.045,'triangle',i*.09,hz*1.1);break;
 case 'door':fx(190,.36,.06,'sawtooth',0,96);break;
 case 'chime':fx(523,.48);fx(784,.59,.07,'sine',.13);break;
 case 'buzz':fx(180,.16,.11,'square',0,90);fx(110,.2,.09,'sawtooth',.04,70);break;
 case 'correct':fx(523,.16,.06,'sine',0,523);fx(659,.18,.07,'sine',.1,659);fx(784,.22,.08,'sine',.2,784);fx(1047,.32,.07,'triangle',.3,1047);break;
 default:fx(420,.085,.045,'sine',0,540);
 }
}

function playVoice(){
 if(voiceLine&&save.settings.voice&&!paused&&!document.hidden)
  voice.play().then(()=>{voicePrimed=true}).catch(()=>{});
}

export function quiet(value){
 paused=value;
 if(niggunPlaying&&ctx){
  if(value){ctx.suspend().catch(()=>{});niggunEl?.pause()}
  else{
   ctx.resume().catch(()=>{});
   if(debug.niggunSource==='element')niggunEl?.play().catch(()=>{});
  }
 }
 sync();
 if(value)voice?.pause();else playVoice();
}

export function silenceVoice(){
 if(voiceLine){
  voice.pause();voiceLine='';
  voice.src=silentWav;
 }
}

export function speak(sceneId,index){
 silenceVoice();
 if(!voice||!save.settings.voice)return;
 voiceLine='./audio/narration/s'+String(sceneId).padStart(2,'0')+'-line'+String(index+1).padStart(2,'0')+'.mp3';
 voice.src=voiceLine;playVoice();
}

document.addEventListener('visibilitychange',()=>{
 sync();
 if(document.hidden)voice?.pause();else playVoice();
});
