/* ================= ARMONIE (vista) =================
   Scheletro comune (HUD.html): posti con mini-plancia, plancia che prende l'altezza libera, vassoio (il centro o i dischi presi), stato, conferma.
   Telefono: le carte stanno in linguette col contenuto subito sotto; le regole dei punti in un foglio. Computer: centro e animali in alto, carte del
   paesaggio accanto alla plancia. Ogni scelta (spazio del centro, disco, cubetto) si vede in anteprima e si conferma. Disegni in 22r-accordi.js. */
function acLive(s){try{return ACC.score(s)}catch(e){return s.names.map(()=>({tot:0}))}}
function acReset(){ui.acj=null;ui.acp=null;ui.acs=null;ui.ack=null;ui.acq=null;ui.actk=null}
const AC_VOCI=[['tree','Alberi','v'],['mount','Monti','g'],['field','Campi','y'],['house','Case','r'],['water','Acqua','b'],['anim','Animali','a'],['fol','Folletti','w'],['rif','Rifugi','f'],['spi','Custode','s']];
/* schema a parole: "cubetto su albero alto 3, con monte alto 2 e campo accanto" */
function acPatWords(id){const c=ACC.CARDS[id],[t,...o]=c.pat.map(x=>ANEED[x[2]]);return'Cubetto su '+t+(o.length?', con '+o.join(o.length>2?', ':' e ').replace(/, ([^,]*)$/,' e $1')+' come nel disegno':'')}
/* anteprima della posa: punti guadagnati e carte che diventano completabili */
function acPreview(s,me,j,k){const r=ACC.act(s,{t:'put',j,k});if(r.err)return null;const a=ACC.scoreP(s,me),b=ACC.scoreP(r.s,me),d=b.tot-a.tot;
 const why=AC_VOCI.filter(v=>b[v[0]]!==a[v[0]]).map(v=>v[1]+' '+(b[v[0]]-a[v[0]]>0?'+':'')+(b[v[0]]-a[v[0]]));
 const pb=s.pl[me],ready=pb.hand.concat(pb.spirit&&!pb.spirit.n?[pb.spirit]:[]).filter(h=>ACC.cubeSpots(r.s,me,h.id).length>ACC.cubeSpots(s,me,h.id).length).map(h=>ACC.CARDS[h.id].nm);
 return{k,c:s.hold[j],d,why,ready}}
/* caselle dove posso mettere un cubetto, con le carte che ci stanno */
function acCubeMap(s,me){const b=s.pl[me],m=new Map(),add=(k,x)=>{if(!m.has(k))m.set(k,[]);m.get(k).push(x)};
 b.hand.forEach((h,i)=>ACC.cubeSpots(s,me,h.id).forEach(k=>add(k,{c:i,id:h.id,k:ACC.CARDS[h.id].k})));
 if(b.spirit&&!b.spirit.n)ACC.cubeSpots(s,me,b.spirit.id).forEach(k=>add(k,{c:'spirit',id:b.spirit.id,k:'s'}));return m}
