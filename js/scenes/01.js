export default {id:1,title:'The Officers Arrive',steps:[
 {art:'town',narration:'The year is 1798 (5559). The Alter Rebbe is teaching and spreading Chassidus throughout Russia. Some people falsely accuse him of rebelling against the Russian government.'},
 {art:'town',narration:'During Chol Hamoed Sukkos, Russian officers arrive at his home to arrest him.'},
 {art:'room',sfx:'knock',narration:'Help the Alter Rebbe find a way to leave without the officers seeing him.',challenge:{type:'tap',answer:'back',targets:[['front','Front door',13,22,12,38],['window','Window',41,23,10,18],['back','Back door',72,22,13,39]],hint:'Try again. Look for another door.'}},
 {art:'room',mode:'escaped',sfx:'door',narration:'The Alter Rebbe escaped through the back door. However, he decided that he would not hide again.'},
 {art:'town',narration:'The day after Simchas Torah, the officers returned and arrested him.',next:'The Black Wagon'}
]};
