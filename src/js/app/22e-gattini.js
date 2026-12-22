/* ================= GATTINI AL BOTTO =================
   Tavolo: mazzo e scarti grandi al centro, avversari attorno (GIRO, 22gf-giro.js). La carta scelta si ingrandisce in mezzo con il suo effetto;
   una carta in attesa di Niet prende tutto il tavolo, con chi la gioca, contro chi e se in questo momento vale. */
/* sfondo e colore dell'intestazione di ogni carta (i disegni sono in 22e2-gattini-arte.js) */
const KST={bomb:['#d8342c','#2a1210'],defuse:['#8ed6a0','#145a3a'],nope:['#f0a08a','#8a1a1a'],attack:['#ffd08a','#a8461c'],skip:['#9accf0','#1d5fb0'],favor:['#ffc0d8','#a82a68'],shuffle:['#b0e4e0','#12666a'],future:['#cfc4ff','#4a3ca8'],
 cat1:['#a8b8f0','#33479a'],cat2:['#d8c4f4','#5a3aa0'],cat3:['#a8d4e4','#24566e'],cat4:['#ffc49a','#a8481a'],cat5:['#9aa8d8','#2b3a6c'],imp:['#6a58a8','#15101f'],reverse:['#7ad0b8','#0f5a4c'],bottom:['#f0c078','#7a4a12'],feral:['#f0b8dc','#6a2a5a'],alter:['#b8b0f4','#3a2f94'],tattack:['#f4b0b8','#8a1a3c']};
const KTX={bomb:'Se la peschi senza un Disinnesco salti in aria.',defuse:'Scatta da solo quando peschi una bomba: poi la rimetti nel mazzo dove vuoi.',nope:'Ferma la carta appena giocata da un altro, anche un Niet.',attack:'Finisci il turno senza pescare: il prossimo fa due turni.',skip:'Finisci un turno senza pescare.',favor:'Un giocatore ti dà una carta: la sceglie lui.',shuffle:'Mescola il mazzo: le bombe cambiano posto.',future:'Guardi in segreto le prime tre carte del mazzo.',
 cat:'Due uguali rubano una carta a caso, tre uguali una carta che dici tu.',imp:'La prima volta torna nel mazzo scoperto; la seconda salti in aria, Disinnesco o no.',reverse:'Inverti il giro e finisci il turno senza pescare.',bottom:'Peschi l’ultima carta del mazzo invece della prima.',feral:'Vale come qualsiasi gatto, in coppie e tris.',alter:'Guardi le prime tre carte e le rimetti in ordine.',tattack:'Finisci il turno senza pescare: chi scegli tu fa due turni.'};
const kTx=t=>KTX[t]||KTX.cat;
const KORD=['defuse','nope','attack','tattack','skip','reverse','bottom','favor','shuffle','future','alter','cat1','cat2','cat3','cat4','cat5','feral','bomb','imp'];
/* carta: intestazione con il nome intero, disegno, e nelle carte grandi (txt) l'effetto */
function kcardH(c,o={}){const t=KITT.T(c),k=KST[t];return`<div class="kc ${o.txt?'txt ':''}${o.cls||''}" style="--kb:${k[0]};--kh:${k[1]}" ${o.attrs||''} aria-label="${KITT.NAMES[t]}: ${kTx(t)}"><b>${KITT.NAMES[t]}</b><i>${KART.svg(t)}</i>${o.txt?`<p>${kTx(t)}</p>`:''}</div>`}
const kbackH=cls=>`<div class="kc back ${cls||''}"><i>${KART.svg('bomb')}</i></div>`;
const kSort=h=>h.slice().sort((a,b)=>KORD.indexOf(KITT.T(a))-KORD.indexOf(KITT.T(b))||(a<b?-1:1));
/* chi gioca che cosa e contro chi */
function kEffTxt(s,p){const by=`<b>${esc(s.names[p.by])}</b>`,e=p.eff,a=e.to!=null?`<b>${esc(s.names[e.to])}</b>`:'';
 return e.k==='favor'?`${by} chiede un favore a ${a}`:e.k==='pair'?`${by} ruba una carta a ${a}`:e.k==='triple'?`${by} chiede «${KITT.NAMES[e.name]}» a ${a}`:e.k==='tattack'?`${by} attacca ${a}`:`${by} gioca <b>${KITT.NAMES[e.k]}</b>`}
