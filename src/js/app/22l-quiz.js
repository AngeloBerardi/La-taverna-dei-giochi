/* ================= QUIZ DELLA TAVERNA (tabellone a ruota, percorso circolare a domande) ================= */
const QPC=['#e8453c','#2f9bd8','#f2b81c','#3aa05a','#9a5fd0','#e8782a'];
const QIC=['globo','corona','libro','pozione','nota','coppa'];
const qcol=c=>DOMANDE.CATS[c].c,qnome=c=>DOMANDE.CATS[c].n;
/* geometria: raggi e angoli in unità del disegno (centro 0,0; raggio 210), angolo 0 in alto, in senso orario */
const qXY=(r,g)=>{const a=(g-90)*Math.PI/180;return[r*Math.cos(a),r*Math.sin(a)]},qN=x=>+x.toFixed(1);
const qSett=(r0,r1,g0,g1)=>{const p=(r,g)=>qXY(r,g).map(qN).join(' '),l=g1-g0>180?1:0;return`M${p(r1,g0)}A${r1} ${r1} 0 ${l} 1 ${p(r1,g1)}L${p(r0,g1)}A${r0} ${r0} 0 ${l} 0 ${p(r0,g0)}z`};
const qIco=(n,x,y,s,c)=>ic(n,s).replace('<svg ',`<svg x="${qN(x-s/2)}" y="${qN(y-s/2)}" color="${c}" `);
/* pedina: una ruota del colore del giocatore con i sei spicchi, pieni quelli conquistati */
const qRuota=(m,col,x=0,y=0,r=16)=>`<circle cx="${qN(x)}" cy="${qN(y)}" r="${r}" fill="${col}" stroke="#fff" stroke-width="${r/9}"/><g transform="translate(${qN(x)} ${qN(y)}) scale(${(r*.74/16).toFixed(3)})">${DOMANDE.CATS.map((c,k)=>`<path d="${qSett(0,16,k*60-30,k*60+30).replace(/A0 0[^z]*z/,'z')}" fill="${m&(1<<k)?c.c:'#17120e'}" stroke="${m&(1<<k)?'#fff':'#5c4c3b'}" stroke-width="1.6"/>`).join('')}</g>`;
const qPed=(s,i,px)=>`<svg class="qped" viewBox="-18 -18 36 36" width="${px}" height="${px}" aria-hidden="true">${qRuota(s.wedge[i],QPC[i%6])}</svg>`;
function quizBoardH(s){const mia=myTurn(),dst=s.phase==='move'&&mia?QUIZ.dests(s):[],passo=360/QUIZ.SQ,scegli=s.phase==='pick'&&mia,mos=ui.qmos;
 let o=`<circle r="209" fill="#2a1a0e" stroke="#c9a24a" stroke-width="2"/>`;
 /* sei spicchi interni: la legenda delle categorie, ognuno punta alla sua casella-spicchio */
 DOMANDE.CATS.forEach((c,k)=>{const g=k*60,[x,y]=qXY(103,g),nome=c.n.split(' ')[0];
  o+=`<g ${scegli?`data-a="qpick" data-v="${k}" class="qd" aria-label="${c.n}"`:''}><path d="${qSett(54,148,g-28.6,g+28.6)}" fill="${c.c}" fill-opacity="${scegli?1:.78}" stroke="#17100a" stroke-width="2"/>${scegli?`<path d="${qSett(54,148,g-28.6,g+28.6)}" class="qpulse"/>`:''}${qIco(QIC[k],x,y-11,30,'#fff')}<text x="${qN(x)}" y="${qN(y+20)}" class="qt">${nome}</text></g>`});
 for(let p=0;p<QUIZ.SQ;p++){const k=QUIZ.sq(p),g=p*passo,h=k.h!=null,d=dst.find(z=>z.to===p),r0=h?146:156,a=[r0,205,g-passo/2+.35,g+passo/2-.35],[x,y]=qXY(181,g),cat=h?k.h:k.c;
  o+=`<g data-m="q${p}" ${d?`data-a="qmove" data-v="${d.dir}" class="qd" aria-label="${d.dir>0?'Avanti':'Indietro'}: ${k.r?'Rilancia':qnome(cat)}"`:''}><path d="${qSett(...a)}" fill="${k.r?'#f3e3c0':qcol(cat)}" stroke="${h?'#ffe27a':'#17100a'}" stroke-width="${h?3:1.5}"/>`
   +(k.r?qIco('dado',x,y,20,'#3a2410'):h?`${qIco(QIC[cat],...qXY(187,g),20,'#fff')}${qIco('star',...qXY(163,g),13,'#ffe27a')}`:qIco(QIC[cat],x,y,15,'#ffffffcc'))
   +(d?`<path d="${qSett(...a)}" class="qpulse"/>`:'')+`</g>`}
 o+=`<circle r="52" fill="#3a2410" stroke="#c9a24a" stroke-width="4"/>`;
 /* pedine: più pedine sulla stessa casella si affiancano; chi fa la domanda finale sta al centro */
 const at={};s.pos.forEach((p,i)=>{const q=mos&&mos.p===i?mos.from:p;if(s.who===i&&(s.phase==='pick'||s.final||s.q&&s.q.final))return;(at[q]=at[q]||[]).push(i)});
 const ped=(i,x,y,r)=>`<g data-m="g${i}" class="qtok ${i===s.cur&&!s.over?'act':''}">${qRuota(s.wedge[i],QPC[i%6],x,y,r)}</g>`;
 for(const p in at){const l=at[p],righe=Math.ceil(l.length/2);l.forEach((i,j)=>{const[x,y]=qXY(181+(l.length>1?(j%2?-12.5:12.5):0),p*passo+(Math.floor(j/2)-(righe-1)/2)*8);o+=ped(i,x,y,l.length>1?12.5:17)})}
 const cen=s.who>=0&&(s.phase==='pick'||s.q&&s.q.final);if(cen)o+=ped(s.who,0,0,34);
 const dado=cen?'':s.phase==='roll'?(mia?`<button class="qtira" data-a="qroll" aria-label="Tira il dado">${ic('dado',34)}</button>`:ic('dado',34)):s.roll?dieH(s.roll):ic('star',34);
 return`<div class="qwrap" data-misura="griglia:1:1"><div class="qruota"><svg class="qb" viewBox="-210 -210 420 420" role="group" aria-label="Tabellone">${o}</svg><div class="qmid" id="qdado">${dado}</div></div></div>`}
