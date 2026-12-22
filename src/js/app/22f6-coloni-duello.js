/* ================= I COLONI: IL DUELLO – vista =================
   Due principati (il tuo grande, l'avversario piccolo), mazzi, mano. Si gioca toccando: strade e colonie sulla fila centrale,
   regioni per le scelte, posti sopra/sotto le colonie per le carte. Stato dei tocchi in ui.dqs (si azzera a ogni mossa). */
const CDS_SHORT={L:'Bosco',A:'Colline',G:'Campi',N:'Pascolo',R:'Montagna',O:'Miniera'};
function cduMe(){const v=viewer();return v>=0?v:0}
function cduCost(c){return Object.keys(c).map(t=>`<i class="cc t-${t}">${c[t]}</i>`).join('')}
function cduStat(cd){return[cd.fr?'Forza '+cd.fr:'',cd.ab?'Abilità '+cd.ab:'',cd.co?'Comm. '+cd.co:'',cd.pr?'Progr. '+cd.pr:'',cd.bo?'Doppio':''].filter(Boolean).join(' · ')}
/* illustrazioni nostre, piatte: paesaggi delle regioni (100×70) e figure delle carte (48×40) */
const cduP=(d,f,x)=>`<path d="${d}" fill="${f}"${x||''}/>`,cduC=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const CDS_LAND={
 L:cduP('M0 50q25-10 50 0t50-2V70H0z','#1f4a28')+[10,30,52,74,92].map((x,i)=>cduP(`M${x} ${14+i%2*8}l13 34h-26z`,i%2?'#235c31':'#2f7a3f')).join(''),
 A:cduP('M0 46q22-30 46-2q24-28 54 4V70H0z','#8f3a1f')+cduP('M8 56h18v8H8zM28 56h18v8H28zM18 46h18v8H18zM62 58h18v8H62z','#e08a5c',' stroke="#5a2210" stroke-width="1.5"'),
 G:cduP('M0 38q50-14 100 0V70H0z','#b98a1c')+[8,22,36,50,64,78,92].map(x=>cduP(`M${x} 68V38`,'none',' stroke="#fbe27a" stroke-width="3"')+cduP(`M${x} 30q7 8 0 17q-7-9 0-17z`,'#fbe27a')).join(''),
 N:cduP('M0 40q30-18 55-2q20-12 45 0V70H0z','#5f9a44')+[[22,52],[66,58]].map(([x,y])=>cduC(x,y,9,'#fdfaf0')+cduC(x+8,y-4,6,'#fdfaf0')+cduC(x+11,y-5,3.5,'#2b2118')+cduP(`M${x-4} ${y+7}v7M${x+4} ${y+7}v7`,'none',' stroke="#2b2118" stroke-width="2.5"')).join(''),
 R:cduP('M0 64L28 18l16 26 16-34 40 54v6H0z','#4d4a68')+cduP('M28 18l-7 12 7-3 8 4zM60 10l-8 17 8-4 11 8z','#f4f2ff'),
 O:cduP('M0 62L34 14 56 40 72 24l28 38v8H0z','#8a5a10')+cduP('M36 70V50q14-16 28 0v20z','#2a1a08')+[[20,62],[74,58],[82,66],[68,67]].map(([x,y])=>cduC(x,y,4,'#ffe66b')).join('')};
