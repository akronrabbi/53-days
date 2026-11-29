const book = {type:'tap', answer:'tehillim', targets:[['tehillim','Open the Tehillim',18,37,15,22]], hint:'Try again. Tap the book to open it.'};
const gather = {type:'tap', answer:'gather', targets:[['gather','Bring the waiting Chassidim into the group',63,33,17,29]], hint:'Try again. Tap the Chassidim standing apart on the right.'};
export default {id:7, title:'The Chassidim Are Waiting', steps:[
 {art:'fortress', mode:'waiting', narration:'The Chassidim are outside the prison. They are worried about the Alter Rebbe.'},
 {art:'fortress', mode:'book', calendar:'תשרי', narration:'Open the Tehillim and say Tehillim.', challenge:book},
 {art:'fortress', mode:'coins', calendar:'חשון', narration:'Drag three coins into the tzedakah box.', challenge:{type:'coins'}},
 {art:'fortress', mode:'gather', calendar:'כסלו', narration:'Tap the Chassidim on the right to gather everyone together to daven for the Alter Rebbe.', challenge:gather},
 {art:'fortress', mode:'together', calendar:'י׳ כסלו', narration:'The Chassidim gather together to daven. The days continue to pass.'},
 {art:'fortress', mode:'together', calendar:'י״ט כסלו', narration:'It is Yud Tes Kislev.'},
 {art:'fortress', mode:'together', calendar:'י״ט כסלו', narration:'The Alter Rebbe has been imprisoned for 53 days.', next:'The Alter Rebbe Is Freed'}
]};