/* la domanda prende la scena: pannello sopra il tabellone. es = {k, ok}: risposta appena data, con l'esito */
function qDomandaH({cat,ico,col,chi,t,o,a,es,mia,az,finale}){return`<div class="qz-ov"><div class="qz-card" style="--qc:${col}"><div class="qz-cat">${ic(ico,26)}<b>${cat}</b>${finale?'<em>Finale</em>':''}</div><p class="qz-chi">${chi}</p><p class="qz-t">${esc(t)}</p>
 <div class="qans">${o.map((x,k)=>{const c=!es?'':k===a?'si':k===es.k?'no':'spento';return`<button class="qz-r ${c}" ${mia&&!es?`data-a="${az}" data-v="${k}" data-k="${k+1}"`:'disabled'}><i>${c==='si'?ic('spunta',20):c==='no'?ic('x',20):k+1}</i><span>${esc(x)}</span></button>`}).join('')}</div>
 ${es?`<p class="qz-es ${es.ok?'si':'no'}" role="status">${es.txt}</p>`:''}</div></div>`}
function quizH(){if(ui.tv)return quizTVH();const s=G,mine=myTurn()&&!s.over,ph=s.phase,es=ui.qes,q=es?es.q:ui.qmos?null:ph==='ask'?s.q:null,chi=es?es.p:s.cur;
 const posti=HUD.posti(s,i=>({c:QPC[i%6],punti:qPed(s,i,34),sotto:`<u>${QUIZ.wedges(s,i)}</u> su 6`}));
 const dom=q?qDomandaH({cat:qnome(q.cat),ico:QIC[q.cat],col:qcol(q.cat),chi:mine&&!es?'Rispondi tu':`Risponde ${esc(s.names[chi])}`,t:q.t,o:q.o,a:q.a,es,mia:mine,az:'qans',finale:q.final}):'';
 let azioni='',cosa='';
 if(mine&&ph==='roll'){cosa='Tira il dado.';azioni=`<button class="b play" data-a="qroll">${ic('dado',20)} Tira il dado${tkH('R')}</button>`}
 else if(mine&&ph==='move'){cosa=`Hai fatto ${s.roll}: scegli da che parte andare.`;
  azioni=QUIZ.dests(s).sort((a,b)=>a.dir-b.dir).map((d,j)=>{const k=QUIZ.sq(d.to),c=k.h!=null?k.h:k.c;return`<button class="b qdir" style="--qc:${k.r?'#f3e3c0':qcol(c)}" data-a="qmove" data-v="${d.dir}" data-k="${j+1}"><i>${ic(k.r?'dado':QIC[c],20)}</i><span><small>${d.dir>0?'Avanti ↻':'↺ Indietro'}</small>${k.r?'Rilancia':(k.h!=null?'★ ':'')+qnome(c).split(' ')[0]}</span></button>`}).join('')}
 else if(mine&&ph==='ask')cosa='Scegli la risposta giusta.';
 else if(mine&&ph==='pick'){cosa=`Scegli la categoria della domanda finale per ${esc(s.names[s.who])}.`;azioni=`<div class="qpick">${DOMANDE.CATS.map((c,k)=>`<button class="b qdir" style="--qc:${c.c}" data-a="qpick" data-v="${k}" data-k="${k+1}"><i>${ic(QIC[k],18)}</i><span>${c.n.split(' ')[0]}</span></button>`).join('')}</div>`}
 else if(!s.over)cosa={roll:'sta per tirare il dado',move:`ha fatto ${s.roll} e sceglie dove andare`,ask:'risponde alla domanda',pick:'sceglie la categoria finale'}[ph]||'';
 const fine=s.over&&!ui.anim?`<div class="modal late" style="--late:${(.6*SP).toFixed(2)}s"><div class="box endbox win"><div class="crown">${ic('corona',48)}</div><h2>Vince ${esc(s.names[s.over.win])}!</h2><div class="scores">${s.names.map((n,i)=>`<div class="${i===s.over.win?'w':''}"><span>${esc(n)}</span>${qPed(s,i,38)}<b>${s.over.scores[i]}</b><small>spicchi</small></div>`).join('')}</div><div class="col"><button class="b play" data-a="rematch">Rivincita</button><button class="b disc" data-a="tolobby">Torna alla stanza</button></div></div></div>`:'';
 return HUD.html({titolo:GN('quiz'),fatti:[ph==='pick'||s.q&&s.q.final?'<b class="h2-mod">Domanda finale</b>':'Sei spicchi, poi la domanda finale'],posti,tavolo:quizBoardH(s)+dom,
  stato:HUD.stato(s,mine&&ph==='move'?'Le caselle con la stella danno lo spicchio della categoria; il dado fa tirare ancora.':'',cosa),azioni,fine})}
