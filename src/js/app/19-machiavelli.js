/* ================= MACHIAVELLI =================
   Si compone sul tavolo vero: carte grandi in combinazioni affiancate, che si spostano toccando (carta, poi «+» della combinazione) o trascinando.
   Finché una combinazione non è valida è segnata in rosso; ogni spostamento si annulla da solo (ui.mst = passi fatti nel turno). */
function mWork(){const s=G,key=s.gid+':'+s.turn;if(ui.mk!==key){ui.mk=key;ui.mt=s.table.map(m=>m.slice());ui.mh=(s.hands[s.cur]||[]).slice();ui.msel=[];ui.mst=[]}}
const mOrig=()=>new Set(G.table.flat());
/* un passo: si ricorda com'era, poi si sposta. Le combinazioni svuotate spariscono */
function mPasso(f){ui.mst.push(JSON.stringify([ui.mt,ui.mh]));f();ui.mt=ui.mt.filter(m=>m.length).map(m=>MACH.layout(m));ui.msel=[]}
const mTogli=ids=>{ui.mh=ui.mh.filter(c=>!ids.includes(c));ui.mt=ui.mt.map(m=>m.filter(c=>!ids.includes(c)))};
/* sposta ids nella combinazione i (null = nuova) */
const mSposta=(ids,i)=>mPasso(()=>{const t=i==null?null:ui.mt[i];mTogli(ids);if(t)ui.mt[i]=[...ui.mt[i],...ids];else ui.mt.push(ids)});
function mCardH(id,o={}){const b=MACH.base(id),j=MACH.isJ(id);return frcardH(j?'X':b.slice(0,-1),j?'':b.slice(-1),{cls:o.cls||'',attrs:o.attrs||`data-a="mc" data-v="${id}" role="button" tabindex="0"`})}
const mOrdina=h=>ui.msort==='rank'?h.slice().sort((a,b)=>{const p=MACH.parse(a),q=MACH.parse(b);return(!!p.j-!!q.j)||(p.r-q.r)||('SHCD'.indexOf(p.s)-'SHCD'.indexOf(q.s))||(a<b?-1:1)}):MACH.sortH(h);
/* che cosa manca a una combinazione non valida, in due parole */
const mManca=m=>m.length<3?(3-m.length===1?'manca 1':'mancano 2'):'non valida';
function machH(){const s=Mz.s(),v=viewer(),cover=needCover(),mine=myTurn()&&s.phase==='play';if(mine)mWork();
 const melds=mine?ui.mt:s.table,hand=mine?ui.mh:(v>=0?s.hands[v]:[]),msel=mine?ui.msel:[],sel=new Set(msel),orig=mine?mOrig():null,fresh=new Set((s.ev.find(e=>e.t==='play')||{cards:[]}).cards),ns=msel.length;
 const una=(m,i)=>{const ok=MACH.validMeld(m),fuori=msel.filter(c=>!m.includes(c)),va=mine&&fuori.length>0,bene=va&&MACH.validMeld([...m,...fuori]);
  return`<div class="mm ${ok?'ok':'bad'}${bene?' can':''}" id="mm${i}" data-i="${i}"><div class="mmh">${m.map(c=>mCardH(c,{cls:(sel.has(c)?'msel ':'')+(orig?(orig.has(c)?'':'nw'):fresh.has(c)?'nw':'')})).join('')}</div>`
   +`${ok?'':`<span class="mmx">${ic('x',12)}${mManca(m)}</span>`}${va?`<button class="mpiu" data-a="madd" data-v="${i}" aria-label="Aggiungi qui${bene?': combinazione valida':''}">+</button>`:''}</div>`};
 const nuova=mine?`<button class="mnuova${ns?' on':''}${ns&&MACH.validMeld(msel)?' can':''}" data-a="mnew" aria-label="Nuova combinazione">+<small>Nuova</small></button>`:'';
 const larghi=[...melds.map(m=>1+(m.length-1)*.46+.3),...(mine?[1.5]:[])],cresce=ui.mz?1.45:1;
 const tav=machTavoloH(s,v>=0?v:local()[0]??0,melds.map(una).join('')||(mine?'':'<span class="muted">Il tavolo è vuoto</span>'),nuova,cartaMax(larghi,{file:7,min:Math.round((stretto.matches?44:52)*cresce),max:Math.round((stretto.matches?72:Math.max(96,innerHeight*.125))*cresce),oltre:26}));
 let hint='',ctl='';const k=x=>` <kbd>${x}</kbd>`;
 if(mine){const cal=ui.mt.flat().filter(c=>!orig.has(c)),added=cal.length,rotte=ui.mt.filter(m=>!MACH.validMeld(m)).length,passi=ui.mst.length,val=ns&&MACH.validMeld(msel);
  hint=ns?`${ns===1?'1 carta scelta':ns+' carte scelte'}: tocca il + di una combinazione o «Nuova»`:rotte?`${rotte===1?'Una combinazione non è valida':rotte+' combinazioni non sono valide'}: sistemal${rotte===1?'a':'e'}`:added?`Cali ${carteTxt(added)}, te ne ${ui.mh.length===1?'resta 1':'restano '+ui.mh.length}`:passi?'Cala almeno una carta della tua mano':'Tocca le carte da calare o da spostare';
  if(ns||passi)ctl+=`<button class="b cfb-no" data-annulla data-a="mundo">${ns?'Lascia':'Annulla'}</button>`;
  if(ns){ctl+=`<button class="b play" data-a="mnew">Nuova combinazione${val?' '+ic('spunta',16):''}</button>`;if(msel.some(c=>cal.includes(c)))ctl+='<button class="b" data-a="mback">In mano</button>'}
  else if(added||rotte)ctl+=`<button class="b play" data-conferma data-a="mgo" ${added&&!rotte?'':'disabled'}>Conferma${added?' '+added:''}</button>`;
  else ctl+=`<button class="b play" data-a="mdraw">${s.stock.length?'Pesca':'Passa'}${k('D')}</button>`;
  if(!ns)ctl+=passi>1?'<button class="h2-txt" data-a="mreset">Annulla tutto</button>':'<button class="h2-txt" data-a="mhint">Suggerisci</button>'}
 const handH=cover?coverH(s.cur):v>=0?manoRigheH(mOrdina(hand),(c,o)=>mCardH(c,o),{mine,a:'mc',sel:msel}):'';
 return HUD.html({titolo:GN('machiavelli'),fatti:[`Mazzo <b>${s.stock.length}</b>`,`Turno <b>${s.turn}</b>`,...(cover||v<0?[]:[`<button class="h2-txt" data-a="msort">Mano per ${ui.msort==='rank'?'seme':'valore'}</button>`]),`<button class="h2-txt" data-a="mzoom">${ui.mz?'Tavolo intero':'Ingrandisci'}</button>`],
  posti:HUD.posti(s,i=>({punti:s.hands[i].length,sotto:s.hands[i].length===1?'carta':'carte'})),tavolo:tav,
  stato:HUD.stato(s,'Tocca una o più carte, tue o del tavolo, poi il + della combinazione dove metterle; oppure trascinale. Alla fine tutte le combinazioni devono essere valide e devi aver calato almeno una carta. Se non puoi, pesca.',hint),azioni:ctl,mano:handH,fine:s.over&&!ui.anim?machSummary(s):''})}
