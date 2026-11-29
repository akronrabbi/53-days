const teachings = [
 'Love another Yid.', 'Learn Torah.', 'Give tzedakah.', 'Daven with kavana.',
 'Serve Hashem with joy.', 'Learn Tanya.', 'Help someone in need.',
 'Teach someone else Chassidus.', 'Trust in Hashem.', 'Do a mitzvah with enthusiasm.'
];
export default {id:11, title:'Spread the Light of Chassidus', steps:[
 {art:'village', narration:'The Alter Rebbe was freed so that Chassidus could spread throughout the world. Now it is your turn to help spread its light!',
  challenge:{type:'collect', teachings}},
 {art:'village', mode:'illuminated', banner:'יפוצו מעינותיך חוצה', narration:'Spread the wellsprings of Chassidus throughout the world!', next:'Mazel Tov'}
]};