const cduHouse=(x,y,w,roof)=>cduP(`M${x} ${y}h${w}v${38-y}h-${w}z`,'#f3e3bd',' stroke="#3a2a12" stroke-width="1.5"')+cduP(`M${x-3} ${y}l${w/2+3}-10 ${w/2+3} 10z`,roof,' stroke="#3a2a12" stroke-width="1.5"')+cduP(`M${x+w/2-3} 38v-9h6v9z`,'#5a3a1a');
const cduMan=(body,extra)=>cduP('M12 40q0-18 12-18t12 18z',body,' stroke="#2b1a10" stroke-width="1.5"')+cduC(24,14,8,'#f0c39a')+extra;
const cduShip=sail=>cduP('M6 28h36l-7 9H13z','#8a5a22',' stroke="#3a2a12" stroke-width="1.5"')+cduP('M23 28V4','none',' stroke="#3a2a12" stroke-width="2"')+cduP('M25 5q17 8 15 20H25zM21 8L10 25h11z',sail,' stroke="#3a2a12" stroke-width="1.2"')+cduP('M2 39q6-4 11 0t11 0t11 0t11 0','none',' stroke="#2f6f9a" stroke-width="2.5"');
const CDS_ART={
 abbazia:cduHouse(8,22,22,'#8a3b2a')+cduHouse(32,14,10,'#8a3b2a')+cduP('M37 4v-4M35 2h4','none',' stroke="#3a2a12" stroke-width="1.5"'),
 mercato:cduP('M6 18h36l-4-10H10z','#c0392b')+cduP('M14 18l2-10h6v10zM30 18V8h6l2 10z','#f6ecd0')+cduP('M9 18v20M39 18v20M6 30h36','none',' stroke="#5a3a1a" stroke-width="2.5"')+cduC(17,27,3,'#e67e22')+cduC(24,27,3,'#d9b23a')+cduC(31,27,3,'#4cae5c'),
 sala:cduHouse(8,20,32,'#4a5a8a')+cduC(24,24,3,'#d9b23a'),
 magazzino:cduHouse(6,22,36,'#6b4a26')+cduP('M10 38v-8h8v8zM30 38v-10h8v10z','#b07a3a',' stroke="#3a2a12"'),
 dazio:cduP('M2 26q22-20 44 0v12h-8q-3-12-14-12T10 38H2z','#b8b0a0',' stroke="#3a2a12" stroke-width="1.5"')+cduP('M2 39h44','none',' stroke="#2f6f9a" stroke-width="3"'),
 segheria:cduHouse(4,22,20,'#2f6a3a')+cduC(34,28,10,'#c9ced6')+cduC(34,28,3,'#4a4f57'),
 fornace:cduP('M10 38V22q14-18 28 0v16z','#b5522e',' stroke="#3a2a12" stroke-width="1.5"')+cduP('M18 38q0-14 6-14t6 14z','#ffb02e')+cduP('M32 14V3h6v17z','#7a3a22'),
 mulino:cduHouse(14,20,20,'#8a5a22')+cduP('M24 18L8 4M24 18L40 4M24 18L8 32M24 18L40 32','none',' stroke="#5a3a1a" stroke-width="3.5"')+cduC(24,18,3,'#3a2a12'),
 filanda:cduC(17,24,12,'none').replace('fill="none"','fill="none" stroke="#6b4a26" stroke-width="3"')+cduP('M17 12v24M5 24h24','none',' stroke="#6b4a26" stroke-width="1.5"')+cduC(36,28,8,'#fdfaf0')+cduP('M17 36l-6 4M17 36l8 4M24 16l12 6','none',' stroke="#3a2a12" stroke-width="2"'),
 fonderia:cduP('M8 22h30l-6 8h-6v5h8v4H14v-4h8v-5q-10 0-14-8z','#4a4f57',' stroke="#1d2026"')+cduC(30,12,3,'#ffb02e')+cduC(22,8,2,'#ffb02e')+cduC(38,8,2,'#ffb02e'),
 arciere:cduMan('#3f7a3a',cduP('M38 4q10 16 0 32M38 4v32M20 20h24','none',' stroke="#5a3a1a" stroke-width="2"')),
 cavaliere:cduMan('#8a94a6',cduP('M16 13q8-14 16 0v4H16z','#aeb6c4',' stroke="#2b1a10"')+cduP('M4 20h11v9q-5 8-11 0z','#c0392b',' stroke="#2b1a10"')),
 mercenario:cduMan('#5a3a2a',cduP('M38 38V6','none',' stroke="#5a3a1a" stroke-width="3"')+cduP('M38 8q10 0 8 12q-4-5-8-4z','#c9ced6',' stroke="#2b1a10"')),
 condottiera:cduMan('#a8323a',cduP('M16 14q-3-13 8-9t9 11l3 8-6-3q0-9-14-7z','#c9702a')+cduP('M40 38V4','none',' stroke="#5a3a1a" stroke-width="2"')+cduP('M40 5h-10l3 5-3 5h10z','#d9b23a')),
 menestrello:cduMan('#7a3f9a',cduC(32,30,7,'#c98a3a')+cduP('M35 26L45 14','none',' stroke="#5a3a1a" stroke-width="3"')+cduP('M16 9l18-6-6 8z','#2f7a3c')),
 viandante:cduMan('#7a6a3a',cduP('M11 11h26l-6-3q-2-7-7-7t-7 7z','#6b4a26')+cduP('M9 40L13 8','none',' stroke="#5a3a1a" stroke-width="2.5"')),
 veggente:cduC(24,19,13,'#9fd4ff')+cduC(20,15,4,'#fff')+cduP('M14 38l3-7h14l3 7z','#6b4a26')+cduP('M41 4l2 5 5 2-5 2-2 5-2-5-5-2 5-2z','#7a3f9a'),
 orafo:[[15,31],[31,31],[23,22]].map(([x,y])=>cduC(x,y,8,'#f5c02a')+cduC(x,y,4,'#ffe66b')).join('')+cduP('M30 4l12 12-4 4L26 8z','#4a4f57'),
 carovana:cduP('M7 24q2-18 17-18t17 18z','#f6ecd0',' stroke="#3a2a12" stroke-width="1.5"')+cduP('M5 24h38v7H5z','#8a5a22')+cduC(13,34,5,'#3a2a12')+cduC(35,34,5,'#3a2a12'),
 trasloco:cduP('M10 16q14-14 28 0M38 25q-14 14-28 0','none',' stroke="#3a2a12" stroke-width="3.5"')+cduP('M41 8v12H29zM7 33V21h12z','#3a2a12'),
 cartografo:cduP('M5 8l13-4 12 5 13-4v27l-13 4-12-5-13 4z','#f6ecd0',' stroke="#3a2a12" stroke-width="1.5"')+cduP('M10 28q8-16 14-6t14-8','none',' stroke="#a8323a" stroke-width="2" stroke-dasharray="3 2"')+cduP('M35 11l5 5m0-5l-5 5','none',' stroke="#a8323a" stroke-width="2"')};
