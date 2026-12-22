/* ================= ZUCCA MATTA (squadre, prove miste) ================= */
const ZPC=['#e8453c','#2f9bd8','#f2b81c','#3aa05a','#9a5fd0','#e8782a'];
const zcat=c=>ZUCCA.CATS[c];
const multiSq=s=>s.sq.length>nsqZ(s);
const nsqZ=s=>Math.max(...s.sq)+1;
/* segni delle prove (disegnati qui quelli che la Taverna non ha): mimo, disegno, traguardo */
const ZIC=[['<circle cx="12" cy="4.5" r="2.5"/><path d="M12 8v7M12 10 5 5M12 10l7-5M12 15l-4 7M12 15l4 7"/>'],['<path d="M4 20l1-5L16 4l4 4L9 19zM14 6l4 4"/>'],'chat','nota','libro'],ZJOL='star',ZTRG=['<path d="M6 22V3h13l-3 4.5 3 4.5H6"/>'];
const zSeg=(d,s)=>typeof d==='string'?ic(d,s):ic('',s).replace('></svg>','>'+d[0]+'</svg>');
const zTipo=p=>{const k=ZUCCA.sq(p);return k>=0?{n:zcat(k).n,c:zcat(k).c,i:ZIC[k]}:k===-1?{n:'Jolly',c:'#6b4a1d',i:ZJOL}:{n:'Traguardo',c:'#15120f',i:ZTRG}};
/* posto della casella p in una griglia a serpente di n colonne: riga, colonna e verso della freccia verso la prossima */
const zSerp=(p,n)=>{const r=Math.floor(p/n),j=p%n,ind=r%2===1;return{r:r+1,c:(ind?n-1-j:j)+1,v:p===ZUCCA.GOAL?'x':j===n-1?'g':ind?'s':'d'}};
/* tabellone: 5 colonne sul telefono (a…), 8 sul computer (b…); le due disposizioni stanno insieme e sceglie il CSS */
function zuccaBoardH(s){const at={},mos=ui.zmos;s.pos.forEach((p,i)=>{if(s.sq.indexOf(s.sq[i])===i){const q=mos&&mos.sq===s.sq[i]?mos.from:p;(at[q]=at[q]||[]).push(i)}});let o='';
 for(let p=0;p<ZUCCA.PATH;p++){const t=zTipo(p),a=zSerp(p,5),b=zSerp(p,8),l=at[p]||[];
  o+=`<div data-m="z${p}" class="zs a${a.v} b${b.v} ${ZUCCA.sq(p)===-1?'jol':ZUCCA.sq(p)===-2?'goal':''} ${p===s.pos[s.cur]&&!mos&&!s.over?'here':''}" style="--zc:${t.c};--ar:${a.r};--ac:${a.c};--br:${b.r};--bc:${b.c}" role="img" aria-label="Casella ${p+1}: ${t.n}${l.length?', '+l.map(i=>esc(ZUCCA.tn(s,i))).join(', '):''}">`
   +`<small>${p?p+1:'Via'}</small><span class="zi">${zSeg(t.i,24)}</span><b>${t.n}</b>${l.length?`<span class="zpd n${l.length}">${l.map(i=>`<u data-m="g${i}" class="${s.sq[i]===s.sq[s.cur]&&!s.over?'act':''}" style="background:${ZPC[s.sq[i]%6]}">${esc((s.names[i][0]||'?').toUpperCase())}</u>`).join('')}</span>`:''}</div>`}
 const leg=[...ZUCCA.CATS.map((k,i)=>[k.n,k.c,ZIC[i]]),['Jolly: scegli tu','#6b4a1d',ZJOL]];
 return`<div class="zleg">${leg.map(([n,c,i])=>`<span style="--zc:${c}"><i>${zSeg(i,14)}</i>${n}</span>`).join('')}</div><div class="zb" id="ztab">${o}</div>`}
