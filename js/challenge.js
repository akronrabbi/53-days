import {el,storyText} from './ui.js';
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
let listeners;
function control(id,label,action){
 const b=document.createElement('button');
 b.type='button';b.className='btn';b.dataset.target=id;b.textContent=label;b.onclick=action;
 return b;
}
function answers(task,success){
 const group=document.createElement('div');group.className='answers '+task.type;
 for(const entry of task.choices){
  const [id,label]=Array.isArray(entry)?entry:[entry.id,entry.label];
  group.append(control(id,label,()=>{
   if(id===task.answer)success();
   else el('hint').textContent=task.hint||'Try again. Choose another answer.';
  }));
 }
 el('hint').before(group);
}
registerChallenge('quiz',answers);
registerChallenge('buttons',answers);
registerChallenge('stepper',(task,success)=>{
 const group=document.createElement('div');group.className='stepper';group.setAttribute('role','group');
 group.setAttribute('aria-label','Adjust the moon');
 let value=task.value;
 const minus=control('minus','−',()=>adjust(-1)),plus=control('plus','+',()=>adjust(1));
 minus.setAttribute('aria-label','Decrease moon phase');plus.setAttribute('aria-label','Increase moon phase');
 function paint(){task.update(value);minus.disabled=value<=task.min;plus.disabled=value>=task.max}
 function adjust(direction){
  value=Math.min(task.max,Math.max(task.min,value+direction*(task.step||1)));
  paint();if(value===task.target)success();
 }
 group.append(minus,plus);el('world').append(group);paint();
});

const svgNS='http://www.w3.org/2000/svg';
const dragIcons={
 quill:'<path d="M8 62Q13 24 57 4Q57 29 39 39L29 41L27 47L14 51Z" fill="#fff4cd" stroke="#745638" stroke-width="2"/><path d="M8 62Q25 36 49 15" fill="none" stroke="#805e3e" stroke-width="3"/>',
 scroll:'<path d="M8 37L46 10Q56 6 60 20L21 52Q9 56 6 43Q5 38 8 37Z" fill="#f6dba4" stroke="#805b3a" stroke-width="3"/><ellipse cx="14" cy="45" rx="6" ry="8" transform="rotate(-32 14 45)" fill="#c89761"/><path d="M25 26Q34 28 35 41L40 37Q38 27 30 22Z" fill="#975438"/>'
};
registerChallenge('drag',(task,success)=>{
 const world=el('world'),writing=task.source==='quill';
 const target=document.createElement(writing?'div':'button');
 target.className='drag-zone '+task.target;target.dataset.target=task.target;
 if(writing){
  target.innerHTML='<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="#483b35" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></g></svg>';
 }else{
  target.type='button';target.textContent='Officer';target.setAttribute('aria-label','Give the paper to the officer');
 }
 const item=document.createElement('button');item.type='button';item.className='drag-item '+task.source;item.dataset.target=task.source;
 item.setAttribute('aria-label',writing?'Quill':'Rolled paper');
 item.innerHTML='<svg viewBox="0 0 66 66" aria-hidden="true">'+dragIcons[task.source]+'</svg>';
 world.append(target,item);
 listeners=new AbortController();
 const options={signal:listeners.signal};
 let pointer=null,previous=null,stroke,distance=0,selected=false;
 function reset(){
  pointer=null;previous=null;item.classList.remove('nib-at-pointer');item.style.removeProperty('left');item.style.removeProperty('top');
 }
 function trace(x,y){
  const rect=target.getBoundingClientRect();
  const point=[100*(x-rect.left)/rect.width,100*(y-rect.top)/rect.height];
  if(point.some(n=>n<0||n>100)){previous=null;return}
  if(!previous){
   stroke=document.createElementNS(svgNS,'polyline');target.querySelector('g').append(stroke);
  }else distance+=Math.hypot(point[0]-previous[0],point[1]-previous[1]);
  stroke.setAttribute('points',((stroke.getAttribute('points')||'')+' '+point.join(',')).trim());
  previous=point;if(distance>=90)success();
 }
 item.addEventListener('pointerdown',e=>{
  if(pointer!==null||e.button!==0)return;
  e.preventDefault();pointer=e.pointerId;item.setPointerCapture(pointer);
 },options);
 item.addEventListener('pointermove',e=>{
  if(e.pointerId!==pointer||el('dialog').open)return;
  const rect=world.getBoundingClientRect();
  item.style.left=(e.clientX-rect.left)+'px';item.style.top=(e.clientY-rect.top)+'px';
  if(writing){item.classList.add('nib-at-pointer');trace(e.clientX,e.clientY)}
 },options);
 item.addEventListener('pointerup',e=>{
  if(e.pointerId!==pointer)return;
  reset();if(writing||el('dialog').open)return;
  const rect=target.getBoundingClientRect();
  if(e.clientX>=rect.left&&e.clientX<=rect.right&&e.clientY>=rect.top&&e.clientY<=rect.bottom)success();
  else el('hint').textContent='Try again. Bring the paper to the officer.';
 },options);
 item.addEventListener('lostpointercapture',reset,options);
 // Keyboard users can make pen strokes or select the roll and its recipient.
 item.addEventListener('click',e=>{
  if(e.detail!==0)return;
  if(!writing){selected=true;target.focus();return}
  const rect=target.getBoundingClientRect(),y=rect.top+rect.height*(.23+distance/210);
  previous=null;trace(rect.left+.75*rect.width,y);trace(rect.left+.36*rect.width,y+2);
 },options);
 if(!writing)target.addEventListener('click',()=>{if(selected)success()},options);
});
export function clearChallenge(){
 listeners?.abort();listeners=undefined;
 const world=el('world');world.onclick=null;world.classList.remove('interactive');world.replaceChildren();
 el('screen').querySelector('.answers')?.remove();
}

