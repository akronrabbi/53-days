import {el} from './ui.js';
const handlers=new Map();
export function registerChallenge(type,handler){handlers.set(type,handler)} // Extension point for drag and stepper.
function hotspots(task,success){
 const world=el('world');world.classList.add('interactive');
 function choose(id){if(id===task.answer){success();return}el('hint').textContent=task.hint||'Try again. Look for another place.'}
 world.onclick=e=>choose(e.target.closest('[data-target]')?.dataset.target);
 for(const [id,label,x,y,w,h] of task.targets){
  const b=document.createElement('button');b.className='hotspot';b.dataset.target=id;b.setAttribute('aria-label',label);b.style.cssText=`left:${x}%;top:${y}%;width:${w}%;height:${h}%`;world.append(b);
 }
}
registerChallenge('tap',hotspots);registerChallenge('choice',hotspots);
export function challenge(task,success){handlers.get(task.type)(task,success)}
export function clearChallenge(){const world=el('world');world.onclick=null;world.classList.remove('interactive');world.replaceChildren()}
