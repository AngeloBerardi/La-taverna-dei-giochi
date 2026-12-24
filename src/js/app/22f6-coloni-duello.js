/* ================= I COLONI: IL DUELLO – vista =================
   Guscio HUD.html. Tavolo sul mare: i due principati uno di fronte all'altro (carte quadrate: colonie e strade in mezzo, regioni agli angoli,
   espansioni sopra e sotto) e tra loro la fila dei mazzi, i dadi e i due segni. Sul telefono il mio principato è grande e quello dell'avversario è
   una striscia che si apre al tocco. Le carte sono piccoli diorami nostri fatti in Blender (tools/duello3d → assets/duello).
   Stato dei tocchi in ui.dqs (si azzera a ogni mossa). Mosse animate e stato mostrato durante l'animazione (ui.dqm): 22f7-coloni-duello-mosse.js. */
const CDS_SHORT={L:'Bosco',A:'Colline',G:'Campi',N:'Pascolo',R:'Montagna',O:'Miniera'};
const DQC=['#e2493a','#3f8fe0'],DQTIPO={ed:'Edificio',nave:'Nave',eroe:'Eroe',az:'Azione'};
/* che cosa fa ogni faccia del dado evento, in parole */
const DQEV=['Chi ha più di 7 risorse perde lana e oro.','Chi ha il segno del commercio ruba 1 risorsa.','Chi ha più abilità prende 1 risorsa.','Tutti prendono 1 risorsa a scelta.','Si scopre una carta evento.','Si scopre una carta evento.'];
const dqImg=(f,cls='')=>`<img class="${cls}" src="/assets/duello/${f}.webp" alt="" draggable="false">`;
const dqDado=(n,cls='')=>dqImg('d_'+n,'dq-f '+cls),dqDadoEv=(e,cls='')=>dqImg('ev_'+Math.min(4,e),'dq-f '+cls);
let dqPre=0;
function dqPrecarica(){if(dqPre)return;dqPre=1;const l=['strada','colonia','citta','dorso','dorso_ev','s_eroe','s_comm','bandito',...CDUEL.IDS,...Object.keys(CDUEL.EVNAME).map(k=>'e_'+k)];
 for(const t of CDUEL.TY)l.push('r_'+t,'g_'+t);for(let n=1;n<7;n++)l.push('d_'+n);for(let n=0;n<5;n++)l.push('ev_'+n);l.forEach(n=>{new Image().src='/assets/duello/'+n+'.webp'})}
/* un principato alla volta: telefoni e finestre basse; dal computer in su i due principati interi */
const dqUno=()=>!ui.tv&&(innerWidth<1100||innerHeight<600);
function cduMe(){const v=viewer();return v>=0?v:local().includes(1)&&!local().includes(0)?1:0}
/* merci che mancano per pagare un costo; e in parole */
function dqManca(P,cost){const o={};for(const t in cost){const h=CDUEL.regs(P).filter(x=>x[1].t===t).reduce((a,x)=>a+x[1].r,0);if(h<cost[t])o[t]=cost[t]-h}return o}
const dqLista=o=>Object.keys(o).map(t=>o[t]+' '+CDUEL.TN[t]).join(', ');
function cduCost(c,P){const m=P?dqManca(P,c):{};return Object.keys(c).map(t=>`<i class="cc t-${t}${m[t]?' manca':''}" title="${c[t]} ${CDUEL.TN[t]}">${dqImg('g_'+t)}<u>${c[t]}</u></i>`).join('')}
const DQP=[['fr','spada','forza'],['co','bilancia','commercio'],['ab','nota','abilità'],['pr','libro','progresso']];
const cduStat=cd=>DQP.filter(x=>cd[x[0]]).map(([k,i,n])=>`<i class="dq-st k-${k}" title="${cd[k]} ${n}">${ic(i,13)}<u>${cd[k]}</u></i>`).join('')+(cd.bo?`<i class="dq-st k-bo t-${cd.bo}" title="raddoppia">${dqImg('g_'+cd.bo)}<u>×2</u></i>`:'')+(cd.t?`<i class="dq-st k-bo t-${cd.t}" title="scambio 2 a 1">${dqImg('g_'+cd.t)}<u>2:1</u></i>`:'');
/* la carta intera: in mano, nelle scelte, in volo */
function cduCardH(id,cls,attrs,P){const cd=CDUEL.CARDS[id];
 return`<button class="dqc k-${cd.k}${cls||''}" ${attrs}><b>${esc(cd.n)}</b><span class="dq-q">${dqImg(id)}<span class="dq-sts">${cduStat(cd)}</span></span><em>${esc(cd.d)}</em><span class="cost">${Object.keys(cd.cost).length?cduCost(cd.cost,P):'<small>gratis</small>'}</span></button>`}