const cduArt=id=>`<svg class="dqart" viewBox="0 0 48 40" aria-hidden="true">${id.startsWith('nave_')?cduShip('#f6ecd0')+cduC(33,18,3.5,{L:'#2f7a3f',A:'#c25a32',G:'#e8c02a',N:'#7fb862',R:'#6e6a8a',O:'#c5870f'}[id.slice(5)]):id==='gnave'?cduShip('#c0392b'):CDS_ART[id]||''}</svg>`;
const cduLand=t=>`<svg class="dqland" viewBox="0 0 100 70" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${CDS_LAND[t]}</svg>`;
function cduCardH(id,cls,attrs){const cd=CDUEL.CARDS[id];return`<button class="dqc k-${cd.k}${cls||''}" ${attrs}><b>${esc(cd.n)}</b>${cduArt(id)}<em>${esc(cd.d)}</em><span class="cost">${cduCost(cd.cost)}</span><small>${cduStat(cd)}</small></button>`}
/* bersagli evidenziati: dipende dalla fase e dalla modalità scelta */
/* attributi di un pezzo del tavolo: data-m per l'ultima mossa e i voli; per la tastiera, .off fuori dalle mosse e un numero sui bersagli quando si sta scegliendo */
const cduM=(i,k)=>`data-m="cd${i}:${k}"`;
function cduTargets(s,me,d){const C=CDUEL,P=s.p[me],T={mine:new Set(),opp:new Set(),slots:new Set(),cols:new Set(),eL:'',eR:''};
 if(!myTurn()||s.cur!==me)return T;
 if(s.phase==='choose'){const q=s.pend[0];if(q&&q.p===me)C.opts(s,q).forEach(r=>(q.k==='gain'?T.mine:T.opp).add(r));return T}
 if(s.phase!=='main')return T;
 const all=f=>C.regs(P).forEach(x=>{if(f(x[1]))T.mine.add(x[0])});
 if(d.mode==='place'){const id=s.hands[me][d.sel],cd=id&&C.CARDS[id];
  if(cd&&C.canPay(P,cd.cost)&&!(cd.uniq&&C.has(P,id)))P.cols.forEach((c,i)=>{for(const sd of['top','bot'])if(C.freeSlot(c,sd)>=0)T.slots.add(i+':'+sd)})}
 else if(d.mode==='trade')all(r=>r.t!==d.tr&&r.r<3);
 else if(d.mode==='orafo')all(r=>r.r<3);
 else if(d.mode==='carovana')all(r=>d.pick.length<2?r.r>0:r.r<3);
 else if(d.mode==='trasloco')all(()=>true);
 else if(d.mode==='gnave'){if(!d.pick.length){P.cols.forEach((c,i)=>{for(const sd of['top','bot'])if(c[sd].includes('gnave'))C.nb(i,sd).forEach(ref=>{if(C.R(P,ref).r>=2)T.mine.add(ref)})})}else all(r=>r.r<3)}
 else{
  if(C.canPay(P,C.COST.citta))P.cols.forEach((c,i)=>{if(c.c===1)T.cols.add(i)});
  const rd=C.canPay(P,C.COST.strada),co=C.canPay(P,C.COST.colonia);
  if(P.rl?co:rd)T.eL='1';if(P.rr?co:rd)T.eR='1'}
 return T}