/* cronometro della prova: vive solo sullo schermo di chi la fa; un minuto, si avvia e si ferma (Spazio) */
const ZT={k:'',acc:0,da:0,t:0,D:60,
 per(s){const k=s.gid+':'+s.evn;if(ZT.k!==k){ZT.ferma();ZT.k=k;ZT.acc=0}},
 va:()=>ZT.da>0,resta:()=>Math.max(0,ZT.D-ZT.acc-(ZT.da?(Date.now()-ZT.da)/1000:0)),
 ferma(){if(ZT.da)ZT.acc+=(Date.now()-ZT.da)/1000;ZT.da=0;clearInterval(ZT.t);ZT.t=0},
 avvia(){if(ZT.resta()<=0)return;ZT.da=Date.now();ZT.t=setInterval(ZT.batti,200)},
 batti(){if(!G||G.g!=='zucca'||ui.screen!=='game'||ZT.k!==G.gid+':'+G.evn)return ZT.ferma();const r=ZT.resta(),n=document.getElementById('ztn'),c=document.getElementById('ztc'),x=Math.ceil(r);
  if(n&&n.textContent!==String(x)){n.textContent=x;if(x<=5&&x>0)Snd.play('sel')}if(c)c.style.strokeDashoffset=ZT.off(r);const w=document.getElementById('ztime');if(w)w.classList.toggle('poco',r<=10);
  if(r<=0){ZT.ferma();ZT.acc=ZT.D;Snd.play('lose');render()}},
 off:r=>(326.7*(1-r/ZT.D)).toFixed(1),
 html(){const r=ZT.resta();return`<button class="zt ${ZT.va()?'va':''} ${r<=10?'poco':''}" id="ztime" data-a="ztempo" ${r<=0?'disabled':''} aria-label="${ZT.va()?'Ferma':'Avvia'} il tempo"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52"/><circle id="ztc" cx="60" cy="60" r="52" stroke-dasharray="326.7" style="stroke-dashoffset:${ZT.off(r)}"/></svg><b id="ztn">${Math.ceil(r)}</b><small>${r<=0?'tempo scaduto':ZT.va()?'ferma':ZT.acc?'riprendi':'avvia'}${r>0?tkH('Spazio'):''}</small></button>`}};
function zuccaH(){if(ui.tv)return zuccaTVH();const s=G,v=viewer(),cover=needCover(),mine=myTurn()&&!cover&&!s.over,ph=s.phase,c=s.card,cat=zcat(s.cat),seen=!cover&&v===s.cur,es=ui.zes;ZT.per(s);
 const posti=HUD.posti(s,i=>({c:ZPC[s.sq[i]%6],punti:s.pos[i]+1,sotto:multiSq(s)?'squadra '+(s.sq[i]+1):`casella su ${ZUCCA.PATH}`}));
 const io=v>=0&&!cover&&multiSq(s)?[`Squadra: <b style="color:${ZPC[s.sq[v]%6]}">${esc(ZUCCA.tn(s,v))}</b>`]:[];
 const chi=multiSq(s)?`${esc(s.names[s.cur])} per la squadra ${esc(ZUCCA.tn(s,s.cur))}`:esc(s.names[s.cur]);
 const carta=(k,t,d)=>`<div class="zcard" style="--zc:${k.c}"><i>${zSeg(k.i,30)}</i><span><b>${t}</b>${d}</span></div>`,qui={c:cat.c,i:ZIC[s.cat]};
 let sopra='',scheda='',azioni='',cosa='',aiuto='';
 const scelte=a=>`<div class="qpick">${ZUCCA.CATS.map((k,i)=>`<button class="b qdir" style="--qc:${k.c}" data-a="${a}" data-v="${i}" data-k="${i+1}"><i>${zSeg(ZIC[i],18)}</i><span>${k.n}</span></button>`).join('')}</div>`;
 if(es)sopra=qDomandaH({cat:'Cultura',ico:'libro',col:zcat(4).c,chi:`Risponde ${esc(s.names[es.p])}`,t:es.c.t,o:es.c.o,a:es.c.a,es,mia:false,az:'zans',finale:es.f});
 else if(s.over||ui.anim);
 else if(ph==='draw'){scheda=carta(qui,cat.n+(s.final?' · prova finale':''),cat.d);
  if(mine){cosa='Prendi il telefono e pesca la carta.';aiuto='Solo chi fa la prova guarda lo schermo: gli altri devono indovinare. Il minuto parte quando tocchi il cronometro.';azioni='<button class="b play" data-a="zdraw">Pesca la carta</button>'}else cosa=`sta per fare una prova: ${cat.n}`}
 else if(ph==='play'&&c&&c.o&&!cover){sopra=qDomandaH({cat:cat.n,ico:'libro',col:cat.c,chi:mine?'Rispondi tu':`Risponde ${chi}`,t:c.t,o:c.o,a:c.a,mia:mine,az:'zans',finale:s.final});cosa=mine?'Scegli la risposta giusta.':'risponde alla domanda'}
 else if(ph==='play'&&seen&&c){const va=ZT.va(),pronto=!va&&!ZT.acc;cosa=pronto?'Leggi la carta, poi avvia il tempo.':ZT.resta()<=0?'Tempo scaduto: com’è andata?':'Fate indovinare alla squadra.';
  sopra=`<div class="qz-ov"><div class="qz-card zprova" style="--qc:${cat.c}"><div class="qz-cat">${zSeg(ZIC[s.cat],26)}<b>${cat.n}</b>${s.final?'<em>Finale</em>':''}</div><p class="qz-chi">${esc(cat.d)}</p><p class="qz-t">${esc(c.t)}</p>${ZT.html()}
   ${mine?`<div class="zbt">${pronto?`<button class="b play" data-a="ztempo" data-conferma>Avvia il tempo</button>`:''}<button class="b" data-a="zres" data-v="0">Non riuscita</button><button class="b ${pronto?'':'play'}" data-a="zres" data-v="1" ${pronto?'':'data-conferma'}>Indovinato!</button></div>`:''}</div></div>`}
 else if(ph==='play'){scheda=carta(qui,cat.n+(s.final?' · prova finale':''),`${chi} sta facendo la prova…`);cosa='sta facendo la prova'}
 else if(ph==='choose'){scheda=carta({c:'#6b4a1d',i:ZJOL},'Jolly',`${chi} sceglie la prova.`);cosa=mine?'Scegli la prova.':'sceglie la prova';if(mine)azioni=scelte('zchoose')}
 else if(ph==='pick'){scheda=carta({c:'#15120f',i:ZTRG},'Traguardo',`${esc(ZUCCA.tn(s,s.who))}: la prova finale la scelgono gli avversari.`);cosa=mine?'Scegli la prova finale.':'sceglie la prova finale';if(mine)azioni=scelte('zpick')}
 const fine=s.over&&!ui.anim?`<div class="modal late" style="--late:${(.6*SP).toFixed(2)}s"><div class="box endbox win"><div class="crown">${ic('corona',48)}</div><h2>Vince ${esc(ZUCCA.tn(s,s.over.win))}!</h2><div class="col"><button class="b play" data-a="rematch">Rivincita</button><button class="b disc" data-a="tolobby">Torna alla stanza</button></div></div></div>`:'';
 return HUD.html({titolo:GN('zucca'),fatti:[s.final?'<b class="h2-mod">Prova finale</b>':'Prova riuscita: tiri il dado e avanzi',...io],posti,tavolo:zuccaBoardH(s)+sopra,scheda,stato:HUD.stato(s,aiuto,cosa),azioni,mano:cover?coverH(s.cur):'',fine})}