/* attributi di un pezzo del tavolo: data-m per l'ultima mossa e i voli; per la tastiera, .off fuori dalle mosse e un numero sui bersagli quando si sta scegliendo */
const cduM=(i,k)=>`data-m="cd${i}:${k}"`;
/* bersagli evidenziati: dipende dalla fase e dalla modalità scelta */
function cduTargets(s,me,d){const C=CDUEL,P=s.p[me],T={mine:new Set(),opp:new Set(),slots:new Set(),cols:new Set(),eL:'',eR:''};
 if(!myTurn()||s.cur!==me)return T;
 if(s.phase==='choose'){const q=s.pend[0];if(q&&q.p===me)C.opts(s,q).forEach(r=>(q.k==='gain'?T.mine:T.opp).add(r));return T}
 if(s.phase!=='main'||d.mode==='info')return T;
 const all=f=>C.regs(P).forEach(x=>{if(f(x[1]))T.mine.add(x[0])});
 if(d.mode==='place'){const id=s.hands[me][d.sel],cd=id&&C.CARDS[id];
  if(cd&&C.canPay(P,cd.cost)&&!(cd.uniq&&C.has(P,id)))P.cols.forEach((c,i)=>{for(const sd of['top','bot'])if(C.freeSlot(c,sd)>=0)T.slots.add(i+':'+sd)})}
 else if(d.mode==='trade')all(r=>r.t!==d.tr&&r.r<3);
 else if(d.mode==='orafo'){if(C.canPay(P,C.CARDS.orafo.cost))all(r=>r.r<3)}
 else if(d.mode==='carovana')all(r=>d.pick.length<2?r.r>0:r.r<3);
 else if(d.mode==='trasloco')all(()=>true);
 else if(d.mode==='gnave'){if(!d.pick.length){P.cols.forEach((c,i)=>{for(const sd of['top','bot'])if(c[sd].includes('gnave'))C.nb(i,sd).forEach(ref=>{if(C.R(P,ref).r>=2)T.mine.add(ref)})})}else all(r=>r.r<3)}
 else{const w=d.mode==='build'?d.w:d.mode==='scout'?'colonia':'';
  if((!w||w==='citta')&&C.canPay(P,C.COST.citta))P.cols.forEach((c,i)=>{if(c.c===1)T.cols.add(i)});
  const rd=(!w||w==='strada')&&C.canPay(P,C.COST.strada),co=(!w||w==='colonia')&&C.canPay(P,C.COST.colonia);
  if(P.rl?co:rd)T.eL='1';if(P.rr?co:rd)T.eR='1'}
 return T}
/* una regione: paesaggio, dado col numero, i tre posti delle merci (nel gioco vero si ruota la carta), nome */
function dqRegH(P,i,ref,r,attrs,cls=''){const C=CDUEL,j=+ref.slice(1),sd=ref[0]==='t'?'top':'bot',vic=[P.cols[j-1],P.cols[j]].filter(Boolean),x2=vic.some(c=>c[sd].some(id=>id&&C.CARDS[id].bo===r.t)),sal=vic.some(c=>c[sd].includes('magazzino'));
 return`<div class="dqr rg-${r.t} n${r.r}${cls}" ${cduM(i,ref)} ${attrs} aria-label="${CDS_SHORT[r.t]} ${r.n}, ${r.r} risorse">${dqImg('r_'+r.t,'dq-sc')}<span class="dqp">${[0,1,2].map(k=>`<i class="${k<r.r?'on':''}">${k<r.r?dqImg('g_'+r.t):''}</i>`).join('')}</span>`
  +`<span class="dqn">${dqDado(r.n)}</span>${x2||sal?`<span class="dq-ex">${x2?'<u>×2</u>':''}${sal?`<u title="al sicuro dai banditi">${ic('scudo',12)}</u>`:''}</span>`:''}<small>${CDS_SHORT[r.t]}</small></div>`}
