/* ================= THE GANG ================= */
const GCOL=['w','y','o','r'];
/* carte da poker: il distintivo dei punti di Regicidio non c'entra (classe gk) */
function gcardH(id,o={}){o={...o,cls:'gk '+(o.cls||'')};if(id==='JX')return`<div class="card X jx ${o.cls}" ${o.attrs||''}><div class="ix"><span>J</span><i>★</i></div><div class="ix r"><span>J</span><i>★</i></div><div class="art" style="--su:#7a3cff">${ART.J}<em>★</em></div></div>`;return cardH(id,{...o,nofoil:true})}
/* gettone: numero al centro e altrettante stelle ad arco (disegnate, così restano nitide anche in piccolo) */
const GSTELLA='M0-9L2.6-3L9-2.6L4.1 1.6L5.7 8L0 4.5L-5.7 8L-4.1 1.6L-9-2.6L-2.6-3Z';
const gStelle=n=>`<svg viewBox="0 0 100 100" aria-hidden="true">${Array.from({length:n},(_,i)=>{const a=(i-(n-1)/2)*.62;return`<path d="${GSTELLA}" transform="translate(${(50+27*Math.sin(a)).toFixed(1)} ${(52-27*Math.cos(a)).toFixed(1)}) scale(.82)"/>`}).join('')}</svg>`;
function chipH(r,star,o={}){return`<div class="gchip c${GCOL[r]} ${o.dk?'dk':''} ${o.cls||''}" ${o.attrs||''}><i>${gStelle(star)}</i><b>${star}</b>${o.dentro||''}</div>`}
/* caveau (sportello) e allarme (sirena) */
const gIco=(k,on)=>`<svg class="gico ${k}${on?' on':''}" viewBox="0 0 24 24" width="19" height="19" aria-hidden="true">${k==='cav'?'<rect x="2" y="2" width="20" height="20" rx="3"/><circle cx="12" cy="12" r="6.5"/><path d="M12 5.5V18.5M5.5 12H18.5"/>':'<path d="M5 18V12A7 7 0 0 1 19 12V18Z"/><path d="M3 21H21M12 1V3M3 5L5 7M21 5L19 7"/>'}</svg>`;
/* posti dei compagni attorno all'ovale (computer), in percentuale: da sinistra in senso orario, io sono in basso al centro */
const GPOSTI={2:[[11,40],[89,40]],3:[[10,46],[50,13],[90,46]],4:[[9,55],[27,14],[73,14],[91,55]],5:[[9,60],[18,17],[50,13],[82,17],[91,60]]};
/* chi ha appena passato: gli ultimi s.passes prima di chi è di turno */
const gPassa=(s,i)=>s.phase==='chips'&&(s.cur-i+s.n-1)%s.n<s.passes;
/* di chi è un gettone, a chi l'ha preso e quante mosse fa (s.tk e s.mv mancano nelle partite salvate prima) */
function gStoria(s,r,st){const p=s.chips[r][st-1],k=s.tk&&s.tk[r]&&s.tk[r][st-1];if(p<0)return'Libero';const f=k?s.mv-k.m:0;
 return`${esc(s.names[p])}${k?`, ${k.da>=0?'rubato a '+esc(s.names[k.da]):'preso dal centro'} ${f<=0?'ora':f===1?'1 mossa fa':f+' mosse fa'}`:''}`}
