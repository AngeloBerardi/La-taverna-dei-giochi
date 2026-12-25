/* ================= SABOTATORI · disegni =================
   Tessere, attrezzi, nani e carte sono pezzi nostri resi in Blender (tools/sabotatori3d/, in assets/sabotatori/). Qui si mettono insieme:
   galleria (tileSVG), attrezzo (sabAttr), segno piccolo (sabIco), carta azione (sabFig). Una tessera girata ha un'immagine sua, così la luce viene sempre dallo stesso lato. */
const sabUrl=n=>'/assets/sabotatori/'+n+'.webp',sabImg=(n,x,y,w,h=w,altro='')=>`<image href="${sabUrl(n)}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"${altro}/>`;
/* stesso nome che usa tools/sabotatori3d/elenco.js */
const sabNome=(id,r)=>{const K=SAB.C[id];return'g-'+SAB.segsOf(id,r).join('_')+(K.dead?'x':K.bridge?'b':K.door?'p'+K.door:K.start?'s':K.goal==='gold'?'o':K.goal?'c':K.ladder?'l':K.cry?'k'+K.cry:'')};
let sabPronte=0;function sabCarica(){if(sabPronte)return;sabPronte=1;const n=new Set(['terra','dorso','pepita']);for(const id in SAB.C)if(SAB.C[id].segs)[0,1].forEach(r=>n.add(sabNome(id,r)));n.forEach(x=>{new Image().src=sabUrl(x)})}
const SAB_ANGOLI=' style="clip-path:inset(0 round 4px)"';
function tileSVG(id,r,o={}){if(o.hidden)return`<svg viewBox="0 0 50 70" class="tile meta">${sabImg('dorso',0,0,50,70,SAB_ANGOLI)}<rect x=".8" y=".8" width="48.4" height="68.4" rx="3.6" fill="none" stroke="#f0c04a" stroke-width="1.6"/></svg>`;
 return`<svg viewBox="0 0 50 70" class="tile ${SAB.C[id].goal||''}">${sabImg(sabNome(id,r?1:0),0,0,50,70,SAB_ANGOLI)}<rect x=".5" y=".5" width="49" height="69" rx="3.8" fill="none" stroke="#14100d" stroke-width="1"/></svg>`}

/* ---- attrezzi e segni: 24×24. Rotto = riquadro rosso con una croce, si riconosce anche senza colore ---- */
const SAB_CROCE='<path d="M14.5 14.5L22 22M22 14.5L14.5 22" stroke="#fff" stroke-width="5.4" stroke-linecap="round"/><path d="M14.5 14.5L22 22M22 14.5L14.5 22" stroke="#d3200f" stroke-width="3" stroke-linecap="round"/>';
const sabAttr=(t,rotto)=>`<svg class="sat ${rotto?'rotto':'sano'}" viewBox="0 0 24 24" aria-hidden="true">${rotto?'<rect width="24" height="24" rx="3" fill="#f0a08c"/>':''}${sabImg('t-'+t+(rotto?'-r':''),0,0,24)}${rotto?SAB_CROCE:''}</svg>`;
const sabIco=(k,cls='')=>`<svg class="sat ${cls}" viewBox="0 0 24 24" aria-hidden="true">${{
 gabbia:'<rect width="24" height="24" rx="3" fill="#f0a08c"/>'+sabImg('a-trap',0,0,24),
 furto:'<rect width="24" height="24" rx="3" fill="#ffe3a0"/>'+sabImg('a-theft',0,0,24),
 carte:'<rect x="3" y="4" width="12" height="17" rx="1.5" fill="#5a2a1c" stroke="#e0a63c" stroke-width="1.4" transform="rotate(-9 9 12)"/><rect x="8" y="3.5" width="12" height="17" rx="1.5" fill="#73382a" stroke="#e0a63c" stroke-width="1.4" transform="rotate(7 14 12)"/>',
 pepita:sabImg('pepita',-2,-3,28),
 occhio:'<circle cx="12" cy="12" r="11.5" fill="#241910" stroke="#ffd76a" stroke-width="1.5"/><path d="M3.5 12C7 6 17 6 20.5 12C17 18 7 18 3.5 12Z" fill="#fff4d0"/><circle cx="12" cy="12" r="3.4" fill="#241910"/>'}[k]||sabImg('n-'+k,0,0,24)}</svg>`;