function zuccaClick(a,v){
 if(a==='ztempo'){if(!(G.phase==='play'&&viewer()===G.cur&&!needCover()))return;ZT.va()?ZT.ferma():ZT.avvia();Snd.play('sel');return render()}
 if(!myTurn())return;
 if(a==='zdraw')return dispatch({t:'draw'});
 if(a==='zres'){ZT.ferma();return dispatch({t:'result',ok:v==='1'})}
 if(a==='zans')return dispatch({t:'answer',k:+v});
 if(a==='zchoose')return dispatch({t:'choose',cat:+v});
 if(a==='zpick')return dispatch({t:'pick',cat:+v})}
/* Spazio avvia e ferma il cronometro */
tastiDi('zucca',k=>k===' '&&G.phase==='play'&&G.card&&!G.card.o&&myTurn()&&!needCover()?(zuccaClick('ztempo'),true):false);
/* la pedina cammina da sé (camminaPedina): qui si segna soltanto la casella d'arrivo */
MOSSE.zucca={segna:e=>e.t==='move'?mS('z'+e.to):null};
const ZUFX={async pre(prev,ns){const m=ns.ev.find(e=>e.t==='move'),r=ns.ev.find(e=>e.t==='result'),c=prev.card;ui.zmos=m?{sq:ns.sq[m.p],from:m.from}:null;
  ui.zes=r&&r.k!=null&&c&&c.o?{p:r.p,c,k:r.k,ok:r.ok,f:prev.final,txt:r.ok?(ns.over?'Giusto: partita vinta!':'Giusto! Si avanza'):`Sbagliato: era «${esc(c.o[c.a])}»`}:null;return{}},
 async run(prev,ns){const via=k=>{if(ui[k]){ui[k]=null;render()}};
 try{for(const e of ns.ev){
  if(e.t==='draw'){Snd.play('draw');await W(200)}
  else if(e.t==='result'){Snd.play(e.ok?'redeem':'err');if(ui.zes&&!ui.tv)await W(1700);else{if(!ui.tv)banner(e.ok?'INDOVINATO!':'NON RIUSCITA',ns.names[e.p]);await W(e.ok?700:300)}via('zes')}
  else if(e.t==='roll')await tiraDado(e.d,'#ztab');
  else if(e.t==='move'){const g=ns.sq.indexOf(ns.sq[e.p]);await camminaPedina(`#app [data-m="g${g}"]`,Array.from({length:e.to-e.from+1},(_,i)=>`#app [data-m="z${e.from+i}"]`));via('zmos')}
  else if(e.t==='final'){Snd.play('whoosh');if(!ui.tv)banner('TRAGUARDO!','Ora la prova finale');await W(300)}}}
 finally{via('zes');via('zmos')}
 endFx(ns)}};
