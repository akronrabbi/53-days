const wheel=['wheel','Rear wagon wheel',22.5,50,8,13],front=['wheel','Front wagon wheel',35,50,8,13],horses=['horses','Horses',48,35,22,27];
export default {id:2,title:'The Black Wagon',steps:[
 {art:'wagon',mode:'travel',text:'It was Friday, and Shabbos was approaching.'},
 {art:'wagon',mode:'travel',speech:true,text:'Please stop the wagon so that we can observe Shabbos.'},
 {art:'wagon',mode:'travel',text:'The officers refuse and continue traveling.'},
 {art:'wagon',mode:'travel',text:'Tap the wagon wheel to see what happens.',challenge:{type:'tap',answer:'wheel',targets:[wheel,front,horses],hint:'Try again. Look for a round wagon wheel.'}},
 {art:'wagon',mode:'broken',sfx:'wheel',text:'The wheel breaks off.'},
 {art:'wagon',mode:'travel',text:'The officers repair the wagon and attempt to continue.'},
 {art:'wagon',text:'Tap the horses to see what happens.',challenge:{type:'tap',answer:'horses',targets:[wheel,front,horses],hint:'Try again. Look for the horses pulling the wagon.'}},
 {art:'wagon',mode:'fallen',sfx:'horse',text:'One of the horses suddenly collapses.'},
 {art:'wagon',mode:'fresh',text:'The officers bring replacement horses, but the wagon still refuses to move.'},
 {art:'wagon',mode:'fresh',text:'The officers finally agree to stop for Shabbos.'},
 {art:'field',text:'Find a peaceful place for the Alter Rebbe to spend Shabbos.',challenge:{type:'choice',answer:'tree',targets:[['tree','Tree in the field',73,24,16,37],['road','Road',44,47,16,16],['fence','Fence',6,66,17,15]]}},
 {art:'field',mode:'afternoon',text:'Friday afternoon'},
 {art:'field',mode:'shabbos',text:'The Alter Rebbe spends Shabbos there.'},
 {art:'field',mode:'night',text:'Motzei Shabbos',next:'Finish scene'}
]};
