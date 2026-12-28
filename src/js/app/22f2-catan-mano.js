/* ================= CATAN · vista di gioco: mano, costi, scambi, conferme e tocchi sulla plancia =================
   Sta nell'HUD comune (HUD.html). Due assetti sul telefono: «plancia» (la plancia 2D occupa il centro) e «controller» (il telefono è solo la mano: la plancia sta
   sullo schermo comune e compare qui soltanto quando bisogna toccare un punto). La scelta si ricorda sul dispositivo (rg-cscr).
   Ogni mossa sulla plancia passa da ui.cpos (scelta con anteprima): si conferma con il bottone, con Invio o toccando di nuovo lo stesso punto.
   Le espansioni si registrano in CXUI[nome] = {modes, bar(s,v,b), roll(s,v), modal(s,v), click(a,v), pl(s,i), ris(s,i), top(s), dice(s), mid(s)}. */
const CXUI={};
const cxs=s=>(s.xt||[]).map(k=>CXUI[k]).filter(Boolean);
const cScr=()=>ST('rg-cscr')==='ctl'?'ctl':'full';
const CKEYS=s=>CATAN.KEYS(s);
const cName=(s,k)=>CRN[k]||k;
const cNN=(n,k)=>n+' '+CRN[k].toLowerCase();
/* costo a icone; quelle che mancano nella mano restano spente */
const costH=(c,mine)=>Object.keys(c).filter(k=>c[k]>0).map(k=>Array.from({length:c[k]},(_,i)=>`<span class="ccs${mine&&(mine[k]||0)<=i?' no':''}" style="--kc:${CKC[k]}">${resI(k,13)}</span>`).join('')).join('');
const costT=c=>Object.keys(c).filter(k=>c[k]>0).map(k=>cNN(c[k],k)).join(', ');
/* modalità di costruzione: dove si può toccare, quale azione parte e che pezzo si vede in anteprima */
const CMODE={
 road:{k:'e',p:'road',l:(s,v)=>CATAN.roadSpots(s,v),a:e=>({t:'road',e}),hint:'Tocca dove posare la strada.'},
 ship:{k:'e',p:'ship',l:(s,v)=>CATAN.shipSpots(s,v),a:e=>({t:'ship',e}),hint:'Tocca dove varare la nave.'},
 settle:{k:'v',p:'settle',l:(s,v)=>CATAN.settleSpots(s,v,false),a:v=>({t:'settle',v}),hint:'Tocca un incrocio per la colonia.'},
 city:{k:'v',p:'city',l:(s,v)=>CATAN.citySpots(s,v),a:v=>({t:'city',v}),hint:'Tocca la colonia da trasformare in città.'}};
const cModeOf=(s,m)=>CMODE[m]||cxs(s).map(x=>x.modes&&x.modes[m]).find(Boolean);
/* che cosa si può costruire adesso: carte in mano, pezzi rimasti e almeno un posto */
const cPuo=(s,v,k)=>{const C=CATAN;if(!C.has(s,v,C.COST[k]))return false;
 return k==='road'?C.roadsOf(s,v)<15&&C.roadSpots(s,v).length>0:k==='ship'?s.xt.includes('mar')&&C.shipsOf(s,v)<15&&C.shipSpots(s,v).length>0:k==='settle'?C.settleSpots(s,v,false).length>0:C.count(s,v,2)<4&&C.citySpots(s,v).length>0};
/* bersagli della fase obbligata (preparazione, ladro, strade gratuite), della modalità scelta oppure, senza modalità, di tutto ciò che ci si può permettere */
function cTargets(s,v,me,ctl){const C=CATAN,ph=s.phase;C.geo(s);if(!me)return{tg:null,hint:''};
 if(ph==='setup'){const S=s.setup;if(S.step==='v')return{tg:{k:'v',l:C.settleSpots(s,v,true)},hint:'Tocca un incrocio per la colonia'+(s.xt.includes('cek')&&S.i>=s.n?' (la seconda è una città).':'.')};
  return{tg:{k:'e',l:[...C.roadSpots(s,v,S.v),...C.shipSpots(s,v,{from:S.v})]},hint:'Ora una strada'+(s.xt.includes('mar')?' (o una nave)':'')+' accanto alla colonia.'}}
 if(ph==='robber'){const hs=C.geo(s).HX.map((h,i)=>i).filter(i=>(C.landH(s,i)&&i!==s.robber)||(s.pirate!=null&&i!==s.pirate&&s.hexes[i].t==='sea'&&!s.hexes[i].fog));return{tg:{k:'h',l:hs},hint:'Tocca l’esagono dove spostare il ladro'+(s.pirate!=null?' (o il pirata sul mare)':'')+'.'}}
 if(ph==='rb')return{tg:{k:'e',l:[...new Set([...C.roadSpots(s,v),...C.shipSpots(s,v)])]},hint:(s.rbLeft>1?'Due strade gratuite':'Ultima strada gratuita')+': tocca dove posarla.'};
 if(ph==='main'||ph==='sbp'){
  if(ui.cmode){const M=cModeOf(s,ui.cmode);if(M)return{tg:{k:M.k,l:M.l(s,v),on:M.on&&M.on(s,v)},hint:M.hint}}
  const l=ctl?[]:[...(cPuo(s,v,'road')?C.roadSpots(s,v):[]).concat(cPuo(s,v,'ship')?C.shipSpots(s,v):[]).map(e=>'e:'+e),...(cPuo(s,v,'settle')?C.settleSpots(s,v,false):[]).concat(cPuo(s,v,'city')?C.citySpots(s,v):[]).map(x=>'v:'+x)];
  return{tg:l.length?{lieve:true,l:[...new Set(l)].map(x=>{const[k,i]=x.split(':');return[k,+i]})}:null,hint:ph==='sbp'?'Costruzione speciale: costruisci o compra una carta.':l.length?'Scegli dal listino o tocca la plancia.':'Scambia, gioca una carta o chiudi il turno.'}}
 return{tg:null,hint:ph==='roll'?'Tira i dadi per la produzione.':''}}