/* le misure delle caselle le fa il CSS (container query) da colonne e righe: il tavolo riempie lo spazio su telefono e computer */
function cduBoard(s,i,mine,T){let nk=0;const num=on=>on&&T.num&&++nk<10?` data-k="${nk}"`:'',C=CDUEL,P=s.p[i],m=P.cols.length,tex=P.cols.some(c=>c.top.length>1)?1:0,bex=P.cols.some(c=>c.bot.length>1)?1:0;
 const yt=tex,yc=yt+1,yb=yc+1,hot=mine?T.mine:T.opp,pos=(x,y)=>`style="--x:${x};--y:${y}"`;let h='';
 P.rt.forEach((r,j)=>{const ref='t'+j,on=hot.has(ref);h+=dqRegH(P,i,ref,r,`${pos(2*j,yt)} data-a="cdreg" data-v="${i}:${ref}"${num(on)} role="button"`,on?' dqhot':' off')});
 P.rb.forEach((r,j)=>{const ref='b'+j,on=hot.has(ref);h+=dqRegH(P,i,ref,r,`${pos(2*j,yb)} data-a="cdreg" data-v="${i}:${ref}"${num(on)} role="button"`,on?' dqhot':' off')});
 P.cols.forEach((c,ci)=>{const x=1+2*ci,city=c.c===2,on=mine&&T.cols.has(ci);
  h+=`<div class="dqs${city?' city':''}${on?' dqhot':' off'}" ${pos(x,yc)} ${cduM(i,'c'+ci)}${mine?` data-a="cdcol" data-v="${ci}" role="button"`:''} aria-label="${city?'Città, 2 punti':'Colonia, 1 punto'}">${dqImg(city?'citta':'colonia','dq-sc')}<span class="dq-pv">${c.c}</span><small>${on?'Fai città':city?'Città':'Colonia'}</small></div>`;
  if(ci<m-1)h+=`<div class="dqroad built" ${pos(x+1,yc)}>${dqImg('strada','dq-sc')}</div>`;
  for(const sd of['top','bot'])c[sd].forEach((id,k)=>{const y=sd==='top'?yt-k:yb+k,on=mine&&T.slots.has(ci+':'+sd)&&!id&&k===C.freeSlot(c,sd);
   if(id){const cd=C.CARDS[id];h+=`<div class="dqx off k-${cd.k}" ${pos(x,y)} ${cduM(i,ci+sd+k)} data-a="cdinfo" data-v="${id}" role="button" aria-label="${esc(cd.n+': '+cd.d)}">${dqImg(id,'dq-sc')}<span class="dq-sts">${cduStat(cd)}</span><small>${esc(cd.n)}</small></div>`}
   else h+=`<div class="dqslot${on?' dqhot':''}" ${pos(x,y)} ${cduM(i,ci+sd+k)}${on?` data-a="cdslot" data-v="${ci}:${sd}"${num(1)} role="button" aria-label="Metti qui"`:''}></div>`})});
 const end=(x,built,on,side)=>{on=mine&&on;return`<div class="dqroad end ${built?'built':'ghost'}${on?' dqhot':''}" ${pos(x,yc)} ${cduM(i,side)}${on?` data-a="cdend" data-v="${side}"${num(1)} role="button" aria-label="${built?'Fonda una colonia':'Costruisci una strada'}"`:''}>${built?dqImg('strada','dq-sc'):''}${on?`<small>${built?'+ Colonia':'+ Strada'}</small>`:''}</div>`};
 h+=end(0,P.rl,T.eL,'L')+end(2*m,P.rr,T.eR,'R');
 return`<div class="dq-scorri" data-p="${i}"><div class="dqb" style="--cols:${2*m+1};--rows:${3+tex+bex};--rap:${m<3?1.2:1.45}">${h}</div></div>`}
/* l'avversario sul telefono: tutto il suo principato in una striscia, da toccare per aprirlo */
function dqMiniH(s,i){const P=s.p[i];let h='';const g=(x,r,cls,inner,a='')=>{h+=`<span class="${cls}" style="grid-column:${x};grid-row:${r}" ${a}>${inner}</span>`};
 P.rt.forEach((r,j)=>g(2*j+1,'1/4','dq-dr',dqRegH(P,i,'t'+j,r,'')+dqRegH(P,i,'b'+j,P.rb[j],'')));
 P.cols.forEach((c,ci)=>{const l=sd=>c[sd].filter(Boolean).map((id,k)=>`<i ${cduM(i,ci+sd+k)}>${dqImg(id)}</i>`).join('');
  g(2*ci+2,'1/4','dq-dc',`<span class="dq-dx">${l('top')}</span><span class="dqs${c.c===2?' city':''}" ${cduM(i,'c'+ci)}>${dqImg(c.c===2?'citta':'colonia','dq-sc')}<span class="dq-pv">${c.c}</span></span><span class="dq-dx">${l('bot')}</span>`)});
 const L=x=>`<span class="dq-vl${P[x]?' on':''}" ${cduM(i,x==='rl'?'L':'R')}></span>`;
 return`<button class="dqmini" style="--pc:${DQC[i]}" data-a="cdsee" aria-label="Guarda il principato di ${esc(s.names[i])}">${P.cols.length<3?`<span class="dq-mn"><b>${esc(s.names[i])}</b><small>tocca per aprire</small></span>`:""}<span class="dq-mg" style="--cols:${2*P.cols.length+1}">${L('rl')}${h}${L('rr')}</span></button>`}
