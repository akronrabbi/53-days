export default {id:4,title:'Inside the Prison',steps:[
 {art:'prison',mode:'empty',narration:'The Alter Rebbe was imprisoned in the Peter and Paul Fortress in St. Petersburg, Russia.'},
 {art:'prison',mode:'empty',sfx:'knock',narration:'There is a loud knock at the door.'},
 {art:'prison',mode:'enter',narration:'A man dressed as an ordinary government official enters.'},
 {art:'prison',mode:'visitor',narration:'Who is this mysterious visitor?',challenge:{type:'quiz',choices:[['guard','A prison guard'],['minister','A government minister'],['czar','The Czar of Russia']],answer:'czar'}},
 {art:'prison',mode:'honor',narration:'The Alter Rebbe stands up to honor him.'},
 {art:'prison',mode:'honor',speaker:'Czar',bubble:{x:68,y:45},dialogue:'Why are you standing up? I am only an ordinary official!'},
 {art:'prison',mode:'honor',speaker:'Alter Rebbe',bubble:{x:33,y:45},dialogue:'Our sages teach that royalty on earth reflects royalty in Heaven. When you entered, I felt a special sense of awe. You must be the Czar!'},
 {art:'prison',mode:'honor',narration:'The Czar is amazed.'},
 {art:'prison',mode:'leaving',narration:'He and the Alter Rebbe have a conversation before the Czar leaves the prison cell.',next:'Ayeka'}
]};
