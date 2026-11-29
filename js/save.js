const key='53-days-adventure-v1';
const defaults=()=>({unlockedScene:1,completedScenes:[],settings:{music:true,sfx:true,voice:false},playerName:''});
export const save=defaults();
try{
 const data=JSON.parse(localStorage.getItem(key));
 if(data){
  for(const n of [1,2]){if(!Array.isArray(data.completedScenes)||!data.completedScenes.includes(n))break;save.completedScenes.push(n)}
  save.unlockedScene=save.completedScenes.length+1;
  for(const k of Object.keys(save.settings))if(typeof data.settings?.[k]==='boolean')save.settings[k]=data.settings[k];
  if(typeof data.playerName==='string')save.playerName=data.playerName;
 }
}catch{}
export function persist(){try{localStorage.setItem(key,JSON.stringify(save))}catch{}}
export function complete(n){if(!save.completedScenes.includes(n))save.completedScenes.push(n);save.unlockedScene=Math.max(save.unlockedScene,n+1);persist()}
export function reset(){save.completedScenes=[];save.unlockedScene=1;persist()}
