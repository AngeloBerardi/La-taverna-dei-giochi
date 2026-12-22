/* ================= AGENTI SEGRETI (gioco di parole a squadre) ================= */
const SPCOL={R:'#d8342c',B:'#2468c9',N:'#cdbb91',A:'#1b1b24'};
const SPT=['Rossi','Blu'];
/* segni della chiave: si distinguono per forma, non solo per colore */
const SPSEG={R:'<path d="M12 2 22 12 12 22 2 12z"/>',B:'<circle cx="12" cy="12" r="9.5"/>',N:'<path d="M3 10h18v4H3z"/>',
 A:'<path d="M12 2a9 9 0 0 0-9 9c0 3.4 1.8 5.6 4 7v4h10v-4c2.2-1.4 4-3.6 4-7a9 9 0 0 0-9-9zM8.5 9.500a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zm7 0a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM11 17h2v3h-2z" fill-rule="evenodd"/>'};
const SPNOME={R:'agente dei Rossi',B:'agente dei Blu',N:'neutra',A:'trappola'};
const spSeg=k=>`<svg class="spseg" viewBox="0 0 24 24" aria-hidden="true">${SPSEG[k]}</svg>`;
const spK=t=>t?'B':'R';
/* la parola tiene sempre la stessa altezza: se è lunga si stringe, non va a capo */
const spParola=w=>`<span class="spw"><b style="--n:${Math.max(7,w.length)}">${esc(w)}</b></span>`;
/* cartello in testa: quanto manca a ogni squadra e l'indizio in corso */
function spCartello(s,show){const t=s.turnT,k=spK(t);
 const c=s.over?`<b class="spcl">Partita finita</b>`:s.clue?`<b class="spcl">${esc(s.clue.w)} <i>${s.clue.k||'∞'}</i></b><small>indizio dei ${SPT[t]} · ${s.left>50?'tentativi senza limite':s.left===1?'resta 1 tentativo':`restano ${s.left} tentativi`}</small>`
  :`<b class="spcl att">${esc(s.names[s.spies[t]])}</b><small>spia dei ${SPT[t]}: pensa all’indizio</small>`;
 const q=x=>`<span class="spq ${x===t&&!s.over?'on':''}" style="--sc:${SPCOL[spK(x)]}" aria-label="${SPT[x]}: ${SPIE.left(s,x)} da trovare">${spSeg(spK(x))}<b>${SPIE.left(s,x)}</b></span>`;
 return`<div class="spcart" style="--sc:${SPCOL[k]}">${q(0)}<div class="spin" aria-live="polite">${c}</div>${q(1)}</div>${show?`<div class="spleg">${['R','B','N','A'].map(x=>`<span class="k${x}" style="--sc:${SPCOL[x]}">${spSeg(x)}${{R:'Rossi',B:'Blu',N:'Neutra',A:'Trappola'}[x]}</span>`).join('')}</div>`:''}`}
