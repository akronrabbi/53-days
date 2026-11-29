const key='53-days-adventure-v2';
const defaults=()=>({unlockedScene:1,completedScenes:[],settings:{music:true,sfx:true,voice:true},playerName:''});
export const save=defaults();
try{
 const data=JSON.parse(localStorage.getItem(key));
 if(data){
  for(let n=1;n<=11;n++){if(!Array.isArray(data.completedScenes)||!data.completedScenes.includes(n))break;save.completedScenes.push(n)}
  save.unlockedScene=save.completedScenes.length+1;
  for(const k of Object.keys(save.settings))if(typeof data.settings?.[k]==='boolean')save.settings[k]=data.settings[k];
  if(typeof data.playerName==='string')save.playerName=data.playerName;
 }
}catch{}
export function persist(){try{localStorage.setItem(key,JSON.stringify(save))}catch{}}
export function complete(n){if(!save.completedScenes.includes(n))save.completedScenes.push(n);save.unlockedScene=Math.min(12,save.completedScenes.length+1);persist()}
export function reset(){save.completedScenes=[];save.unlockedScene=1;persist()}