function gangH(){const s=G,v=viewer(),cover=needCover(),mine=myTurn(),r=s.round,row=s.chips[r],io=v>=0?v:s.cur,can=mine&&s.phase==='chips',ho=row.indexOf(s.cur)+1;
 const vaults=[0,1,2].map(i=>gIco('cav',i<s.vaults)).join(''),alarms=Array.from({length:s.maxAlarm},(_,i)=>gIco('all',i<s.alarms)).join('');
 const cards=[...s.chal.map(c=>`<button class="gc chal" data-a="gcard" data-v="c${c}"><small>Sfida</small>${esc(GANG.CHAL[c].n)}</button>`),s.spec?`<button class="gc spec ${s.used?'used':''}" data-a="gcard" data-v="s${s.spec}"><small>Specialista${s.used?' · usato':''}</small>${esc(GANG.SPEC[s.spec].n)}</button>`:''].join('');
 const info=[...s.info.map(t=>`<div>${esc(t)}</div>`),...(v>=0?s.priv[v].map(t=>`<div class="pv">Solo per te: ${esc(t)}</div>`):[])].join('');
 /* carte comuni: ogni fase ha la sua etichetta col colore dei gettoni che si prendono in quel giro */
 const fase=(k,t,w)=>`<span class="gfs c${GCOL[k]}${r===k?' ora':r>k?' fatta':''}" style="grid-column:span ${w}">${t}</span>`;
 const board=`<div class="gbd">${fase(1,'Flop',3)}${fase(2,'Turn',1)}${fase(3,'River',1)}<div class="board" id="board">${[0,1,2,3,4].map(i=>s.board[i]?`<div class="bslot">${gcardH(s.board[i],{cls:seen.p.has(s.board[i])?'':'flip'})}</div>`:'<div class="bslot empty"></div>').join('')}</div></div>`;seen.p=new Set(s.board);
 /* un gettone del giro, al centro o davanti a chi l'ha preso: stesso segno (data-m), così vola da un posto all'altro */
 const gett=st=>{const o=row[st-1],lk=GANG.locked(s,r,st),ok=can&&o!==s.cur&&!(lk&&o>=0)&&!(ho&&GANG.locked(s,r,ho));
  return chipH(r,st,{dk:lk&&o>=0,cls:(ok?'can':'')+(o>=0&&o===v?' mio':''),dentro:`<span class="gtip">${gStoria(s,r,st)}</span>`,
   attrs:`data-m="ch${st}" ${ok?`data-a="take" data-v="${st}" data-k="${st}" role="button" tabindex="0" aria-label="${o>=0?`Ruba a ${esc(s.names[o])} il gettone da ${st}`:`Prendi il gettone da ${st}`}"`:''}`})};
 const posto=(i,xy)=>{const st=row.indexOf(i)+1;return`<div class="gp${i===s.cur&&s.phase!=='summary'?' act':''}${i===io?' io':''}" data-m="gp${i}" ${xy?`style="--x:${xy[0]}%;--y:${xy[1]}%"`:''}><b>${esc(s.names[i])}</b><div class="gpg">${st?gett(st):`<span class="gvuoto">${i===io?'tu':''}</span>`}</div><small${gPassa(s,i)?' class="pas">passa':'>&nbsp;'}</small></div>`};
 const altri=Array.from({length:s.n-1},(_,k)=>(io+k+1)%s.n);
 const pool=`<div class="gpool"><span class="gfs c${GCOL[r]} ora">${GANG.RND_N[r]} · gettoni ${GANG.COLP[r]}</span><div class="center" id="gcenter">${row.map((o,i)=>o<0?gett(i+1):`<span class="gvuoto">${i+1}</span>`).join('')}</div></div>`;
 const tav=`<div class="gtav n${s.n}${cards||innerHeight<740?' stretta':''}"><div class="gps">${altri.map((i,k)=>posto(i,GPOSTI[s.n-1][k])).join('')}</div>${board}<div class="gbs">${pool}${posto(io)}</div></div>`;
 /* accanto a ogni posto, in piccolo, i gettoni dei giri passati */
 const storia=i=>`<span class="hist">${[0,1,2,3].map(k=>{const st=s.chips[k].indexOf(i)+1;if(k>=r&&s.phase!=='summary'||!st)return`<span class="gslot c${GCOL[k]}"></span>`;if(s.hidden[k]&&k<r)return'<span class="gslot">?</span>';return chipH(k,st,{cls:'old'})}).join('')}</span>`;
 const pl=HUD.posti({names:s.names,cur:s.phase==='summary'?-1:s.cur,over:s.over,log:s.log},i=>({sotto:storia(i),ultima:HUD.ultima(s,i).replace('il gettone ','').replace(' da ',' '),ris:s.muscle===i?[['pugnale','','Muscoli']]:[]}));
 let bub=HUD.stato(s),ctl='',extra='';
 if(s.phase==='chips'){const bloccato=ho&&GANG.locked(s,r,ho),liberi=row.some(o=>o<0);
  bub=HUD.stato(s,'Più stelle = pensi di avere una mano più forte. Il giro finisce quando tutti hanno un gettone e tutti passano di fila.',mine?(bloccato?'Il tuo gettone è bloccato: puoi solo passare':ho?'Passa, oppure tocca un altro gettone':liberi?'Tocca un gettone al centro o di un compagno':'Tocca il gettone di un compagno'):'');
  if(mine){ctl=`${ho?'<button class="b play" data-a="gpass">Passo</button>':''}${s.spec&&!s.used&&GANG.SPEC[s.spec].use?`<button class="b sm ${ui.gspec?'on':''}" data-a="gspec">Usa ${esc(GANG.SPEC[s.spec].n)}</button>`:''}`;
   if(ui.gspec)extra=specPanel(s)}}
 else if(s.phase==='hack')bub=HUD.stato(s,'',mine?'Hacker: tocca la carta da scartare':'');
 else if(s.phase==='coord')bub=HUD.stato(s,'',mine?'Coordinatore: tocca la carta da passare a sinistra':'');
 else if(s.phase==='guess'){const g=s.guess,kind=g.kind==='both'?(g.done.retina==null?'retina':'finger'):g.kind;bub=HUD.stato(s,'',`Decidete insieme: ${kind==='retina'?'quale valore ha sicuramente':'che combinazione ha'} ${esc(s.names[g.top])} (rosso più alto)?`);
  if(mine)extra=`<div class="guess">${kind==='retina'?gValori('gguess','retina|'):GANG.CAT.slice(0,9).map((x,i)=>`<button class="b sm" data-a="gguess" data-v="finger|${i}">${x}</button>`).join('')}</div>`}
 const hand=cover?coverH(s.cur):v>=0?fanH(s.hands[v],gcardH,{mine:mine&&(['hack','coord'].includes(s.phase)||!!ui.gspec)}):'';
 if(v>=0&&!cover)ctl+=`<button class="h2-txt" data-a="hguide">${s.board.length?'Hai: '+GANG.CAT[GANG.handOf(s,v)[0]]:'Guida alle mani'}</button>`;
 const sum=s.phase==='summary'&&!ui.anim?gangSummary(s):'';
 return HUD.html({titolo:GN('gang'),fatti:[`Colpo <b>${s.heist}</b>`,`Giro <b>${GANG.RND_N[r]}</b>`,`Caveau <b title="${s.vaults} su 3">${vaults}</b>`,`Allarmi <b title="${s.alarms} su ${s.maxAlarm}">${alarms}</b>`],posti:pl,
  tavolo:`${cards?`<div class="gcs">${cards}</div>`:''}<div class="felt gang">${pienoH(tav,2.2)}</div>`,scheda:(info?`<div class="ginfo">${info}</div>`:'')+(extra?`<div class="gpan">${extra}</div>`:''),stato:bub,azioni:ctl,mano:hand,fine:sum+(ui.gcard?gcardModal():'')+(ui.hguide?handGuide():'')})}
