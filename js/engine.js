import {art} from './art.js';
import {el,icon,progress,narration,pauseOverlay,storyText} from './ui.js';
import {clearChallenge,challenge} from './challenge.js';
import {save,complete} from './save.js';
import {sound,speak,quiet,silenceVoice} from './audio.js';
export const scenes=await Promise.all(Array.from({length:11},(_,i)=>import('./scenes/'+String(i+1).padStart(2,'0')+'.js').then(m=>m.default)));
export let current=null;
let index=0,onMenu,onFinish;
export function configure(menu,finish){onMenu=menu;onFinish=finish}
export function stop(){current=null;clearChallenge();silenceVoice();quiet(false);el('pause').hidden=true}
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
function render(){
 clearChallenge();const step=current.steps[index];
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
 narration(step,next);progress(save.completedScenes,current.id);voiceCurrent();
 if(step.sfx)sound(step.sfx);if(step.challenge)challenge(step.challenge,next);
}
export function voiceCurrent(){if(current)speak(current.id,index)}
export function freeze(value){el('stage').classList.toggle('paused',value);quiet(value)}
export function pause(){
 if(!current||el('dialog').open)return;freeze(true);
 pauseOverlay(()=>freeze(false),()=>{el('dialog').close();freeze(false);play(current.id)},()=>{el('dialog').close();onMenu()});
}