/* le misure delle caselle le fa il CSS (container query) da colonne e righe: il tavolo riempie lo spazio su telefono e computer */
function cduBoard(s,i,mine,T){let nk=0;const num=on=>on&&T.num&&++nk<10?` data-k="${nk}"`:'',C=CDUEL,P=s.p[i],m=P.cols.length,tex=P.cols.some(c=>c.top.length>1)?1:0,bex=P.cols.some(c=>c.bot.length>1)?1:0;
 const yt1=0,yt0=1+tex,yc=yt0+1,yb0=yc+1,yb1=yb0+1,yrb=yb0+bex+1,rows=yrb+1,hot=mine?T.mine:T.opp;
 const at=(x,y,cls,inner,attrs)=>`<div class="${cls}" style="left:calc(var(--dqu)*${x});top:calc(var(--dqh)*${y})" ${attrs||''}>${inner||''}</div>`;
 let h='';
 const reg=(ref,r,x,y)=>{h+=at(x,y,`dqr rg-${r.t}${hot.has(ref)?' dqhot':' off'}`,`${cduLand(r.t)}<b class="dqn">${r.n}</b><small>${CDS_SHORT[r.t]}</small><span class="dqp">${[0,1,2].map(k=>`<i class="${k<r.r?'on':''}"></i>`).join('')}</span>`,`${cduM(i,ref)} data-a="cdreg" data-v="${i}:${ref}"${num(hot.has(ref))} role="button" aria-label="${CDS_SHORT[r.t]} ${r.n}, ${r.r} risorse"`)};
 P.rt.forEach((r,j)=>reg('t'+j,r,2*j,yt0-1));P.rb.forEach((r,j)=>reg('b'+j,r,2*j,yrb));
 P.cols.forEach((c,ci)=>{const x=1+2*ci,city=c.c===2;
  h+=at(x,yc,`dqs${city?' city':''}${mine&&T.cols.has(ci)?' dqhot':' off'}`,`<svg viewBox="0 0 48 40" aria-hidden="true">${city?cduHouse(5,22,14,'#a5471f')+cduHouse(21,14,11,'#a5471f')+cduHouse(34,24,10,'#8a3b2a'):cduHouse(13,20,22,'#8a5a22')}</svg><small>${city?'Città':'Colonia'}</small>`,cduM(i,'c'+ci)+(mine?` data-a="cdcol" data-v="${ci}" role="button"`:''));
  if(ci<m-1)h+=at(x+1,yc,'dqroad');
  for(const sd of['top','bot'])c[sd].forEach((id,k)=>{const y=sd==='top'?(k?yt1:yt0):(k?yb1:yb0);
   if(id){const cd=C.CARDS[id];h+=at(x,y,`dqx off k-${cd.k}`,`${cduArt(id)}<b>${esc(cd.n)}</b><small>${cduStat(cd)}</small>`,`${cduM(i,ci+sd+k)} data-lente data-a="cdinfo" data-v="${id}" role="button" title="${esc(cd.n+': '+cd.d)}"`)}
   else h+=at(x,y,`dqslot${mine&&T.slots.has(ci+':'+sd)?' dqhot':''}`,'',cduM(i,ci+sd+k)+(mine&&T.slots.has(ci+':'+sd)?` data-a="cdslot" data-v="${ci}:${sd}"${num(1)} role="button"`:''))})});
 const end=(x,built,on,side)=>at(x,yc,`dqroad end ${built?'built':'ghost'}${mine&&on?' dqhot':''}`,'',cduM(i,side)+(mine&&on?` data-a="cdend" data-v="${side}"${num(1)} role="button"`:''));
 h+=end(0,P.rl,T.eL,'L')+end(2*m,P.rr,T.eR,'R');
 return`<div class="dqb" style="--cols:${2*m+1};--rows:${rows}">${h}</div>`}
function cduHandH(s,me,d){const C=CDUEL,P=s.p[me],cards=s.hands[me].map((id,i)=>{const cd=C.CARDS[id],pay=cd.k==='az'||C.canPay(P,cd.cost);
  return cduCardH(id,(d.sel===i?' sel':'')+(pay?'':' dim'),`data-a="cdhand" data-v="${i}"`)});
 return cards.length?fanRowsH(cards,6):'<span class="muted">Nessuna carta in mano</span>'}
