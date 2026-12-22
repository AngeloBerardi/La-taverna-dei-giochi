/* ================= GATTINI AL BOTTO: disegni delle carte =================
   Tutto nostro: contorno scuro spesso e tinte piatte, da vignetta. Riquadro 100×100. gatto() fa il muso, ogni carta ci mette addosso qualcosa. */
const KART=(()=>{
const K='#1d120b',S=`stroke="${K}" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"`,p=(d,f='none',x='')=>`<path d="${d}" fill="${f}" ${x}/>`,c=(x,y,r,f='none',e='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`;
const OCCHI={norm:()=>c(37,52,8,'#fff')+c(63,52,8,'#fff')+c(39,53,3.4,K,'stroke="none"')+c(61,53,3.4,K,'stroke="none"'),
 tondi:()=>c(36,51,10.5,'#fff')+c(64,51,10.5,'#fff')+c(36,52,2.6,K,'stroke="none"')+c(64,52,2.6,K,'stroke="none"'),
 dolci:()=>c(36,52,10,K)+c(64,52,10,K)+c(39,48,3.4,'#fff','stroke="none"')+c(67,48,3.4,'#fff','stroke="none"')+c(33,56,1.8,'#fff','stroke="none"')+c(61,56,1.8,'#fff','stroke="none"'),
 chiusi:()=>p('M29 52q8 7 16 0M55 52q8 7 16 0'),
 furbi:()=>p('M28 48h18q0 10-9 10t-9-10zM54 48h18q0 10-9 10t-9-10z','#fff')+c(39,52,3,K,'stroke="none"')+c(61,52,3,K,'stroke="none"'),
 rabbia:()=>c(37,54,8,'#fff')+c(63,54,8,'#fff')+c(40,55,3.2,K,'stroke="none"')+c(60,55,3.2,K,'stroke="none"')+p('M26 42l20 8M74 42l-20 8','none','stroke-width="5"')};
const BOCCA={si:'M42 71q4 5 8 0q4 5 8 0',no:'M40 76q10-9 20 0',urlo:'',ghigno:'M36 70q14 12 28 0'};
/* f: pelo, m: macchie, o: occhi, b: bocca */
function gatto({f='#e08a3a',m='#b8602a',o='norm',b='si',sotto='',sopra=''}={}){
 return sotto+p('M17 50L15 14 36 27Q50 22 64 27L85 14 83 50Q86 86 50 87 14 86 17 50z',f)+p('M21 25l3 14 9-8zM79 25l-3 14-9-8z','#f2b0a8','stroke-width="2"')+p('M44 27l2 11M50 25v13M56 27l-2 11',"none",`stroke="${m}" stroke-width="4"`)
  +OCCHI[o]()+p('M46 62h8l-4 5z','#e8727a','stroke-width="2.4"')+(b==='urlo'?p('M39 70h22q-1 13-11 13T39 70z','#7a1a1a')+p('M44 71l2 4 2-4M52 71l2 4 2-4','#fff','stroke-width="1.6"'):p(BOCCA[b]))+p('M27 64L8 60M27 70L9 73M73 64l19-4M73 70l18 3','none','stroke-width="2.2"')+sopra}
const zampa=(x,y,f,r=0)=>`<g transform="rotate(${r} ${x} ${y})">${p(`M${x-9} ${y+26}V${y}a9 9 0 0 1 18 0v26z`,f)}${p(`M${x-3} ${y-8}v6M${x+3} ${y-8}v6`,'none','stroke-width="2.4"')}</g>`;
const stella=(x,y,r,f='#ffd84a')=>p(`M${x} ${y-r}l${r*.28} ${r*.72} ${r*.72} ${r*.28}-${r*.72} ${r*.28}-${r*.28} ${r*.72}-${r*.28}-${r*.72}-${r*.72}-${r*.28} ${r*.72}-${r*.28}z`,f,'stroke-width="2"');
const cartina=(x,y,r,f)=>`<rect x="${x}" y="${y}" width="24" height="34" rx="4" fill="${f}" transform="rotate(${r} ${x+12} ${y+17})"/>`;
const D={
 bomb:()=>p('M50 20Q52 6 66 9T84 6','none','stroke="#8a6a3a" stroke-width="5"')+stella(86,8,11,'#ff8a2a')+gatto({f:'#33313c',m:'#4a4856',o:'tondi',b:'urlo'}),
 defuse:()=>p('M4 70Q30 50 46 60M58 58q20-12 38 6','none','stroke="#d8342c" stroke-width="7"')+p('M4 84Q34 78 50 80T96 82','none','stroke="#2f7fd0" stroke-width="6"')+p('M46 60L30 14q-10 4-6 16l16 34zM56 60L74 14q10 4 5 17L62 64z','#c9ccd4')+c(51,56,6,'#8a8f9c')+p('M45 62q-20 8-19 32h12q0-16 13-26zM57 62q20 8 19 32H64q0-16-13-26z','#2fa65b'),
 nope:()=>gatto({f:'#8a8f9c',m:'#666b78',o:'rabbia',b:'no',sopra:''})+c(74,74,21,'#d8342c')+p('M64 64l20 20M84 64L64 84','none','stroke="#fff" stroke-width="7"'),
 attack:()=>gatto({f:'#e8963c',m:'#b8602a',o:'rabbia',b:'urlo'})+p('M8 92Q20 66 34 58 22 78 24 96zM30 98Q38 76 52 66 42 84 45 99z','#fff')+p('M52 99q4-20 18-31-8 18-4 32z','#fff'),
 skip:()=>p('M8 84h84','none','stroke-width="4"')+p('M12 62q20-46 62-30','none','stroke-width="5" stroke-dasharray="3 11"')+`<g transform="translate(34 24) scale(.62) rotate(12 50 50)">${gatto({f:'#f4f0e6',m:'#c9b89a',o:'furbi',b:'ghigno'})}</g>`+p('M14 78l12-8M6 66l10-5','none','stroke-width="4"')+p('M40 80q-14-2-18-14 16-2 24 6z','#f4f0e6'),
 favor:()=>gatto({f:'#d9a06a',m:'#a8703a',o:'dolci',b:'si'})+p('M28 78h44v20H28z','#e84a8a')+p('M50 78v20M28 84h44','none','stroke="#fff" stroke-width="5"')+p('M50 78q-16-12-18-2 4 6 18 2zM50 78q16-12 18-2-4 6-18 2z','#fff'),
 shuffle:()=>cartina(18,34,-22,'#f8f4e8')+cartina(38,28,4,'#ffb43a')+cartina(58,34,26,'#5ac8c8')+p('M12 30Q28 6 56 9M88 70Q74 94 44 91','none','stroke-width="5"')+p('M50 2l9 7-8 8M50 98l-9-7 8-8','none','stroke-width="5"'),
 future:()=>p('M24 92q26 10 52 0l-6-14H30z','#8a5a2a')+c(50,48,34,'#8a78e8')+p('M26 40q6-16 22-18','none','stroke="#fff" stroke-width="5"')+p('M28 52q22-20 44 0-22 20-44 0z','#fff')+c(50,52,9,'#3a2a8a')+c(53,49,2.6,'#fff','stroke="none"')+stella(82,16,9)+stella(14,20,7),
 cat1:()=>gatto({f:'#e8a04a',m:'#b8702a',o:'chiusi',b:'si'})+p('M22 32Q34 2 66 10q20 6 22 30-10-10-22-12z','#6a8ae8')+p('M18 34q32-14 64-2l-2-10q-30-12-60 2z','#fff')+c(88,44,7,'#fff')+`<g font-family="Georgia,serif" font-weight="900" fill="#fff" stroke-width="1.6"><text x="4" y="20" font-size="22">z</text></g>`,
 cat2:()=>gatto({f:'#a88ad8',m:'#7a5ab0',o:'furbi',b:'ghigno'})+p('M20 32L56 -2q4 16 22 32-28-10-58 2z','#3a2a8a')+p('M12 34q38-18 76 0-38-6-76 0z','#3a2a8a')+stella(50,20,7)+p('M36 80q14 26 28 0-14 6-28 0z','#fff'),
 cat3:()=>gatto({f:'#8a94a0',m:'#5f6a78',o:'norm',b:'ghigno'})+p('M17 36q33-22 66 0l1-10Q50 4 16 26z','#c22a2a')+c(34,24,2.6,'#fff','stroke="none"')+c(50,19,2.6,'#fff','stroke="none"')+c(66,24,2.6,'#fff','stroke="none"')+p('M22 38l58 24','none','stroke-width="4"')+c(37,52,11,K),
 cat4:()=>gatto({f:'#f0ece0',m:'#c9b48a',o:'norm',b:'si'})+p('M28 32V20Q12 18 18 6 28-4 38 4 50-6 62 4 74-4 82 6q6 12-10 14v12q-22-8-44 0z','#fff')+p('M34 66q8-6 16 0 8-6 16 0-6 8-16 3-10 5-16-3z','#7a4a2a'),
 cat5:()=>c(50,50,47,'#e8eef6')+c(50,50,40,'#26345c')+`<g transform="translate(15 17) scale(.7)">${gatto({f:'#e08a3a',o:'tondi',b:'si'})}</g>`+p('M20 34q8-18 26-22','none','stroke="#fff" stroke-width="5" opacity=".8"')+p('M88 24V4','none','stroke-width="4"')+c(88,5,4,'#d8342c'),
 imp:()=>c(50,50,46,'#2a1f4a')+p('M50 50m-34 0a34 34 0 1 1 34 34a24 24 0 1 1 24-26a16 16 0 1 1-18-14','none','stroke="#a88af0" stroke-width="6"')+c(50,50,10,'#000')+p('M30 24L26 4l16 10zM70 24l4-20-16 10z','#2a1f4a')+stella(82,82,8)+stella(16,74,6),
 reverse:()=>p('M20 60V44q0-22 22-22h24','none','stroke="#fff" stroke-width="11"')+p('M80 40v16q0 22-22 22H34','none','stroke="#ffb43a" stroke-width="11"')+p('M62 6l22 16-22 16zM38 62L16 78l22 16z','#1d6a5a')+p('M20 60V44q0-22 22-22h20M80 40v16q0 22-22 22H38','none','stroke-width="2" opacity=".5"'),
 bottom:()=>[0,1,2,3].map(i=>`<rect x="24" y="${12+i*9}" width="52" height="30" rx="5" fill="${i===3?'#ffb43a':'#f8f4e8'}"/>`).join('')+p('M50 66v20M36 78l14 15 14-15','none','stroke-width="7"'),
 feral:()=>gatto({f:'#b86a9a',m:'#7a3a6a',o:'tondi',b:'urlo',sotto:p('M20 40L2 34l14 14L2 58l16 4L6 78l20-2-2 18 16-10 10 14 10-14 16 10-2-18 20 2-12-16 16-4-14-10 14-14-18 6','#7a3a6a')})+stella(80,18,11),
 alter:()=>cartina(8,50,-16,'#f8f4e8')+cartina(38,46,0,'#ffb43a')+cartina(68,50,16,'#c9a0f0')+p('M22 40L70 12','none','stroke-width="8"')+p('M62 17l8-5','none','stroke="#fff" stroke-width="5"')+stella(82,14,14)+stella(50,8,6)+stella(92,38,6),
 tattack:()=>`<g transform="translate(18 18) scale(.64)">${gatto({f:'#6a6f7c',m:'#4a4e5a',o:'tondi',b:'no'})}</g>`+c(50,50,38,'none','stroke="#d8342c" stroke-width="6"')+p('M50 2v22M50 76v22M2 50h22M76 50h22','none','stroke="#d8342c" stroke-width="6"')};
return{gatto,svg:t=>`<svg viewBox="-2 -4 104 106" ${S} fill="none" aria-hidden="true">${(D[t]||D.cat1)()}</svg>`,K,S,p,c,stella}})();
