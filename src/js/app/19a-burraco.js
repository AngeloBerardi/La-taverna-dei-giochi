/* ================= BURRACO =================
   Tre fasce fisse: loro in alto, mazzo scarti e pozzetti al centro, noi in basso; solo una fascia può scorrere, dentro di sé.
   Le combinazioni stanno in colonna sul telefono (come sul tavolo vero) e a ventaglio sul computer, sempre con gli indici in vista;
   il burraco ha cornice, conteggio e parola: pulito in oro, sporco in argento. Con le carte scelte si accende solo la combinazione che le accetta. */
function bcardH(id,o={}){if(!id||o.back)return cardH('',{back:1,cls:o.cls});const p=BURR.P(id);return frcardH(p.j?'X':p.rk,p.s,o)}
const burPunti=m=>m.cards.reduce((a,c)=>a+BURR.PTS(c),0)+(BURR.isBurraco(m)?(m.wild?100:200):0);
const burOrdina=cs=>cs.slice().sort((a,b)=>{const p=BURR.P(a),q=BURR.P(b),so='SHCD';if(ui.bsort==='rank')return(p.j-q.j)||(p.r-q.r)||(so.indexOf(p.s)-so.indexOf(q.s))||(a<b?-1:1);return(p.j-q.j)||(so.indexOf(p.s)-so.indexOf(q.s))||(p.r-q.r)||(a<b?-1:1)});
/* le mie combinazioni che accettano queste carte: decide il motore, con tutte le sue regole */
const burMete=(s,l)=>l.length?s.melds[s.cur%2].map((_,i)=>i).filter(i=>!BURR.act(s,{t:'add',mi:i,cards:l}).err):[];
const burTipo=m=>BURR.isBurraco(m)?(m.wild?'Burraco sporco':'Burraco pulito'):m.t==='seq'?'Scala':'Tris';
function burMeldH(s,t,m,i,ok,scelte){const b=BURR.isBurraco(m),n=m.cards.length;
 return`<div class="bm${b?(m.wild?' bs':' bp'):''}${ok?' can':scelte?' no':''}" id="bm${t}_${i}" data-i="${i}" style="--n:${n};--m:${Math.max(1,n-1)}" data-a="${ok?'meld':'z'}" data-v="${ok?i:`meld:${t}:${i}`}" aria-label="${ok?'Attacca qui: ':''}${burTipo(m)}, ${n} carte">`
  +`<span class="bmt"><b>${n}</b>${b?(m.wild?' sporco':' pulito'):''}</span><div class="bmc">${m.cards.map(c=>bcardH(c,{attrs:`data-v="${c}"`})).join('')}</div></div>`}
function burFasciaH(s,t,my,ok,scelte){const l=s.melds[t],nm=l.length,col=stretto.matches,pt=l.reduce((a,m)=>a+burPunti(m),0);
 const unita=l.map(m=>1+(m.cards.length-1)*.36+.26),lung=Math.max(3,...l.map(m=>m.cards.length)),dim=col?`--cw:clamp(35px,min(${(100/Math.max(1,nm*1.13)).toFixed(2)}cqw,(100cqh - ${22+(lung-1)*14}px)/1.4),56px)`:cartaMax(unita,{file:3,min:38,max:84,oltre:26});
 return`<div class="bband ${t===my?'noi':'loro'} t${t}" style="flex-grow:${col?lung+3:unita.reduce((a,b)=>a+b,0)>19?1.8:1}"><div class="bbh"><b>${t===my?'Noi':'Loro'}</b><span class="bbn">${esc(IT.teamName(s,t))}</span><span class="bbp${s.pozzTaken[t]?' si':''}">${s.pozzTaken[t]?'Pozzetto preso':'Pozzetto da prendere'}</span><span class="bbq"><b>${pt}</b> in tavola</span></div>`
  +`<div class="bmelds"><div class="bml" id="melds${t}" style="${dim}">${l.map((m,i)=>burMeldH(s,t,m,i,ok.includes(i),scelte)).join('')||`<span class="muted">${t===my?'Cala la prima combinazione: almeno 3 carte':'Nessuna combinazione'}</span>`}</div></div></div>`}