function cduStacksH(s,me,d){const mio=myTurn()&&s.cur===me,tocca=mio&&(s.phase==='draw'?d.sel!=null||s.hands[me].length<CDUEL.limit(s,me):s.phase==='exch'&&d.sel!=null);return`<div class="dqstacks">${s.stacks.map((x,k)=>`<button class="dqstack${d.to===k?' sel':''}${tocca?'':' off'}"${tocca?` data-k="${k+1}"`:''} data-a="cdstack" data-v="${k}" ${x.length?'':'disabled'} aria-label="Mazzo ${k+1}, ${x.length} carte"><b>${x.length}</b></button>`).join('')}<button class="dqev off" data-a="cdinfo" data-v="ev">${s.nev?'Evento: '+esc(CDUEL.EVNAME[s.nev]):'Eventi: '+s.evs.length}</button></div>`}
const cd0=(s,me,d)=>d.sel!=null&&CDUEL.CARDS[s.hands[me][d.sel]];
function cduHint(s,me,d){const C=CDUEL,q=s.pend[0];
 if(s.over)return'Partita finita.';
 if(s.cur!==me&&!needCover())return'Tocca a '+s.names[s.cur]+(s.phase==='choose'?' scegliere…':'…');
 if(s.phase==='roll')return d.mode==='veg'?'Scegli il numero del dado di produzione.':'Tira i dadi, poi costruisci e gioca carte.';
 if(s.phase==='choose')return q.k==='gain'?q.w+': tocca una tua regione per metterci 1 risorsa.':q.w+': tocca una regione dell’avversario per rubare 1 risorsa.';
 if(s.phase==='main'){const id=s.hands[me][d.sel],cd=id&&C.CARDS[id];
  if(d.mode==='place')return cd.n+': '+cd.d+' Tocca un posto libero sopra o sotto una colonia.';
  if(d.mode==='trade')return'Scambi 3 '+C.TN[d.tr]+' (2 con la nave): tocca la regione che riceve la risorsa.';
  if(d.mode==='orafo')return'Orafo: tocca le 2 regioni che ricevono le risorse ('+d.pick.length+'/2).';
  if(d.mode==='carovana')return d.pick.length<2?'Carovana: tocca 2 risorse da dare ('+d.pick.length+'/2).':'Carovana: ora tocca 2 regioni da riempire ('+(d.pick.length-2)+'/2).';
  if(d.mode==='trasloco')return'Trasloco: tocca due tue regioni da scambiare di posto ('+d.pick.length+'/2).';
  if(d.mode==='gnave')return d.pick.length?'Veliero: tocca la regione che riceve 1 risorsa.':'Veliero: tocca la regione accanto da cui spendere 2 risorse.';
  if(d.mode==='scout')return'Cartografo: tocca la strada in fondo per fondare la colonia e scegliere le regioni.';
  return'Tocca una strada o una colonia per costruire; gioca carte dalla mano; scambia; poi fine azioni.'}
 if(s.phase==='draw'){if(cd0(s,me,d))return cd0(s,me,d).n+': '+cd0(s,me,d).d+' Ora tocca il mazzo sotto cui metterla.';const lim=C.limit(s,me),n=s.hands[me].length;return n>lim?'Hai troppe carte: scegli una carta e il mazzo sotto cui metterla.':'Pesca da un mazzo ('+n+'/'+lim+').'}
 if(s.phase==='exch')return d.sel==null?'Scambio facoltativo: scegli una carta da mettere sotto un mazzo, o salta.':d.to==null?'Scegli il mazzo sotto cui metterla.':d.look?'Scegli il mazzo da guardare (paghi 2 risorse).':'Scegli il mazzo da cui pescare la prima carta.';
 return''}
function cduCtl(s,me,d){const C=CDUEL,P=s.p[me];if(!myTurn()||s.cur!==me||needCover())return'';
 if(s.phase==='roll'){const v=s.hands[me].includes('veggente');
  if(d.mode==='veg')return`<div class="dqnum">${[1,2,3,4,5,6].map(n=>`<button class="b sm disc" data-a="cdvn" data-v="${n}" data-k="${n}">${n}</button>`).join('')}</div><div class="ctl"><button class="b disc sm" data-annulla data-a="cdcancel">Indietro</button></div>`;
  return`<div class="ctl"><button class="b play" data-a="cdroll">Tira i dadi</button>${v?'<button class="b disc sm" data-a="cdveg">Veggente</button>':''}</div>`}
 if(s.phase==='main'){if(d.mode)return`<div class="cfb"><div class="cfb-t"><span>${esc(cduHint(s,me,d))}</span></div><div class="cfb-b"><button class="b cfb-no" data-annulla data-a="cdcancel">Annulla</button></div></div>`;
  const menu=d.menu?`<div class="dqtrm">${C.TY.map(t=>{const k=C.rate(P,t),have=C.regs(P).filter(x=>x[1].t===t).reduce((a,x)=>a+x[1].r,0);return`<button class="dqtt t-${t}" data-a="cdtr" data-v="${t}" ${have>=k?'':'disabled'}>${C.TN[t]} ${k}:1</button>`}).join('')}</div>`:'';
  return`${menu}<div class="ctl"><button class="b sm disc" data-a="cdtrm" aria-expanded="${!!d.menu}">Scambia</button>${C.has(P,'gnave')?'<button class="b sm disc" data-a="cdgn">Veliero</button>':''}<button class="b play sm" data-a="cdfin">Fine azioni</button></div>`}
 const cosa=`<div class="cfb-t"><span>${esc(cduHint(s,me,d))}</span></div>`;if(s.phase==='choose'||s.phase==='draw')return cosa;
 if(s.phase==='exch')return`${cosa}<div class="ctl"><button class="b sm disc ${d.look?'sel':''}" data-a="cdlook" ${d.sel==null?'disabled':''}>Guarda un mazzo (2 risorse)</button><button class="b disc sm" data-a="cdskip">Salta</button></div>`;
 return''}