/* la fila di mezzo: quattro mazzi, gli eventi, i dadi e i due segni, che scorrono verso chi li ha */
function cduStacksH(s,me,d){const C=CDUEL,mio=myTurn()&&s.cur===me,tocca=mio&&(s.phase==='draw'?d.sel!=null||s.hands[me].length<C.limit(s,me):s.phase==='exch'&&d.sel!=null),D=s.dice||ui.dqu,tira=mio&&s.phase==='roll';
 return`<div class="dq-mezzo"><div class="dqstacks">${s.stacks.map((x,k)=>`<button class="dqstack${d.to===k?' sel':''}${tocca&&(x.length||s.hands[me].length>C.limit(s,me)||s.phase==='exch')?' dqhot':' off'}"${tocca?` data-k="${k+1}"`:''} data-a="cdstack" data-v="${k}" ${x.length||tocca?'':'disabled'} aria-label="Mazzo ${k+1}, ${x.length} carte">${dqImg('dorso')}<b>${x.length}</b></button>`).join('')}
 <button class="dqev off" data-a="cdinfo" data-v="ev" aria-label="Eventi${s.nev?': '+esc(C.EVNAME[s.nev]):''}">${dqImg(s.nev?'e_'+s.nev:'dorso_ev')}<small>${s.nev?esc(C.EVNAME[s.nev].split(' ')[0]):'Eventi'}</small></button></div>
 <${tira?'button':'div'} class="dq-dadi${s.dice?'':' vecchi'}${tira?' pronti':''}"${tira?' data-a="cdroll" aria-label="Tira i dadi"':''}>${dqDado(D?D.n:1)}${dqDadoEv(D?D.e:4)}</${tira?'button':'div'}>
 <div class="dq-segni">${[['eroe','comando','forza'],['comm','commercio','commercio']].map(([k,n,c])=>{const h=s.tok[k];return`<span class="dq-segno k-${k} ${h==null?'mezzo':h===me?'giu':'su'}" title="Segno del ${n} (3 o più punti ${c}): ${h==null?'libero':esc(s.names[h])}">${dqImg('s_'+k)}</span>`}).join('')}</div></div>`}
const dqPunti=(s,i)=>DQP.map(([k,icn,n])=>`<i title="${n}">${ic(icn,16)}<u>${CDUEL.pts(s,i,k)}</u><span>${n}</span></i>`).join('');
/* computer e TV: la targa accanto a ogni principato */
const dqTargaH=(s,i)=>`<div class="dq-targa${i===s.turn&&!s.over?' act':''}" data-p="${i}" style="--pc:${DQC[i]}"><b>${esc(s.names[i])}</b><span class="dq-tp"><strong>${CDUEL.vp(s,i)}</strong><small>di ${s.goal} punti</small></span><div class="dq-tq">${dqPunti(s,i)}</div><span class="dq-tc" title="carte in mano">${s.hands[i].map(()=>dqImg("dorso")).slice(0,7).join("")}<u>${s.hands[i].length}</u></span></div>`;
/* che cosa si costruisce e quanto costa: sempre in vista */
function dqCostrH(s,me,d){const C=CDUEL,P=s.p[me],mio=myTurn()&&s.cur===me&&s.phase==='main';
 if(d.menu&&mio)return`<div class="dq-costr menu"><div class="dqtrm">${C.TY.map(t=>{const k=C.rate(P,t),have=C.regs(P).filter(x=>x[1].t===t).reduce((a,x)=>a+x[1].r,0);return`<button class="dqtt t-${t}" data-a="cdtr" data-v="${t}" ${have>=k?'':'disabled'} aria-label="Dai ${k} ${C.TN[t]}">${dqImg('g_'+t)}<u>${k}:1</u></button>`}).join('')}</div><button class="dq-cb no" data-annulla data-a="cdtrm" aria-label="Chiudi gli scambi">${ic('x',18)}</button></div>`;
 return`<div class="dq-costr">${[['strada','Strada'],['colonia','Colonia'],['citta','Città']].map(([k,n])=>`<button class="dq-cb${mio&&C.canPay(P,C.COST[k])?' si':''}${d.mode==='build'&&d.w===k?' sel':''}" data-a="cdb" data-v="${k}" aria-label="${n}: ${dqLista(C.COST[k])}">${dqImg(k)}<span>${n}</span><span class="cost">${cduCost(C.COST[k],P)}</span></button>`).join('')}
 <button class="dq-cb sc" data-a="cdtrm" ${mio?'':'disabled'} aria-label="Scambia risorse">${ic('scambio',20)}<span>Scambia</span></button></div>`}