/* l'azione che parte da un punto della plancia (senza inviarla) e il pezzo che ci finirebbe */
function cMossa(s,v,k,id){const C=CATAN,ph=s.phase,tratto=l=>({t:l.includes(id)?'road':'ship',e:id});
 if(ph==='setup')return k==='v'?{t:'settle',v:id}:tratto(C.roadSpots(s,v,s.setup.v));
 if(ph==='robber')return{t:'robber',h:id};if(ph==='rb')return tratto(C.roadSpots(s,v));
 if(k==='e')return tratto(cPuo(s,v,'road')?C.roadSpots(s,v):[]);return s.bld[id]?{t:'city',v:id}:{t:'settle',v:id}}
function cPezzoDi(s,v,k,id){const M=(s.phase==='main'||s.phase==='sbp')&&ui.cmode&&cModeOf(s,ui.cmode);if(M)return M.p||'';
 if(k==='h')return s.hexes[id].t==='sea'?'pirata':'ladro';const a=cMossa(s,v,k,id);return a.t==='settle'&&s.setup&&s.xt.includes('cek')&&s.setup.i>=s.n?'city':a.t}
/* ANTEPRIMA: che cosa cambia con la mossa; i punti si leggono provandola sul motore */
function cAnte(s,v,a){const C=CATAN,g=C.geo(s),r={tit:'',txt:'',d:[]};
 const terre=x=>g.V[x].h.filter(i=>s.hexes[i].num&&!s.hexes[i].fog).map(i=>`<span class="cri" style="--kc:${CKC[s.hexes[i].t]||'#c9892a'}">${resI(s.hexes[i].t==='gold'?'nugget':s.hexes[i].t,16)}${s.hexes[i].num}</span>`).join('');
 const porto=x=>s.ports.filter(p=>[g.E[p.e].a,g.E[p.e].b].includes(x)).map(p=>p.k==='any'?' · porto 3:1':' · porto 2:1 '+CRN[p.k].toLowerCase()).join('');
 if(['road','ship','settle','city','wall','kn_new'].includes(a.t)&&!s.setup){const q=C.act(s,{...a,seat:v});if(!q.err){r.d=s.names.map((n,i)=>[n,C.points(q.s,i,false)-C.points(s,i,false)]).filter(x=>x[1]);
  if(a.t==='road'||a.t==='ship'){const n=C.roadLen(q.s,v);r.txt=n>C.roadLen(s,v)?'La tua strada diventa lunga '+n:'La tua strada resta lunga '+n}}}
 if(a.t==='settle'){r.tit=s.setup?'Posi qui la colonia?':'Costruisci la colonia?';r.txt=(terre(a.v)?'Produce '+terre(a.v):'Non produce nulla')+porto(a.v)}
 else if(a.t==='city'){r.tit='Costruisci la città?';r.txt='Produce il doppio '+terre(a.v)}
 else if(a.t==='road'||a.t==='ship')r.tit=(a.t==='ship'?'Vari qui la nave?':s.setup||s.phase==='rb'?'Posi qui la strada?':'Costruisci la strada?');
 else if(a.t==='robber'){const x=s.hexes[a.h],mare=x.t==='sea',vt=[...new Set(mare?g.HX[a.h].e.map(e=>s.ships[e]):g.HX[a.h].v.map(q=>s.bld[q]&&s.bld[q].p))].filter(p=>p!=null&&p!==v&&C.cardsOf(s,p)>0);
  r.tit=mare?'Sposti qui il pirata?':'Sposti qui il ladro?';r.txt=(x.num?'Blocca '+CRN[x.t==='gold'?'coin':x.t].toLowerCase()+' '+x.num+' · ':'')+(vt.length?'rubi una carta a '+vt.map(p=>esc(s.names[p])).join(' o '):'nessuno da derubare')}
 else if(a.t==='buydev'){r.tit='Compri una carta sviluppo?';r.txt='Paghi '+costT(C.COST.dev)+' · mazzo '+s.deck.length}
 else if(a.t==='play'){r.tit='Giochi «'+CDV[a.card][0]+'»?';r.txt=CDD[a.card]}
 else if(a.t==='pg'){const c=C.EXTS.cek.PC[a.card];r.tit='Giochi «'+c[0]+'»?';r.txt=c[3]}
 else{r.tit={kn_new:'Recluti qui il cavaliere?',kn_mv:'Muovi qui il cavaliere?',wall:'Fortifichi questa città?'}[a.t]||'Confermi la mossa?';r.txt={kn_new:'Paghi 1 lana, 1 roccia: poi va attivato',wall:'Paghi 2 argilla: puoi tenere 2 carte in più'}[a.t]||''}
 return r}
const cScegli=(a,el,etichetta)=>{ui.cpos={a,el:el||null,si:etichetta||''};ui.err='';render()};
const CSI={road:'Posa la strada',ship:'Vara la nave',settle:'Posa la colonia',city:'Costruisci la città',robber:'Sposta qui',buydev:'Compra',play:'Gioca'};
/* ---- mano: risorse (con ciò che è appena arrivato) e carte sviluppo ---- */
const CDD={knight:'Sposti il ladro e rubi una carta.',rb:'Posi due strade gratis.',yop:'Prendi due risorse a scelta dalla banca.',mono:'Scegli una risorsa: tutti ti danno le loro.',vp:'Un punto segreto: conta per la vittoria.'};
const CDI={knight:'knight',rb:'road',yop:'nugget',mono:'coin',vp:'flag'};
function cDevs(s,v){const C=CATAN,dc={},nw={};s.dev[v].forEach(c=>dc[c]=(dc[c]||0)+1);s.newDev[v].forEach(c=>nw[c]=(nw[c]||0)+1);const me=v===s.cur&&myTurn()&&!s.over;
 return Object.keys(CDV).filter(c=>dc[c]).map(c=>({c,n:dc[c],nuove:nw[c]||0,ok:me&&(s.phase==='main'||(s.phase==='roll'&&c==='knight'))&&!s.devPlayed&&dc[c]>(nw[c]||0)&&c!=='vp'&&!(c==='rb'&&!C.roadSpots(s,v).length)}))}