function burFoglioH(s,mine){const z=Foglio.v();if(!z)return'';const[k,t,i]=z.split(':');
 if(k==='scarti'){if(!s.disc.length)return'';const pt=s.disc.reduce((a,c)=>a+BURR.PTS(c),0);return Foglio.html(`Scarti: ${carteTxt(s.disc.length)}`,`<div class="zcarte fitte">${s.disc.map(c=>bcardH(c)).join('')}</div><p class="ztxt">L’ultima scartata è l’ultima della fila · valgono ${pt} punti</p>`,mine&&s.phase==='draw'?`<button class="b play" data-a="drawdisc">Raccogli tutti</button>`:'')}
 const m=s.melds[+t]&&s.melds[+t][+i];if(!m)return'';const b=BURR.isBurraco(m),n=m.cards.length;
 return Foglio.html(burTipo(m),`<div class="zcarte fitte">${m.cards.map(c=>bcardH(c)).join('')}</div><p class="ztxt">${esc(IT.teamName(s,+t))} · ${n} carte · <b>${burPunti(m)}</b> punti${b?'':` · ${7-n===1?'manca 1 carta':'mancano '+(7-n)+' carte'} al burraco`}</p>`)}
function burracoH(){const s=G,v=viewer(),cover=needCover(),mine=myTurn(),L=local(),my=(v>=0?v:(L[0]??0))%2,op=1-my,play=mine&&s.phase==='play',pesca=mine&&s.phase==='draw',sel=play?ui.sel:[],nd=s.disc.length;
 const ok=play?burMete(s,sel):[],m=sel.length>=3?BURR.validate(sel):null;
 const centro=`<div class="felt bur"><div class="deckbox bz${pesca&&s.deck.length?' vai':''}" ${pesca&&s.deck.length?'data-a="drawdeck" role="button" tabindex="0" aria-label="Pesca dal mazzo"':''}>${deckH(s.deck.length)}</div>`
  +`<div class="bscarti${pesca&&nd?' vai':''}" id="bdisc"><div class="bsf" style="--n:${nd};--m:${Math.max(1,nd-1)}" ${pesca&&nd?'data-a="drawdisc" role="button" tabindex="0" aria-label="Raccogli tutti gli scarti"':nd?'data-a="z" data-v="scarti"':''}>${s.disc.map(c=>bcardH(c,{attrs:`data-v="${c}"`})).join('')||'<span class="muted">Nessuno scarto</span>'}</div><button class="bsl" data-a="z" data-v="scarti" ${nd?'':'disabled'}>Scarti <b>${nd}</b>${nd>1?ic('plus',14):''}</button></div>`
  +`<div class="pile bpz"><div class="stk">${s.pozz.map(()=>cardH('',{back:1})).join('')}</div>Pozzetti<b>${s.pozz.length}</b></div></div>`;
 let cosa='',ctl='';const k=x=>` <kbd>${x}</kbd>`;
 if(pesca){cosa='Pesca una carta o raccogli tutti gli scarti';ctl=`<button class="b" data-a="drawdisc" ${nd?'':'disabled'}>Raccogli ${nd}${k('S')}</button><button class="b play" data-a="drawdeck" ${s.deck.length?'':'disabled'}>Pesca${k('P')}</button>`}
 else if(play){const una=sel.length===1;
  cosa=!sel.length?'Scegli le carte da calare o attaccare, poi scarta':m?`${m.t==='seq'?'Scala valida':'Tris valido'}${sel.length>=7?': burraco!':''}${ok.length?', oppure attaccale':''}`:ok.length?`Tocca la combinazione accesa per attaccar${una?'la':'le'}${una?', o scartala':''}`:una?`${BURR.fmt(sel[0])}: puoi solo scartarla`:sel.length===2?'Per calare ne servono almeno 3':'Insieme non formano una combinazione';
  ctl=(sel.length?'<button class="b cfb-no" data-annulla data-a="annulla">Annulla</button>':'')+(una||!sel.length?`<button class="b ${una?'play':''}" data-a="bdisc" ${una?'':'disabled'}>Scarta${k('S')}</button>`:`<button class="b ${m?'play':''}" data-a="bmeld" ${m?'':'disabled'}>Cala ${sel.length}${k('C')}</button>`)}
 const ordina=v>=0&&!cover?`<button class="h2-txt" data-a="bsort">Per ${ui.bsort==='rank'?'seme':'valore'}</button>`:'';
 const sum=s.phase==='summary'&&!s.over&&!ui.anim?summaryBurraco(s):'';
 return HUD.html({titolo:GN('burraco'),fatti:[s.target?`Si gioca a <b>${s.target}</b>`:'Una mano',`Mano <b>${s.round}</b>`,`Mazzo <b>${s.deck.length}</b>`],
  posti:HUD.posti(s,i=>({punti:s.scores[i%2],sotto:s.n===4?`<span class="ncc" title="Carte in mano">${s.hands[i].length}</span>`:carteTxt(s.hands[i].length),t:i%2,c:SQT[i%2]})),
  tavolo:`<div class="btav">${burFasciaH(s,op,my,[],false)}${centro}${burFasciaH(s,my,my,ok,!!sel.length)}</div>`,
  stato:HUD.stato(s,s.phase==='draw'?'Pesca dal mazzo o raccogli tutti gli scarti. Tocca una combinazione per vederla grande.':'Cala, attacca e poi scarta una carta per finire il turno. Puoi anche trascinare le carte su una combinazione o sugli scarti.',cosa),azioni:ctl+ordina,
  mano:cover?coverH(s.cur):v>=0?manoRigheH(burOrdina(s.hands[v]),bcardH,{mine}):'',fine:burFoglioH(s,mine)+sum+endH()})}