function cduTavolo(s,me,d,T,tv){const op=1-me,uno=dqUno()&&!tv,showOp=uno&&(T.opp.size>0||!!d.seeOp);
 const lato=(i,cls)=>`<div class="dqside ${cls}" data-chi="${i}" style="--pc:${DQC[i]}">${cduBoard(s,i,!tv&&i===me,T)}</div>`,mezzo=cduStacksH(s,me,d);
 if(uno)return`<div class="dqt one">${showOp?`<div class="dq-chi" style="--pc:${DQC[op]}"><b>${esc(s.names[op])}</b><button class="dqsee" data-a="cdsee">Torna al tuo</button></div>${mezzo}${lato(op,'op grande')}`:dqMiniH(s,op)+mezzo+lato(me,'me grande')}</div>`;
 const R=i=>3+(s.p[i].cols.some(c=>c.top.length>1)?1:0)+(s.p[i].cols.some(c=>c.bot.length>1)?1:0),ev=s.nev;
 return`<div class="dqt due${tv?' tv':''}" style="--mz:${R(op)+R(me)>7?11.5:14.5}cqh;--ro:${R(op)};--rm:${R(me)};--fo:${(R(op)*.92).toFixed(2)}fr;--fm:${R(me)}fr">${dqTargaH(s,op)}${lato(op,'op')}<button class="dq-evc" data-a="cdinfo" data-v="ev">${dqImg(ev?'e_'+ev:'dorso_ev')}<b>${ev?esc(CDUEL.EVNAME[ev]):'Eventi'}</b><small>${ev?'ultimo evento':'nessuno ancora'}</small></button>${mezzo}${dqTargaH(s,me)}${lato(me,'me')}${tv?'<span></span>':dqCostrH(s,me,d)}</div>`}
function cduHandH(s,me,d){const C=CDUEL,P=s.p[me],cards=s.hands[me].map((id,i)=>{const cd=C.CARDS[id],pay=C.canPay(P,cd.cost)&&!(cd.uniq&&C.has(P,id));
  return cduCardH(id,(d.sel===i?' sel':'')+(pay?'':' dim'),`data-a="cdhand" data-v="${i}" data-lente aria-label="${esc(cd.n+': '+cd.d)}"`,P)});
 return cards.length?fanRowsH(cards,8):'<span class="muted">Nessuna carta in mano</span>'}
/* perché una carta non si può giocare adesso */
function dqPerche(s,me,id){const C=CDUEL,P=s.p[me],cd=C.CARDS[id],m=dqManca(P,cd.cost);
 if(Object.keys(m).length)return'Ti manca: '+dqLista(m)+'.';if(cd.uniq&&C.has(P,id))return'Ne hai già una nel principato.';
 if(s.phase==='main'){if(id==='veggente')return'Si gioca prima di tirare i dadi.';if(id==='cartografo'&&!(P.rl||P.rr))return'Serve una strada libera in fondo.';
  if(id==='cartografo'&&!C.canPay(P,C.COST.colonia))return'Per la colonia ti manca: '+dqLista(dqManca(P,C.COST.colonia))+'.';
  if(cd.k!=='az'&&!P.cols.some(c=>C.freeSlot(c,'top')>=0||C.freeSlot(c,'bot')>=0))return'Nessun posto libero: costruisci una colonia o una città.'}
 return''}
function cduHint(s,me,d){const C=CDUEL,q=s.pend[0],id=d.sel!=null?s.hands[me][d.sel]:null;
 if(s.phase==='roll')return d.mode==='veg'?'Veggente: scegli il numero del dado.':'Tira i dadi, poi costruisci e gioca carte.';
 if(s.phase==='choose')return q.k==='gain'?q.w+': tocca una tua regione, riceve 1 risorsa.':q.w+': tocca una regione dell’avversario e prendi 1 risorsa.';
 if(s.phase==='main')return{place:'Tocca un posto illuminato.',trade:'Dai '+(d.tr?C.rate(s.p[me],d.tr)+' '+C.TN[d.tr]:'')+': tocca la regione che riceve 1 risorsa.',orafo:'Tocca le 2 regioni che ricevono ('+d.pick.length+'/2).',
   carovana:d.pick.length<2?'Tocca le 2 risorse da dare ('+d.pick.length+'/2).':'Ora tocca 2 regioni da riempire ('+(d.pick.length-2)+'/2).',trasloco:'Tocca le due regioni da scambiare ('+d.pick.length+'/2).',
   gnave:d.pick.length?'Veliero: tocca la regione che riceve 1 risorsa.':'Veliero: tocca la regione da cui dare 2 risorse.',scout:'Tocca la strada in fondo e scegli le 2 regioni.'}[d.mode]||'Costruisci, gioca carte o scambia.';
 if(s.phase==='draw'){const lim=C.limit(s,me),n=s.hands[me].length;return n>lim?(id?'Tocca il mazzo sotto cui metterla.':'Hai troppe carte: scegline una da scartare.'):'Pesca da un mazzo ('+n+' di '+lim+').'}
 if(s.phase==='exch')return d.sel==null?'Se vuoi, cambia una carta della mano.':d.to==null?'Tocca il mazzo sotto cui metterla.':d.look?'Tocca il mazzo da guardare (costa 2 risorse).':'Tocca il mazzo da cui pescare.';
 return''}
