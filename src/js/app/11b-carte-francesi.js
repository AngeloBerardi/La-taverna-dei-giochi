/* ===== CARTE FRANCESI (Burraco, Machiavelli): disegno vettoriale nostro, indice grande in alto a sinistra perché resti leggibile
   anche quando le carte sono sovrapposte. Un solo SVG per carta; i semi sono simboli condivisi (#frdefs). I colori dei semi vengono da --su
   (quindi valgono anche i semi a quattro colori delle impostazioni). ===== */
const FRA=(()=>{
 const OL='#231812',SK='#f3cfa6',ORO='#e3ac1f';
 const SEMI={
  H:'<path d="M50 92C16 64 5 47 5 30 5 15 16 6 28 6c10 0 18 6 22 15C54 12 62 6 72 6c12 0 23 9 23 24 0 17-11 34-45 62z"/>',
  D:'<path d="M50 3C60 22 73 37 88 50 73 63 60 78 50 97 40 78 27 63 12 50 27 37 40 22 50 3z"/>',
  S:'<path d="M50 3C58 26 93 41 93 64c0 13-9 21-20 21-8 0-14-4-18-10 1 10 5 17 11 22H34c6-5 10-12 11-22-4 6-10 10-18 10C16 85 7 77 7 64 7 41 42 26 50 3z"/>',
  C:'<circle cx="50" cy="26" r="21"/><circle cx="26" cy="58" r="21"/><circle cx="74" cy="58" r="21"/><path d="M42 40h16v24H42zM50 52c0 22-4 35-14 45h28C54 87 50 74 50 52z"/>'};
 const NOME={H:'Cuori',D:'Quadri',C:'Fiori',S:'Picche'},RN={A:'Asso',J:'Fante',Q:'Regina',K:'Re'};
 let ok=false;
 function ensure(){if(ok||typeof document==='undefined'||!document.body)return;ok=true;if(document.getElementById('frdefs'))return;
  const d=document.createElement('div');d.id='frdefs';d.setAttribute('aria-hidden','true');d.style.cssText='position:absolute;width:0;height:0;overflow:hidden';
  d.innerHTML=`<svg width="0" height="0" focusable="false"><defs>${Object.entries(SEMI).map(([k,p])=>`<symbol id="fr-${k}" viewBox="0 0 100 100">${p}</symbol>`).join('')}</defs></svg>`;document.body.appendChild(d)}
 const seme=(s,x,y,h,giu)=>`<use href="#fr-${s}" x="${x-h/2}" y="${y-h/2}" width="${h}" height="${h}"${giu?` transform="rotate(180 ${x} ${y})"`:''}/>`;
 const p=(d,f,w=1.2)=>`<path d="${d}" fill="${f}" stroke="${OL}" stroke-width="${w}" stroke-linejoin="round"/>`;
 /* mezza figura (dalla testa alla vita), poi ripetuta capovolta come sulle carte vere */
 function mezza(r,s){const rosso='HD'.includes(s),A=rosso?'#c8323a':'#27508f',B=rosso?'#27508f':'#c8323a',cap={J:'#8a5426',Q:rosso?'#c9862c':'#4a2c18',K:rosso?'#a8672e':'#5b5148'}[r];
  const busto=p('M38 72V60C42 51 52 48 65 48S88 51 92 60V72z',A)+p('M58 48L65 72 72 48C68 46 62 46 58 48z','#fbf0d6')+`<path d="M44 58V72M86 58V72" stroke="${ORO}" stroke-width="4"/><path d="M50 53V72M80 53V72" stroke="${B}" stroke-width="3"/>`
   +`<circle cx="65" cy="57" r="1.6" fill="${B}"/><circle cx="65" cy="64" r="1.6" fill="${B}"/>`;
  const volto=p('M56 30C56 22 74 22 74 30V37C74 45 69 48 65 48S56 45 56 37z',SK,1)+`<circle cx="61.4" cy="34.6" r="1.1" fill="${OL}"/><circle cx="68.6" cy="34.6" r="1.1" fill="${OL}"/><path d="M65 35.5L64 39.5H66" fill="none" stroke="${OL}" stroke-width=".8"/><path d="M62.4 42.6Q65 44.2 67.6 42.6" fill="none" stroke="#a8362c" stroke-width="1.3" stroke-linecap="round"/>`;
  if(r==='J')return busto+p('M53 27C51 37 52 43 55 46L58 44V29zM77 27C79 37 78 43 75 46L72 44V29z',cap,1)+volto
   +p('M51 27C52 15 78 13 80 26C72 23 60 23 51 27z',B)+p('M74 17C80 7 90 9 91 14 85 13 80 17 78 22z',ORO,1)+p('M41 26L45 12 49 26 46.5 28V72H43.5V28z',ORO,1);
  if(r==='Q')return p('M52 26C45 38 47 52 52 57H78C83 52 85 38 78 26z',cap,1)+busto+volto+p('M52 26L50 13 57.5 19 65 11 72.5 19 80 13 78 26C70 23 60 23 52 26z',ORO)+`<circle cx="65" cy="21" r="1.9" fill="${B}"/>`
   +`<path d="M45 40V60" stroke="#3f7a3a" stroke-width="2"/>`+[[45,31],[40.5,35.5],[49.5,35.5],[45,40]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.6" fill="${B}" stroke="${OL}" stroke-width=".9"/>`).join('')+`<circle cx="45" cy="35.6" r="2.3" fill="${ORO}"/>`;
  return p('M53 27C50 38 51 46 56 51L58 30zM77 27C80 38 79 46 74 51L72 30z',cap,1)+busto+volto+p('M56 39C56 53 61 58 65 58S74 53 74 39C70 43 60 43 56 39z',cap,1)+`<path d="M62.4 43.4Q65 45 67.6 43.4" fill="none" stroke="#fbe3c0" stroke-width="1.2"/>`
   +p('M51 26L49 11 57 16 61 9 65 14 69 9 73 16 81 11 79 26C71 23 59 23 51 26z',ORO)+`<path d="M53 22.5C61 20 69 20 77 22.5" stroke="${B}" stroke-width="2.4" fill="none"/>`+p('M43 13L46.5 20V50H39.5V20z','#dfe5ec',1)+p('M36 50H50V53.5H36z',ORO,1)}
 const figura=(r,s)=>{const m=mezza(r,s);return`<rect x="37" y="8" width="56" height="124" rx="3" fill="#fbf0d6"/>${m}<g transform="rotate(180 65 70)">${m}</g><rect x="37" y="8" width="56" height="124" rx="3" fill="none" stroke="currentColor" stroke-width="1.6"/>${seme(s,46,17,0)}`};
 const JOL=(()=>{const st='M19 5l4.4 9.6 10.6 1.2-7.9 7 2.2 10.3L19 27.8 9.7 33.1l2.2-10.3-7.9-7 10.6-1.2z';
  return`<path d="${st}" fill="${ORO}" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/>`+[...'JOLLY'].map((c,i)=>`<text x="19" y="${56+i*18}" class="jl">${c}</text>`).join('')
   +p('M42 128C42 108 50 100 66 100S90 108 90 128z','#c8323a')+p('M66 100L55 128H77z','#2f7a4a')+p('M46 104L52 96 59 105 66 95 73 105 80 96 86 104C80 112 52 112 46 104z',ORO)
   +p('M52 70C52 56 80 56 80 70V82C80 92 73 98 66 98S52 92 52 82z',SK)+`<circle cx="60" cy="77" r="1.9" fill="${OL}"/><circle cx="72" cy="77" r="1.9" fill="${OL}"/><path d="M58 86Q66 94 74 86" fill="none" stroke="#a8362c" stroke-width="2.2" stroke-linecap="round"/><circle cx="66" cy="82" r="2.4" fill="#d9785a"/>`
   +p('M50 68C38 64 34 48 40 38 46 44 54 48 60 50L58 64z','#2f7a4a')+p('M82 68C94 64 98 48 92 38 86 44 78 48 72 50L74 64z','#27508f')+p('M54 66C50 44 58 26 66 18 74 26 82 44 78 66C70 62 62 62 54 66z','#c8323a')
   +[[40,37],[92,37],[66,17]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4.6" fill="${ORO}" stroke="${OL}" stroke-width="1.2"/>`).join('')})();
 function dentro(r,s){if(r==='A')return seme(s,64,76,60);if('JQK'.includes(r))return figura(r,s);
  return PIPS[r].map(([x,y])=>seme(s,45+x*20.5,21+y*98,+r>8?19:22,y>.5)).join('')}
 const cache={};
 function face(r,s){ensure();const k=r+s;return cache[k]=cache[k]||`<svg class="fface" viewBox="0 0 100 140" aria-hidden="true">${r==='X'?JOL:`<text x="19" y="37" class="ix"${r==='10'?' textLength="33" lengthAdjust="spacingAndGlyphs"':''}>${r}</text>${seme(s,19,56,25)}${dentro(r,s)}`}</svg>`}
 return{face,nome:(r,s)=>r==='X'?'Jolly':(RN[r]||r)+' di '+NOME[s]}})();
/* r = valore (A 2 … K, X = jolly), s = seme HDCS */
function frcardH(r,s,o={}){return`<div class="card fr ${s||'X'} ${o.cls||''}" ${o.attrs||''} ${o.style?`style="${o.style}"`:''} ${/role=/.test(o.attrs||'')?'':'role="img"'} aria-label="${FRA.nome(r,s)}">${FRA.face(r,s)}</div>`}
