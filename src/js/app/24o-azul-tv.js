/* ---- Azulejos sullo schermo comune (?tv=CODICE) ----
   Le stesse piastrelle del telefono, grandi: le fabbriche in cerchio col centro in mezzo, le plance di tutti ai due lati (quella di turno illuminata),
   a destra posti e cronaca. Tutto è pubblico, quindi si vede tutto. Gli id sono quelli del telefono: voli e fine round (16-azul.js) funzionano anche qui.
   Solo grafica: legge lo stato. */
LP.reg=LP.reg||{};LP.reg.azul={hide(){}};
function azulTVH(){const s=azS(G),fase=s!==G,nm=i=>esc(s.names[i]),o=G.over&&!ui.anim?G.over:null;document.documentElement.dataset.tv3='1';
 const state=fase?`<b>${s.over?'Fine della partita':'Fine del round'}</b>${s.dice?' · '+s.dice:''}`:o?(o.winners.length>1?'Pareggio in testa':'<b>'+nm(o.win)+'</b> vince la partita'):s.phase==='tile'?'<b>'+nm(s.cur)+'</b> posa le piastrelle sul muro':'Tocca a <b>'+nm(s.cur)+'</b>: sceglie una fabbrica o il centro';
 const compl=b=>[b.wall.filter(r=>r.every(x=>x>=0)).length,[0,1,2,3,4].filter(k=>b.wall.every(r=>r[k]>=0)).length];
 const pls=s.names.map((n,i)=>{const b=s.boards[i],[r,c]=compl(b),st=AZUL.stima(s,i).punti;return`<li class="${i===s.cur&&!o&&!fase?'act':''}" style="--pc:${VPC[i]}"><i class="tv3-dot"></i><span class="tv3-n">${esc(n)}</span><b class="tv3-vp" data-azp="${i}">${b.score}</b>
  <span class="tv3-st"><span>Righe <b>${r}</b></span><span>Colonne <b>${c}</b></span>${o||fase?'':`<span>Round <b>${azSegno(st)}</b></span>`}</span></li>`}).join('');
 /* due giocatori: uno per lato; tre: due a sinistra e uno a destra; quattro: ai quattro angoli */
 const lati=s.n===2?[[0],[1]]:s.n===3?[[0,1],[2]]:[[0,1],[3,2]],lato=l=>`<div class="atv-l">${l.map(i=>azBoard(s,i)).join('')}</div>`;
 const mid=`<div class="atv-m n${s.n}${fase?' fase':''}">${lato(lati[0])}${azMercato(s,false)}${lato(lati[1])}</div>`;
 let end='';if(o){const R0=s.res||[];end=LP.endH(o.winners.length===1,o.winners.length>1?'Pareggio tra '+o.winners.map(i=>nm(i)).join(' e '):'Vince '+nm(o.win)+'!','Si contano righe, colonne e colori completi',
  `<ul>${s.names.map((n,i)=>`<li class="${o.winners.includes(i)?'w':''}"><span>${esc(n)}</span><small>${R0[i]?R0[i].rows+'×2 · '+R0[i].cols+'×7 · '+R0[i].colors+'×10':''}</small><b>${o.scores[i]}</b></li>`).join('')}</ul>`)}
 return LP.shell({cls:'atv n'+s.n,logo:GN('azul'),sub:'Round '+s.round+' · sacchetto '+s.bag.length+(s.grey?' · muro libero':''),state,mid,right:`<ul class="tv3-pl">${pls}</ul>${LP.feedH(s)}`,foot:'',end})}
