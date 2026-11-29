import {save} from './save.js';
let ctx,unlocked=false,paused=false,timer,note=0;
let localTrack,localFailed=false,musicRevision=0;
const tune=[62,69,66,0,64,67,69,0,71,66,64,0,67,64,62,0,0,0,0,0];
function tone(hz,duration,volume=.08,type='sine',delay=0,end=hz){
 if(!ctx||ctx.state!=='running')return;
 const t=ctx.currentTime+delay,o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+duration);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(volume,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+duration);o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+duration+.01);
}
function useSynth(){
 if(localFailed)return;
 localFailed=true;
 localTrack?.pause();
 sync();
}
export function sync(){
 const revision=++musicRevision;
 clearInterval(timer);
 if(!unlocked||!save.settings.music||paused||document.hidden){
  localTrack?.pause();
  return;
 }
 if(!localFailed){
  try{
   if(!localTrack){
    localTrack=new Audio('./audio-local/tune.mp3');
    localTrack.loop=true;
    localTrack.addEventListener('error',useSynth);
   }
   localTrack.play()?.catch(()=>{if(revision===musicRevision)useSynth()});
  }catch{useSynth()}
  return;
 }
 timer=setInterval(()=>{const n=tune[note++%tune.length];if(n)tone(440*2**((n-69)/12),.46,.033,'triangle')},480);
}
export function unlock(){if(unlocked)return;unlocked=true;try{const Audio=window.AudioContext||window.webkitAudioContext;ctx=new Audio();ctx.resume().catch(()=>{});}catch{}sync()}
export function sound(name){
 if(!save.settings.sfx||!unlocked)return;
 switch(name){
 case 'knock':for(const d of [0,.22,.48])tone(170,.12,.24,'triangle',d,62);break;
 case 'wheel':tone(570,.13,.1,'sawtooth',0,46);tone(117,.17,.15,'triangle',.09,48);break;
 case 'horse':tone(570,.27,.065,'sawtooth',0,780);tone(770,.38,.06,'triangle',.24,190);break;
 case 'door':tone(190,.36,.06,'sawtooth',0,96);break;
 case 'chime':tone(523,.48);tone(784,.59,.07,'sine',.13);break;
 default:tone(420,.085,.045,'sine',0,540);
 }
}
export function quiet(value){paused=value;sync();try{if(value)window.speechSynthesis?.pause();else window.speechSynthesis?.resume()}catch{}}
export function silenceVoice(){try{window.speechSynthesis?.cancel()}catch{}}
export function speak(text){silenceVoice();if(!unlocked||!save.settings.voice)return;try{const u=new SpeechSynthesisUtterance(text);u.lang='en-US';u.rate=.9;speechSynthesis.speak(u)}catch{}}
document.addEventListener('visibilitychange',sync);