function quizClick(a,v){if(!myTurn())return;
 if(a==='qroll')return dispatch({t:'roll'});
 if(a==='qmove')return dispatch({t:'move',dir:+v});
 if(a==='qans')return dispatch({t:'answer',k:+v});
 if(a==='qpick')return dispatch({t:'pick',cat:+v})}
/* R tira il dado quando si può; altrimenti resta «regole». 1–4 rispondono (data-k) */
tastiDi('quiz',k=>k==='r'&&G.phase==='roll'&&myTurn()?(quizClick('qroll'),true):false);
/* la pedina cammina da sé (camminaPedina): qui si segna soltanto la casella d'arrivo */
MOSSE.quiz={segna:e=>e.t==='move'?mS('q'+e.to):null};
const QZFX={async pre(prev,ns){const m=ns.ev.find(e=>e.t==='move'),r=ns.ev.find(e=>e.t==='answer');ui.qmos=m?{p:m.p,from:m.from}:null;
  ui.qes=r&&prev.q?{p:r.p,q:prev.q,k:r.k,ok:r.ok,txt:r.ok?(ns.over?'Giusto: partita vinta!':ns.ev.some(e=>e.t==='wedge')?'Giusto! Spicchio conquistato':'Giusto! Si tira ancora'):`Sbagliato: era «${esc(prev.q.o[r.a])}»`}:null;return{}},
 async run(prev,ns){const via=k=>{if(ui[k]){ui[k]=null;render()}};
 try{for(const e of ns.ev){
  if(e.t==='roll')await tiraDado(e.d,'#qdado');
  else if(e.t==='move'){const n=((e.to-e.from)*e.dir+QUIZ.SQ)%QUIZ.SQ;await camminaPedina(`#app [data-m="g${e.p}"]`,Array.from({length:n+1},(_,i)=>`#app [data-m="q${(e.from+e.dir*i+QUIZ.SQ)%QUIZ.SQ}"]`));via('qmos')}
  else if(e.t==='answer'){Snd.play(e.ok?'redeem':'err');await W(ui.tv?350:1700);via('qes')}
  else if(e.t==='wedge'){Snd.play('redeem');if(!ui.tv){flt('#av'+e.p,'+1 spicchio','gold');bump('#av'+e.p,'bump')}await W(300)}
  else if(e.t==='final'){Snd.play('whoosh');if(!ui.tv)banner('DOMANDA FINALE',ns.names[e.p]+' ha tutti gli spicchi');await W(300)}}}
 finally{via('qmos');via('qes')}
 endFx(ns)}};
