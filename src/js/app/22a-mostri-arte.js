/* ================= MOSTRI, EROI, ARMI (disegni) =================
   Figure originali in un riquadro 64×64, piedi a y 58, usate dal Furfante (il Dungeon in una Carta ha miniature sue, assets/discesa). Una funzione per creatura
   con i colori come parametri. BST = bestie, dUmano = figure umane (vesti, copricapi, armi). */
const DINK='#160d08',dG=h=>`<g stroke="${DINK}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">${h}</g>`,dOc=(x,y,c='#ffe36a',r=2.1)=>IC(x,y,r,c)+IC(x,y,.7,'#160d08','stroke="none"');
const dLin=(d,c,w)=>IL(d,DINK,w+2)+IL(d,c,w);
const DARMA={
 spada:()=>IP('M45 45L50 15L53.500 10L55 16L49 46Z','#dbe3ea')+IP('M50 15L53.500 10L55 16L49 46L47.500 45Z','#a9b7c4','stroke="none"')+dLin('M41 43L53 46','#d9a441',2.4),
 pugnale:()=>IP('M45 45L49 28L52.500 25L52 31L48.500 46Z','#dbe3ea')+dLin('M42 43.500L52 46','#d9a441',2),
 ascia:()=>dLin('M45 58L52 14','#8a5a30',2.6)+IP('M50 14Q64 10 62 32Q56 25 48.500 26Z','#c3ccd3')+IP('M58 13Q64 15 62 32Q59 26 58 13Z','#eef3f7','stroke="none"'),
 clava:()=>dLin('M44 52L48 40','#6b4526',3)+IP('M44 40L47 14Q53 8 58 15L52 42Z','#8a5a30')+IP('M46 24l-5-1 4-4zM56 26l5 1-4-5zM50 12l1-6 3 5z','#e8e0cc'),
 bastone:(o)=>dLin('M46 58L50 16','#7a4a24',2.4)+IC(50.500,12,5.4,o||'#7fd0ff')+IC(48.800,10,1.6,'#fff','stroke="none"'),
 croce:()=>dLin('M47 58L49 12','#d9a441',2.4)+dLin('M42 20L56 21.500','#d9a441',2.4),
 arco:()=>IL('M48 18Q62 38 46 58',DINK,5)+IL('M48 18Q62 38 46 58','#9a6438',2.6)+IL('M48 18L46 58','#e8e0cc',1)+dLin('M30 39L58 37','#d9c8a0',1.4)+IP('M57 33.500L63 37L57 40.500Z','#c3ccd3'),
 sciabola:()=>IP('M45 46Q58 36 54 16Q64 34 49 49Z','#dbe3ea')+dLin('M42 44L51 49','#d9a441',2.4),
 pugno:()=>'',scettro:()=>dLin('M46 56L50 18','#d9a441',2.8)+IP('M44 16L46 6L50 11L55 5L56 16L50 21Z','#ffd34d')+IC(50,14,3,'#e8384f'),
 falce:()=>dLin('M46 58L51 12','#6b4526',2.4)+IP('M52 14Q36 6 28 20Q40 14 50 21Z','#c3ccd3')
};
const DCAPO={
 niente:()=>'',capelli:c=>IP('M22 22Q20 8 32 8Q44 8 42 22Q38 14 32 14Q25 14 22 22Z',c),cappuccio:c=>IP('M20 30Q17 6 32 4Q47 6 44 30L39 31Q42 15 32 14Q22 15 25 31Z',c),
 elmo:c=>IP('M21 22Q21 7 32 6Q43 7 43 22V29L36 32V24H28V32L21 29Z',c)+IP('M31 7Q34 -2 42 2Q38 4 35 8Z','#d8483a'),grande:c=>IP('M20 10Q32 2 44 10V30L32 36L20 30Z',c)+IP('M24 18h16v4H24z','#160d08')+IL('M32 24v9',DINK,1.4),
 mago:c=>IP('M16 17Q32 11 48 17Q32 23 16 17Z',c)+IP('M23 16L31 -2L37 6L41 16Q32 19 23 16Z',c)+IP('M23 16Q32 19 41 16V13Q32 16 24 13Z','#ffd34d','stroke="none"'),
 tonsura:c=>IP('M22 21Q21 12 25 11Q24 17 24 23ZM42 21Q43 12 39 11Q40 17 40 23Z',c),mitra:c=>IP('M23 14L32 -1L41 14Q32 18 23 14Z',c)+IL('M32 3v10M28 8.500h8','#d9a441',2),
 tricorno:c=>IP('M14 15Q22 4 32 6Q42 4 50 15Q32 9 14 15Z',c)+IC(32,9.500,2.2,'#f3ead2'),bandana:c=>IP('M22 18Q22 8 32 8Q42 8 42 18Q32 14 22 18Z',c)+IP('M42 16l7 3-5 3z',c),
 pelo:c=>IP('M19 28Q15 6 32 5Q49 6 45 28L40 32Q43 16 32 15Q21 16 24 32Z',c)+IP('M19 28l4 6 3-6zM45 28l-4 6-3-6z','#f3ead2'),corna:c=>IP('M24 13Q16 12 15 2Q22 5 28 9ZM40 13Q48 12 49 2Q42 5 36 9Z',c),
 corona:c=>IP('M21 14L20 2L27 8L32 0L37 8L44 2L43 14Z',c)+IC(32,10,1.8,'#e8384f'),ali:c=>IP('M21 22Q21 7 32 6Q43 7 43 22L36 25V20H28V25Z',c)+IP('M21 14Q10 10 12 0Q20 4 25 9ZM43 14Q54 10 52 0Q44 4 39 9Z','#f3ead2')
};
/* o: {p pelle, v veste, w seconda tinta, t [copricapo, colore], a arma, ac colore dell'arma, s scudo, o occhi, b barba, m mantello, z zanne, or orecchie, k corpo in più} */
function dUmano(o){const g=o.g||'#3a2a22',v=o.v,p=o.p;return dG((o.ali?IP('M24 32Q4 14 2 34Q8 32 10 40Q16 36 24 42ZM40 32Q60 14 62 34Q56 32 54 40Q48 36 40 42Z',o.ali):'')+(o.m?IP('M22 29Q12 44 14 57H50Q52 44 42 29Z',o.m):'')
 +(o.lunga?IP('M22 32Q32 27 42 32L47 58H17Z',v):IP('M24 46h7v12h-8.500zM33 46h7l1.500 12H33z',g)+IP('M21 31Q32 26 43 31L44 49H20Z',v))+IP(o.lunga?'M29 30h6l2 28H27z':'M20 44h24v4H20z',o.w||'#d9a441')
 +IP('M22 31L13 44L17 47L25 38Z',v)+IP('M42 31L50 43L46 47L39 38Z',v)+IC(16,46.500,3.2,p)+(o.or?IP('M24 18L10 13L23 26ZM40 18L54 13L41 26Z',p):'')+IE(32,20,9.6,10.400,p)
 +(o.teschio?IP('M27 27h10v5H27z',p)+IL('M30 28v4M32 28v4M34 28v4',DINK,1)+IE(28,20,2.8,3.3,'#160d08')+IE(36,20,2.8,3.3,'#160d08')+IC(28,20.500,1,o.o||'#ff5a3a','stroke="none"')+IC(36,20.500,1,o.o||'#ff5a3a','stroke="none"')
  :o.o?dOc(28,20,o.o)+dOc(36,20,o.o)+IL('M25 15.500L30 17.500M39 15.500L34 17.500',DINK,1.5):IC(28.200,20,1.3,DINK,'stroke="none"')+IC(35.800,20,1.3,DINK,'stroke="none"')+(o.b?'':IL('M29.500 25.500q2.500 1.600 5 0',DINK,1.1)))
 +(o.b?IP('M23.500 21Q24 36 32 37Q40 36 40.500 21Q37 26 32 25.500Q27 26 23.500 21Z',o.b):'')+(o.z?IP('M27 27h10l-1 2h-8z','#5a1a14')+IP('M27.500 28l1-5 2 5zM33.500 28l2-5 1 5z','#fff6e0'):'')+(o.t?DCAPO[o.t[0]](o.t[1]):'')
 +(o.a?DARMA[o.a](o.ac):'')+IC(47,46,3.2,p)+(o.s?IP('M7 34Q14 30 22 34V44Q21 53 14.500 57Q8 53 7 44Z',o.s)+IL('M14.500 35v18M9.500 41h10',o.s2||'#f3ead2',2):'')+(o.k||''))}
