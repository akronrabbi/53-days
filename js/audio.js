import {save} from './save.js';

let ctx, paused=false, timer, note=0;
let localTrack, localFailed=false, localPlaying=false, localPending=false;
let voice, voicePrimed=false, voiceLine='';
const musicNodes=new Set(), sfxNodes=new Set();
const tune=[62,69,66,0,64,67,69,0,71,66,64,0,67,64,62,0,0,0,0,0];
const debug=window.__audioDebug={state:'uninitialized',unlocked:false,music:false,sfx:false};

function updateDebug(){
 debug.state=ctx?.state||'uninitialized';
 if(ctx?.state==='running')debug.unlocked=true;
 debug.music=!!timer||musicNodes.size>0||localPlaying;
 debug.sfx=sfxNodes.size>0;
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
 for(const node of musicNodes)node.stop();
 updateDebug();
}

function beat(){
 const n=tune[note++%tune.length];
 if(n)tone(musicNodes,440*2**((n-69)/12),.46,.033,'triangle');
}

function wantMusic(){return save.settings.music&&!paused&&!document.hidden}

function tryLocal(){
 if(localFailed||localPending||localPlaying)return;
 if(!localTrack){
  localTrack=new Audio('./audio-local/tune.mp3');localTrack.loop=true;
  localTrack.addEventListener('playing',()=>{
   if(!wantMusic()){localTrack.pause();return}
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
 sync();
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

export function swellNiggun(){
 sync();
 if(!wantMusic()||!ctx)return;
 if(ctx.state!=='running')ctx.resume().catch(()=>{});
 const phrase=[62,69,66,64,67,69,71,66,64,67,64,62];
 phrase.forEach((n,i)=>tone(musicNodes,440*2**((n-69)/12),.5,.07,'triangle',i*.42));
}

export function quiet(value){
 paused=value;sync();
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