function cduScoutH(s,d){if(d.scoutSide==null)return'';const idx=s.regs.map((r,j)=>[r,j]).sort((a,b)=>CDUEL.TY.indexOf(a[0].t)-CDUEL.TY.indexOf(b[0].t)||a[0].n-b[0].n);
 return`<div class="modal"><div class="box"><h3>Scegli 2 regioni (${d.sc.length}/2)</h3><div class="dqscout">${idx.map(([r,j])=>`<button class="dqr rg-${r.t}${d.sc.includes(j)?' dqhot':''}" data-a="cdsc" data-v="${j}">${cduLand(r.t)}<b class="dqn">${r.n}</b><small>${CDS_SHORT[r.t]}</small></button>`).join('')}</div><div class="col"><button class="b disc" data-annulla data-a="cdscx">Annulla</button></div></div></div>`}
function cduPickH(s,me){if(s.phase!=='pick'||!s.look||s.look.p!==me||!myTurn())return'';
 return`<div class="modal"><div class="box"><h3>Scegli una carta del mazzo</h3><div class="dqpick">${s.stacks[s.look.stack].map((id,j)=>cduCardH(id,'',`data-a="cdpick" data-v="${j}"`)).join('')}</div></div></div>`}
function cduPlayersH(s){const C=CDUEL;return s.names.map((n,i)=>`<div class="dqpr${i===s.turn&&!s.over?' act':''}"><b>${esc(n)}${seatTag(i)}</b><strong>${C.vp(s,i)} punti</strong><span>Forza ${C.pts(s,i,'fr')} · Abilità ${C.pts(s,i,'ab')} · Commercio ${C.pts(s,i,'co')} · Progresso ${C.pts(s,i,'pr')}</span><span>${s.hands[i].length} carte · ${C.nres(s.p[i])} risorse${s.tok.eroe===i?' · segno del comando':''}${s.tok.comm===i?' · segno del commercio':''}</span></div>`).join('')}
function cduInfoH(s){const id=ui.cdinfo;if(!id)return'';const C=CDUEL,cd=C.CARDS[id];
 const body=cd?`<div class="dqbig k-${cd.k}">${cduArt(id)}</div><h3>${esc(cd.n)}</h3><p>${esc(cd.d)}</p><p class="muted">${Object.keys(cd.cost).length?'Costo: '+Object.keys(cd.cost).map(t=>cd.cost[t]+' '+C.TN[t]).join(', '):'Gratis'}</p>`
  :`<h3>${s.nev?esc(C.EVNAME[s.nev]):'Eventi'}</h3><p>${s.nev?esc(C.EVDESC[s.nev]):'Nessun evento pescato finora.'}</p>`;
 return`<div class="modal"><div class="box">${body}<div class="col"><button class="b disc" data-annulla data-a="cdinfox">Chiudi</button></div></div></div>`}