const BST={
 ragno:(a='#4a3a5c',b='#e8384f')=>dG([1,-1].map(s=>IL([[14,30,-2,14],[17,34,-6,30],[17,40,-6,48],[14,44,0,58]].map(([x,y,u,w])=>`M32 38Q${32+s*x} ${y-12} ${32+s*(30-Math.abs(u)*.1)} ${w}`).join(''),DINK,4)+IL([[14,30,-2,14],[17,34,-6,30],[17,40,-6,48],[14,44,0,58]].map(([x,y,u,w])=>`M32 38Q${32+s*x} ${y-12} ${32+s*(30-Math.abs(u)*.1)} ${w}`).join(''),a,2)).join('')
  +IE(32,40,14,15,a)+IP('M32 30l5 7-5 6-5-6zM32 44l3 4-3 4-3-4z',b,'stroke="none"')+IE(32,25,9,7.500,a)+[[28,24,2.4],[36,24,2.4],[25,20.500,1.3],[39,20.500,1.3]].map(p=>IC(p[0],p[1],p[2],b,'stroke="none"')).join('')+IP('M28 31l1.500 5 2-5zM32.500 31l1.500 5 2-5z','#fff6e0')),
 ratto:(a='#8a7466',b='#e6a0a0')=>dG(dLin('M12 50Q-2 44 6 32Q10 26 6 20',b,2.4)+IP('M8 54Q6 34 26 32Q40 30 50 38L61 46Q60 52 50 53L44 57H14Z',a)+IC(39,31,6.500,a)+IC(39,31,3.6,b,'stroke="none"')+IC(48,33,5,a)+IC(61,46.500,2,b)+dOc(50,42,'#ff5a4a',2)+IP('M54 51l1 5 2-5z','#fff6e0')+IL('M55 47l7-4M55 48l8 1','#e8dccb',.9)+IP('M18 55h8v3h-9zM38 55h8v3h-9z',b)),
 pipistrello:(a='#5a4a78',b='#ff8a3a')=>dG(IP('M32 26Q22 8 2 14Q8 22 6 34Q12 30 16 38Q22 34 26 42L32 46L38 42Q42 34 48 38Q52 30 58 34Q56 22 62 14Q42 8 32 26Z',a)+IL('M28 30Q18 20 8 18M36 30Q46 20 56 18M26 36Q20 30 14 32M38 36Q44 30 50 32',DINK,1)+IE(32,36,8,12,a)+IP('M25 28L23 16L31 24ZM39 28L41 16L33 24Z',a)+dOc(29,31,b)+dOc(35,31,b)+IP('M29 36h6l-1 3h-4z','#5a1a14')+IP('M29.500 36l1 3.500 1-3.500zM32.500 36l1 3.500 1-3.500z','#fff')),
 lupo:(a='#7d8794',b='#c9d2dc',c='#ffd34d')=>dG(IP('M8 58Q2 40 8 26Q14 38 20 40L24 58Z',a)+IP('M16 58Q14 36 28 32L46 36Q50 46 46 58H38L36 48L30 58Z',a)+IP('M22 24L20 4L31 13Q38 10 44 13L52 5L52 25Q62 30 60 36L48 44Q34 46 26 38Q20 32 22 24Z',a)+IP('M38 32Q48 26 60 35L48 44Q38 44 38 32Z',b)+IC(60,34.500,2.2,DINK)+IP('M31 23L40 27L33 29ZM52 22L45 27L51 28Z',c)+IP('M42 39l2 6 2.500-6zM50 38l1.500 5 2-6z','#fff')+IP('M28 56h8v3h-9zM40 56h8v3h-8z',b)),
 spettro:(a='#cfe6f2',b='#7fd0ff')=>dG(IP('M12 56Q8 8 32 6Q56 8 52 56L45 49L39 58L32 50L25 58L19 49Z',a)+IP('M18 50Q14 14 32 10Q22 20 24 52Z','#fff','stroke="none" opacity=".6"')+IP('M14 34L4 30L8 42L15 42ZM50 34L60 30L56 42L49 42Z',a)+IE(26,25,4,6,'#1b2440')+IE(38,25,4,6,'#1b2440')+IC(26,26,1.5,b,'stroke="none"')+IC(38,26,1.5,b,'stroke="none"')+IE(32,38,4,6,'#1b2440')),
 drago:(a='#4d9a4a',b='#f2d27a',c='#2f6b3a')=>dG(IP('M28 34Q10 26 8 4Q0 18 2 38Q8 34 12 40Q16 36 20 44ZM40 34Q54 26 56 6Q64 20 62 40Q56 36 52 42Q48 38 44 46Z',c)+dLin('M42 52Q60 58 60 48Q60 44 56 45',a,4)+IP('M20 58Q14 36 28 32Q44 30 46 44Q48 54 44 58Z',a)+IP('M26 58Q22 42 31 37Q40 42 38 58Z',b)+IL('M26 45h12M25 51h13',DINK,1)
  +IP('M22 22Q20 8 32 8Q46 8 44 24Q48 34 38 37H26Q16 34 22 22Z',a)+IP('M24 11L18 0L30 8ZM40 11L46 0L34 8Z',b)+dOc(27,19,'#ff5a2a',2.6)+dOc(38,19,'#ff5a2a',2.6)+IP('M21 27Q32 32 43 27Q44 34 38 36H26Q20 34 21 27Z',b)+IC(28.500,28.500,.9,DINK)+IC(35.500,28.500,.9,DINK)+IP('M24 34l1.500 4.500 2-4zM36.500 34.500l2 4 1.500-4.500z','#fff'))
};
const DUM={
 goblin:(p='#7cae4a',v='#7a4a28')=>dUmano({p,v,or:1,o:'#ffe36a',z:1,a:'pugnale'}),
 scheletro:(o='#ff5a3a',v='#4a4452')=>dUmano({p:'#efe8d6',v,w:'#8a7a5a',g:'#d8cfba',teschio:1,o,a:'spada'}),
 orco:(p='#8a9a4a',v='#6b4526')=>dUmano({p,v,or:1,z:1,o:'#ffd34d',t:['corna','#e8e0cc'],a:'clava'}),
 cavaliere:(v='#3a3a4a',s='#8a2430')=>dUmano({p:'#4a4a58',v,w:'#6a6a7c',g:'#2a2a34',m:s,t:['grande',v],a:'spada',s}),
 annegato:(p='#7fae9a',v='#3a5a66')=>dUmano({p,v,o:'#d8ff9a',z:1,t:['capelli','#2f4a44'],a:'pugno',k:IL('M22 36l6 4M36 42l6 3','#c9e8d8',1.6)}),
 strega:(v='#2f6b5a',ac='#7dffb8')=>dUmano({p:'#a8c98a',v,lunga:1,o:'#ffe36a',t:['mago','#26242e'],a:'bastone',ac}),
 re:()=>dUmano({p:'#efe8d6',v:'#5a2468',lunga:1,m:'#8a1f2c',teschio:1,o:'#ff3a5a',t:['corona','#ffd34d'],a:'scettro'})
};
const dFig=(h,cls='')=>`<svg class="dfig ${cls}" viewBox="-2 -4 68 66" aria-hidden="true">${h}</svg>`;
/* carte del Furfante: mostri 2-14, armi 2-10, pozione */
const FMOS={2:()=>BST.ratto(),3:()=>BST.pipistrello(),4:()=>BST.ragno(),5:()=>DUM.goblin(),6:()=>BST.lupo(),7:()=>DUM.scheletro(),8:()=>DUM.annegato(),9:()=>BST.spettro(),10:()=>DUM.orco(),11:()=>DUM.cavaliere(),12:()=>DUM.strega('#5a2468','#ff7ae0'),13:()=>DUM.re(),14:()=>BST.drago('#b8402c','#f2c27a','#7a2018')};
const FNOM={2:'Ratto',3:'Pipistrello',4:'Ragno',5:'Goblin',6:'Lupo',7:'Scheletro',8:'Annegato',9:'Spettro',10:'Orco',11:'Cavaliere nero',12:'Strega',13:'Re dei morti',14:'Drago'};
const FARM={2:'pugnale',3:'pugnale',4:'clava',5:'clava',6:'ascia',7:'sciabola',8:'ascia',9:'spada',10:'spada'},FARN={pugnale:'Pugnale',clava:'Clava',ascia:'Ascia',sciabola:'Sciabola',spada:'Spada'};
const dArma=v=>dG(`<g transform="translate(32 29) rotate(28) scale(1.2) translate(-49 -33)">${DARMA[FARM[v]]()}${dLin('M44 47L42.500 55','#7a4a24',3)}</g>`);
const dPozione=v=>{const y=50-v*2.3;return dG(IP('M26 6h12v5h-2v10Q52 26 52 41Q52 58 32 58Q12 58 12 41Q12 26 28 21V11h-2z','#dff0f6')+IP(`M${y<30?17:14} ${y}Q24 ${y-3} 32 ${y}T${y<30?47:50} ${y}Q52 58 32 57Q12 58 ${y<30?17:14} ${y}Z`,'#e0384a','stroke="none"')+IC(25,46,2.4,'#ff9aa4','stroke="none"')+IC(37,50,1.8,'#ff9aa4','stroke="none"')+IP('M25 2h14v6H25z','#9a6438')+IL('M19 34Q17 42 21 49','#fff',2.4))};