const gValori=(a,pre='')=>['2','3','4','5','6','7','8','9','10','J','Q','K','A'].map(x=>`<button class="b sm" data-a="${a}" data-v="${pre}${x}">${x}</button>`).join('');
function specPanel(s){const id=s.spec,me=s.cur;let body='';
 if(id===1)body=`<p>Tocca una tua carta, poi scegli a chi mostrarla in segreto.</p><div class="row">${s.names.map((n,i)=>i===me?'':`<button class="b sm" data-a="gdo" data-v="${i}" ${ui.sel.length===1?'':'disabled'}>A ${esc(n)}</button>`).join('')}</div>`;
 else if(id===4)body=`<p>Scegli un valore: annuncerai quante carte di quel valore hai.</p><div class="guess">${gValori('gdo')}</div>`;
 else if(id===7)body=`<p>Tocca la carta da sostituire con il Fante speciale.</p><button class="b play sm" data-a="gdo" data-v="x" ${ui.sel.length===1?'':'disabled'}>Sostituisci</button>`;
 else if(id===10)body=`<p>Chi riceve i Muscoli?</p><div class="row">${s.names.map((n,i)=>`<button class="b sm" data-a="gdo" data-v="${i}">${esc(n)}</button>`).join('')}</div>`;
 else body=`<p>${esc(GANG.SPEC[id].d)}</p><button class="b play sm" data-a="gdo" data-v="x">Conferma</button>`;
 return`<div class="gspec"><div class="gspt"><h3>${esc(GANG.SPEC[id].n)}</h3><button class="h2-txt" data-a="gspec">Annulla</button></div>${body}</div>`}