const cDevRow=d=>`<div class="cdc"><i>${resI(CDI[d.c],20)}</i><span><b>${CDV[d.c][0]}${d.n>1?' ×'+d.n:''}</b><small>${CDD[d.c]}${d.nuove?' '+(d.nuove===d.n?'Appena comprata: dal prossimo turno.':d.nuove+' appena comprate.'):''}</small></span>${d.c==='vp'?'<em>+1★</em>':`<button class="b sm" data-a="cplay" data-v="${d.c}" ${d.ok?'':'disabled'}>Gioca</button>`}</div>`;
function cHandH(s,v){const C=CATAN,K=CKEYS(s),mine=s.res[v],pr=cPro(s),gn=pr&&pr.all&&pr.all[v]||{};
 const card=k=>`<div class="crc ${k}${mine[k]?'':' zero'}" style="--kc:${CKC[k]}" title="${cName(s,k)}: ${mine[k]||0} · in banca ${C.ratio(s,v,k)}:1"><i>${resI(k,24)}</i><b>${mine[k]||0}</b><small>${cName(s,k)}</small>${gn[k]?`<u class="cpiu${cVia(pr)}"${cDa(pr)}>+${gn[k]}</u>`:''}</div>`;
 const dv=s.noDev?[]:cDevs(s,v),n=dv.reduce((t,d)=>t+d.n,0);
 return`<div class="cman"><div class="chand k${K.length}">${K.map(card).join('')}</div>${n?`<button class="cdvb${dv.some(d=>d.ok)?' ok':''}" data-a="cdevl"><i>${resI('scroll',22)}</i><b>${n}</b><small>Sviluppo</small></button>`:''}</div>${n?`<div class="cdev">${dv.map(d=>`<button class="ctile" data-a="cplay" data-v="${d.c}" title="${CDD[d.c]}" ${d.ok?'':'disabled'}><i>${resI(CDI[d.c],22)}</i><b>${CDV[d.c][0]}${d.n>1?' ×'+d.n:''}</b><small>${d.c==='vp'?'+'+d.n+'★ segreto':d.nuove===d.n?'dal prossimo turno':d.ok?'gioca':'sviluppo'}</small></button>`).join('')}</div>`:''}`}
/* ---- LISTINO: costi e comandi di costruzione in un posto solo, una fila sopra le risorse; acceso ciò che si può costruire adesso, spento il resto (le carte che mancano hanno solo il bordo) ---- */
function cListinoH(s,v,me){const C=CATAN,sb=s.phase==='sbp',att=me&&(s.phase==='main'||sb),mine=v>=0?s.res[v]:null;let n=0;const tasto=()=>{n++;return n<11?` data-k="${n%10}"`:''};
 const b=(k,ic_,lab,ok,cost,nota,az)=>`<button class="ctile${ui.cmode===k||(k==='dev'&&ui.cpos&&ui.cpos.a.t==='buydev')?' sel':''}" data-a="${az||'cmode'}" data-v="${k}"${tasto()} ${att&&ok?'':'disabled'} aria-label="${lab}${cost?': '+costT(cost):''}"${nota?` title="${nota}"`:''}><b>${lab}</b>${cost?`<span class="cct">${costH(cost,mine)}</span>`:''}</button>`;
 const re=(k,m)=>v>=0?m-k:m,vv=Math.max(0,v);
 return`<div class="clis">${b('road','road','Strada',att&&cPuo(s,v,'road'),C.COST.road,'restano '+re(C.roadsOf(s,vv),15))}${s.xt.includes('mar')?b('ship','ship','Nave',att&&cPuo(s,v,'ship'),C.COST.ship,'restano '+re(C.shipsOf(s,vv),15)):''}${b('settle','casa','Colonia',att&&cPuo(s,v,'settle'),C.COST.settle,'1★ · restano '+re(C.count(s,vv,1),5))}${b('city','tower','Città',att&&cPuo(s,v,'city'),C.COST.city,'2★ · restano '+re(C.count(s,vv,2),4))}${s.noDev?'':b('dev','scroll','Carta',att&&C.has(s,v,C.COST.dev)&&s.deck.length>0,C.COST.dev,'mazzo '+s.deck.length,'cbuy')}${v>=0?cxs(s).map(x=>x.bar?x.bar(s,v,b,att&&!sb):'').join(''):''}</div>`}
function cStepper(s,d,mine,max,act,keys){return`<div class="cstp">${keys.map(k=>`<div class="cs"><span><i style="--kc:${CKC[k]}">${resI(k,18)}</i>${cName(s,k)}</span><button class="b sm" data-a="${act}" data-v="${k}:-1" aria-label="Meno ${cName(s,k)}" ${(d[k]||0)<=0?'disabled':''}>−</button><b>${d[k]||0}<small>/${mine[k]}</small></b><button class="b sm" data-a="${act}" data-v="${k}:1" aria-label="Più ${cName(s,k)}" ${(d[k]||0)>=mine[k]||Object.values(d).reduce((a,b)=>a+b,0)>=max?'disabled':''}>+</button></div>`).join('')}</div>`}
/* ---- SCAMBIO: una riga per risorsa, − la dai e + la ricevi; la stessa scelta va in banca (se il cambio torna) o agli altri ---- */
const cOff=()=>{const o=ui.cof||{},g={},w={};Object.keys(o).forEach(k=>{if(o[k]<0)g[k]=-o[k];else if(o[k]>0)w[k]=o[k]});return{g,w}};
function cBanca(s,v){const{g,w}=cOff(),a=Object.keys(g),b=Object.keys(w);return a.length===1&&b.length===1&&w[b[0]]===1&&g[a[0]]===CATAN.ratio(s,v,a[0])&&s.bank[b[0]]>0?{t:'bank',give:a[0],get:b[0]}:null}
/* T = offerta a cui si risponde: la stessa finestra scrive una controfferta (i patti di partenza sono quelli ricevuti, visti da chi risponde) */
const cGira=(da,ri,ho)=>{const o={};Object.keys(da).forEach(k=>{const n=Math.min(da[k],ho[k]||0);if(n)o[k]=-n});Object.keys(ri).forEach(k=>{if(ri[k])o[k]=ri[k]});return o};
const cPari=(a,b)=>[...Object.keys(a),...Object.keys(b)].every(k=>(a[k]||0)===(b[k]||0));
function cTradeModal(s,v,T){const K=CKEYS(s),mine=s.res[v],o=ui.cof=ui.cof||{},{g,w}=cOff(),bk=T?null:cBanca(s,v),pr=Object.keys(g).length&&Object.keys(w).length,uguale=T&&cPari(g,T.want)&&cPari(w,T.give);
 const riga=k=>{const n=o[k]||0,q=CATAN.ratio(s,v,k);return`<div class="cs${n<0?' da':n>0?' ri':''}"><span><i style="--kc:${CKC[k]}">${resI(k,20)}</i>${cName(s,k)}<small>hai ${mine[k]}${T?'':s.bank[k]?` · banca ${q}:1`:' · banca vuota'}</small></span><button class="b sm" data-a="cstep" data-v="${k}:-1" aria-label="Dai ${cName(s,k)}" ${n<=0&&-n>=mine[k]?'disabled':''}>−</button><b>${n<0?'dai '+-n:n>0?'ricevi '+n:'0'}</b><button class="b sm" data-a="cstep" data-v="${k}:1" aria-label="Ricevi ${cName(s,k)}" ${n>=9?'disabled':''}>+</button></div>`};
 return`<div class="modal ctrm"><div class="box col"><h2>${T?'Controfferta':'Scambia'}</h2>${T?`<p class="ctrs lieve-t">${esc(s.names[T.from])} chiede ${cRes(T.want)} e ti dà ${cRes(T.give)}</p>`:''}<p class="ctrs">${uguale?'Cambia i patti con − e +':pr?`Dai ${cRes(g)} e ricevi ${cRes(w)}`:'− per ciò che dai, + per ciò che ricevi'}</p><div class="cstp">${K.map(riga).join('')}</div>`
  +(T?`<div class="cduo"><button class="b" data-annulla data-a="ctrx">Annulla</button><button class="b play" data-a="cctrok" ${pr&&!uguale?'':'disabled'}>Manda</button></div></div></div>`:`<div class="kchips"><button class="kch ${ui.cto==null?'sel':''}" data-a="cto" data-v="a">A tutti</button>${s.names.map((n,i)=>i===v?'':`<button class="kch ${ui.cto===i?'sel':''}" data-a="cto" data-v="${i}">${esc(n)}</button>`).join('')}</div>`
  +`<div class="cduo"><button class="b${bk?' play':''}" data-a="cbank" ${bk?'':'disabled'}>Con la banca</button><button class="b${bk?'':' play'}" data-a="coffer" ${pr?'':'disabled'}>Proponi</button></div><button class="b" data-annulla data-a="ctrx">Chiudi</button></div></div>`)}