/* storico degli indizi, una colonna per squadra; l'ultimo in alto */
function spStorico(s){const L=s.clues||[];return`<div class="spsto">${[0,1].map(t=>`<div style="--sc:${SPCOL[spK(t)]}"><h4>${spSeg(spK(t))}Indizi ${SPT[t]}</h4>${L.filter(c=>c.t===t).reverse().map(c=>`<p><b>${esc(c.w)}</b> ${c.k||'∞'}<small>${c.ok} ${c.ok===1?'trovata':'trovate'}</small></p>`).join('')||'<p class="v">Ancora nessuno</p>'}</div>`).join('')}</div>`}
function spieH(){if(ui.tv)return spieTVH();const s=G,v=viewer(),cover=needCover(),mine=myTurn()&&!cover&&!s.over,t=s.turnT,spy=s.spies.includes(v),show=!cover&&(spy||!!s.over),io=v>=0&&!cover;
 if(ui.spsel!=null&&(ui.spk0!==s.gid+':'+s.evn||!mine))ui.spsel=null;ui.spk0=s.gid+':'+s.evn;
 const sel=mine&&s.phase==='guess'?ui.spsel:null;
 const carta=(w,i)=>{const k=s.key[i],r=s.rev[i],can=mine&&s.phase==='guess'&&!r,cosa=r||show?SPNOME[k]:'';
  return`<button data-m="w${i}" class="spc ${r?'rev k'+k:''} ${!r&&show?'hint h'+k:''} ${can?'can':''} ${sel===i?'sel':''}" ${r||show?`style="--sc:${SPCOL[k]}"`:''} ${can?`data-a="spcard" data-v="${i}"`:'disabled'} aria-label="${esc(w)}${cosa?', '+cosa+(r?', scoperta':''):''}">${r||show?spSeg(k):'<i class="spf"></i>'}${spParola(w)}</button>`};
 const tavolo=`${spCartello(s,show)}<div class="spgrid">${s.words.map(carta).join('')}</div>`;
 let azioni='',cosa='',aiuto='';
 if(mine&&s.phase==='clue'){cosa='Una parola sola e quante carte tocca.';aiuto='Il numero dice quante parole della tua squadra vuoi far trovare. Con 0 gli agenti non hanno limite di tentativi.';
  azioni=`<div class="spform"><input type="text" id="spw" maxlength="20" placeholder="Indizio" aria-label="Indizio" value="${esc(ui.spw||'')}" oninput="ui.spw=this.value" autocomplete="off" autocapitalize="none" enterkeyhint="send"><select id="spk" class="sel" aria-label="Quante parole" onchange="ui.spk=this.value">${[1,2,3,4,5,6,7,8,9,0].map(k=>`<option value="${k}" ${+ui.spk===k&&ui.spk!=null||(ui.spk==null&&k===2)?'selected':''}>${k||'∞'}</option>`).join('')}</select><button class="b play" data-a="spclue">Invia</button></div>`}
 else if(mine&&s.phase==='guess'){cosa=sel==null?'Parlatene, poi tocca una parola.':'Tocca di nuovo la parola per confermare.';aiuto='Il primo tocco sceglie, il secondo scopre la carta. Si continua finché le parole sono della squadra.';
  azioni=sel!=null?confermaH({si:['spcard',sel,'Scopri «'+esc(s.words[sel])+'»'],no:['spno']}):s.tried?'<button class="b" data-a="spend">Fermiamoci qui</button>':''}
 else if(!s.over)cosa=`<span style="color:${t?'#8dbbff':'#ff8f86'}">${SPT[t]}</span>: ${s.phase==='clue'?'la spia prepara l’indizio':'gli agenti scelgono'}`;
 const posti=HUD.posti(s,i=>({c:SPCOL[spK(s.teams[i])],sotto:s.spies.includes(i)?'<b class="spr">Spia</b>':'Agente'}));
 const fine=s.over&&!ui.anim?`<div class="modal late" style="--late:${(.6*SP).toFixed(2)}s"><div class="box endbox win"><div class="crown">${ic('corona',48)}</div><h2>Vincono i ${SPT[s.over.win]}!</h2><p class="muted">${s.over.why==='trappola'?'L’altra squadra ha toccato la trappola.':'Tutte le parole della squadra sono state trovate.'}</p><div class="col"><button class="b play" data-a="rematch">Rivincita</button><button class="b disc" data-a="tolobby">Torna alla stanza</button></div></div></div>`:'';
 return HUD.html({titolo:GN('spie'),fatti:io?[`Sei ${spy?'la <b>spia</b>':'un <b>agente</b>'} dei <b style="color:${s.teams[v]?'#8dbbff':'#ff8f86'}">${SPT[s.teams[v]]}</b>${spy?': vedi la chiave':''}`]:[],
  posti,tavolo,scheda:`<div class="sppc">${spStorico(s)}</div>`,stato:HUD.stato(s,aiuto,cosa),azioni,mano:cover?coverH(s.cur):'',
  giocatori:posti.replace(/ id="[a-z]+\d*"/g,'')+spStorico(s),fine})}
function spieClick(a,v){const s=G;if(!myTurn())return;
 if(a==='spclue'){const w=(document.getElementById('spw')||{}).value||ui.spw||'',q=document.getElementById('spk'),k=+(q?q.value:ui.spk??2);const r=SPIE.act(s,{t:'clue',w,k});if(!r.err){ui.spw='';ui.spk=null}return dispatch({t:'clue',w,k})}
 if(a==='spcard'){if(ui.spsel===+v){ui.spsel=null;return dispatch({t:'guess',i:+v})}ui.spsel=+v;ui.err='';Snd.play('sel');return render()}
 if(a==='spno'){ui.spsel=null;return render()}
 if(a==='spend')return dispatch({t:'end'})}
/* Invio nel campo manda l'indizio */
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&/^sp[wk]$/.test(e.target.id||'')&&G&&G.g==='spie'){e.preventDefault();spieClick('spclue')}});
const SPFX={async pre(){return{}},async run(prev,ns){for(const e of ns.ev){
  if(e.t==='clue'){Snd.play('whoosh');if(!ui.tv)banner(`${e.w} · ${e.k||'∞'}`,'Indizio dei '+SPT[ns.teams[e.p]]);await W(260)}
  else if(e.t==='reveal'){const c=!ui.tv&&!RM&&document.querySelector(`#app [data-m="w${e.i}"]`);if(c&&c.animate)c.animate([{transform:'perspective(600px) rotateY(180deg) scale(1.15)'},{transform:'none'}],{duration:460*SP,easing:'ease-out'});
   Snd.play(e.k==='A'?'atk':e.k==='N'?'draw':'deal');if(e.k==='A'&&!ui.tv)shake(12);await W(e.k==='A'?700:460)}
  else if(e.t==='turn'){Snd.play('turn');await W(120)}}
  endFx(ns)}};
