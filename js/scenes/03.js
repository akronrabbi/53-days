import {setMoon} from '../art.js';
const rebbe={x:34,y:45},officer={x:68,y:43};
const actions=[['stop','STOP'],['go','GO']];
export default {id:3,title:'Kiddush Levana',steps:[
 {art:'boat',mode:'crescent',sfx:'water',narration:'The Alter Rebbe is now traveling on a boat with a Russian officer. The river flows beneath the boat, and stars appear in the night sky.'},
 {art:'boat',mode:'crescent',speaker:'Alter Rebbe',bubble:rebbe,dialogue:'I want to say קידוש לבנה.'},
 {art:'boat',mode:'crescent',narration:'Adjust the moon until it looks like a quarter moon.',challenge:{type:'stepper',min:0,max:4,value:1,target:2,update:setMoon}},
 {art:'boat',sfx:'water',narration:'Stop the boat so the Alter Rebbe can say Kiddush Levana.',challenge:{type:'buttons',choices:actions,answer:'stop',hint:'Try again. Stop the boat first.'}},
 {art:'boat',mode:'stopped',speaker:'Alter Rebbe',bubble:rebbe,dialogue:'I want to fulfill the mitzvah in a natural way, not through a miracle.'},
 {art:'boat',mode:'stopped',narration:'Press GO to start the boat again.',challenge:{type:'buttons',choices:actions,answer:'go',hint:'Try again. Choose GO to move the boat.'}},
 {art:'boat',sfx:'water',narration:'The Alter Rebbe asks the officer to stop the boat.'},
 {art:'boat',speaker:'Officer',bubble:officer,dialogue:'I will stop the boat if you give me a ברכה.'},
 {art:'boat',mode:'writing',sfx:'quill',narration:'Drag the quill across the paper to help write the bracha.',challenge:{type:'drag',source:'quill',target:'paper'}},
 {art:'boat',narration:'The paper rolls up. Drag it over to the officer.',challenge:{type:'drag',source:'scroll',target:'officer'}},
 {art:'boat',mode:'stopped',narration:'The officer stops the boat. The Alter Rebbe says Kiddush Levana.'},
 {art:'boat',sfx:'water',narration:'The boat continues toward the prison.',next:'Inside the Prison'}
]};