/* offerta in corso: chi l'ha fatta conclude con chi accetta o con chi rilancia; gli altri accettano, rifiutano o fanno una controfferta */
const cCtr=(T,i)=>T.ctr&&T.ctr[i]&&!T.ctr[i].no?T.ctr[i]:null;
function cTradeCard(s,v){const T=s.trade,C=CATAN;if(!T||s.phase!=='main'||v<0)return null;const fr=esc(s.names[T.from]),no=(i)=>T.rej.includes(i)||(T.ctr&&T.ctr[i]&&T.ctr[i].no&&!T.acc.includes(i));
 if(v===T.from){const altri=s.names.map((n,i)=>i).filter(i=>i!==v&&(T.to==null||T.to===i)),ril=altri.filter(i=>cCtr(T,i)),att=altri.filter(i=>!T.acc.includes(i)&&!no(i)&&!cCtr(T,i)),nm=l=>l.map(i=>esc(s.names[i])).join(', '),rif=altri.filter(no);
  return{forte:'La tua offerta'+(T.to!=null?' a '+esc(s.names[T.to]):''),cosa:`Dai ${cRes(T.give)} per ${cRes(T.want)}`,
   az:`<div class="ctrade">`+T.acc.map(i=>`<div class="cctr" style="--pc:${CPC[i]}"><span><b>${esc(s.names[i])}</b><u>accetta</u></span><button class="b sm gold" data-a="cdeal" data-v="${i}">Concludi</button></div>`).join('')
    +ril.map(i=>{const c=T.ctr[i],ok=C.has(s,v,c.want);return`<div class="cctr" style="--pc:${CPC[i]}"><span><b>${esc(s.names[i])}</b><u>dà ${cRes(c.give)} per ${cRes(c.want)}</u></span><button class="b sm" data-a="cnoctr" data-v="${i}" aria-label="Rifiuta la controfferta di ${esc(s.names[i])}" title="Rifiuta">${ic('x',18)}</button><button class="b sm" data-a="crila" data-v="${i}">Rilancia</button><button class="b sm gold" data-a="cdealc" data-v="${i}" ${ok?'':'disabled title="Non hai le carte che chiede"'}>Accetta</button></div>`}).join('')
    +`<div class="cduo cri2">${att.length||rif.length?`<small>${att.length?'Aspetti '+nm(att)+'. ':''}${rif.length?(rif.length>1?'Rifiutano ':'Rifiuta ')+nm(rif)+'.':''}</small>`:''}<button class="b" data-a="ccancel">Ritira l’offerta</button></div></div>`}}
 if(T.to!=null&&T.to!==v)return null;
 const acc=T.acc.includes(v),c=cCtr(T,v),ok=C.has(s,v,T.want),rif=T.rej.includes(v),tasto=(a,t,x)=>`<button class="b${x==='play'?' play':x==='on'?' on':''}" data-a="${a}"${x==='on'||x==='no'?' disabled':''}>${t}</button>`;
 if(c)return{forte:'La tua controfferta',cosa:`Dai ${cRes(c.give)} per ${cRes(c.want)}: decide ${fr}`,az:`<div class="ctrade"><div class="cduo tre-b">${tasto('creject','Ritirala')}${tasto('cctr','Cambiala')}</div></div>`};
 return{forte:T.ctr&&T.ctr[v]&&!acc&&!rif?fr+' rifiuta la controfferta':fr+(T.to===v?' ti propone uno scambio':' propone uno scambio a tutti'),cosa:acc?`Hai accettato: decide ${fr}`:`Ricevi ${cRes(T.give)} per ${cRes(T.want)}${ok?'':' <i class="cno">non ne hai</i>'}`,
  az:`<div class="ctrade"><div class="cduo tre-b">${tasto('creject',rif?'Rifiutato':'Rifiuta',rif&&'on')}${tasto('cctr','Controfferta')}${tasto('caccept',acc?'Accettato':'Accetta',ok&&!acc?'play':'no')}</div></div>`}}
/* scarto (7) e scelta dall'oro / acquedotto */
function cPickModal(s,v,title,text,need,act,ok,keys,mine){const d=ui.cpick=ui.cpick||{},n=Object.values(d).reduce((a,b)=>a+b,0);
 return`<div class="modal ctrm"><div class="box col"><h2>${title}</h2><p>${text}</p>${cStepper(s,d,mine,need,act,keys)}<button class="b play" data-a="${ok}" ${n===need?'':'disabled'}>Conferma ${n}/${need}</button></div></div>`}