/* foglio dal basso: carta ingrandita con spiegazione e comandi */
function acSheetH(s,me,own){const x=ui.acs;if(!x)return'';const b=s.pl[me];let id,n=0,btn='',st='';
 if(x.w==='d'){id=s.disp[x.i];const full=ACC.held(b)>=4;btn=own?`<button class="b play" data-a="actakec" ${!s.tookCard&&!s.swapped&&!full?'':'disabled'}>Prendi la carta</button>${s.n===1&&!s.tookCard&&!s.swapped?'<button class="b" data-a="acswap">Scarta dalla fila</button>':''}`:'';
  st=!own?'':s.tookCard?'Hai già preso una carta in questo turno.':s.swapped?'Hai scartato una carta: ne prendi dal prossimo turno.':full?'Hai già 4 carte da completare.':''}
 else if(x.w==='r'){id=s.rdisp[x.i];const full=ACC.held(b)>=4;btn=own?`<button class="b play" data-a="actaker" ${!s.tookRif&&!full?'':'disabled'}>Progetta il rifugio</button>`:'';}
 else{const vb=s.pl[x.p],h=x.i==='spirit'?vb.spirit:x.i==='rif'?null:vb.hand[x.i];id=x.id||(h&&h.id);n=h?h.n:0;
  if(own&&x.p===me&&h){const C=ACC.CARDS[id],k=ACC.cubeSpots(s,me,id).length;st=k?`Lo schema è pronto in ${k} ${k>1?'caselle':'casella'}: tocca il segnalino ambra sulla plancia.`:'Lo schema non è ancora sulla plancia.';
   if(C.k==='a'&&C.pts.length-h.n===1)b.rifOk.forEach((f,fi)=>{if(ACC.CARDS[f.id].cols.includes(ACC.topC(C.pat[0][2])))btn+=`<button class="b" data-a="acrifc" data-v="${x.i}:${fi}">Ultimo cubetto su ${esc(ACC.CARDS[f.id].nm)}</button>`})}}
 if(!id)return'';const C=ACC.CARDS[id];
 let txt=C.k==='f'?`Pila di 4: ${C.st.split('').map(c=>ACC.CN[c]).join(', ')} dal basso. Normalmente vietata, con questo rifugio se ne può fare una. Completo: 3 punti per ogni casella vicina con in cima ${ACC.CN[C.cols[0]]} o ${ACC.CN[C.cols[1]]}, e accoglie l’ultimo cubetto di un animale di quel colore.`
  :C.k==='s'?`${esc(C.txt)}. Vale solo se metti il suo cubetto: ${acPatWords(id).toLowerCase()}.`
  :C.k==='w'?`${acPatWords(id)}. Due cubetti; ognuno vale 5 se sta con un cubetto animale o del Custode, 2 da solo.`
  :`${acPatWords(id)}. Lo puoi girare ma non specchiare, altezze esatte. Vale l’ultimo numero scoperto: ${C.pts.join(' → ')}.`;
 return`<div class="ac-sheet" role="dialog" aria-label="${esc(C.nm)}"><div class="ac-sbox"><div class="ac-big">${acCardH(id,n,{})}</div><div class="ac-sinfo"><h3>${esc(C.nm)}</h3><p>${txt}</p>${st?`<p class="ac-st">${st}</p>`:''}<div class="col">${btn}<button class="b" data-annulla data-a="acsx">Chiudi</button></div></div></div></div>`}
/* scelta della carta quando più carte possono mettere il cubetto nella stessa casella */
function acPickH(s,me){if(!ui.ack)return'';const L=acCubeMap(s,me).get(ui.ack)||[];if(!L.length)return'';
 return`<div class="ac-sheet"><div class="ac-sbox ac-pick"><h3>Quale cubetto?</h3><div class="ac-row">${L.map(x=>acCardH(x.id,0,{a:'accube',v:ui.ack+'|'+x.c})).join('')}</div><button class="b" data-annulla data-a="acsx">Annulla</button></div></div>`}