/* quanto si rischia pescando: tutti sanno quante bombe e quante carte ci sono nel mazzo */
function kRischio(s){const b=KITT.alive(s).length-1-(s.phase==='insert'&&!s.pend.imp?1:0),imp=s.edi==='imp'&&s.impUp&&s.deck.some(c=>KITT.T(c)==='imp')?1:0,n=s.deck.length;return{b,pc:n?Math.round((b+imp)/n*100):0}}
/* ultima carta giocata, dal registro: resta scritta sotto gli scarti */
function kUltima(s){for(let k=s.log.length-1;k>=0;k--)if(/ (gioca|dice NIET|attacca|chiede un favore) ?/.test(s.log[k]))return s.log[k];return''}
function kTavoloH(s,o){const r=kRischio(s),p=s.pend,v=viewer();
 /* tris: il nome della carta da chiedere si sceglie sul tavolo, poi si sceglie a chi */
 if(o.nomi)return`<div class="knomi">${['defuse','nope',...KITT.BASE_ACT,...(s.edi==='imp'?['reverse','bottom','alter','tattack','feral']:[]),...KITT.CATS].map(k=>`<button style="--kh:${KST[k][1]}" data-a="kname" data-v="${k}">${KITT.NAMES[k]}</button>`).join('')}</div>`;
 if(s.phase==='nope'){const val=p.n%2===0;
  return`<div class="kgio"><div class="kgc">${p.cards.map(c=>kcardH(c,{txt:p.cards.length===1,cls:'in'})).join('')}</div><div class="kgt"><p>${kEffTxt(s,p)}</p>${p.cards.length>1?`<small>${p.cards.length} gatti uguali</small>`:''}<strong class="${val?'val':'ann'}">${val?'per ora vale':'per ora è annullata'}</strong>${p.n?`<small>Niet giocati: ${p.n}</small>`:''}</div></div>`}
 if(s.phase==='alter'&&o.mine){const k=Math.min(3,s.deck.length),ord=ui.kalt&&ui.kalt.length===k?ui.kalt:Array.from({length:k},(_,i)=>i);ui.kalt=ord;
  return`<div class="kvedo"><small>La prima a sinistra è in cima al mazzo</small><div>${ord.map((x,i)=>kcardH(s.peek.cards[x],{cls:'can',attrs:`data-a="kalt" data-v="${i}" data-k="${i+1}" role="button" tabindex="0"`})).join('')}</div></div>`}
 if(s.phase==='insert'&&o.mine)return`<div class="kgio"><div class="kgc">${kcardH(p.bomb,{txt:1,cls:'in'})}</div><div class="kgt"><p>${p.imp?'Va rimessa nel mazzo <b>scoperta</b>':'<b>Disinnescata!</b> Dove la nascondi?'}</p><small>${p.imp?'La prossima volta che esce, esplode comunque.':'Solo tu saprai dov’è.'}</small></div></div>`;
 const scelte=o.sel,peek=!scelte.length&&s.peek&&v>=0&&s.peek.p===v&&s.peek.cards.length,top=s.discard[s.discard.length-1];
 const mezzo=scelte.length?`<div class="kscelte q${scelte.length}">${scelte.map(c=>kcardH(c,{txt:scelte.length===1})).join('')}</div>`:peek?`<div class="kvedo pk"><small>Prime carte: la prima è in cima</small><div>${s.peek.cards.map(c=>kcardH(c)).join('')}</div></div>`:'';
 return`<div class="ktable${mezzo?' con':''}"><div class="kpile mz"${o.pesca?' data-a="kdraw" role="button" tabindex="0" aria-label="Pesca"':''}>${kbackH(o.pesca?'can':'')}<span>${s.deck.length} carte</span></div>${mezzo}<div class="kpile sc">${top?kcardH(top):'<div class="kc empty"><b>Scarti</b></div>'}<span>${s.discard.length} scarti</span></div></div>`
  +`<div class="kinfo"><span class="kris${r.pc>=30?' alto':''}">Rischio bomba <b>${r.pc}%</b></span>${kUltima(s)?`<span class="kult">${esc(kUltima(s))}</span>`:''}</div>`}