/* ---- ULTIMO TIRO: resta in vista (dadi, terreni accesi, che cosa ha preso ognuno) fino al tiro dopo ---- */
const cPro=s=>ui.cpro&&ui.cpro.gid===s.gid?ui.cpro:null;
function cTiro(s){const r=(s.ev||[]).find(e=>e.t==='roll');if(!r)return;const g=s.ev.find(e=>e.t==='gain'&&e.all);ui.cpro={gid:s.gid,d:r.d,all:g?g.all:null,t0:ui.anim&&!RM?Date.now():0}}
const cLampo=p=>{const e=p&&p.t0?Date.now()-p.t0:1e9;return e<3000*Math.max(.1,SP)?-e:null};
/* ciò che è arrivato col tiro resta scritto pochi secondi, poi svanisce: le carte sono già in mano */
const cVia=p=>p&&p.t0?'':RM?' fermo':' via',cDa=p=>p&&p.t0?` style="--da:${p.t0-Date.now()}ms"`:'';
const cGnH=(s,i)=>{const p=cPro(s),g=p&&p.all&&p.all[i],l=g?CKEYS(s).filter(k=>g[k]>0):[];return l.length?`<span class="cgn${cVia(p)}"${cDa(p)} title="Preso con l’ultimo tiro">${l.map(k=>`<i style="--kc:${CKC[k]}">+${g[k]}${resI(k,13)}</i>`).join('')}</span>`:''};
function cDadiH(s){const p=cPro(s),d=s.dice||(p&&p.d);if(!d)return'';const n=d[0]+d[1],ms=cLampo(p),nes=p&&p.all&&!p.all.some(g=>Object.values(g).some(x=>x>0));
 return`<div class="cdadi${s.dice?'':' vecchi'}${ms!=null?' ora':''}"${ms!=null?` style="--da:${ms}ms"`:''} role="img" aria-label="Dadi: ${n}"><span>${dieH(d[0],{cls:'sm'})}${dieH(d[1],{cls:'sm'})}</span><b class="${n===7?'sette':''}">${n}</b>${s.dice?cxs(s).map(x=>x.dice?x.dice(s):'').join(''):''}${n===7?'<small>Ladro</small>':nes?'<small>Nulla</small>':''}</div>`}
/* ---- registro con i pezzi al posto delle parole ---- */
const CLW=[[/\b(Legno|Argilla|Lana|Grano|Roccia|Stoffa|Moneta|Carta)\b/g,m=>Object.keys(CRN).find(k=>CRN[k]===m)],[/\bstrada\b/,()=>'road'],[/\bnave\b/,()=>'ship'],[/\bcolonia\b/,()=>'casa'],[/\bcittà\b/,()=>'tower'],[/\b(ladro|ruba)\b/,()=>'skull'],[/\bcavaliere\b/,()=>'knight'],[/\bcarta sviluppo\b/,()=>'scroll'],[/\btira\b/,()=>'dado']];
function cLogRiga(s,l){let t=esc(l);const p=s.names.findIndex(n=>l.startsWith(n+' ')&&!s.names.some(m=>m!==n&&m.startsWith(n+' ')&&l.startsWith(m+' ')));let ic_='';
 t=t.replace(CLW[0][0],m=>`<span class="cri" style="--kc:${CKC[CLW[0][1](m)]}" title="${m}">${resI(CLW[0][1](m),16)}</span>`);
 for(const[re,f]of CLW.slice(1))if(re.test(l)){ic_=f()==='dado'?ic('dado',16):resI(f(),16);break}
 return`<div class="cll"${p>=0?` style="--pc:${CPC[p]}"`:''}><i>${ic_}</i><span>${t}</span></div>`}