/* icona di una voce di punteggio: disco colorato, cubetto o rifugio */
const acIco=k=>k==='a'||k==='w'||k==='s'?`<svg viewBox="-9 -10 18 20" width="14" height="14" aria-hidden="true">${acCube(0,0,7,k)}</svg>`:k==='f'?'<i class="ac-rico"></i>':`<svg viewBox="0 0 20 16" width="18" height="14" aria-hidden="true">${acDisc(k,10,7,9)}</svg>`;
/* centro: uno spazio per ogni gruppo di 3 dischi; live = si può scegliere adesso */
const AC_INC=[[96,52],[64,98],[128,98]]; /* dove stanno le tre incavature del vassoio (192x176) */
function acSlotSVG(sl){return`<svg viewBox="0 0 192 176" aria-hidden="true">${acImg('vassoio',0,0,192,176)}${sl?sl.map((c,j)=>acDisc(c,AC_INC[j][0],AC_INC[j][1]-7,36)).join(''):''}</svg>`}
function acCentreH(s,live){return`<div class="ac-centre" style="--n:${s.slots.length}">${s.slots.map((sl,i)=>`<button data-m="sl${i}" class="ac-slot${sl?'':' empty'}${live&&sl?' go':''}${live&&ui.actk===i?' sel':''}" ${sl&&live?`data-a="acslot" data-v="${i}" data-k="${i+1}"`:'disabled'} aria-label="${sl?(live?'Prendi ':'Spazio con ')+sl.map(c=>ACC.CN[c]).join(', '):'Spazio vuoto'}">${acSlotSVG(sl)}</button>`).join('')}</div>`}
/* registro che racconta: un blocco per turno, col nome a colori e i dischi presi come dischi; il più recente in alto */
function acLogH(s){const inv={};for(const c in ACC.CN)inv[ACC.CN[c]]=c;const nms=s.names.map((n,i)=>[n,i]).sort((a,b)=>b[0].length-a[0].length),B=[];let cur=null,t=0;
 (s.log||[]).forEach(l=>{
  if(/^Il paesaggio è completo/.test(l)){B.push({end:1,L:[{t:l}]});cur=null;return}
  const m=nms.find(x=>l.startsWith(x[0]+' '));
  if(!m){if(cur)cur.L.push({t:l});else B.push({sys:1,L:[{t:l}]});return}
  const p=m[1],r=l.slice(m[0].length+1),tk=/^prende (acqua|roccia|tronco|chioma|campo|tetto)/.test(r);
  if(!cur||cur.p!==p||tk&&cur.tk){cur={p,tk:false,L:[],n:++t};B.push(cur)}
  if(tk){cur.tk=true;cur.L.push({d:r.slice(7).split(', ').map(w=>inv[w]).filter(Boolean)})}else cur.L.push({t:r})});
 const cap=x=>x.charAt(0).toUpperCase()+x.slice(1);
 return B.map(b=>b.p==null?`<div class="ac-lb ${b.end?'fin':'sys'}">${esc(b.L[0].t)}</div>`
  :`<div class="ac-lb" style="--pc:${APC[b.p]}"><div class="ac-lh"><b>${esc(s.names[b.p])}</b><small>giro ${Math.floor((b.n-1)/s.n)+1}</small></div>${b.L.map(x=>x.d?`<div class="ac-ll tk">Prende ${x.d.map(c=>`<span class="ac-ld">${acIco(c)}${ACC.CN[c]}</span>`).join('')}</div>`:`<div class="ac-ll">${esc(cap(x.t))}</div>`).join('')}</div>`).reverse().join('')||'<small class="muted">Ancora niente.</small>'}