// Both missions accept a pointer drag or two button activations (select, place).
function placement(task,success){
 const coins=task.type==='coins';
 const board=document.createElement('div');board.className='placement '+task.type;
 const tray=document.createElement('div'),slots=document.createElement('div');
 tray.className='placement-row';slots.className='placement-row';
 if(!coins){tray.dir='rtl';slots.dir='rtl'}
 board.append(tray,slots);el('hint').before(board);
 const pieces=coins?[['coin1','1'],['coin2','2'],['coin3','3']]:task.words;
 let selected=null,placed=0;
 function select(piece){
  selected?.setAttribute('aria-pressed','false');selected=piece;
  piece.setAttribute('aria-pressed','true');
 }
 function place(slot){
  if(el('dialog').open)return;
  if(!selected||!slot||(!coins&&slot.dataset.word!==selected.dataset.target)){
   el('hint').textContent=coins?'Try again. Bring a coin to the tzedakah box.':'Try again. Choose a word and its place in the verse.';
   return;
  }
  placed++;
  if(coins)slot.textContent='Tzedakah box · '+placed+' / 3';
  else {slot.replaceChildren(storyText(selected.textContent));slot.disabled=true}
  selected.disabled=true;selected.style.visibility='hidden';selected=null;
  el('hint').textContent='';
  if(placed===pieces.length)success();
 }
 for(const [i,word] of (coins?['tzedakah']:task.order).entries()){
  const slot=control(coins?'tzedakah':'slot-'+(i+1),coins?'Tzedakah box · 0 / 3':String(i+1),()=>place(slot));
  slot.classList.add('destination');
  if(!coins){slot.dataset.word=word;slot.setAttribute('aria-label','Word position '+(i+1))}
  slots.append(slot);
 }
 for(const [id,label] of pieces){
  const piece=control(id,'',()=>select(piece));piece.replaceChildren(storyText(label));piece.classList.add('piece');
  piece.setAttribute('aria-pressed','false');
  if(coins)piece.setAttribute('aria-label','Coin '+label);
  tray.append(piece);
  let start=null;
  piece.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return;
   start={x:e.clientX,y:e.clientY};piece.setPointerCapture(e.pointerId);
  };
  piece.onpointermove=e=>{
   if(!start||!e.isPrimary||el('dialog').open)return;
   piece.style.transform='translate('+(e.clientX-start.x)+'px,'+(e.clientY-start.y)+'px)';
   piece.style.zIndex='1';
  };
  function reset(){start=null;piece.style.transform='';piece.style.zIndex=''}
  piece.onlostpointercapture=reset;
  piece.onpointerup=e=>{
   if(!start||!e.isPrimary)return;
   const dragged=Math.hypot(e.clientX-start.x,e.clientY-start.y)>5;
   reset();
   if(!dragged||el('dialog').open)return;
   select(piece);
   const slot=[...slots.children].find(button=>{
    const r=button.getBoundingClientRect();
    return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;
   });
   place(slot);
  };
 }
}
registerChallenge('coins',placement);
registerChallenge('order',placement);

registerChallenge('collect',(task,success)=>{
 const world=el('world'),hint=el('hint');
 world.classList.add('interactive');
 world.onclick=event=>{
  if(!event.target.closest('.hotspot'))hint.textContent='Try again. Tap a house to light its windows.';
 };
 let count=0;
 task.teachings.forEach((teaching,i)=>{
  const id='house-'+(i+1);
  const house=el('art').querySelector('[data-house="'+id+'"]');
  const b=control(id,'',()=>{
   if(house.classList.contains('lit'))return;
   house.classList.add('lit');b.setAttribute('aria-pressed','true');count++;
   el('art').querySelector('.village-dusk').setAttribute('opacity',.63-.55*count/task.teachings.length);
   hint.textContent=teaching+' ('+count+' / '+task.teachings.length+')';
   if(count===task.teachings.length){
    const next=control('all-lit','Continue',success);next.classList.add('next');hint.after(next);
    world.onclick=null;
   }
  });
  b.className='hotspot';b.setAttribute('aria-label','Light house '+(i+1));b.setAttribute('aria-pressed','false');
  b.style.cssText=`left:${(32+i%5*230)/12}%;top:${(92+Math.floor(i/5)*167)/6.75}%;width:17%;height:23%`;
  world.append(b);
 });
});
