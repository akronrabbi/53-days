const rebbe = {x:32, y:43};
export default {id:6, title:'Heavenly Visitors', steps:[
 {art:'prison', mode:'quiet', narration:'The Alter Rebbe is sitting in his prison cell. The room becomes quiet, and a gentle light appears.'},
 {art:'prison', mode:'appear', sfx:'chime', narration:'The Baal Shem Tov and the Mezritcher Maggid slowly appear in the room.'},
 {art:'prison', mode:'visitors', speaker:'Alter Rebbe', bubble:rebbe, dialogue:'Why am I sitting in prison?'},
 {art:'prison', mode:'visitors', speaker:'Baal Shem Tov', bubble:{x:54,y:42}, dialogue:'There is an accusation against you in Shamayim because you are revealing so much Chassidus.'},
 {art:'prison', mode:'visitors', speaker:'Alter Rebbe', bubble:rebbe, dialogue:'Should I stop teaching Chassidus?'},
 {art:'prison', mode:'visitors', narration:'What should the Alter Rebbe do?', challenge:{type:'quiz', answer:'more', choices:[
  ['stop','Stop teaching Chassidus.'], ['less','Teach less Chassidus.'], ['more','Spread even more Chassidus.']
 ]}},
 {art:'prison', mode:'visitors', speaker:'Mezritcher Maggid', bubble:{x:67,y:41}, dialogue:'No! When you are freed, you should spread Chassidus even more than before!'},
 {art:'prison', mode:'disappear', narration:'The two holy visitors slowly disappear.', next:'The Chassidim Are Waiting'}
]};