/* la carta scelta (o la costruzione): grande, con effetto, costo e che cosa manca */
function dqSchedaH(o){return`<div class="dq-sch"><span class="dq-si">${dqImg(o.img)}</span><div class="dq-sx"><b>${esc(o.nome)}</b><small>${o.tipo}</small><p>${esc(o.testo)}</p><span class="cost">${o.costo}</span></div><div class="dq-sf"><span class="${o.no?'dq-no':'dq-ok'}">${esc(o.no||o.ora||'')}</span><button class="b cfb-no" data-annulla data-a="cdcancel">Annulla</button></div></div>`}
function dqComandi(s,me,d){const C=CDUEL,P=s.p[me],mio=myTurn()&&s.cur===me&&!needCover(),riga=(b='')=>`<div class="dq-riga">${HUD.stato(s,'',mio?esc(cduHint(s,me,d)):'')}${b?`<div class="dq-bt">${b}</div>`:''}</div>`;
 if(!mio)return riga();
 const id=d.sel!=null?s.hands[me][d.sel]:null;
 if(d.mode==='veg')return riga(`<div class="dqnum">${[1,2,3,4,5,6].map(n=>`<button data-a="cdvn" data-v="${n}" data-k="${n}" aria-label="Numero ${n}">${dqDado(n)}</button>`).join('')}</div><button class="b cfb-no" data-annulla data-a="cdcancel">Indietro</button>`);
 if(id&&s.phase!=='exch'){const cd=C.CARDS[id];return dqSchedaH({img:id,nome:cd.n,tipo:DQTIPO[cd.k]+(cd.k==='az'?'':' · '+(cduStat(cd)||'')),testo:cd.d,costo:Object.keys(cd.cost).length?cduCost(cd.cost,P):'<small>gratis</small>',no:s.phase==='draw'?'':dqPerche(s,me,id),ora:cduHint(s,me,d)})}
 if(d.mode==='build'){const w=d.w,m=dqManca(P,C.COST[w]),T=cduTargets(s,me,d),n={strada:'Strada',colonia:'Colonia',citta:'Città'}[w];
  return dqSchedaH({img:w,nome:n,tipo:w==='strada'?'Costruzione':(w==='citta'?2:1)+(w==='citta'?' punti':' punto'),testo:{strada:'Allunga il principato: serve per fondare una colonia.',colonia:'Porta 2 regioni nuove e 2 posti per le carte.',citta:'Sopra una colonia: altri 2 posti per le carte.'}[w],costo:cduCost(C.COST[w],P),
   no:Object.keys(m).length?'Ti manca: '+dqLista(m)+'.':T.eL||T.eR||T.cols.size?'':w==='colonia'?'Serve prima una strada libera in fondo.':w==='citta'?'Hai già solo città.':'Hai già le strade: fonda una colonia.',ora:'Tocca il posto illuminato.'})}
 if(d.mode)return riga('<button class="b cfb-no" data-annulla data-a="cdcancel">Annulla</button>');
 if(s.phase==='roll')return riga(`${s.hands[me].includes('veggente')?'<button class="b" data-a="cdveg">Veggente</button>':''}<button class="b play" data-a="cdroll">${ic('dado',18)} Tira i dadi</button>`);
 if(s.phase==='main')return riga(`${C.has(P,'gnave')?'<button class="b" data-a="cdgn">Veliero</button>':''}<button class="b play" data-a="cdfin">Fine azioni</button>`);
 if(s.phase==='exch')return riga(`${d.sel==null?'':`<button class="b${d.look?' on':''}" data-a="cdlook">Guarda (2 ris.)</button>`}<button class="b play" data-a="cdskip">Salta</button>`);
 return riga()}