/* il panno comune: in alto il mazzo e le carte coperte degli altri (sul telefono solo finché le combinazioni sono poche), sotto le combinazioni */
function machTavoloH(s,io,corpo,nuova,dim,tv){const altri=Array.from({length:s.n-(tv?0:1)},(_,k)=>(io+k+(tv?0:1))%s.n),tanti=(ui.mt&&nuova?ui.mt:s.table).length>7;
 return`<div class="mtavolo tavolo3${tanti||ui.mz?' fitto':''}"><div class="msu"><div class="deckbox">${deckH(s.stock.length)}</div><div class="maltri n${altri.length}">${altri.map(p=>`<div class="sc-p${p===s.cur&&!s.over?' act':''}">${dorsiH(p,s.hands[p].length,tv||!stretto.matches?13:8)}${targaH(s,p,{act:p===s.cur&&!s.over,tv,c:TVT.pc(p),sotto:tv?'':s.hands[p].length})}</div>`).join('')}</div>${oggettoH('calamaio')}</div>`
  +`<div class="mach${ui.mz?' zoom':''}"><div class="mtab" id="mtab" style="${dim}">${corpo}${nuova}</div></div></div>`}
function machSummary(s){const o=s.over;return`<div class="modal late" style="--late:${(.6*SP).toFixed(2)}s"><div class="box endbox win"><div class="crown">${ic(o.win==null?'stretta':'coppa',44)}</div><h2>${o.win==null?'Pareggio':esc(s.names[o.win])+' vince!'}</h2><p class="muted">${esc(o.txt)}</p><div class="scores">${s.names.map((n,i)=>`<div class="${(o.winners||[]).includes(i)?'w':''}"><span>${esc(n)}</span><b>${o.scores[i]}</b></div>`).join('')}</div><p class="muted">Carte rimaste in mano</p><div class="col"><button class="b play" data-a="rematch">Rivincita</button><button class="b disc" data-a="tolobby">Torna alla stanza</button></div></div></div>`}
function machClick(a,v){const s=G;if(a==='msort'){ui.msort=ui.msort==='rank'?'suit':'rank';return render()}if(a==='mzoom'){ui.mz=!ui.mz;return render()}
 if(!myTurn()||s.phase!=='play')return;mWork();ui.err='';const orig=mOrig(),ids=ui.msel.slice();
 if(a==='mc'){ui.msel=ids.includes(v)?ids.filter(c=>c!==v):[...ids,v];Snd.play(ids.includes(v)?'unsel':'sel');return render()}
 if(a==='mnew'){if(!ids.length){ui.err='Prima scegli le carte';return render()}mSposta(ids,null);Snd.play('deal');return render()}
 if(a==='madd'){const l=ids.filter(c=>!ui.mt[+v].includes(c));if(!l.length)return;mSposta(l,+v);Snd.play('pick');return render()}
 if(a==='mback'){const l=ids.filter(c=>!orig.has(c)&&!ui.mh.includes(c));if(l.length)mPasso(()=>{mTogli(l);ui.mh.push(...l)});Snd.play('unsel');return render()}
 if(a==='mundo'){if(ids.length)ui.msel=[];else if(ui.mst.length)[ui.mt,ui.mh]=JSON.parse(ui.mst.pop());Snd.play('unsel');return render()}
 if(a==='mreset'){ui.mk=null;mWork();Snd.play('unsel');return render()}
 if(a==='mhint'){const sg=MACH.suggest(s.table,s.hands[s.cur]);if(!sg){ui.err='Nessuna giocata trovata: conviene pescare';return render()}mPasso(()=>{ui.mt=sg.table;ui.mh=s.hands[s.cur].filter(c=>!sg.used.includes(c))});Snd.play('heal');return render()}
 if(a==='mgo')return dispatch({t:'play',table:ui.mt});
 if(a==='mdraw')return dispatch({t:'draw'})}