const cLogH=s=>(s.log||[]).slice().reverse().map(l=>cLogRiga(s,l)).join('')||'<small class="muted">Ancora niente.</small>';
function catanH(){if(ui.tv)return catanTVH();const s=G,C=CATAN,key=s.gid+':'+s.evn;
 if(multiLocal()&&ui.cmk!==key){ui.cmk=key;const w=s.phase==='discard'?Number(Object.keys(s.disc||{}).find(k=>isMine(+k))):s.phase==='gold'?Number(Object.keys(s.gold||{}).find(k=>isMine(+k))):s.cur;if(w!=null&&!Number.isNaN(w)&&isMine(w))ui.ms=w}
 if(ui.ck!==key){if(!String(ui.ck).startsWith(s.gid+':'))ui.cmod=ui.cdev=ui.cxm=null;ui.ck=key;ui.cmode=null;ui.cpos=null;ui.cpick=null;ui.cdevs=false;if(ui.cmod!=='tr'&&ui.cmod!=='ct')ui.cmod=null;ui.cpg=null;cTiro(s)}
 const v=viewer(),ph=s.phase,me=v>=0&&v===s.cur&&myTurn()&&!s.over,ctl=cScr()==='ctl';if(!me){ui.cmode=null;ui.cpos=null;if(ui.cmod==='tr')ui.cmod=null}
 const cT=ui.cmod==='ct'&&v>=0&&ph==='main'&&s.trade&&s.trade.from!==v&&s.trade.k===ui.ctk&&(s.trade.to==null||s.trade.to===v)?s.trade:null;if(ui.cmod==='ct'&&!cT)ui.cmod=null;
 const T=cTargets(s,v,me,ctl),tg=T.tg,xs=cxs(s),pos=me&&ui.cpos,mine=v>=0?s.res[v]:null,K=CKEYS(s);
 const carte=i=>C.handOf?C.handOf(s,i):C.cardsOf(s,i),pre=(x,si)=>si?`<b class="cpr">${x}</b>`:x,lr=i=>s.longest&&s.longest.p===i,ar=i=>s.army&&s.army.p===i;
 const pl=`<div class="cpls">${s.names.map((n,i)=>`<div class="cpl ${i===s.cur&&!s.over?'act':''}" style="--pc:${CPC[i]}"><b>${esc(n)}${seatTag(i)}</b><span class="cvp">${C.points(s,i,false)}<small>★</small></span><span>${ic('borsa',16)}${carte(i)} carte</span>${s.noDev?'':`<span>${resI('scroll',16)}${s.dev[i].length} sviluppo</span><span>${resI('knight',16)}${s.knights[i]} cavalieri</span>`}<span>${resI('road',16)}strada ${C.roadLen(s,i)}</span>${lr(i)?'<em>Strada più lunga +2</em>':''}${ar(i)?'<em>Esercito più grande +2</em>':''}${s.disc&&s.disc[i]?`<em class="dsc">scarta ${s.disc[i]}</em>`:''}${xs.map(x=>x.pl?x.pl(s,i):'').join('')}</div>`).join('')}</div>`;
 const seats=multiLocal()?`<div class="kchips cseats">${local().map(i=>`<button class="kch ${i===v?'sel':''}" data-a="cseat" data-v="${i}">${esc(s.names[i])}</button>`).join('')}</div>`:'';
 const xp=cXpName(s),fatti=[`${xp?`<span class="cxpn">${esc(xp)} · </span>`:''}si vince a <b>${s.vp}★</b>`,...(!s.noDev&&s.deck.length<=5?[`Mazzo <b>${s.deck.length}</b>`]:[]),...(s.n>=5?['<span title="Dopo ogni turno gli altri giocatori possono costruire">Costruzione speciale</span>']:[]),`<button class="h2-txt cscrb ${ctl?'on':''}" data-a="cscr" aria-label="${ctl?'Telefono come controller: tocca per rivedere la plancia':'Usa il telefono come controller, con la plancia sullo schermo comune'}" title="Telefono come controller: la plancia sta sullo schermo comune">${ic('tv',19)}${ctl?' Controller':''}</button>`];
 /* posti: punti e carte in mano sempre; sviluppo, cavalieri e strada solo quando dicono qualcosa (il resto sta nel foglio Giocatori) */
 const posti=HUD.posti(s,i=>({c:CPC[i],ultima:'',punti:C.points(s,i,false)+'<small>★</small>',sotto:(s.disc&&s.disc[i]?`<span class="cgn fermo"><i class="dsc">scarta ${s.disc[i]}</i></span>`:cGnH(s,i))+xs.map(x=>x.ris?`<span class="cpcx">${x.ris(s,i)}</span>`:'').join(''),
  tgt:me&&ph==='steal'&&s.vict.includes(i),tocco:me&&ph==='steal'&&s.vict.includes(i)?['csteal',i]:null,
  ris:[[`<span class="cst"><i class="cst-c" title="Carte in mano">${ic('borsa',15)}<u>${pre(carte(i),carte(i)>7)}</u></i>${s.noDev?xs.map(x=>x.tel?x.tel(s,i):'').join(''):(s.dev[i].length?`<i title="Carte sviluppo">${resI('scroll',14)}<u>${s.dev[i].length}</u></i>`:'')+(s.knights[i]?`<i class="${ar(i)?'oro':''}" title="Cavalieri giocati${ar(i)?': esercito più grande, +2':''}">${resI('knight',14)}<u>${s.knights[i]}</u></i>`:'')}${lr(i)?`<i class="oro" title="Strada più lunga, +2">${resI('road',14)}<u>${C.roadLen(s,i)}</u></i>`:''}</span>`,'','']]}));
 /* stato e comandi */
 const kbd=k=>`<kbd class="ckb">${k}</kbd>`,offerta=cTradeCard(s,v),ulr=s.log[s.log.length-1]||'',ult=ulr.startsWith(s.names[s.cur]+' ')&&!/ tira: | propone uno | controfferta/.test(ulr)?esc(ulr.slice(s.names[s.cur].length+1)):'';let forte,cosa=T.hint,az='',mio=me;
 if(s.over||(ui.anim&&!me&&!s.over&&v>=0&&s.cur===v)){forte=s.over?'Partita finita':'Tocca a te';cosa=''}
 else if(me)forte=multiLocal()?esc(s.names[s.cur])+', tocca a te':'Tocca a te';
 else if(ph==='discard'){forte='Esce il 7';cosa='Scartano: '+Object.keys(s.disc).map(i=>esc(s.names[i])).join(', ')}
 else if(ph==='gold'){forte='Risorse a scelta';cosa='Scelgono: '+Object.keys(s.gold).map(i=>esc(s.names[i])).join(', ')}
 else{forte=`Tocca a ${esc(s.names[s.cur])}<span class="dots"></span>`;cosa={robber:'Sposta il ladro',steal:'Sceglie a chi rubare',roll:'Tira i dadi',setup:'Preparazione',sbp:'Costruzione speciale',rb:'Posa le strade gratuite',main:s.trade?'Ha proposto uno scambio':ult?ult[0].toUpperCase()+ult.slice(1):'Costruisce e scambia'}[ph]||''}
 if(pos){const q=cAnte(s,v,pos.a);forte=q.tit;cosa=q.txt+q.d.map(([n,d])=>` ${deltaH(d)}${q.d.length>1||n!==s.names[v]?' '+esc(n):Math.abs(d)===1?' punto':' punti'}`).join('');
  az=confermaH({si:['cok','',pos.si||CSI[pos.a.t]||'Conferma'],no:['cno']})}
 else if(offerta&&!s.over){forte=offerta.forte;cosa=offerta.cosa;az=offerta.az;mio=true}
 else if(me){
  if(ph==='roll')az=`<button class="b play" data-a="croll">${ic('dado',20)} Tira i dadi${kbd('R')}</button>${xs.map(x=>x.roll?x.roll(s,v):'').join('')}`;
  else if(ph==='steal'){forte='A chi rubi una carta?';cosa='Tocca un giocatore.';az=s.vict.map(i=>`<button class="b" data-a="csteal" data-v="${i}">${esc(s.names[i])} · ${carteTxt(C.cardsOf(s,i))}</button>`).join('')}
  else if(ui.cmode)az=`<button class="b" data-annulla data-a="cno">Annulla</button>${xs.map(x=>x.fatto?x.fatto(s,v):'').join('')}`;
  else if(ph==='main')az=`<button class="b" data-a="ctr">${ic('scambio',18)} Scambia${kbd('S')}</button><button class="b play" data-a="cend">Fine turno${kbd('E')}</button>`;
  else if(ph==='sbp')az=`<button class="b play" data-a="cend">Passa${kbd('E')}</button>`}
 /* finestre */
 let modal='';
 if(v>=0&&ph==='discard'&&s.disc&&s.disc[v])modal=cPickModal(s,v,'Esce il 7!','Hai troppe carte: scartane '+s.disc[v]+'.',s.disc[v],'cpk','cdiscok',K.filter(k=>mine[k]>0),mine);
 else if(v>=0&&ph==='gold'&&s.gold&&s.gold[v])modal=cPickModal(s,v,s.ev&&s.ev.some(e=>e.t==='aq')?'Acquedotto':'Terra d’oro','Scegli '+s.gold[v]+' '+(s.gold[v]>1?'risorse':'risorsa')+' dalla banca.',s.gold[v],'cpk','cgoldok',C.RES.filter(k=>s.bank[k]>0),Object.fromEntries(C.RES.map(k=>[k,s.bank[k]])));
 else if(me&&ui.cmod==='tr'&&ph==='main')modal=cTradeModal(s,v);
 else if(cT)modal=cTradeModal(s,v,cT);
 else if(me&&ui.cdev){const d=ui.cdev,due=d.card==='yop',sel=k=>due?(d.a===k)+(d.b===k):+(d.a===k);modal=`<div class="modal ctrm"><div class="box col"><h2>${CDV[d.card][0]}</h2><p>${due?'Scegli due risorse dalla banca (anche uguali).':'Scegli la risorsa: tutti gli altri ti danno quelle che hanno.'}</p><div class="kchips">${C.RES.map(k=>`<button class="kch ${sel(k)?'sel':''}" data-a="cdevpick" data-v="${k}">${resI(k,18)} ${CRN[k]}${sel(k)>1?' ×2':''}</button>`).join('')}</div><button class="b play" data-a="cdevok" ${d.a&&(!due||d.b)?'':'disabled'}>${d.a?(due?'Prendi '+[d.a,d.b].filter(Boolean).map(k=>CRN[k].toLowerCase()).join(' e '):'Prendi tutto: '+CRN[d.a].toLowerCase()):'Scegli'}</button><button class="b" data-annulla data-a="cdevx">Annulla</button></div></div>`}
 else if(v>=0&&ui.cdevs&&!s.noDev&&s.dev[v].length)modal=`<div class="modal"><div class="box col"><h2>Carte sviluppo</h2>${cDevs(s,v).map(d=>cDevRow(d)).join('')}<small class="muted">Una per turno; il cavaliere anche prima dei dadi.</small><button class="b" data-annulla data-a="cdevl">Chiudi</button></div></div>`;
 if(!modal&&v>=0)for(const x of xs){if(x.modal){const m=x.modal(s,v,me);if(m){modal=m;break}}}
 const end=s.over&&!ui.anim?`<div class="modal late" style="--late:${(.6*SP).toFixed(2)}s"><div class="box endbox win"><div class="crown">${ic('corona',48)}</div><h2>Vince ${esc(s.names[s.over.win])}!</h2><div class="scores">${s.names.map((n,i)=>`<div class="${i===s.over.win?'w':''}"><span>${esc(n)}</span><b>${s.over.scores[i]}</b><small>★</small></div>`).join('')}</div><div class="col"><button class="b play" data-a="rematch">Rivincita</button><button class="b disc" data-a="tolobby">Torna alla stanza</button></div></div></div>`:'';
 /* tavolo */
 const lampo=cLampo(cPro(s)),zoom=CZ.on(s);
 const tavolo=!ctl||tg||ui.cpeek?`<div class="cwrap">${boardH(s,tg,{mini:ctl,pezzo:(k,id)=>cPezzoDi(s,v,k,id),col:CPC[Math.max(0,v)],pos:pos&&pos.el,lampo,vista:CZ.vista})}${cDadiH(s)}<div class="czm">${zoom?`<button data-a="czoom" data-v="0" aria-label="Vista intera" title="Vista intera">${ic('x',20)}</button>`:`<button data-a="czoom" data-v="1" aria-label="Ingrandisci la plancia" title="Ingrandisci (anche pizzicando o con la rotella)">${ic('plus',20)}</button>`}</div>${ctl&&!tg?`<button class="b sm disc cpeekx" data-a="cpeek">Nascondi la plancia</button>`:''}</div>`
  :`<div class="cctl">${xs.map(x=>x.mid?x.mid(s):'').join('')}<div class="cctl-st">${s.over?'':me?'Tocca a te':'Tocca a <b>'+esc(s.names[s.cur])+'</b>'}</div>${cDadiH(s)}<div class="cctl-pl">${s.names.map((n,i)=>`<div class="${i===s.cur?'act':''}" style="--pc:${CPC[i]}"><i></i><span>${esc(n)}</span><b>${C.points(s,i,false)}★</b></div>`).join('')}</div><button class="b sm disc" data-a="cpeek">Guarda la plancia</button></div>`;
 const h=HUD.html({titolo:GN('catan'),cls:`n${s.n}${s.noDev?' cek':''}${s.lay?' mare':''}`,fatti,posti,giocatori:pl,tavolo:xs.map(x=>x.top?x.top(s):'').join('')+tavolo,/* con la propria offerta in corso il listino lascia il posto alle risposte */scheda:offerta&&s.trade.from===v&&!pos?'':cListinoH(s,v,me),stato:seats+HUD.riga(forte,'',mio,ui.busy?'Invio la mossa…':cosa).replace('<span class="h2-nar">&nbsp;</span>',''),azioni:az,mano:v>=0?cHandH(s,v):'',fine:modal+end});
 /* il registro è quello comune: qui le stesse righe si leggono con le icone dei pezzi */
 const L_=cLogH(s);return h.replace(fxLogRows(),()=>L_).replace(`<div class="h2-log">${(s.log||[]).slice().reverse().map(l=>`<div>${esc(l)}</div>`).join('')}</div>`,()=>`<div class="h2-log">${L_}</div>`)}