const acVoci=s=>AC_VOCI.filter(v=>v[0]==='fol'?s.cfg.fol:v[0]==='rif'?s.cfg.rif:v[0]==='spi'?s.cfg.spi:true);
/* punti previsti dal cubetto: provati sul motore */
function acCubePrev(s,me,q){const r=ACC.act(s,{t:'cube',c:q.c,k:q.k});return r.err?null:ACC.scoreP(r.s,me).tot-ACC.scoreP(s,me).tot}
function accordiH(){acPrecarica();if(ui.tv)return accordiTVH();const s=G,mine=myTurn(),me=s.cur,L=local(),b=s.pl[me];
 const view=ui.acv!=null&&ui.acv<s.n?ui.acv:(mine?me:(L.length?L[0]:me)),own=mine&&view===me,sc=acLive(s),vb=s.pl[view],voci=acVoci(s);
 if(!own){ui.acp=null;ui.acq=null;ui.actk=null}
 if(own&&s.hold.length&&(ui.acj==null||ui.acj>=s.hold.length))ui.acj=0;
 const pt=i=>s.over?s.over.scores[i]:sc[i].tot||0,compl=i=>s.pl[i].done.length+s.pl[i].rifOk.length;
 const pl=HUD.posti(s,i=>({c:APC[i],punti:pt(i),tocco:['acview',i],sotto:acMiniSVG(s,i)+`<span class="ac-ris">${voci.filter(v=>sc[i][v[0]]).map(v=>`<i title="${v[1]}">${acIco(v[2])}<u>${sc[i][v[0]]}</u></i>`).join('')}${compl(i)?`<i>${compl(i)} ${compl(i)===1?'carta completa':'carte complete'}</i>`:''}</span>`}));
 /* bersagli sulla plancia, anteprime */
 let tgt=new Set(),cub=new Map();if(own&&s.hold[ui.acj]){const c=s.hold[ui.acj];for(const k in b.cells)if(ACC.canPut(s,me,k,c))tgt.add(k)}
 if(own)cub=acCubeMap(s,me);
 const prev=own&&ui.acp&&s.hold[ui.acj]?ui.acp:null,q=own&&!prev&&ui.acq&&cub.has(ui.acq.k)?ui.acq:null;
 const live=own&&s.took==null&&!b.offer,scelto=live&&s.slots[ui.actk]?ui.actk:null,canCard=own&&s.took!=null&&!s.hold.length&&!s.tookCard&&!s.swapped&&ACC.held(b)<4&&!b.offer;
 const board=`<div class="ac-wrap"><div class="ac-cap" style="--pc:${APC[view]}"><i></i><b>${esc(s.names[view])}</b>${seatTag(view)}<span>${pt(view)} punti</span></div>${acBoardSVG(s,view,{tgt,act:'acput',cub,prev,cubP:q&&{k:q.k,t:q.id?ACC.CARDS[q.id].k:'a',id:q.id},W:420,fill:1})}</div>`;
 /* carte del paesaggio guardato: linguetta sul telefono, colonna accanto alla plancia sul computer */
 const myC=[...vb.hand.map((h,i)=>({id:h.id,n:h.n,v:i})),...(vb.spirit&&!vb.spirit.n?[{id:vb.spirit.id,n:0,v:'spirit'}]:[])];
 const carte=myC.map(x=>acCardH(x.id,x.n,{a:'acopen',v:view+':'+x.v,ok:own&&ACC.cubeSpots(s,me,x.id).length>0})).join('')+vb.rif.map(f=>acCardH(f.id,0,{a:'acopen',v:view+':rif:'+f.id})).join('');
 const nm=id=>esc(ACC.CARDS[id].nm),fatte=[...vb.done.map(h=>`<span>${nm(h.id)}</span>`),...vb.rifOk.map(f=>`<span class="r">${nm(f.id)}${f.cubes?' · '+f.cubes:''}</span>`),...(vb.spirit&&vb.spirit.n?[`<span class="s">${nm(vb.spirit.id)}</span>`]:[])];
 const done=fatte.length?`<div class="ac-done"><small>Complete</small>${fatte.join('')}</div>`:'',none='<p class="ac-none">Nessuna carta da completare: prendine una dagli Animali.</p>';
 const animali=n=>s.disp.map((id,i)=>acCardH(id,0,{a:'acdsel',v:i,go:canCard})).join('')||'<p class="ac-none">Animali finiti.</p>',rifugi=()=>s.rdisp.map((id,i)=>acCardH(id,0,{a:'acrsel',v:i})).join('');
 const ttl=(view===me&&mine||L.includes(view)?'Le tue carte':'Carte di '+esc(s.names[view]))+` <small>${ACC.held(vb)}/4</small>`;
 const tab=ui.acrow==='rif'&&!s.cfg.rif?'mine':ui.acrow||(canCard&&!cub.size||!carte?'disp':'mine');
 const tb=(k,l,x)=>`<button class="ac-tb${tab===k?' on':''}${x?' go':''}" data-a="acrow" data-v="${k}" aria-pressed="${tab===k}">${l}</button>`;
 const mano=`<div class="ac-mano"><div class="ac-tabs">${tb('disp','Animali'+(own&&s.tookCard?' <small>presa</small>':''),canCard&&tab!=='disp')}${tb('mine',ttl,cub.size&&tab!=='mine')}${s.cfg.rif?tb('rif','Rifugi'):''}</div><div class="ac-row">${tab==='disp'?animali():tab==='rif'?rifugi():(carte||none)+done}</div></div>`;
 const top=`<div class="ac-top"><section class="ac-cenp" aria-label="Il centro"><h4>Il centro</h4>${acCentreH(s,live)}</section><section class="ac-dispp" aria-label="Animali"><h4>Animali<small>${canCard?'puoi prenderne uno':own&&s.tookCard?'già preso':'uno per turno'}</small></h4><div class="ac-drow">${animali()}</div></section></div>`;
 const lato=`<aside class="ac-sidec"><h4>${ttl}</h4><div class="ac-cg">${carte||none}</div>${done}${s.cfg.rif?`<h4>Rifugi</h4><div class="ac-rifrow">${rifugi()}</div>`:''}</aside>`;
 /* il vassoio segue il turno; sotto, che cosa fare e la conferma */
 const dischi=own&&s.hold.length?s.hold.map((c,j)=>`<button class="ac-tok${ui.acj===j?' on':''}" data-a="achold" data-v="${j}" data-k="${j+1}" aria-label="Disco ${ACC.CN[c]}"><svg viewBox="0 0 40 36" aria-hidden="true">${acDisc(c,20,15,19)}</svg><small>${ACC.CN[c]}</small></button>`).join(''):'';
 const vass=dischi?`<div class="ac-tray"><div class="ac-hold">${dischi}</div></div>`:`<div class="ac-tray cen">${acCentreH(s,live)}</div>`;
 let cosa='',az='';const torna=(l,k)=>`<button class="b" data-annulla data-a="acview" data-v="${k}">${l}</button>`;
 if(s.over){}else if(mine&&!own){cosa=`Guardi il paesaggio di ${esc(s.names[view])}.`;az=torna('Torna al tuo',me)}
 else if(!mine){if(L.length&&!L.includes(view))az=torna('Torna al tuo',L[0])}
 else if(b.offer)cosa='Prima scegli il tuo Custode.';
 else if(s.took==null){cosa=scelto==null?'Scegli uno spazio del centro: prendi tutti e tre i dischi.':'Prendi questi tre dischi?';if(scelto!=null)az=confermaH({testo:s.slots[scelto].map(c=>`<span class="ac-ld">${acIco(c)}${ACC.CN[c]}</span>`).join(' '),si:['actake',scelto,'Prendi'],no:['acno']})}
 else if(prev){cosa=`Posa il disco: ${ACC.CN[prev.c]}.`;az=confermaH({testo:[prev.why.join(', '),prev.ready.length?'pronto per '+prev.ready.map(esc).join(', '):''].filter(Boolean).join(' · '),punti:prev.d,si:['acok','','Posa qui'],no:['acno']})}
 else if(q){cosa=`Un cubetto di: ${nm(q.id)}.`;az=confermaH({punti:acCubePrev(s,me,q),si:['acqok','','Metti il cubetto'],no:['acno']})}
 else{const stuck=s.hold.length&&s.hold.every(c=>!Object.keys(b.cells).some(k=>ACC.canPut(s,me,k,c)));
  cosa=s.hold.length?(tgt.size?`Disco ${4-s.hold.length} di 3: tocca una casella illuminata.`:stuck?'I dischi rimasti non entrano da nessuna parte.':'Questo disco non entra: scegline un altro.'):cub.size?'Tocca un segnalino sulla plancia per mettere un cubetto.':canCard?'Puoi prendere un animale, poi Fine turno.':'Tutto fatto.';
  if(!s.hold.length||stuck)az='<button class="b play" data-a="acend">Fine turno</button>'}
 const offer=own&&b.offer?`<div class="modal"><div class="box"><h2>Il tuo Custode</h2><p>Tienine uno: il suo schema accoglie un cubetto e a fine partita vale il suo obiettivo.</p><div class="ac-row ac-offer">${b.offer.map((id,i)=>acCardH(id,0,{a:'acspirit',v:i})).join('')}</div></div></div>`:'';
 return HUD.html({titolo:GN('accordi'),cls:own&&!s.over?'mio':'',fatti:[`Lato <b>${s.side}</b> ${ACC.SIDES[s.side]}`,`Sacchetto <b>${s.bag.length}</b>`,...(s.endTrig&&!s.over?['<b class="ac-last">Ultimo giro</b>']:[]),'<button class="h2-txt" data-a="acgoal">Come si conta</button>'],
  posti:pl+`<section class="ac-logp"><h3>Registro</h3><div class="ac-log">${acLogH(s)}</div></section>`,giocatori:pl.replace(/ id="[a-z]+\d*"/g,''),tavolo:`<div class="ac-table cielo">${top}<div class="ac-main">${board}${lato}</div></div>`,scheda:vass,
  stato:HUD.stato(s,'',cosa),azioni:az,mano,fine:offer+acSheetH(s,me,own)+(own?acPickH(s,me):'')+(ui.acgoal?acGoalsH(s,sc[view],s.names[view],voci):'')+(s.over&&!ui.anim?acEndH(s):'')})}