function cduH(){const s=G,C=CDUEL,watch=!!ui.tv||!local().length,me=cduMe(),op=1-me,cover=needCover(),key=s.gid+':'+s.evn;
 if(ui.cdk!==key){ui.cdk=key;ui.dqs={}}
 const d=ui.dqs;d.pick=d.pick||[];d.sc=d.sc||[];
 const T=cduTargets(s,me,d);T.num=s.phase==='choose'||!!d.mode;const ov=s.over&&!ui.anim;
 /* un principato alla volta (quello dell'avversario quando si deve scegliere lì) sui telefoni bassi e, su tutti, dalla quarta colonia: le caselle restano toccabili */
 const tel=innerWidth<700,basso=innerHeight<740&&tel,short=basso||tel&&s.p.some(P=>P.cols.length>3),showOp=short&&(T.opp.size>0||!!d.seeOp);
 const info=`<span class="chip">Fino a ${s.goal} punti</span>${s.dice?`<span class="chip">Dado ${s.dice.n} · ${C.EVN[s.dice.e]}</span>`:''}<span class="chip">Turno ${s.tn}</span>`;
 const segni=i=>[s.tok.eroe===i?['corona','','segno del comando']:0,s.tok.comm===i?['moneta','','segno del commercio']:0].filter(Boolean),quanto=i=>carteTxt(s.hands[i].length)+' · '+C.nres(s.p[i])+' ris.';
 /* i dati dei due stanno nei posti; sopra il principato basta il nome (tutto, invece, sui telefoni bassi dove i posti non ci sono) */
 const vedi=short?`<button class="dqsee" data-a="cdsee">${showOp?'Torna al tuo':'Guarda l’avversario'}</button>`:'',head=i=>!basso?`<div class="dqhead${i===s.turn&&!s.over?' act':''}"><b>${esc(s.names[i])}</b>${vedi}</div>`:`<div class="dqhead${i===s.turn&&!s.over?' act':''}"><b>${esc(s.names[i])}${seatTag(i)}</b><span>${C.vp(s,i)} punti</span><span class="dqtk">${s.tok.eroe===i?'comando ':''}${s.tok.comm===i?'commercio':''}</span><span class="muted">${s.hands[i].length} carte · ${C.nres(s.p[i])} risorse</span>${vedi}</div>`;
 const side=(i,cls)=>`<div class="dqside ${cls}">${head(i)}${cduBoard(s,i,i===me,T)}</div>`;
 const mid=`<div class="dqt${short?' one':''}"><div class="dqg">${short?side(showOp?op:me,'me')+cduStacksH(s,me,d):side(op,'op')+cduStacksH(s,me,d)+side(me,'me')}</div></div>`;
 const hand=watch?'':cover?coverH(s.cur):`<div class="handbox dqhand"><div class="hlabel">La tua mano${multiLocal()?' · '+esc(s.names[me]):''}</div>${cduHandH(s,me,d)}</div>`;
 const end=ov?`<div class="modal late" style="--late:${(.6*SP).toFixed(2)}s"><div class="box endbox win"><div class="crown">${ic('corona',40)}</div><h2>Vince ${esc(s.names[s.over.win])}!</h2><div class="scores">${s.names.map((n,i)=>`<div class="${i===s.over.win?'w':''}"><span>${esc(n)}</span><b>${s.over.scores[i]}</b><small>punti</small></div>`).join('')}</div><div class="col"><button class="b play" data-a="rematch">Rivincita</button><button class="b disc" data-a="tolobby">Torna alla stanza</button></div></div></div>`:'';
 return fixH({title:GN('coloniduello'),chips:info,strip:basso?'':stripH(s,i=>({b:C.vp(s,i),sotto:quanto(i),ris:segni(i)})),mid,bot:bubbleH(s,cduHint(s,me,d),null)+cduCtl(s,me,d),hand,players:cduPlayersH(s),end:end+cduScoutH(s,d)+cduPickH(s,me)+cduInfoH(s)})}
/* schermo comune: i due principati, mai le mani */
function cduTVH(){const s=G,C=CDUEL,T={mine:new Set(),opp:new Set(),slots:new Set(),cols:new Set()};
 return TVT.page(s,{side:true,state:s.over?'Partita finita':TVT.turn(s,s.cur),
  seat:i=>({act:i===s.turn&&!s.over,body:TVT.backs(s.hands[i].length),tag:C.vp(s,i)+' punti'}),
  center:`<div class="dqtv">${[0,1].map(i=>`<div class="dqside"><div class="dqhead"><b>${TVT.nm(s,i)}</b></div>${cduBoard(s,i,false,T)}</div>`).join('')}</div>`,
  right:`<div class="tv3-lt">Fino a ${s.goal} punti</div>${TVT.rows(s.names.map((n,i)=>({n:esc(n),v:C.vp(s,i),st:`<span>forza ${C.pts(s,i,'fr')} · commercio ${C.pts(s,i,'co')}</span>`,c:TVT.pc(i),act:i===s.turn&&!s.over})))}`,
  end:s.over?TVT.fine(true,'Vince '+TVT.nm(s,s.over.win)+'!',esc(s.over.reason),s.names.map((n,i)=>({n:esc(n),v:s.over.scores[i]+' punti',w:i===s.over.win}))):''})}