/* ---- carte azione: una figura diversa per ogni azione e per ogni attrezzo, più una parola ---- */
const SAW={break:'Rompi',fix:'Ripara',map:'Mappa',rock:'Frana',trap:'Prigione',free:'Libera',theft:'Furto',handsoff:'Fermo!',hats:'Cappello',inspect:'Spia',swap:'Scambia'};
/* colore del nastro e del fondo: rosso = fa danno, verde = aiuta, ocra = si guarda, grigio = roccia, viola = scambia */
const SAC={break:['#8e2116','#ffd9c4','#e88f73'],trap:['#8e2116','#ffd9c4','#e88f73'],theft:['#8e2116','#ffd9c4','#e88f73'],fix:['#1f6a37','#effbdc','#9ccf94'],free:['#1f6a37','#effbdc','#9ccf94'],handsoff:['#1f6a37','#effbdc','#9ccf94'],map:['#7a5a1c','#fff3cf','#dcb873'],inspect:['#7a5a1c','#fff3cf','#dcb873'],rock:['#4d4a47','#f1ebe2','#ada49a'],hats:['#573a86','#f1e8ff','#b79fe0'],swap:['#573a86','#f1e8ff','#b79fe0']};
const SAB_SPUNTA='<circle cx="41" cy="12" r="6.4" fill="#1f8a45" stroke="#fff" stroke-width="1.5"/><path d="M38.1 12L40.3 14.5L44.3 9.6" fill="none" stroke="#fff" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>',SAB_ROTTO='<circle cx="41" cy="12" r="6.4" fill="#d3200f" stroke="#fff" stroke-width="1.5"/><path d="M38.4 9.4L43.6 14.6M43.6 9.4L38.4 14.6" stroke="#fff" stroke-width="2.1" stroke-linecap="round"/>';
const sabScena=K=>K.a==='break'?sabImg('t-'+K.tool+'-r',1,5,48)+SAB_ROTTO:K.a==='fix'?(K.tools.length>1?sabImg('t-'+K.tools[0],1,3,31)+sabImg('t-'+K.tools[1],18,23,31):sabImg('t-'+K.tools[0],1,5,48))+SAB_SPUNTA:sabImg('a-'+K.a,1,4,48);
const sabFig=id=>{const K=SAB.C[id],[c,f,g]=SAC[K.a],w=SAW[K.a];return`<svg viewBox="0 0 50 70" class="tile azione"><rect width="50" height="70" rx="4" fill="${g}"/><ellipse cx="25" cy="28" rx="25" ry="27" fill="${f}" opacity=".5"/><ellipse cx="25" cy="28" rx="20" ry="21" fill="${f}"/>${sabScena(K)}<path d="M0 55H50V66a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4Z" fill="${c}"/><path d="M0 55H50" stroke="#e8c26a" stroke-width="1"/><text x="25" y="65.6" text-anchor="middle" textLength="${Math.min(45,w.length*5.9)}" lengthAdjust="spacingAndGlyphs">${w}</text><rect x=".8" y=".8" width="48.4" height="68.4" rx="3.6" fill="none" stroke="${c}" stroke-width="1.6"/></svg>`};
/* che cosa fa una carta, in una frase (lente, lettori di schermo, riga di stato) */
function sabDice(id){const K=SAB.C[id],l=(K.tools||[K.tool]).map(t=>SAB.TN[t]);
 if(K.segs){const m=K.segs.reduce((a,b)=>a|b,0);return(K.dead?'Vicolo cieco: ':K.bridge?'Ponte: ':K.ladder?'Galleria con scala: ':K.door?`Galleria con porta ${K.door==='g'?'verde':'blu'}: `:K.cry?'Galleria con cristalli: ':'Galleria: ')+[[1,'su'],[2,'destra'],[4,'giù'],[8,'sinistra']].filter(x=>m&x[0]).map(x=>x[1]).join(', ')}
 return{break:`Rompe ${l[0]==='lanterna'?'la':'il'} ${l[0]} di un giocatore: finché è rotto non scava`,fix:`Ripara: ${l.join(' o ')}`,map:'Guarda in segreto una delle tre mete',rock:'Fa crollare una galleria già posata',trap:'Mette in prigione un giocatore: non può scavare',free:'Libera un giocatore dalla prigione',
  theft:'A fine round rubi una pepita a un altro',handsoff:'Ferma il furto preparato da un giocatore',hats:'Un giocatore cambia ruolo con uno messo da parte',inspect:'Guarda in segreto il ruolo di un altro',swap:'Scambia tutta la mano con un altro'}[K.a]}
function sabCardH(id,o={}){const K=SAB.C[id];return`<div class="card scard ${K.segs?'':'act'} ${o.cls||''}" ${o.attrs||''} aria-label="${sabDice(id)}"${o.style?` style="${o.style}"`:''}>${K.segs?tileSVG(id,o.r||0):sabFig(id)}</div>`}
