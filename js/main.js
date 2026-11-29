import {el,icon,button,modal,progress} from './ui.js';
import {finale} from './certificate.js';
import {art} from './art.js';
import {play,stop,scenes,configure,current,pause,freeze,voiceCurrent} from './engine.js';
import {save,reset,persist} from './save.js';
import {unlock,sound,sync,silenceVoice} from './audio.js';
const close=()=>{if(el('dialog').open)el('dialog').close()};
const bookArt=`<svg class="hero-book" viewBox="0 0 138 75" aria-hidden="true"><g fill="none" stroke="#c1944e" stroke-width="2.5" stroke-linecap="round"><path d="m30 29-8-4m17-7-5-9m35 5V3m22 15 6-9m11 20 8-5"/></g><g stroke="#5f442d" stroke-width="2.2" stroke-linejoin="round"><path d="m25 39 34-7 12 7 38-7 7 28-36 8-9 3-10-2-38-4z" fill="#805437"/><path d="m27 37 7-10q21-6 36 9 12-16 33-12l10 33q-24-3-42 9-21-11-45-6z" fill="#f4d69d"/><path d="m34 27-5 28q23-3 42 9l-1-28q-14-14-36-9z" fill="#fff1c9"/><path d="m70 36 1 28q17-14 39-11l-8-29q-20-2-32 12z" fill="#ffedbe"/></g><g fill="none" stroke="#c7a573" stroke-width="1.5"><path d="M39 34q13-2 23 5m-24 1q13-1 24 5m-24 1q14 0 24 5m16-11q12-9 22-8m-22 14q11-9 23-8m-22 13q11-8 23-8"/></g><path d="m85 29 5-2 5 21-4-2-2 4z" fill="#b2603d"/></svg>`;
function chapterSelect(){
 modal('Chapter Selection',body=>{
  const grid=document.createElement('div');grid.className='chapters';
  scenes.forEach(s=>{const locked=s.id>save.unlockedScene,b=button(s.title,()=>{close();play(s.id)},locked?'lock':save.completedScenes.includes(s.id)?'check':'book','chapter');
   b.disabled=locked||!!s.comingSoon;const meta=document.createElement('small');meta.textContent='Chapter '+s.id+' · '+(s.comingSoon?(locked?'Locked · ':'Unlocked · ')+'Coming soon':locked?'Locked':save.completedScenes.includes(s.id)?'Replay':'Unlocked');b.append(meta);grid.append(b)});
  body.append(grid);
 });
}
function settings(){
 if(current)freeze(true);
 modal('Sound Settings',body=>{
  for(const [key,label] of [['music','Music'],['sfx','Sound effects (SFX)'],['voice','Voice narration']]){
   const b=button(label,()=>{save.settings[key]=!save.settings[key];persist();paint();sync();if(key==='voice'){if(save.settings.voice)voiceCurrent();else silenceVoice()}},key==='music'?'book':'sound','toggle');
   function paint(){b.setAttribute('role','switch');b.setAttribute('aria-checked',save.settings[key]);b.dataset.state=save.settings[key]?'On':'Off'}paint();body.append(b);
  }
  if(!current){const r=button('Reset progress',()=>{body.replaceChildren();const p=document.createElement('p');p.textContent='Reset your completed chapters and start again?';body.append(p,button('Keep progress',()=>{close();menu()},'arrow'),button('Reset progress',()=>{reset();close();menu()},'resume'))},'resume','reset');body.append(r)}
 },()=>freeze(false));
}
function help(){modal('How to Play',body=>{body.innerHTML='<ol><li>Choose Start Adventure to begin the story.</li><li>Read each page, then choose Continue. When a challenge appears, tap an object, choose an answer, drag an item, or use the plus and minus buttons. You can always try again.</li><li>Finish a chapter to save it and unlock the next one. Use Chapter Selection to play it again.</li></ol><p class="note">Story dialogue is adapted for children.</p>';body.append(button('Got it',close,'check','primary'))})}
function continueAdventure(){
 const id=Math.min(save.unlockedScene,11);
 if(save.completedScenes.length===11||scenes[id-1].comingSoon)chapterSelect();
 else play(id);
}
function menu(){
 stop();el('stage').className='menu';el('art').innerHTML=art();el('tag').innerHTML=icon('book')+'Main Menu';
 el('screen').innerHTML=`<div class="menu-center">${bookArt}<h1 aria-label="53 Days - The Yud Tes Kislev Adventure"><span>53 Days</span></h1><div class="ribbon">The Yud Tes Kislev Adventure</div><p class="hebrew" lang="he" dir="rtl">י״ט כִּסְלֵו - רֹאשׁ הַשָּׁנָה לַחֲסִידוּת</p><nav aria-label="Adventure menu"></nav></div><div class="location">${icon('pin')} Russia · 1798 (5559)</div>`;
 const nav=el('screen').querySelector('nav');nav.append(button('Start Adventure',()=>play(1),'play','primary start'),button('Continue Adventure',continueAdventure,'resume'),button('Chapter Selection',chapterSelect,'map'));
 const row=document.createElement('div');row.className='utility';row.append(button('Sound Settings',settings,'sound'),button('How to Play',help,'help'));nav.append(row);progress(save.completedScenes,save.unlockedScene);
}
function finish(){
 stop();progress(save.completedScenes,11);
 el('tag').textContent='';el('art').innerHTML=art('celebration');
 sound('cheer');finale(()=>play(1),chapterSelect);
}
configure(menu,finish);el('brand-icon').innerHTML=icon('book');el('sound').innerHTML=icon('sound');el('sound').onclick=settings;
el('expand').innerHTML=icon('expand');el('expand').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{document.body.classList.toggle('theater')}};
el('pause').innerHTML=icon('pause');el('pause').onclick=pause;
for(const event of ['pointerdown','touchend'])document.addEventListener(event,unlock,{capture:true,passive:true});
document.addEventListener('click',e=>{unlock();if(e.target.closest('button'))sound('tap')},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&current&&!el('dialog').open)pause()});
menu();