function summaryBurraco(s){const tn=t=>esc(IT.teamName(s,t)),r=s.res,row=(l,k)=>`<tr><td>${l}</td>${r.map(x=>`<td>${x[k]>0&&k!=='cards'?'+':''}${x[k]}</td>`).join('')}</tr>`;
 return`<div class="modal"><div class="box"><h2>Fine della mano ${s.round}</h2><table class="sumt"><tr><th></th>${r.map((_,t)=>`<th>${tn(t)}</th>`).join('')}</tr>${row('Carte calate','cards')}${row('Burraco','bonus')}${row('Chiusura','close')}${row('Carte in mano','hand')}${row('Pozzetto non preso','pozz')}<tr class="tot"><td>Punti mano</td>${r.map(x=>`<td>${x.tot}</td>`).join('')}</tr><tr class="tot"><td>Totale</td>${s.scores.map(v=>`<td>${v}</td>`).join('')}</tr></table>
 ${myTurn()?'<button class="b play" data-a="next">Prossima mano</button>':`<p class="muted">${esc(s.names[s.cur])} distribuisce la prossima mano…</p>`}</div></div>`}
function burClick(a,v){const s=G;if(Foglio.click(a,v))return;if(a==='bsort'){ui.bsort=ui.bsort==='rank'?'suit':'rank';return render()}
 if(!myTurn())return;
 if(a==='drawdeck')return dispatch({t:'draw',from:'deck'});if(a==='drawdisc')return dispatch({t:'draw',from:'disc'});
 if(a==='sel'){if(s.phase!=='play'){ui.err='Prima pesca dal mazzo o raccogli gli scarti';return render()}const i=ui.sel.indexOf(v);i<0?ui.sel.push(v):ui.sel.splice(i,1);ui.err='';Snd.play(i<0?'sel':'unsel');return render()}
 if(a==='bmeld')return dispatch({t:'meld',cards:ui.sel.slice()});
 if(a==='bdisc'&&ui.sel.length===1)return dispatch({t:'discard',c:ui.sel[0]});
 if(a==='meld'&&ui.sel.length)return dispatch({t:'add',mi:+v,cards:ui.sel.slice()})}