function gcardModal(){const k=ui.gcard[0],id=+ui.gcard.slice(1),c=k==='c'?GANG.CHAL[id]:GANG.SPEC[id];return`<div class="modal"><div class="box gcardbox ${k==='c'?'chal':'spec'}"><div class="gnum">${k==='c'?'Sfida':'Specialista'} ${id}</div><h2>${esc(c.n)}</h2><p>${esc(c.d)}</p><button class="b gold" data-a="gcard">Chiudi</button></div></div>`}
function handGuide(){const ex=[['AH','KH','QH','JH','10H'],['9S','8S','7S','6S','5S'],['QC','QD','QS','QH','3D'],['KS','KD','KC','4H','4S'],['AD','JD','8D','5D','2D'],['9C','8H','7S','6D','5C'],['7H','7C','7D','KS','2H'],['10S','10D','4C','4H','AS'],['JC','JD','9S','6H','3C'],['AS','QD','9H','6C','3S']];
 return`<div class="modal"><div class="box"><h2>Le mani del poker</h2><p class="muted">Dalla più forte alla più debole. Conta la migliore combinazione di 5 carte tra le tue e quelle sul tavolo.</p>${ex.map((h,i)=>`<div class="hg"><b>${GANG.CAT[9-i]}</b><div class="hgc">${h.map(c=>gcardH(c,{cls:'sm'})).join('')}</div></div>`).join('')}<p class="muted">Pareggi: decide la carta più alta (kicker). L’Asso vale alto o basso solo nelle scale (A-2-3-4-5).</p><button class="b gold" data-a="hguide">Chiudi</button></div></div>`}