function cduScoutH(s,d){if(d.scoutSide==null)return'';const idx=s.regs.map((r,j)=>[r,j]).sort((a,b)=>CDUEL.TY.indexOf(a[0].t)-CDUEL.TY.indexOf(b[0].t)||a[0].n-b[0].n);
 return`<div class="modal dq-mod"><div class="box"><h3>Scegli 2 regioni (${d.sc.length}/2)</h3><div class="dqscout">${idx.map(([r,j])=>`<button class="dqr rg-${r.t}${d.sc.includes(j)?' dqhot':''}" data-a="cdsc" data-v="${j}" aria-label="${CDS_SHORT[r.t]} ${r.n}">${dqImg('r_'+r.t,'dq-sc')}<span class="dqn">${dqDado(r.n)}</span></button>`).join('')}</div><div class="col"><button class="b disc" data-annulla data-a="cdscx">Annulla</button></div></div></div>`}
function cduPickH(s,me){if(s.phase!=='pick'||!s.look||s.look.p!==me||!myTurn())return'';
 return`<div class="modal dq-mod"><div class="box"><h3>Scegli una carta del mazzo</h3><div class="dqpick">${s.stacks[s.look.stack].map((id,j)=>cduCardH(id,'',`data-a="cdpick" data-v="${j}"`)).join('')}</div></div></div>`}
function cduInfoH(s){const id=ui.cdinfo;if(!id)return'';const C=CDUEL,cd=C.CARDS[id],ev=s.nev;
 const body=cd?`<div class="dqbig k-${cd.k}">${dqImg(id)}<span class="dq-sts">${cduStat(cd)}</span></div><h3>${esc(cd.n)}</h3><small>${DQTIPO[cd.k]}</small><p>${esc(cd.d)}</p><p class="cost">${Object.keys(cd.cost).length?cduCost(cd.cost):'Gratis'}</p>`
  :`<div class="dqbig">${dqImg(ev?'e_'+ev:'dorso_ev')}</div><h3>${ev?esc(C.EVNAME[ev]):'Eventi'}</h3><p>${ev?esc(C.EVDESC[ev]):'Nessun evento pescato finora.'}</p><small>${s.evs.length} carte nel mazzo</small>`;
 return`<div class="modal dq-mod"><div class="box dq-info">${body}<div class="col"><button class="b disc" data-annulla data-a="cdinfox">Chiudi</button></div></div></div>`}
function cduEndH(s){const w=s.over.win;return`<div class="modal late dq-mod" style="--late:${(.6*SP).toFixed(2)}s"><div class="box endbox win"><div class="dqbig">${dqImg('citta')}</div><h2>Vince ${esc(s.names[w])}!</h2><div class="scores">${s.names.map((n,i)=>`<div class="${i===w?'w':''}"><span>${esc(n)}</span><b>${s.over.scores[i]}</b><small>punti</small></div>`).join('')}</div><div class="col"><button class="b play" data-a="rematch">Rivincita</button><button class="b disc" data-a="tolobby">Torna alla stanza</button></div></div></div>`}
/* mentre una mossa si anima si disegna lo stato mostrato fin lì, non quello finale */
const dqVista=()=>ui.anim&&ui.dqm&&G&&ui.dqm.evn===G.evn&&ui.dqm.gid===G.gid?ui.dqm.s:G;
function cduH(){dqPrecarica();const s=dqVista(),C=CDUEL,watch=!!ui.tv||!local().length,me=cduMe(),cover=needCover(),key=s.gid+':'+G.evn+':'+me;
 if(ui.cdk!==key){ui.cdk=key;ui.dqs={}}
 const d=ui.dqs;d.pick=d.pick||[];d.sc=d.sc||[];
 const T=cduTargets(s,me,d);T.num=s.phase==='choose'||!!d.mode;queueMicrotask(dqDopo);
 const scelta=myTurn()&&s.cur===me&&!cover&&(d.sel!=null&&s.phase!=='exch'||d.mode==='build');
 return HUD.html({titolo:GN('coloniduello'),fatti:[`A <b>${s.goal}</b> punti`,`Turno <b>${s.tn}</b>`,...(s.dice?[`${esc(C.EVN[s.dice.e])}`]:[])],
  posti:HUD.posti(s,i=>({punti:C.vp(s,i)+`<small>/${s.goal}</small>`,c:DQC[i],sotto:'',ris:[['mano_',s.hands[i].length,'carte in mano'],...DQP.map(([k,icn,n])=>[icn,C.pts(s,i,k),n]).filter(x=>x[1]||!dqUno())].map(x=>x[0]==='mano_'?[`<span class="dq-cm">${dqImg('dorso')}</span>`,x[1],x[2]]:x)})),
  tavolo:cduTavolo(s,me,d,T),scheda:dqUno()&&!watch&&!scelta?dqCostrH(s,me,d):'',azioni:watch?'':dqComandi(s,me,d),
  mano:watch?'':cover?coverH(s.cur):`<div class="dqhand">${cduHandH(s,me,d)}</div>`,fine:(G.over&&!ui.anim?cduEndH(G):'')+cduScoutH(s,d)+cduPickH(s,me)+cduInfoH(s)})}