/* trascinare: una carta (o tutte quelle scelte) su una combinazione, su «Nuova» o, se è mia, di nuovo in mano */
TIRA.machiavelli={da:'[data-a=mc]',carte:v=>{mWork();return ui.msel.includes(v)?ui.msel.slice():[v]},
 mete:l=>{const o=mOrig(),r=[...document.querySelectorAll('#mtab .mm')].filter(e=>l.some(c=>!ui.mt[+e.dataset.i].includes(c)));r.forEach(e=>e.classList.toggle('can',MACH.validMeld([...new Set([...ui.mt[+e.dataset.i],...l])])));r.push(document.querySelector('.mnuova'),document.querySelector('.mach'));/* anche il panno libero: vale come «Nuova» */if(l.every(c=>!o.has(c)&&!ui.mh.includes(c)))r.push(document.getElementById('hand'));return r.filter(Boolean)},
 posa:(e,l)=>{ui.msel=l;if(e.id==='hand')return machClick('mback');if(e.dataset.i!=null)return machClick('madd',e.dataset.i);machClick('mnew')}};
LETTERE.machiavelli={'ctrl+z':()=>machClick('mundo'),d:()=>{mWork();if(!ui.mst.length&&!ui.msel.length)machClick('mdraw');else{ui.err='Hai carte spostate: annulla prima di pescare';render()}},n:()=>machClick('mnew'),h:()=>machClick('mhint'),o:()=>machClick('msort')};
/* le combinazioni si ricompongono da sole: ogni carta scivola da dov'era a dov'è, anche mentre si prova a spostarle */
CARTE3.machiavelli={passo:ev=>ev.length?50:22,retro:()=>1,
 da:(k,e,ev)=>{const x=ev.find(q=>q.p!=null);if(!x)return null;if(e.classList.contains('back')||e.closest('#hand'))return x.t==='draw'?primoQ('.mtavolo:not(.fitto) #deck .card','.h2-fatti'):null;return Mz.uscita},
 apri:s=>Mz.lungo(async()=>{await Mz.mescola(primoQ('#deck','.h2-fatti'));await Mz.distribuisci({n:13,mia:viewer(),posti:Mz.mano,vela:'.dor3',max:s.n>3?3:5})})};
const MAFX={async pre(prev,ns){const e=ns.ev.find(x=>x.p!=null);if(!e)return{};if(e.t==='play')Snd.play('whoosh');return Mz.pre(ns,e.p)},
 async run(prev,ns){await Mz.segui(ns);for(const e of ns.ev){
  if(e.t==='play'){Snd.play('pick');flt(Mz.mano(e.p),'+'+e.n+(e.n>1?' carte':' carta'),'gold');await Mz.att(200)}
  else if(e.t==='draw'){Snd.play('draw');if(!isMine(e.p))flt(Mz.mano(e.p),'pesca','gry')}
  else if(e.t==='pass'){flt(Mz.mano(e.p),'passa','gry')}
  else if(e.t==='win'){Snd.play('win');confetti()}}}};