function cduClick(a,v){const s=G,C=CDUEL;
 if(a==='cdinfo'){ui.cdinfo=v;return render()}
 if(a==='cdinfox'){ui.cdinfo=null;return render()}
 if(a==='cdsee'){ui.dqs=ui.dqs||{};ui.dqs.seeOp=!ui.dqs.seeOp;return render()}
 if(a==='cdhand'&&!myTurn()){const i=cduMe();ui.cdinfo=s.hands[i][+v]||null;return render()}
 if(!myTurn())return;const me=s.cur,P=s.p[me],d=ui.dqs=ui.dqs||{};d.pick=d.pick||[];d.sc=d.sc||[];const hand=s.hands[me];
 const reset=()=>{d.mode=null;d.sel=null;d.pick=[];d.menu=false;d.look=false;d.to=null;d.tr=null;d.scoutSide=null;d.sc=[]};
 if(a==='cdroll')return dispatch({t:'roll'});
 if(a==='cdveg'){d.mode='veg';return render()}
 if(a==='cdvn')return dispatch({t:'play',i:hand.indexOf('veggente'),n:+v});
 if(a==='cdcancel'){reset();return render()}
 if(a==='cdhand'){const i=+v,id=hand[i];if(id==null)return;
  if(s.phase==='main'){if(d.sel===i){reset();return render()}reset();d.sel=i;const cd=C.CARDS[id];
   d.mode=cd.k!=='az'?'place':id==='orafo'||id==='carovana'||id==='trasloco'?id:id==='cartografo'?'scout':null;
   if(!d.mode){d.sel=null;ui.err=cd.d}}
  else{d.sel=d.sel===i?null:i;d.to=null}
  return render()}
 if(a==='cdslot'){const[c,sd]=v.split(':');if(d.mode==='place')return dispatch({t:'play',i:d.sel,col:+c,side:sd});return}
 if(a==='cdcol'){if(s.phase==='main'&&!d.mode)return dispatch({t:'build',w:'citta',col:+v});return}
 if(a==='cdend'&&s.phase==='main'){const built=v==='L'?P.rl:P.rr;
  if(!built)return dispatch({t:'build',w:'strada',side:v});
  if(d.mode==='scout'){d.scoutSide=v;d.sc=[];return render()}
  return dispatch({t:'build',w:'colonia',side:v})}
 if(a==='cdsc'){const j=+v;if(d.sc.includes(j))d.sc=d.sc.filter(x=>x!==j);else d.sc.push(j);
  if(d.sc.length===2){const side=d.scoutSide,sc=d.sc.slice();reset();return dispatch({t:'build',w:'colonia',side,scout:sc})}return render()}
 if(a==='cdscx'){d.scoutSide=null;d.sc=[];return render()}
 if(a==='cdtrm'){const m=!d.menu;reset();d.menu=m;return render()}
 if(a==='cdtr'){reset();d.mode='trade';d.tr=v;return render()}
 if(a==='cdgn'){reset();d.mode='gnave';return render()}
 if(a==='cdfin')return dispatch({t:'end'});
 if(a==='cdreg'){const[o,ref]=v.split(':'),own=+o===me;
  if(s.phase==='choose'){const q=s.pend[0];if(!q||q.p!==me||(q.k==='gain')!==own)return;return dispatch({t:'sel',ref})}
  if(s.phase!=='main'||!own)return;
  if(d.mode==='trade')return dispatch({t:'trade',give:d.tr,to:ref});
  if(d.mode==='orafo'){d.pick.push(ref);return d.pick.length===2?dispatch({t:'play',i:d.sel,to:d.pick}):render()}
  if(d.mode==='carovana'){d.pick.push(ref);return d.pick.length===4?dispatch({t:'play',i:d.sel,from:d.pick.slice(0,2),to:d.pick.slice(2)}):render()}
  if(d.mode==='trasloco'){d.pick.push(ref);return d.pick.length===2?dispatch({t:'play',i:d.sel,a:d.pick[0],b:d.pick[1]}):render()}
  if(d.mode==='gnave'){d.pick.push(ref);return d.pick.length===2?dispatch({t:'gnave',from:d.pick[0],to:d.pick[1]}):render()}
  return}
 if(a==='cdstack'){const k=+v;
  if(s.phase==='draw'){if(hand.length>C.limit(s,me)){if(d.sel==null){ui.err='Scegli prima la carta da scartare';return render()}return dispatch({t:'discard',i:d.sel,stack:k})}return dispatch({t:'draw',stack:k})}
  if(s.phase==='exch'){if(d.sel==null){ui.err='Scegli prima una carta dalla mano';return render()}
   if(d.to==null){d.to=k;return render()}
   return d.look?dispatch({t:'exchlook',i:d.sel,to:d.to,look:k}):dispatch({t:'exch',i:d.sel,to:d.to,take:k})}
  return}
 if(a==='cdlook'){d.look=!d.look;return render()}
 if(a==='cdskip')return dispatch({t:'skip'});
 if(a==='cdpick')return dispatch({t:'pick',j:+v})}
const CDFX={async pre(){return{}},async run(prev,ns){for(const e of ns.ev){
  if(e.t==='roll'){Snd.play('dice');await W(380)}
  else if(e.t==='prod'){Snd.play('redeem');await W(90)}
  else if(e.t==='build'){Snd.play('impact');await W(220)}
  else if(e.t==='card'){Snd.play('sel');await W(140)}
  else if(e.t==='draw'||e.t==='trade'){Snd.play('sel');await W(90)}
  else if(e.t==='raid'||e.t==='steal'){Snd.play('err');await W(260)}
  else if(e.t==='event'||e.t==='tok'){Snd.play('turn');await W(220)}}
  endFx(ns)}};