function kittH(){const s=G,v=viewer(),cover=needCover(),mine=myTurn()&&!cover&&!s.over,ph=s.phase,al=KITT.alive(s);
 const key=s.gid+':'+s.evn;if(ui.kk!==key){ui.kk=key;ui.ksel=[];ui.kname=null;ui.kins=null;ui.kalt=null}
 const mie=v>=0&&!cover&&s.hands[v]?s.hands[v]:[],sel=(ui.ksel||[]).filter(c=>mie.includes(c)),r=kRischio(s);
 const fatti=[`mazzo <b>${s.deck.length}</b>`,`bombe nel mazzo <b>${r.b}</b>`];
 if(s.edi==='imp')fatti.push(`implodente <b>${s.impUp?'scoperto':'coperto'}</b>`,`giro <b>${s.dir===-1?'antiorario':'orario'}</b>`);if(s.turns>1&&!s.over)fatti.push(`<span class="h2-mod">${esc(s.names[s.turner])}: ${s.turns} turni</span>`);
 const altri=GIRO.ordine(s,s.cur).filter(i=>s.alive[i]),tg=altri.filter(i=>s.hands[i].length),az=[],P=GIRO.passa(s);let scheda='',cosa='',bers=null,nomi=false;
 const pesca=(play=1)=>`<button class="b${play?' play':''}" data-a="kdraw" data-tasto="p">Pesca${s.turns>1?` (${s.turns} turni)`:''}${GIRO.tasto('P')}</button>`;
 const chi=(l,a)=>`<div>${l.map((i,k)=>`<button class="b" data-a="${a}" data-v="${i}" data-k="${(k+1)%10}">${esc(s.names[i])} · ${s.hands[i].length}</button>`).join('')||'<span>Nessuno ha carte</span>'}</div>`;
 const lascia='<button class="b" data-annulla data-a="kvia">Annulla</button>';
 if(mine){
  if(ph==='play'){const ty=sel.map(KITT.T),t0=ty[0],gatti=sel.length&&sel.every(KITT.isCat),uguali=new Set(ty.filter(x=>x!=='feral')).size<=1;
   if(!sel.length){cosa='Gioca le carte che vuoi, poi pesca';az.push(pesca())}
   else if(sel.length===1&&KITT.ACTIONS.includes(t0)){
    if(t0==='favor'||t0==='tattack'){const l=t0==='favor'?tg:altri;cosa=t0==='favor'?'A chi chiedi un favore?':'Chi attacchi?';bers=['kplay',l];scheda=`<div class="gsc">${chi(l,'kplay')}</div>`;az.push(lascia,pesca(0))}
    else{cosa=kTx(t0);az.push(lascia,`<button class="b play" data-conferma data-a="kplay">Gioca ${KITT.NAMES[t0]}</button>`)}}
   else if(gatti&&uguali&&sel.length>1){const nome=sel.length===3;cosa=!nome?'Coppia: a chi rubi una carta a caso?':ui.kname?`Tris: a chi chiedi «${KITT.NAMES[ui.kname]}»?`:'Tris: che carta vuoi chiedere?';nomi=nome&&!ui.kname;if(!nomi)bers=['kcombo',tg];
    scheda=nomi?'':`<div class="gsc">${chi(tg,'kcombo')}</div>`;az.push(lascia,pesca(0))}
   else{cosa=gatti?'Un gatto da solo non fa nulla: scegline un altro uguale':t0==='nope'?'Il Niet si gioca quando un altro gioca una carta':'Il Disinnesco scatta da solo, quando peschi una bomba';az.push(lascia,pesca())}}
  else if(ph==='nope'){const ha=mie.some(c=>KITT.T(c)==='nope');cosa=s.pend.n?`Un altro Niet la ${s.pend.n%2?'fa valere':'annulla'}`:'Vuoi fermarla?';
   az.push(`<button class="b" data-a="kpass" data-tasto="p">Lascia passare</button><button class="b play kniet" data-a="knope" data-tasto="n" ${ha?'':'disabled'}>Niet!${GIRO.tasto('N')}</button>`)}
  else if(ph==='favor'){cosa=`${esc(s.names[s.pend.from])} ti chiede un favore: scegli la carta da dare`;az.push(confermaH({si:['kgive','',sel.length?'Dai '+KITT.NAMES[KITT.T(sel[0])]:'Scegli una carta'],no:sel.length?['kvia']:null,spento:sel.length!==1}))}
  else if(ph==='alter'){cosa='Tocca una carta per portarla in cima';az.push('<button class="b play" data-conferma data-a="kaltok">Rimetti in questo ordine</button>')}
  else if(ph==='insert'){const n=s.deck.length,opz=[[0,'In cima'],[1,'Seconda'],[2,'Terza'],[Math.floor(n/2),'A metà'],[n,'In fondo']].filter(([i])=>i<=n).filter(([i],k,a)=>a.findIndex(x=>x[0]===i)===k);cosa='Scegli il posto nel mazzo';
   scheda=`<div class="gsc"><div>${opz.map(([i,l],k)=>`<button class="b${ui.kins===i?' on':''}" data-a="kins" data-v="${i}" data-k="${k+1}">${l}</button>`).join('')}<button class="b" data-a="kins" data-v="r" data-k="6">${ic('dado',16)} A caso</button></div></div>`;
   az.push(confermaH({testo:ui.kins==null?'':`posizione ${ui.kins+1} su ${n+1}`,si:['kinsok','','Rimetti la bomba'],spento:ui.kins==null}))}}
 else if(!s.over&&!cover)cosa=ph==='alter'?'sta riordinando le prime carte':ph==='nope'?'può dire Niet':ph==='favor'?'sceglie una carta da dare':ph==='insert'?'rimette la bomba nel mazzo':'';
 const tocco=i=>bers&&bers[1].includes(i)?[bers[0],i]:null;
 const posti=HUD.posti(s,i=>({punti:s.alive[i]?s.hands[i].length:'',sotto:!s.alive[i]?'esploso':i===s.turner&&s.turns>1?`${s.turns} turni`:s.hands[i].length===1?'carta':'carte',out:!s.alive[i],trn:i===s.turner&&i!==s.cur&&!s.over,tgt:!!tocco(i),tocco:tocco(i)}));
 const tavolo=`<div class="quadro gtavolo kpan">${GIRO.html(s,{io:v,posto:i=>GIRO.posto(s,i,{nota:!s.alive[i]?'esploso':i===s.turner&&s.turns>1?`${s.turns} turni`:'',corpo:s.alive[i]?GIRO.dorsi(s.hands[i].length):`<div class="kbum">${KART.svg('bomb')}</div>`,out:!s.alive[i],cls:ph==='nope'&&s.pend.eff.to===i?'preda':'',tgt:tocco(i)}),centro:kTavoloH(s,{mine,nomi,sel:ph==='play'||ph==='favor'?sel:[],pesca:mine&&ph==='play'&&!sel.length})})}</div>`;
 let mano='';if(mie.length){const l=kSort(mie),q=l.length,per=GIRO.pc()?(q>12?Math.ceil(q/2):q):q<=10?Math.max(4,Math.ceil(q/(q>5?2:1))):q<=18?6:Math.ceil(q/3);
  const H=l.map(c=>kcardH(c,{cls:sel.includes(c)?'sel':ph==='nope'&&mine&&KITT.T(c)==='nope'?'acceso':'',attrs:`data-a="ksel" data-v="${c}" role="button" tabindex="0"`})),file=[];for(let i=0;i<q;i+=per)file.push(H.slice(i,i+per));
  mano=`<div class="khand gmano f${file.length} p${Math.min(per,9)}" style="--q:${per}">${file.map(f=>`<div class="fanrow">${f.join('')}</div>`).join('')}</div>`}
 else if(v>=0&&!cover&&!s.alive[v])mano='<p class="kfuori">Sei saltato in aria: guarda come va a finire.</p>';
 const fine=GIRO.fine(s,s.over?`Vince ${esc(s.names[s.over.win])}!`:'','L’ultimo gatto rimasto in piedi.');
 return HUD.html({titolo:GN('kittens'),fatti,posti,tavolo,scheda:cover?'':scheda,stato:cover?P.stato:HUD.stato(s,'',cosa),azioni:cover?P.azioni:az.join(''),mano,fine})}
