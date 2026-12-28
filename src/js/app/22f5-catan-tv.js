/* ---- Catan sullo schermo comune (?tv=CODICE): la plancia 3D (22f4-catan-tavolo.js) con il HUD sopra ----
   La TV mostra solo informazioni pubbliche: punti, numero di carte in mano, sviluppi, cavalieri, strada più lunga; mai le carte. Le mani stanno sui telefoni.
   Se WebGL non c'è, la TV disegna la plancia 2D (SVG) al posto del tavolo 3D. */
const CTVP={setup:s=>s.setup&&s.setup.step==='v'?'posa una colonia':'posa una strada (o una nave)',roll:()=>'tira i dadi',main:()=>'costruisce e scambia',sbp:()=>'costruzione speciale',rb:()=>'posa le strade gratuite',
 robber:s=>'sposta il ladro'+(s.pirate!=null?' o il pirata':''),steal:()=>'sceglie a chi rubare una carta'};
function catanTVstato(s){if(s.over)return'<b>'+esc(s.names[s.over.win])+'</b> vince la partita';
 if(s.phase==='discard')return'Escono i sette: scartano '+Object.keys(s.disc||{}).map(i=>'<b>'+esc(s.names[i])+'</b>').join(', ');
 if(s.phase==='gold')return'Terra d’oro: scelgono '+Object.keys(s.gold||{}).map(i=>'<b>'+esc(s.names[i])+'</b>').join(', ');
 const f=CTVP[s.phase];return'<b>'+esc(s.names[s.cur])+'</b> '+(f?f(s):'gioca')}
function catanTVH(){const s=G,C=CATAN,url=TV.linkGioco(),cols=typeof CPC!=='undefined'?CPC:[];
 const fail=true;
 const dice=s.dice?`<div class="ctv-dice">${dieH(s.dice[0],{cls:'tv'})}${dieH(s.dice[1],{cls:'tv'})}<b>${s.dice[0]+s.dice[1]}</b></div>`:'<div class="ctv-dice off"></div>';
 const pls=s.names.map((n,i)=>{const lr=s.longest&&s.longest.p===i,ar=s.army&&s.army.p===i;
  return`<li class="${i===s.cur&&!s.over?'act':''}" style="--pc:${cols[i]||'#ccc'}"><i class="ctv-dot"></i><span class="ctv-n">${esc(n)}</span><b class="ctv-vp">${C.points(s,i,false)}<small>★</small></b>
   <span class="ctv-st"><span title="Carte in mano">${ic('borsa',20)}<b>${C.handOf?C.handOf(s,i):C.cardsOf(s,i)}</b></span>${s.dev[i].length?`<span title="Carte sviluppo">${ic('star',20)}<b>${s.dev[i].length}</b></span>`:''}${s.knights[i]?`<span title="Cavalieri giocati">${ic('pugnale',20)}<b>${s.knights[i]}</b></span>`:''}</span>
   ${lr||ar?`<span class="ctv-bd">${lr?'<em>Strada più lunga · '+C.roadLen(s,i)+'</em>':''}${ar?'<em>Esercito più grande</em>':''}</span>`:''}</li>`}).join('');
 const feed=s.log.slice(-3).reverse().map((t,i)=>`<li class="${i?'':'new'}">${esc(t)}</li>`).join('');
 const T_=s.trade;let tr='';
 if(T_&&s.phase==='main'){const nota=T_.acc.length?'Accettano: '+T_.acc.map(i=>'<b>'+esc(s.names[i])+'</b>').join(', '):s.names.some((n,i)=>cCtr(T_,i))?'':'Nessuno ha ancora risposto';
  tr=`<div class="ctv-trade"><div class="ctv-tt">${esc(s.names[T_.from])} propone${T_.to!=null?' a '+esc(s.names[T_.to]):''}</div><div class="ctv-tb">${cRes(T_.give)}<span>per</span>${cRes(T_.want)}</div>
   ${s.names.map((n,i)=>cCtr(T_,i)?`<div class="ctv-ctr" style="--pc:${cols[i]||'#ccc'}"><b>${esc(n)} rilancia</b><div class="ctv-tb">${cRes(T_.ctr[i].give)}<span>per</span>${cRes(T_.ctr[i].want)}</div></div>`:'').join('')}${nota?`<div class="ctv-ta">${nota}</div>`:''}</div>`}
 const end=s.over?`<div class="ctv-end"><div class="ctv-endbox"><div class="ctv-crown">${ic('corona',72)}</div><h2>Vince ${esc(s.names[s.over.win])}!</h2><p>${esc(s.over.reason||'')}</p><ul>${s.names.map((n,i)=>`<li class="${i===s.over.win?'w':''}"><span>${esc(n)}</span><b>${s.over.scores[i]}★</b></li>`).join('')}</ul></div></div>`:'';
 const xp=(s.xt||[]).map(k=>({mar:'Marinai',cek:'Città e Difensori',mb:'Carovane e Predoni',ep:'Rotte e Corsari'})[k]).filter(Boolean);
 const sc=s.scen&&CATAN.EXTS&&CATAN.EXTS.mar&&CATAN.EXTS.mar.SC[s.scen];
 return`<div class="ctv-root flat">
  <header class="ctv-top"><div><div class="ctv-logo">${GN('catan')}</div><div class="ctv-sub">${esc(xp.join(' · ')||'Gioco base')}${sc?' · '+esc(sc.nome):''} · si vince a ${s.vp}★</div></div>
   <div class="ctv-st8">${catanTVstato(s)}</div>${dice}</header>
  <div class="ctv-flat cwrap">${boardH(s,null)}</div>
  <aside class="ctv-pl"><ul>${pls}</ul>${s.n<6?tr:''}</aside>
  <footer class="ctv-foot"><ul class="ctv-feed">${feed}</ul>${s.n<6?'':tr}</footer>${end}</div>`}
