// Original cut-paper scenery. All positions use the same 1200 x 675 stage.
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const at=(x,y,s,body)=>`<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`;
const path=(d,fill,other='')=>`<path d="${d}" fill="${fill}" ${other}/>`;
const ellipse=(x,y,rx,ry,c)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"/>`;
const line=(d,c,w)=>path(d,'none',`stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`);
const grad=(id,a,b)=>`<linearGradient id="${id}" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
function pine(x,y,s,c,light){
 return at(x,y,s,path('M-3 0v-50h6V0z','#6a5738')+path('M0 -110l16 33 -7 -2 16 30 -10 -4 20 32q-35 11 -70 0l21 -32 -10 4 17 -30 -8 2z',c)+path('M0 -110l-3 35 -9 5 9 -2 -5 22 -11 8 14 -4 -4 23 -26 2 21 -32 -10 4 17 -30 -8 2z',light));
}
function tree(x,y,s){
 return at(x,y,s,path('M-15 0q10 -42 5 -91l-30 -29 5 -4 28 19 3 -65h10l1 65 36 -26 4 7 -38 34q-4 60 10 90z','#725034')+
 ellipse(-24,-136,48,43,'#758541')+ellipse(28,-137,47,46,'#849441')+ellipse(0,-172,45,43,'#a5a746')+ellipse(-32,-155,34,36,'#adb14d')+ellipse(17,-156,40,32,'#c0b752')+
 repeat(28,i=>at(Math.sin(i*31)*44,-149+Math.cos(i*21)*34,1,path('M0 0q4 -6 10 -5q-3 6 -10 5',i%2?'#d4cb6a':'#899947'))));
}
function windowArt(x,y,s){
 return at(x,y,s,'<rect x="-3" y="-3" width="28" height="36" rx="2" fill="#503f32"/><rect width="22" height="29" fill="#f9ca71"/>'+line('M10 1v27M1 14h20','#846344',3)+path('M-6 30h34v5H-6z','#d6b57e'));
}
function house(x,y,s,roof='#aa5235'){
 return at(x,y,s,path('M0 -77l52 -47 55 45v79H0z','#d4a36b')+path('M107 -79l78 -14v76L107 0z','#a37b50')+
 repeat(9,i=>line(`M1 ${-74+i*8}l105 0 78 -16`,'#8b623e',1.6))+
 path('M126 -121v-36l12 -3 9 4v41z','#92654c')+path('M124 -158l14 -3 11 3v7l-25 3z','#6f5441')+
 path('M49 -130l82 -12 65 51 -90 16z',roof)+repeat(12,i=>line(`M${54+i*6.6} ${-129-i}l54 52`,'#774633',1.7))+
 path('M-12 -75l62 -58 63 56 -7 5 -56 -49 -55 51z','#6f4630')+line('M-8 -76l58 -52 59 52','#edb674',3)+
 path('M34 -3v-39q14 -7 27 0v39z','#78573b')+windowArt(7,-56,.8)+windowArt(73,-56,.8)+windowArt(122,-62,.72)+windowArt(156,-68,.72)+windowArt(42,-92,.68));
}
function fence(x,y,s,n){
 return at(x,y,s,path(`M0 -25l${n*26} -9v6L0 -18zM0 -10l${n*26} -9v5L0 -4z`,'#8d683f')+repeat(n,i=>at(i*26,-i*1.25,1,path('M-3 0v-34l4 -5 4 5v34z','#aa8150')+line('M-1 -32v26','#d3ab71',1.8))));
}
const cloud=(x,y,s)=>at(x,y,s,path('M0 0q-3 -12 15 -14 3 -21 26 -18 13 -29 39 -16 12 5 15 18 23 -7 34 12 23 -2 27 14 13 0 18 6z','#fff4d2'));
function grass(x,y,s,c){return at(x,y,s,path('M0 0q-7 -18 -16 -23 15 4 20 17 -2 -19 6 -31 0 18 -3 28 11 -14 23 -17Q16 -12 10 0z',c));}
function flower(x,y,s,c){return at(x,y,s,line('M0 0q3 -13 0 -21','#4f663c',2)+path('M1 -7q-10 -2 -12 -9 9 1 12 9','#517441')+repeat(5,i=>`<ellipse cx="0" cy="-25" rx="3" ry="5" transform="rotate(${i*72} 0 -21)" fill="${c}"/>`)+ellipse(0,-21,2.7,2.7,'#bf8e3e'));}
export function person(officer=false){
 return path('M-10 0v-17h8v17zm13 0v-18h8v18z','#382f29')+path('M-17 -13l6 -40q11 -8 22 0l9 40z',officer?'#455b58':'#423e34')+ellipse(0,-62,9,13,officer?'#c79d72':'#584536')+path('M-10 -67l2 -12h17l2 12 7 4h-36z',officer?'#344944':'#312f29')+(officer?line('M-9 -52l20 27','#d4bfa1',3):'');
}
function sceneBase(town){
 return '<rect width="1200" height="675" fill="url(#sky)"/>'+"<g class='sun'>"+ellipse(881,96,52,52,'#ffe8a1')+ellipse(881,96,40,40,'#fff0ba')+'</g>'+
 cloud(50,101,1.24)+cloud(278,53,.68)+cloud(770,134,.78)+cloud(1018,66,1.2)+cloud(-81,208,1.3)+
 path('M0 265Q117 166 202 202T388 199Q485 140 580 208T775 202Q875 155 972 215T1200 182V390H0z','#9cba9a')+
 path('M0 280q115 -79 250 -21t265 -17q103 -55 225 12t264 -21q89 -43 196 -17v151H0z','#82a28a')+
 repeat(85,i=>pine(i*15,288+Math.sin(i*.12)*16,.15+(i*13%12)/100,'#799782','#839f84'))+
 path('M0 302q192 -65 394 -5t426 -15 380 -16v194H0z','#a8b371')+
 path('M0 346q178 -53 382 -23t445 -23 373 -5v275H0z','#c8c381')+
 repeat(28,i=>pine((i*131)%1200,315+(i*19)%36,.24+(i*7%19)/100,'#648469','#769370'))+
 path('M0 383Q210 293 463 366t444 -9 293 -18v336H0z','url(#field)')+
 path('M763 328q-175 28 -94 47t-12 49q-298 48 -149 100t-160 151h447q73 -69 -104 -116t-8 -106q165 -56 39 -75t41 -50z','#e2bb7b')+
 path('M772 326q-169 28 -83 46t3 54q-273 54 -133 102t-109 147h193q80 -55 -41 -110t52 -124q145 -53 43 -70t75 -45z','#eed39b')+
 repeat(150,i=>{let x=(i*293)%1200,y=352+(i*79)%316;return line(`M${x} ${y}q5 -2 ${5+i%12} -1`,i%2?'#bac06c':'#e7cd85',1.5)})+
 (town?house(153,340,.38)+house(219,352,.48,'#817952')+house(74,355,.51)+house(873,322,.32)+house(921,325,.39)+house(996,328,.36,'#747c62')+
 tree(279,408,.51)+house(-44,438,.94,'#976043')+house(104,426,.91)+house(902,407,.83,'#9a5838')+house(1062,415,.68)+tree(1031,440,.68)+fence(12,450,.98,11)+fence(888,433,.82,10):'')+
 pine(-3,428,2.6,'#456f5c','#608467')+pine(48,398,1.53,'#547a5e','#69916c')+
 pine(1165,381,1.75,'#517759','#719267')+pine(1213,410,2.65,'#365f50','#4e7859')+
 (town?tree(106,535,.66):tree(977,394,1.04))+
 path('M0 481q149 -28 261 28T447 531Q218 527 0 628z','#a4aa58')+
 path('M1200 457q-106 7 -202 64t-177 56q173 3 379 -67z','#b0ac59')+
 fence(-30,568,1.53,8)+fence(937,542,1.42,10)+
 path('M0 553q72 7 150 67t214 55H0z','#72884e')+path('M1200 536q-96 -4 -177 80t-121 59h298z','#788c4b')+
 repeat(86,i=>{let x=i%2?(i*67)%410:1200-(i*73)%360,y=570+((i*41)%125);return grass(x,y,.4+(i%8)/8,['#758e4e','#97a65b','#afb467','#576f45'][i%4])})+
 repeat(64,i=>{let x=i%2?(i*61)%300:1200-(i*53)%241;return flower(x,592+(i*27)%104,.5+(i%9)/8,['#fff0c7','#e8ae54','#e3c777'][i%3])})+
 repeat(6,i=>at(234+i*21,126+Math.sin(i)*11,.75-i*.055,line('M-8 0q6 -3 9 3 3 -7 9 -8','#647e72',2.3)));
}
function wheel(){return ellipse(0,0,23,23,'#403a31')+ellipse(0,0,18,18,'#c99d65')+repeat(8,i=>`<path d="M0 0v-19" stroke="#574335" stroke-width="3" transform="rotate(${i*45})"/>`)+ellipse(0,0,5,5,'#635140');}
function horse(c){return path('M-50 -58q20 -13 49 -7l18 -25 8 -14 1 13 8 -9 -1 12 13 16 -1 8 -10 1 -14 -9 -9 30 -3 36 -7 6 -2 -4 6 -38 -17 3 -24 -2 -9 17 -3 20 -8 3 2 -26 5 -22 -5 -8q-12 1 -15 23 -7 -15 1 -30z',c)+line('M17 -84q12 4 20 13M10 -70l-11 14 -8 -8','#ccb080',3)+ellipse(30,-80,1.6,1.7,'#2c302b');}
function cabinPassenger(){
 // Backlit hat and coat seen from behind, framed by the cabin window.
 return at(1,-114,1,path('M0 0h42v47H0z','#d0b686')+
  path('M3 47q1 -17 12 -20 -4 -3 -4 -11h19q0 8 -4 11 11 3 13 20z','#393a33')+
  path('M7 16l4 -3 2 -10h15l2 10 5 3v2H7z','#2d302c'));
}
function wagon(mode){
 return at(297,403,1.38,`<g class="${mode==='travel'?'travel':''}">`+at(314,-10,.92,horse(mode==='fresh'?'#8c7763':'#706050'))+at(280,0,1,`<g class="${mode==='fallen'?'fallen':''}">${horse(mode==='fresh'?'#ae8158':'#8b5c3c')}</g>`)+line('M146 -28l101 -20M149 -62q42 18 148 -21','#64503b',3)+path('M-13 -51l9 14h152l18 -25 -9 -6 -16 17z','#755838')+path('M-9 -123q53 -15 115 -2l-6 78H-4z','#353d3c')+path('M-14 -126q40 -20 126 -4v10H-14z','#242e2d')+path('M1 -114h42v56H1zM52 -114h40v56H52z','none','stroke="#657069" stroke-width="2"')+cabinPassenger()+at(131,-69,.51,person(true))+path('M107 -71h36v7h-36z','#523d32')+at(13,-22,1,`<g class="${mode==='broken'?'broken':''}">${wheel()}</g>`)+at(122,-21,.9,wheel())+'</g>');
}
function room(escaped){
 const door=(x,c,open)=>at(x,395,1,path('M0 0v-217q54 -18 108 0V0z','#594530')+path('M7 0v-210q47 -15 94 0V0z',open?'#a2b47d':c)+ (open?'':repeat(5,i=>line(`M${12+i*18} -209v208`,'#8e6647',2))+line('M12 -182h81M12 -40h81','#795a3e',8)+ellipse(83,-96,5,5,'#ecc783')));
 return '<rect width="1200" height="675" fill="#d5b489"/>'+repeat(11,i=>line(`M0 ${i*39}H1200`,'#bd996e',3))+
 path('M0 391h1200v284H0z','#b78e63')+repeat(14,i=>line(`M${i*102} 391l${(i-6)*38} 285`,'#9f7953',2))+door(175,'#ad8056',false)+door(890,'#a38155',escaped)+at(519,174,3.2,windowArt(0,0,1))+
 at(482,389,1,path('M0 -72h180v13H0zM10 -59h10v59H10zM160 -59h10v59h-10z','#76583d')+path('M36 -86l45 -6 16 10 -49 5z','#6a7660'))+
 at(escaped?936:725,400,1.37,`<g class="${escaped?'exit-person':''}">${person()}</g>`)+path('M0 0h1200v27H0z','#805e40');
}
export function art(kind='menu',mode=''){
 let content=kind==='room'?room(mode==='escaped'):sceneBase(['town','menu'].includes(kind));
 if(kind==='menu'){
  const lane=path('M734 443q151 16 251 -13t215 -23v17q-83 -8 -207 28t-231 17z','#d7b880');
  content+=lane+at(686,257,.48,wagon(''));
 }
 if(kind==='town')content+=at(295,436,.64,person(true))+at(321,438,.62,person(true));
 if(kind==='wagon')content+=wagon(mode);
 if(kind==='field' && mode)content+=at(942,394,.64,person());
 return `<svg class="landscape ${mode}" viewBox="0 0 1200 675" aria-hidden="true" preserveAspectRatio="xMidYMid slice"><defs>${grad('sky','#81bfc1','#fff0bf')}${grad('field','#c1bf71','#e5c382')}<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".64" numOctaves="3" stitchTiles="stitch"/></filter></defs>${content}<rect class="twilight" width="1200" height="675" fill="#222e69"/>${mode==='night'?ellipse(787,83,24,24,'#fff4c8')+repeat(45,i=>ellipse(i*193%1200,i*61%180,1.7,1.7,'#fff4c8')):''}<rect width="1200" height="675" opacity=".055" filter="url(#grain)" style="mix-blend-mode:multiply"/></svg>`;
}