function cXpName(s){const n={mar:'Marinai',cek:'Città e Difensori',meb:'Carovane e Predoni',eep:'Rotte e Corsari'},a=(s.xt||[]).map(k=>n[k]).filter(Boolean);const sc=s.scen&&CATAN.EXTS.mar&&CATAN.EXTS.mar.SC[s.scen];return a.join(' + ')+(sc?' · '+sc.nome:'')}
/* un tocco sulla plancia: mostra l'anteprima della mossa; lo stesso punto toccato di nuovo la conferma */
function cTap(k,id){const s=G,v=viewer(),el=k+':'+id;id=+id;if(ui.cpos&&ui.cpos.el===el)return cConferma();
 if(ui.cpos&&ui.cpg&&ui.cpg.sel)ui.cpg.sel=[];
 const M=(s.phase==='main'||s.phase==='sbp')&&ui.cmode?cModeOf(s,ui.cmode):null,a=M?M.a(id,s,v):cMossa(s,v,k,id);if(!a)return;
 if(a.t)return cScegli(a,el,M&&M.si);if(a.ui){Object.assign(ui,a.ui);return render()}}
function cConferma(){const p=ui.cpos;if(!p)return;ui.cpos=null;return dispatch(p.a)}
function catanClick(a,v){const s=G;
 if(a==='cseat'){ui.ms=+v;ui.cpick=null;ui.cpos=null;return render()}
 if(a==='cscr'){ST('rg-cscr',cScr()==='ctl'?'full':'ctl');ui.cpeek=false;ui.cmode=null;ui.cpos=null;return render()}
 if(a==='cpeek'){ui.cpeek=!ui.cpeek;return render()}
 if(a==='czoom'){CZ.vai(+v);return render()}
 if(a==='cdevl'){ui.cdevs=!ui.cdevs;return render()}
 if(!myTurn())return;
 if(a==='ctg'){const[k,id]=v.split(':');return cTap(k,id)}
 const num=x=>+x;
 for(const x of cxs(s))if(x.click){const r=x.click(a,v);if(r!==undefined)return r}
 switch(a){
 case'croll':return dispatch({t:'roll'});
 case'cok':return cConferma();
 case'cno':if(ui.cpos){ui.cpos=null;if(ui.cpg&&ui.cpg.sel)ui.cpg.sel=[]}else{ui.cmode=null;ui.cpg=null}ui.err='';return render();
 case'cmode':ui.cmode=ui.cmode===v?null:v;ui.cpos=null;ui.err='';return render();
 case'csteal':return dispatch({t:'steal',p:num(v)});
 case'cbuy':ui.cmode=null;return cScegli({t:'buydev'});
 case'cend':return dispatch({t:'end'});
 case'cplay':ui.cdevs=false;ui.cmode=null;if(v==='yop'||v==='mono'){ui.cpos=null;ui.cdev={card:v,a:null,b:null};return render()}return cScegli({t:'play',card:v});
 case'cdevpick':{const d=ui.cdev;if(d.card==='mono'||!d.a)d.a=v;else if(!d.b)d.b=v;else{d.a=v;d.b=null}return render()}
 case'cdevok':{const d=ui.cdev;ui.cdev=null;return dispatch(d.card==='mono'?{t:'play',card:'mono',r:d.a}:{t:'play',card:'yop',a:d.a,b:d.b})}
 case'cdevx':ui.cdev=null;return render();
 case'ctr':ui.cmod='tr';ui.cof={};ui.cto=null;ui.cpos=null;ui.cmode=null;return render();
 case'ctrx':ui.cmod=null;return render();
 case'cbank':{const b=cBanca(s,viewer());if(!b)return;ui.cof={};return dispatch(b)}
 case'cstep':{const[k,d]=v.split(':');ui.cof[k]=Math.max(-s.res[viewer()][k],Math.min(9,(ui.cof[k]||0)+num(d)));return render()}
 case'cto':ui.cto=v==='a'?null:num(v);return render();
 case'coffer':{const{g,w}=cOff();ui.cmod=null;ui.cof=null;return dispatch({t:'offer',give:g,want:w,to:ui.cto==null?null:ui.cto})}
 case'caccept':return dispatch({t:'accept'});
 case'creject':return dispatch({t:'reject'});
 case'cdeal':return dispatch({t:'deal',p:num(v)});
 case'cdealc':{const c=s.trade&&cCtr(s.trade,num(v));return c&&dispatch({t:'deal',p:num(v),c:c.k})}
 case'cnoctr':return dispatch({t:'nocounter',p:num(v)});
 case'crila':{const c=s.trade&&cCtr(s.trade,num(v));if(!c)return;ui.cmod='tr';ui.cto=num(v);ui.cof=cGira(c.want,c.give,s.res[viewer()]);return render()}
 case'cctr':{const T=s.trade,q=viewer();if(!T||q<0)return;const c=cCtr(T,q);ui.cmod='ct';ui.ctk=T.k;ui.cof=c?cGira(c.give,c.want,s.res[q]):cGira(T.want,T.give,s.res[q]);return render()}
 case'cctrok':{const{g,w}=cOff();ui.cmod=null;ui.cof=null;return dispatch({t:'counter',give:g,want:w})}
 case'ccancel':return dispatch({t:'cancel'});
 case'cpk':{const[k,d]=v.split(':');ui.cpick=ui.cpick||{};ui.cpick[k]=Math.max(0,(ui.cpick[k]||0)+num(d));return render()}
 case'cdiscok':{const r=ui.cpick;ui.cpick=null;return dispatch({t:'discard',res:r})}
 case'cgoldok':{const r=ui.cpick;ui.cpick=null;return dispatch({t:'gold',res:r})}}}
