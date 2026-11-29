export default {id:9, title:'The Wrong House', steps:[
 {art:'departure', narration:'The Alter Rebbe leaves the prison.'},
 {art:'street', narration:'He is mistakenly brought to the home of a Misnaged, instead of the home of a Chossid.'},
 {art:'street', narration:'Although the Alter Rebbe was freed from prison, he still spent three difficult hours in the home of someone who opposed Chassidus.'},
 {art:'street', narration:'Help the Chassidim find the Alter Rebbe!', challenge:{
  type:'tap', answer:'misnaged', hint:'Try again. Look behind another door.',
  targets:[['west','Left door',8,39,14,20],['misnaged','Middle door',42,39,14,20],['east','Right door',75,39,14,20]]
 }},
 {art:'street', mode:'welcome', sfx:'cheer', narration:'This is one of the reasons we celebrate both Yud Tes and Chof Kislev.', next:'The Great Celebration'}
]};