/* foglio «Come si conta»: la regola di ogni voce e i punti che vale adesso nel paesaggio guardato */
function acGoalsH(s,d,nome,voci){const sd=s.side,T={tree:'alto 1, 2, 3: 1, 3, 7 punti'+(sd==='D'?', non sulle caselle aride':''),mount:'alto 1, 2, 3: 1, 3, 7 punti, solo se tocca un altro monte',field:`gruppo di almeno 2 campi: ${sd==='D'?6:5} punti`,house:sd==='C'?'8 punti con 4 colori diversi attorno':'5 punti con 3 colori diversi attorno',
  water:sd==='B'?'5 punti per ogni isola: caselle, anche vuote, separate dall’acqua':'fiume più lungo: 2, 5, 8, 11, 15 punti da 2 a 6 dischi, poi 4 in più a disco',anim:'per ogni carta, l’ultimo valore raggiunto dai cubetti',fol:'5 punti con un cubetto animale, 2 da soli',rif:'3 punti per ogni vicino di uno dei due colori',spi:'il suo obiettivo, se hai messo il cubetto'};
 return`<div class="ac-sheet" data-a="acgoal"><div class="ac-sbox ac-goals" role="dialog" aria-label="Come si conta"><h3>Come si conta</h3><p>Punti di ${esc(nome)} adesso</p>${voci.map(v=>`<div>${acIco(v[2])}<span><b>${v[1]}</b> ${T[v[0]]}</span><strong>${d[v[0]]||0}</strong></div>`).join('')}<button class="b" data-annulla data-a="acgoal">Chiudi</button></div></div>`}