function kittClick(a,v){const s=G;
 /* scegliere una carta serve anche solo a leggerla: si può sempre */
 if(a==='ksel'){ui.err='';const cur=ui.ksel||[];
  if(cur.includes(v))ui.ksel=cur.filter(c=>c!==v);
  else if(s.phase!=='favor'&&KITT.isCat(v)&&cur.length&&cur.length<3&&cur.every(KITT.isCat)&&new Set([...cur,v].map(KITT.T).filter(x=>x!=='feral')).size<=1)ui.ksel=[...cur,v];
  else ui.ksel=[v];
  ui.kname=null;Snd.play('sel');return render()}
 if(a==='kvia'){if(ui.kname)ui.kname=null;else ui.ksel=[];return render()}
 if(!myTurn())return;
 if(a==='kalt'){const o=ui.kalt.slice(),i=+v;o.unshift(o.splice(i,1)[0]);ui.kalt=o;return render()}
 if(a==='kaltok'){const o=ui.kalt;return dispatch({t:'alter',order:o})}
 if(a==='kname'){ui.kname=v;return render()}
 if(a==='kdraw')return dispatch({t:'draw'});
 if(a==='kplay'){const c=(ui.ksel||[])[0];if(!c)return;return dispatch(['favor','tattack'].includes(KITT.T(c))?{t:'play',c,to:+v}:{t:'play',c})}
 if(a==='kcombo'){const cs=(ui.ksel||[]).slice();return dispatch({t:'combo',cs,to:+v,name:cs.length===3?ui.kname:undefined})}
 if(a==='knope')return dispatch({t:'nope'});
 if(a==='kpass')return dispatch({t:'pass'});
 if(a==='kgive'){const c=(ui.ksel||[])[0];if(c)return dispatch({t:'give',c})}
 if(a==='kins'){ui.kins=v==='r'?Math.floor(Math.random()*(s.deck.length+1)):+v;return render()}
 if(a==='kinsok'&&ui.kins!=null)return dispatch({t:'insert',i:ui.kins})}