/* trascinare: su una mia combinazione che le accetta, sullo spazio libero della fascia (calata nuova), sugli scarti (una sola carta) */
TIRA.burraco={da:'#hand [data-a=sel]',carte:v=>G.phase==='play'?(ui.sel.includes(v)?ui.sel.slice():[v]):null,
 mete:l=>{const t=G.cur%2,r=burMete(G,l).map(i=>document.getElementById(`bm${t}_${i}`));if(l.length===1)r.push(document.getElementById('bdisc'));if(l.length>=3&&BURR.validate(l))r.push(document.querySelector('.bband.noi'));return r.filter(Boolean)},
 posa:(e,l)=>dispatch(e.id==='bdisc'?{t:'discard',c:l[0]}:e.dataset.i!=null?{t:'add',mi:+e.dataset.i,cards:l}:{t:'meld',cards:l})};
LETTERE.burraco={p:()=>G.phase==='draw'&&G.deck.length&&burClick('drawdeck'),s:()=>G.phase==='draw'?G.disc.length&&burClick('drawdisc'):burClick('bdisc'),c:()=>G.phase==='play'&&ui.sel.length&&burClick('bmeld'),o:()=>burClick('bsort')};
const BUFX={async pre(prev,ns,own){const e=ns.ev[0];if(!e)return{};const tirata=own&&Tira.appena(),da=()=>own&&cap&&cap.length?cap:avatarItems(e.p,e.cards||[e.c]);
  if(e.t==='discard'){Snd.play('whoosh');if(!tirata)await flyCards(da(),primoQ('#bdisc .card:last-child','#bdisc'),{fade:false,scale:.8},bcardH)}
  else if(e.t==='meld'||e.t==='add'){Snd.play('whoosh');if(!tirata)await flyCards(da(),e.t==='add'?primoQ(`#bm${e.p%2}_${e.mi}`,'#melds'+e.p%2):'#melds'+e.p%2,{fade:true,scale:.6},bcardH)}
  else if(e.t==='drawdisc'){const items=[...document.querySelectorAll('#bdisc .card')].slice(-12).map(c=>({id:c.dataset.v,r:c.getBoundingClientRect()}));Snd.play('whoosh');await flyCards(items,isMine(e.p)?'#hand':'#av'+e.p,{scale:.6},bcardH)}
  return{}},
 async run(prev,ns){for(const e of ns.ev){
  if(e.t==='drawdeck'){if(!isMine(e.p))flt('#av'+e.p,'+1','gry');Snd.play('deal')}
  else if(e.t==='drawdisc'){flt('#av'+e.p,'+'+e.n,'gold')}
  else if(e.t==='meld'||e.t==='add'){if(e.bur){const t=e.p%2,c=ctr(primoQ(`#bm${t}_${e.t==='add'?e.mi:ns.melds[t].length-1}`,'#melds'+t));banner('BURRACO!',ns.names[e.p]);burst(c.x,c.y,['#ffd34d','#fff','#ff6ad5'],90,{v:9,sq:true});Snd.play('redeem');await W(900)}else Snd.play('impact')}
  else if(e.t==='pozz'){banner('POZZETTO!',ns.names[e.p]+(e.volo?' lo prende al volo':''));Snd.play('draw');await W(800)}
  else if(e.t==='close'){banner('CHIUSURA!',ns.names[e.p]);Snd.play('win');await W(900)}
  else if(e.t==='round'){Snd.play('redeem')}}
  endFx(ns)}};