function gangSummary(s){const R0=s.res;if(!R0)return'';const rows=R0.order.map((p,i)=>`<div class="sd ${!R0.ok&&R0.bad===i?'bad':''}" style="--d:${(i*.35).toFixed(2)}s">${chipH(3,s.chips[3].indexOf(p)+1,{cls:'sm'})}<span class="n">${esc(s.names[p])}${s.muscle===p?` ${ic('pugnale',14)}`:''}</span><div class="hgc">${R0.hands[i].map(c=>gcardH(c,{cls:'sm'})).join('')}</div><em>${GANG.CAT[R0.cats[i]]}</em></div>`).join('');
 const nx=s.next&&(s.next.chal||s.next.spec)?(s.next.chal?`<p class="chip">Prossimo colpo – Sfida: ${esc(GANG.CHAL[s.next.chal].n)}</p>`:`<p class="chip hl">Prossimo colpo – Specialista: ${esc(GANG.SPEC[s.next.spec].n)}</p>`):'';
 const end=s.over?`<div class="col"><button class="b play" data-a="rematch">Rivincita</button><button class="b disc" data-a="tolobby">Torna alla stanza</button></div>`:(myTurn()?'<button class="b play" data-a="next">Prossimo colpo</button>':`<p class="muted">${esc(s.names[s.cur])} prepara il prossimo colpo…</p>`);
 return`<div class="modal ${s.over?'late':''}" style="--late:${(.4*SP).toFixed(2)}s"><div class="box gsum ${R0.ok?'ok':'ko'}"><h2>${s.over?(s.over.win?'Colpo grosso! Avete vinto':'Arrestati! Avete perso'):R0.ok?'Caveau aperto!':'Allarme!'}</h2><div class="hgc board2">${s.board.map(c=>gcardH(c,{cls:'sm'})).join('')}</div>${rows}${R0.ok?'':`<p class="why">${esc(R0.why)}</p>`}<p class="muted">Caveau ${s.vaults}/3 · Allarmi ${s.alarms}/${s.maxAlarm}</p>${nx}${end}</div></div>`}
function gangClick(a,v){const s=G;
 if(a==='gcard'){ui.gcard=ui.gcard?null:v;return render()}if(a==='hguide'){ui.hguide=!ui.hguide;return render()}
 if(!myTurn())return;
 if(a==='take')return dispatch({t:'take',star:+v});
 if(a==='gpass')return dispatch({t:'pass'});
 if(a==='gspec'){ui.gspec=!ui.gspec;ui.sel=[];return render()}
 if(a==='gguess'){const[k,x]=v.split('|');return dispatch({t:'guess',kind:k,v:x})}
 if(a==='sel'){if(s.phase==='hack')return dispatch({t:'hackdisc',c:v});if(s.phase==='coord')return dispatch({t:'coordpick',c:v});if(ui.gspec&&[1,7].includes(s.spec)){ui.sel=[v];return render()}return}
 if(a==='gdo'){const id=s.spec,act={t:'spec'};if(id===1){act.to=+v;act.c=ui.sel[0]}else if(id===4)act.v=v;else if(id===7)act.c=ui.sel[0];else if(id===10)act.to=+v;ui.gspec=false;return dispatch(act)}}
const GAFX={async pre(){return{}},
 async run(prev,ns){for(const e of ns.ev){
  if(e.t==='take'){Snd.play('chip');if(e.from>=0)flt(mS('gp'+e.from),'rubato!','gry')}
  else if(e.t==='pass'){flt(mS('gp'+e.p),'passo','gry')}
  else if(e.t==='reveal'){Snd.play('deal');await W(150);for(let i=0;i<e.k;i++){setTimeout(()=>Snd.play('deal'),i*120*SP)}const b=ctr('#board');burst(b.x,b.y,['#fff','#9fe8c0'],18,{v:3});await W(400)}
  else if(e.t==='redraw'){flt(mS('gp'+e.p),'nuove carte!','gold');Snd.play('draw')}
  else if(e.t==='deal'){Snd.play('deal')}
  else if(e.t==='spec'){banner(GANG.SPEC[e.id].n.toUpperCase(),'Specialista in azione');Snd.play('turn');await W(700)}
  else if(e.t==='showdown'){await W(200);if(e.ok){Snd.play('vault');banner('CAVEAU APERTO!','Le mani erano in ordine');const c=ctr('.felt');burst(c.x,c.y,['#ffd34d','#fff','#c8a24a'],100,{v:9,sq:true})}else{Snd.play('alarm');banner('ALLARME!','Qualcuno ha sbagliato i conti','red');add(null,'flash',null,null,600);shake(12)}await W(900)}
  else if(e.t==='win'){Snd.play('win');confetti()}else if(e.t==='lose'){Snd.play('lose')}}}};