const KIFX={async pre(){return{}},async run(prev,ns){for(const e of ns.ev){
  if(e.t==='play'){Snd.play('whoosh');const k=ns.pend&&ns.pend.eff;if(k&&k.to!=null)GIRO.scritta(k.to,KITT.NAMES[k.k]||'gatti','gold');await W(260)}
  else if(e.t==='nope'){Snd.play('nope');GIRO.scritta(e.p,'NIET!');await W(420)}
  else if(e.t==='draw'){Snd.play('deal');await W(160)}
  else if(e.t==='bomb'){Snd.play('impact');GIRO.scritta(e.p,'bomba!');shake(8);await W(480)}
  else if(e.t==='defuse'){Snd.play('redeem');GIRO.scritta(e.p,'disinnescata','grn');await W(400)}
  else if(e.t==='out'){Snd.play('boom');const d=GIRO.el(e.p);if(d){const q=ctr(d);burst(q.x,q.y,['#ff8a2a','#ffd84a','#d8342c','#333'],70,{v:9,g:.12,sq:true})}shake(16);await W(700)}
  else if(e.t==='attack'){Snd.play('atk');GIRO.scritta(e.to,ns.turns+' turni');await W(360)}
  else if(e.t==='steal'||e.t==='give'){Snd.play('meow');await W(300)}
  else if(e.t==='shuffle'||e.t==='future'){Snd.play('draw');if(e.t==='shuffle')bump('.kpile.mz .kc','kmesc',600);await W(300)}
  else if(e.t==='skip'||e.t==='reverse'){Snd.play('whoosh');GIRO.scritta(e.p,e.t==='skip'?'salta':'inverte','gry');await W(260)}
  else if(e.t==='insert'){Snd.play('deal');await W(160)}}
  endFx(ns)}};