function acEndH(s){const o=s.over,w=o.win,R=[['tree','Alberi'],['mount','Monti'],['field','Campi'],['house','Case'],['water',s.side==='B'?'Isole':'Fiume'],['anim','Animali']];
 if(s.cfg.fol)R.push(['fol','Folletti']);if(s.cfg.rif)R.push(['rif','Rifugi']);if(s.cfg.spi)R.push(['spi','Custode']);
 const row=(k,lab)=>`<tr><th>${lab}</th>${s.names.map((_,i)=>`<td>${o.det[i][k]}</td>`).join('')}</tr>`;
 const sun=o.suns!=null?`<p class="ac-suns">${Array.from({length:Math.max(ACC.SUNS.length,o.suns)},(_,i)=>`<span class="${i<o.suns?'on':''}">${ic('sole',22)}</span>`).join('')}</p>`:'';
 return`<div class="modal late" style="--late:${(.6*SP).toFixed(2)}s"><div class="box endbox win"><div class="crown">${ic(w==null&&s.n>1?'stretta':'corona',48)}</div><h2>${s.n===1?o.scores[0]+' punti':w==null?'Pareggio!':'Vince '+esc(s.names[w])+'!'}</h2>${sun}
 <table class="vscore"><tr><th></th>${s.names.map(n=>`<th>${esc(n)}</th>`).join('')}</tr>${R.map(r=>row(r[0],r[1])).join('')}<tr class="tot"><th>Totale</th>${o.scores.map((v,i)=>`<td class="${o.winners.includes(i)?'w':''}">${v}</td>`).join('')}</tr></table>
 <div class="col"><button class="b play" data-a="rematch">Rivincita</button><button class="b disc" data-a="tolobby">Torna alla stanza</button></div></div></div>`}