/* dopo il disegno: i principati larghi tornano dov'erano scorsi, o dove c'è qualcosa da toccare */
function dqDopo(){if(!G||G.g!=='coloniduello')return;ui.dqx=ui.dqx&&ui.dqx.gid===G.gid?ui.dqx:{gid:G.gid};
 document.querySelectorAll('.dq-scorri').forEach(e=>{const w=e.scrollWidth-e.clientWidth;if(w<2)return;const p=e.dataset.p,x=ui.dqx[p];e.scrollLeft=x==null?w/2:x;
  if(ui.anim||!ui.dqs||!ui.dqs.mode&&G.phase!=='choose')return;const r=e.getBoundingClientRect(),h=[...e.querySelectorAll('.dqhot')].map(t=>t.getBoundingClientRect());if(h.length&&!h.some(q=>q.left>=r.left-4&&q.right<=r.right+4))e.scrollLeft+=h[0].left-r.left-r.width/2+h[0].width/2})}
document.addEventListener('scroll',e=>{const t=e.target;if(t.classList&&t.classList.contains('dq-scorri')&&ui.dqx)ui.dqx[t.dataset.p]=t.scrollLeft},true);
addEventListener('resize',()=>{if(ui.screen==='game'&&G&&G.g==='coloniduello'&&!ui.anim&&!!document.querySelector('.dqt.one')!==dqUno()&&!ui.tv)render()});
/* schermo comune: i due principati uno di fronte all'altro, mai le mani */
function cduTVH(){dqPrecarica();const s=dqVista(),C=CDUEL,T={mine:new Set(),opp:new Set(),slots:new Set(),cols:new Set()};
 return TVT.page(s,{side:true,state:s.over?'Partita finita':TVT.turn(s,s.cur),
  seat:i=>({act:i===s.turn&&!s.over,c:DQC[i],body:TVT.backs(s.hands[i].length),tag:C.vp(s,i)+' punti'}),
  center:`<div class="dqtv">${cduTavolo(s,1,{},T,true)}</div>`,
  right:`<div class="tv3-lt">Fino a ${s.goal} punti</div>${TVT.rows(s.names.map((n,i)=>({n:esc(n),v:C.vp(s,i),st:`<span>forza ${C.pts(s,i,'fr')} · commercio ${C.pts(s,i,'co')}</span>`,c:DQC[i],act:i===s.turn&&!s.over})))}`,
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
  if(s.phase==='main'){if(d.sel===i){reset();return render()}reset();Snd.play('sel');d.seeOp=false;d.sel=i;const cd=C.CARDS[id];
   d.mode=cd.k!=='az'?'place':dqPerche(s,me,id)?'info':id==='cartografo'?'scout':id}
  else if(s.phase==='roll'||s.phase==='choose'){ui.cdinfo=id}
  else{d.sel=d.sel===i?null:i;d.to=null}
  return render()}
 if(a==='cdslot'){const[c,sd]=v.split(':');if(d.mode==='place')return dispatch({t:'play',i:d.sel,col:+c,side:sd});return}
 if(a==='cdcol'){if(s.phase==='main'&&(!d.mode||d.mode==='build'&&d.w==='citta'))return dispatch({t:'build',w:'citta',col:+v});return}
 if(a==='cdend'&&s.phase==='main'){const built=v==='L'?P.rl:P.rr;
  if(!built)return dispatch({t:'build',w:'strada',side:v});
  if(d.mode==='scout'){d.scoutSide=v;d.sc=[];return render()}
  return dispatch({t:'build',w:'colonia',side:v})}
 if(a==='cdsc'){const j=+v;if(d.sc.includes(j))d.sc=d.sc.filter(x=>x!==j);else d.sc.push(j);
  if(d.sc.length===2){const side=d.scoutSide,sc=d.sc.slice();reset();return dispatch({t:'build',w:'colonia',side,scout:sc})}return render()}
 if(a==='cdscx'){d.scoutSide=null;d.sc=[];return render()}
 if(a==='cdb'){if(s.phase!=='main')return;const via=d.mode==='build'&&d.w===v;reset();if(!via){d.mode='build';d.w=v;d.seeOp=false;Snd.play('sel')}return render()}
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
