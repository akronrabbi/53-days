const official={x:68,y:45};
export default {id:5,title:'Ayeka',steps:[
 {art:'prison',mode:'official-enter',sfx:'door',narration:"Another government official enters the Alter Rebbe's prison cell."},
 {art:'prison',mode:'official',speaker:'Official',bubble:official,dialogue:'When Adam Harishon hid after eating from the Eitz Hadaas, Hashem asked him, אַיֶּכָּה - Where are you?'},
 {art:'prison',mode:'official',speaker:'Official',bubble:official,dialogue:'If Hashem knows everything, why did He need to ask Adam where he was?'},
 {art:'prison',mode:'official',narration:'Why did Hashem ask Adam where he was?',challenge:{type:'quiz',answer:'purpose',choices:[
  ['where','Hashem did not know where Adam was.'],
  ['hiding','Hashem wanted Adam to explain where he was hiding.'],
  ['purpose',"Hashem asks every person where they are in their life's journey and whether they are fulfilling their purpose."]
 ]}},
 {art:'prison',mode:'official',speaker:'Alter Rebbe',bubble:{x:32,y:44},dialogue:'Hashem asks every person: Where are you in your life? Have you accomplished what you were created to accomplish?'},
 {art:'prison',mode:'official',narration:'The Alter Rebbe tells the official his exact age, and the official is amazed.',next:'Heavenly Visitors'}
]};
