import {art} from './art.js';
import {el,icon,progress,narration,pauseOverlay,storyText,hideVerdict} from './ui.js';
import {clearChallenge,challenge} from './challenge.js';
import {save,complete} from './save.js';
import {sound,speak,quiet,silenceVoice,playNiggun,stopNiggun,niggunDuration} from './audio.js';
export const scenes=await Promise.all(Array.from({length:11},(_,i)=>import('./scenes/'+String(i+1).padStart(2,'0')+'.js').then(m=>m.default)));
export let current=null;
let index=0,onMenu,onFinish,advanceTimer;
export function configure(menu,finish){onMenu=menu;onFinish=finish}
function cancelAdvance(){clearTimeout(advanceTimer);advanceTimer=undefined}
export function stop(){current=null;cancelAdvance();clearChallenge();hideVerdict();el('stage').classList.remove('golden-scene');stopNiggun({resume:false});silenceVoice();quiet(false);el('pause').hidden=true}
export function play(n){
 const scene=scenes[n-1];if(!scene||scene.comingSoon||n>save.unlockedScene)return;
 current=scene;index=0;el('stage').className='playing';el('pause').hidden=false;render();
}
function next(){
 if(!current||el('dialog').open)return;
 if(++index<current.steps.length){render();return}
 complete(current.id);sound('chime');
 const following=scenes[current.id];
 if(following&&!following.comingSoon)play(following.id);else onFinish(current);
}
function armGolden(done){
 el('stage').classList.add('golden-scene');
 playNiggun();
 let remain=niggunDuration*1000,last=Date.now();
 function tick(){
  if(!current)return;
  const now=Date.now();
  if(!(el('stage').classList.contains('paused')||el('dialog').open))remain-=(now-last);
  last=now;
  if(remain<=0){advanceTimer=undefined;done();return}
  advanceTimer=setTimeout(tick,50);
 }
 advanceTimer=setTimeout(tick,50);
}
function render(){
 cancelAdvance();clearChallenge();hideVerdict();stopNiggun();el('stage').classList.remove('golden-scene');
 const step=current.steps[index];
 el('art').innerHTML=art(step.art,step.mode);
 if(step.banner){
  const banner=document.createElement('div');banner.className='scene-banner';
  banner.lang='he';banner.dir='rtl';banner.textContent=step.banner;el('art').append(banner);
 }
 if(step.calendar){
  const date=document.createElement('div');date.className='calendar-page';
  date.append(storyText(step.calendar));el('art').append(date);
 }
 el('stage').classList.toggle('has-challenge',!!step.challenge);
 el('tag').innerHTML=icon('book')+'Chapter '+current.id+'<i></i>'+current.title;
 narration(step,next);progress(save.completedScenes,current.id);
 if(step.narration||step.dialogue)voiceCurrent();else silenceVoice();
 if(step.sfx)sound(step.sfx);if(step.challenge)challenge(step.challenge,next);
 if(step.effect==='golden')armGolden(next);
}
export function voiceCurrent(){if(current&&(current.steps[index].narration||current.steps[index].dialogue))speak(current.id,index)}
export function freeze(value){el('stage').classList.toggle('paused',value);quiet(value)}
export function pause(){
 if(!current||el('dialog').open)return;freeze(true);
 pauseOverlay(()=>freeze(false),()=>{el('dialog').close();freeze(false);play(current.id)},()=>{el('dialog').close();onMenu()});
}
