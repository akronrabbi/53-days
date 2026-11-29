import {sound} from './audio.js';
const shapes={
 book:'<path d="M12 6Q7 2 2 4v15q5-2 10 2 5-4 10-2V4q-5-2-10 2Zm0 0v15"/>',
 sound:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14"/>',
 expand:'<path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/>',
 play:'<path d="m7 4 13 8-13 8z" fill="currentColor" stroke-linejoin="round"/>',
 resume:'<path d="M4 10a8 8 0 1 1 1 7M3 4v6h6m2-2v5l3 2"/>',
 map:'<path d="m2 5 7-3 6 3 7-3v17l-7 3-6-3-7 3zm7-3v17m6-14v17"/>',
 help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 5 2c-2 1-2 2-2 3m0 3h.01"/>',
 settings:'<path d="M4 6h16M4 12h16M4 18h16"/><path d="M8 3v6m8 0v6m-8 0v6" stroke-width="3.6"/>',
 pause:'<path d="M8 5v14m8-14v14" stroke-width="4"/>',arrow:'<path d="m9 5 7 7-7 7"/>', close:'<path d="m6 6 12 12M18 6 6 18"/>', lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
 pin:'<path d="M19 9c0 5-7 12-7 12S5 14 5 9a7 7 0 0 1 14 0z"/><circle cx="12" cy="9" r="2"/>', check:'<path d="m4 12 5 5L20 6"/>',
};
export const icon=(name)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shapes[name]||''}</svg>`;
export const el=id=>document.getElementById(id);
export function button(text,action,symbol='',cls=''){
 const b=document.createElement('button'); b.className='btn '+cls; b.innerHTML=icon(symbol)+'<span></span>'; b.lastChild.textContent=text;b.onclick=action;return b;
}
export function progress(completed,current){
 el('journey-title').innerHTML=icon('map')+'Your journey';el('count').textContent=completed.length+' of 11 chapters complete';
 el('steps').innerHTML=Array.from({length:11},(_,i)=>`<span aria-label="Chapter ${i+1}${completed.includes(i+1)?', complete':''}" class="${completed.includes(i+1)?'done':i+1===current?'current':''}">${completed.includes(i+1)?icon('check'):i+1}</span>`).join('');
}
export function storyText(value){
 const fragment=document.createDocumentFragment();
 for(const part of value.split(/([\u0590-\u05FF]+(?:[ \t]+[\u0590-\u05FF]+)*)/u)){
  if(!/[\u0590-\u05FF]/u.test(part)){fragment.append(part);continue}
  const span=document.createElement('span');span.lang='he';span.dir='rtl';span.textContent=part;fragment.append(span);
 }
 return fragment;
}
export function narration(step,next){
 if(step.dialogue){
  const layer=document.createElement('div');layer.className='dialogue-layer';
  const bubble=document.createElement('p');bubble.className='dialogue-bubble';
  layer.style.setProperty('--speaker-x',step.bubble.x+'%');
  layer.style.setProperty('--stage-x',step.bubble.x+'cqw');
  layer.style.setProperty('--speaker-y',step.bubble.y+'%');
  const speaker=document.createElement('span');speaker.className='sr-only';speaker.textContent=step.speaker+' says, ';
  bubble.append(speaker,storyText(step.dialogue));layer.append(bubble);
  el('screen').replaceChildren(layer,button('Continue',next,'arrow','dialogue-next'));
  return;
 }
 if(!step.narration&&!step.challenge){el('screen').replaceChildren();return}
 const panel=document.createElement('article');panel.className='narration';
 const label=document.createElement('strong');label.innerHTML=icon(step.challenge?'map':'book')+(step.challenge?'Your challenge':'Story');
 const p=document.createElement('p');p.append(storyText(step.narration));panel.append(label,p);
 if(step.challenge){const hint=document.createElement('small');hint.id='hint';hint.setAttribute('role','status');panel.append(hint);}
 else panel.append(button('Continue',next,'arrow','next'));
 el('screen').replaceChildren(panel);
}
export function modal(title,fill,onClose){
 const d=el('dialog');if(d.open)d.close();
 d.innerHTML='<div class="modal-head"><h2 id="modal-title"></h2></div><div class="modal-body"></div>';d.setAttribute('aria-labelledby','modal-title');d.querySelector('h2').textContent=title;
 const cross=button('Close',()=>d.close(),'close','icon-only');cross.setAttribute('aria-label','Close');d.firstChild.append(cross);fill(d.lastChild);d.onclose=()=>{if(!d.open)onClose?.()};d.showModal();
}
export function pauseOverlay(resume,restart,leave){
 modal('Adventure paused',body=>body.append(button('Resume',()=>el('dialog').close(),'play','primary'),button('Restart scene',restart,'resume'),button('Return to menu',leave,'book')),resume);
}


export function verdict(ok){
 const stage=el('stage');
 stage.classList.remove('verdict-good','verdict-bad');
 void stage.offsetWidth;
 stage.classList.add(ok?'verdict-good':'verdict-bad');
 sound(ok?'correct':'buzz');
 let mark=el('verdict');
 if(!mark){mark=document.createElement('div');mark.id='verdict';mark.setAttribute('aria-live','polite');stage.append(mark)}
 mark.className=ok?'is-correct':'is-wrong';
 mark.innerHTML=ok
  ?'<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="56" fill="#ffffff" stroke="#1f7a32" stroke-width="8"/><path d="M30 62l22 24 40-48" fill="none" stroke="#1f7a32" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="sr-only">Correct!</span>'
  :'<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="56" fill="#ffffff" stroke="#b71c14" stroke-width="8"/><path d="M36 36l48 48M84 36L36 84" fill="none" stroke="#b71c14" stroke-width="14" stroke-linecap="round"/></svg><span class="sr-only">Try again</span>';
 mark.hidden=false;
 clearTimeout(mark._hide);
 mark._hide=setTimeout(()=>{mark.hidden=true;stage.classList.remove('verdict-good','verdict-bad')},ok?900:700);
}
export function afterCorrect(done){verdict(true);setTimeout(done,800)}
export function reject(message){verdict(false);const hint=el('hint');if(hint&&message)hint.textContent=message}
export function hideVerdict(){const mark=el('verdict');if(mark){clearTimeout(mark._hide);mark.hidden=true}el('stage')?.classList.remove('verdict-good','verdict-bad')}


