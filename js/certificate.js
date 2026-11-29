import {el,button} from './ui.js';
import {save,persist} from './save.js';
import {speak} from './audio.js';

function certificate(name){
 const paper=document.createElement('div');
 paper.innerHTML=`<svg id="certificate" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675" width="1200" height="675" role="img" aria-labelledby="certificate-title recipient">
  <title id="certificate-title">Completion certificate for 53 Days - The Yud Tes Kislev Adventure</title>
  <defs>
   <g id="corner" fill="none" stroke="#b88942" stroke-width="3"><path d="M0 73V0h78M7 61Q7 13 62 7M15 39q7 -28 32 -26"/><path d="M15 49q-15 -10 1 -24 10 11 -1 24m17 -33q10 -15 23 -4 -9 13 -23 4" fill="#c1a35c"/></g>
  </defs>
  <rect width="1200" height="675" fill="#fbf0d7"/>
  <rect x="15" y="15" width="1170" height="645" rx="9" stroke="#315346" stroke-width="8" fill="none"/>
  <rect x="29" y="29" width="1142" height="617" rx="4" stroke="#b08b50" stroke-width="2" fill="none"/>
  <use href="#corner" transform="translate(44 45)"/><use href="#corner" transform="translate(1156 45) scale(-1 1)"/>
  <use href="#corner" transform="translate(44 630) scale(1 -1)"/><use href="#corner" transform="translate(1156 630) scale(-1 -1)"/>
  <g transform="translate(600 97)" stroke-linejoin="round">
   <path d="M-62 -9q36 -12 62 3 33 -17 61 -7l7 42q-34 -7 -68 10 -34 -13 -68 -7z" fill="#ac7740"/>
   <path d="M-59 -17q31 -9 59 7 29 -17 58 -10l5 40q-32 -5 -63 11 -29 -14 -62 -8z" fill="#fff9e6" stroke="#775c39" stroke-width="3"/>
   <path d="M0 -10v40m-48 -35q20 -2 37 6m-37 3q23 -1 37 6m23 -9q17 -11 36 -10m-36 20q15 -10 36 -10" fill="none" stroke="#b29460" stroke-width="3"/>
   <path d="M0 -27v-17m25 18 8 -14m-58 14 -8 -14m82 21 12 -9m-110 9 -12 -9" stroke="#bc8e48" stroke-width="4"/>
  </g>
  <g text-anchor="middle" font-family="Georgia, serif" fill="#294c40">
   <text x="600" y="192" font-size="29" letter-spacing="4">CERTIFICATE OF COMPLETION</text>
   <text x="600" y="264" font-size="46" font-weight="bold">53 Days - The Yud Tes Kislev Adventure</text>
   <text x="600" y="331" font-size="27" fill="#695b45">Presented to</text>
   <text id="recipient" x="600" y="408" font-size="66" font-weight="bold" unicode-bidi="plaintext"></text>
   <path d="M231 435h738" stroke="#bd9b61" stroke-width="2"/>
   <g lang="he" direction="rtl" font-family="serif"><text x="600" y="500" font-size="43">י״ט כסלו - ראש השנה לחסידות</text>
   <text x="600" y="553" font-size="38">יפוצו מעינותיך חוצה</text></g>
   <text x="600" y="611" font-size="23" fill="#695b45">Original game concept by Levik Sasonkin</text>
  </g></svg>`;
 const svg=paper.firstElementChild;
 svg.querySelector('#recipient').textContent=name;
 return svg;
}

async function download(svg){
 const source=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)],{type:'image/svg+xml;charset=utf-8'}));
 try{
  const img=new Image();img.src=source;await img.decode();
  const canvas=document.createElement('canvas');canvas.width=2400;canvas.height=1350;
  canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
  const link=document.createElement('a');link.download='53-days-certificate.png';
  link.href=canvas.toDataURL('image/png');link.click();
 }finally{URL.revokeObjectURL(source)}
}

export function finale(replay,select){
 const screen=el('screen');
 el('stage').className='finale';
 screen.innerHTML=`<article class="completion"><h2 tabindex="-1">MAZEL TOV!</h2>
  <p><strong>You have completed the Yud Tes Kislev Adventure!</strong></p>
  <p>You have learned the story of the Alter Rebbe's imprisonment, his miraculous liberation and the importance of spreading Chassidus.</p>
  <form><label for="player-name">Your name on the certificate</label>
  <input id="player-name" dir="auto" maxlength="40" required autocomplete="off">
  <button class="btn primary" type="submit">Create certificate</button></form></article>`;
 screen.querySelector('h2').focus();
 speak(12,0);
 const input=el('player-name');input.value=save.playerName;
 input.oninput=()=>input.setCustomValidity('');
 screen.querySelector('form').onsubmit=e=>{
  e.preventDefault();
  const name=input.value.trim();
  if(!name){input.setCustomValidity('Please enter your name.');input.reportValidity();return}
  save.playerName=name;persist();
  const svg=certificate(name),actions=document.createElement('nav'),status=document.createElement('small');
  actions.setAttribute('aria-label','Certificate actions');status.setAttribute('role','status');
  el('stage').className='award';
  actions.append(button('Play Again',replay,'play'),button('Select Chapter',select,'map'),
   button('Print',()=>window.print(),'book'),button('Download',async()=>{
    try{await download(svg)}catch{status.textContent='Please try downloading your certificate again.'}
   },'arrow'));
  screen.replaceChildren(svg,actions,status);
  const recipient=svg.querySelector('#recipient');
  if(recipient.getComputedTextLength()>960)recipient.setAttribute('font-size',66*960/recipient.getComputedTextLength());
  svg.setAttribute('tabindex','-1');svg.focus();
 };
}