/* suoni e tempi: i dadi suonano appena partono (pre), le carte volano ai proprietari da MOSSE.catan (22ge-catan-plancia.js) */
const CAFX={async pre(prev,ns){if(ns.ev.some(e=>e.t==='roll'))Snd.play('dice');return{}},async run(prev,ns){for(const e of ns.ev){
  if(e.t==='roll')await W(1150)
  else if(e.t==='build'||e.t==='kn'||e.t==='wall'){Snd.play('build');await W(250)}
  else if(e.t==='seven'||e.t==='attack'||e.t==='pillage'){Snd.play('atk');await W(350)}
  else if(e.t==='robber'||e.t==='pirate'){Snd.play('impact');await W(300)}
  else if(e.t==='steal'||e.t==='mono'||e.t==='mship'){Snd.play('whoosh');await W(250)}
  else if(e.t==='offer'||e.t==='counter'){Snd.play('deal');await W(150)}
  else if(e.t==='bank'||e.t==='trade'||e.t==='imp'||e.t==='metro'){Snd.play('coin');await W(250)}
  else if(e.t==='buydev'||e.t==='dev'||e.t==='prog'||e.t==='pplay'){Snd.play('draw');await W(250)}
  else if(e.t==='gain'||e.t==='goldpick'||e.t==='island'||e.t==='reveal'){Snd.play('coin');await W(150)}}
  endFx(ns)}};