function accordiClick(a,v){const s=G;
 if(a==='acview'){ui.acv=+v;ui.acp=null;ui.acq=null;ui.sheet=null;return render()}
 if(a==='acgoal'){ui.acgoal=!ui.acgoal;return render()}
 if(a==='acrow'){ui.acrow=v;return render()}
 if(a==='acsx'){ui.acs=null;ui.ack=null;return render()}
 if(a==='acopen'){const[p,i,id]=v.split(':');ui.acs={w:'m',p:+p,i:i==='spirit'||i==='rif'?i:+i,id:id||null};return render()}
 if(a==='acdsel'){ui.acs={w:'d',i:+v};return render()}
 if(a==='acrsel'){ui.acs={w:'r',i:+v};return render()}
 if(a==='acno'){ui.acp=null;ui.acq=null;ui.actk=null;return render()}
 if(!myTurn())return;ui.err='';
 if(a==='acspirit'){acReset();return dispatch({t:'spirit',i:+v})}
 /* un tocco sceglie, il secondo sullo stesso posto (o il pulsante) conferma */
 if(a==='acslot'){if(ui.actk===+v)return accordiClick('actake',v);ui.actk=+v;Snd.play('ok');return render()}
 if(a==='actake'){acReset();ui.acv=null;ui.acrow=null;return dispatch({t:'take',i:+v})}
 if(a==='achold'){ui.acj=+v;ui.acp=null;return render()}
 if(a==='acput'){const j=ui.acj==null?0:ui.acj;if(ui.acp&&ui.acp.k===v)return accordiClick('acok');ui.acq=null;ui.acp=acPreview(s,s.cur,j,v);Snd.play('ok');return render()}
 if(a==='acok'){if(!ui.acp)return;const k=ui.acp.k,j=ui.acj==null?0:ui.acj;ui.acp=null;Snd.play('deal');return dispatch({t:'put',j,k})}
 if(a==='accubek'){if(ui.acq&&ui.acq.k===v)return accordiClick('acqok');const L=acCubeMap(s,s.cur).get(v)||[];ui.acp=null;if(L.length===1)ui.acq={k:v,c:L[0].c,id:L[0].id};else ui.ack=v;return render()}
 if(a==='accube'){const[k,c]=v.split('|'),x=(acCubeMap(s,s.cur).get(k)||[]).find(x=>String(x.c)===c);ui.ack=null;ui.acq=x?{k,c:x.c,id:x.id}:null;return render()}
 if(a==='acqok'){const q=ui.acq;if(!q)return;ui.acq=null;return dispatch({t:'cube',c:q.c,k:q.k})}
 if(a==='acrifc'){const[c,f]=v.split(':').map(Number);acReset();return dispatch({t:'cuberif',c,f})}
 if(a==='actakec'||a==='actaker'){const i=ui.acs&&ui.acs.i;acReset();ui.acrow='mine';return dispatch({t:a==='actakec'?'card':'rif',i})}
 if(a==='acswap'){const i=ui.acs&&ui.acs.i;acReset();return dispatch({t:'swap',i})}
 if(a==='acend'){acReset();ui.acrow=null;return dispatch({t:'end'})}}
/* i dischi volano dallo spazio del centro al vassoio (o al posto di chi li ha presi) e da lì alla casella; il cubetto dalla sua carta */
MOSSE.accordi={segna:e=>e.t==='put'||e.t==='cube'?mS(e.p+':'+e.k):e.t==='take'?mS('sl'+e.i):null,
 vola:(e,s,pr,mia)=>{const d=c=>`<svg viewBox="0 0 40 36" width="48" height="43">${acDisc(c,20,15,19)}</svg>`,qui=mS(e.p+':'+e.k);
 if(e.t==='take')return{da:mS('sl'+e.i)+' svg',a:mia?'.ac-tray':mAv(e.p),scale:mia?1:.6};
 if(e.t==='put')return{html:d(e.c),da:mia?'.ac-tok.on':mAv(e.p),a:qui,dopo:1};
 if(e.t==='cube'&&!e.rif)return{html:`<img src="${acUrl('a-'+e.id)}" alt="" width="68" height="68">`,da:mia?'.ac-card.ok':mAv(e.p),a:qui};return null}};
const ACFX={async pre(){return{}},async run(prev,ns){ui.acv=null;for(const e of ns.ev){
  if(e.t==='take'){Snd.play('deal');await W(120)}
  else if(e.t==='put'){Snd.play('ok');await W(60)}
  else if(e.t==='cube'){Snd.play('redeem');await W(150)}
  else if(e.t==='done'){banner(ACC.CARDS[e.id].nm,'Carta completata');await W(420)}
  else if(e.t==='rifok'){Snd.play('win');banner('Rifugio completo','');await W(500)}
  else if(e.t==='card'||e.t==='rifc'||e.t==='spirit'){Snd.play('deal');await W(120)}
  else if(e.t==='end'){banner('IL PAESAGGIO È COMPLETO','Si contano i punti');Snd.play('win');await W(900)}}
  endFx(ns)}};
