function coverH(i){const n=esc(G.names[i]);return`<div class="cover panel"><h3>Passa il telefono a</h3><div class="nm">${n}</div><button class="b play" data-a="reveal">Sono ${n}</button></div>`}
// true se ha vinto chi gioca su questo telefono (Regicide: vittoria cooperativa; a squadre in 4: i posti pari/dispari)
// vittoria di chi gioca su questo telefono: cooperativi = esito booleano; altrimenti ELO.vincitori (singoli, pari merito, squadre)
function iWon(s){const o=s.over;if(typeof o.win==='boolean')return o.win;const w=ELO.vincitori(s);return!!w&&local().some(i=>w.includes(i))}
function endH(){const s=G;if(!s.over||ui.anim)return'';let body='';
 if(s.camp)body=`<div class="crown">${ic(s.over.win?'corona':'teschio',44)}</div><h2>${s.over.win?'La torre è caduta!':'La scalata finisce qui'}</h2><p>${s.over.win?'Il signore della torre è sconfitto: la scalata è completa.':esc(s.over.reason||'')+'.'}</p><p class="muted">Nemici sconfitti: ${s.camp.cleared} · artefatti: ${s.camp.art.length}</p>`;
 else if(isRG(s.g))body=`<div class="crown">${ic(s.over.win?'corona':'teschio',44)}</div><h2>${s.over.win?'Regicidio compiuto!':'Il regno è perduto'}</h2>${s.over.win?(s.over.medal?`<div class="medal">${ic('medaglia',18)+' '+{gold:'Oro',silver:'Argento',bronze:'Bronzo'}[s.over.medal]}</div>`:'')+'<p>Il Re Oscuro è caduto. La Taverna brinda alla vostra gloria!</p>':`<p>${esc(s.over.reason)}.</p><p class="muted">La corruzione dilaga. Ma gli eroi tornano sempre.</p>`}<p class="muted">Nemici sconfitti: ${12-s.castle.length-(s.en?1:0)} su 12</p>`;
 else{const tn=t=>esc(IT.teamName(s,t)),w=s.over.win;body=`<div class="crown">${ic(w==null?'stretta':'coppa',44)}</div><h2>${w==null?'Pareggio!':'Vince '+tn(w)+'!'}</h2><div class="scores">${s.over.scores.map((v,t)=>`<div class="${t===w?'w':''}"><span>${tn(t)}</span><b>${v}</b></div>`).join('')}</div>${s.g==='briscola'?'<p class="muted">Su 120 punti totali</p>':''}`}
 const win=iWon(s);
 return`<div class="modal late" style="--late:${(.6*SP).toFixed(2)}s"><div class="box endbox ${isRG(s.g)?(s.over.win?'win':'lose'):'win'}">${body}<div class="col"><button class="b play" data-a="rematch">Rivincita</button><button class="b disc" data-a="tolobby">Torna alla stanza</button></div></div></div>`}
/* CONFERMA / ANNULLA con anteprima: o = {testo: che cosa succede, punti: numero o [[nome,variazione]…], si: [azione, valore, etichetta], no: [azione, valore]|null, spento}.
   Un solo ottone; Invio conferma, Esc annulla (22gb-tastiera.js). */
const deltaH=n=>`<b class="cfb-d ${n>0?'su':n<0?'giu':''}">${n>0?'+':n<0?'−':''}${Math.abs(n)}</b>`;
function confermaH(o){const p=o.punti==null?'':Array.isArray(o.punti)?o.punti.map(([n,d])=>`<span>${esc(n)} ${deltaH(d)}</span>`).join(''):`<span>${deltaH(o.punti)} ${Math.abs(o.punti)===1?'punto':'punti'}</span>`;
 return`<div class="cfb">${o.testo||p?`<div class="cfb-t">${o.testo?`<span>${o.testo}</span>`:''}${p}</div>`:''}<div class="cfb-b">${o.no?`<button class="b cfb-no" data-annulla data-a="${o.no[0]}" data-v="${o.no[1]??''}">Annulla</button>`:''}<button class="b play" data-conferma data-a="${o.si[0]}" data-v="${o.si[1]??''}" ${o.spento?'disabled':''}>${o.si[2]}</button></div></div>`}
function playersH(s,{teams=false,extra}={}){return HUD.posti(s,i=>({sotto:carteTxt(s.hands[i].length),t:teams?i%2:null}),extra)}
const carteTxt=n=>n+(n===1?' carta':' carte');
function fanH(cards,rend,{mine,dv,many}={}){const owner=viewer(),n=cards.length,same=seen.h&&seen.h.owner===owner,prevIds=new Set(same?seen.h.ids:[]),now=Mz.gioco()?0:Date.now()/1000;/* nei tavoli di carte la mano sta ferma: stesso stato, stessa pagina */
 const h=`<div class="hand ${many?'many':''}" id="hand">${cards.map((c,i)=>{const mid=(n-1)/2,rot=many?0:(i-mid)*(rend===icardH?1.7:n>6?3.2:4),ty=many?0:Math.pow(Math.abs(i-mid),2)*1.8,isNew=seen.h!==null&&!prevIds.has(c);
  return`<div class="slot ${ui.sel.includes(c)?'sel':''}" style="--rot:${rot}deg;--ty:${ty}px">${rend(c,{cls:(mine?'':'off ')+(isNew?'deal ':(many?'':'fl8 ')),style:`--fd:-${((now+i*.43)%3.6).toFixed(2)}s`,attrs:`data-a="sel" data-v="${c}" tabindex="0" role="button"`,dv:dv?dv(c):0,nofoil:many})}</div>`}).join('')||'<span class="muted">Nessuna carta in mano</span>'}</div>`;
 seen.h={owner,ids:cards};return h}
function bubbleH(s,mineTxt,waitTxt){if(s.over||ui.anim)return`<div class="bubble"><span class="nar">${esc(s.log[s.log.length-1]||'')}</span>&nbsp;</div>`;
 const mine=myTurn();return mine?`<div class="bubble me"><span class="nar">${esc(s.log[s.log.length-1]||'')}</span><b>${esc(s.names[s.cur])}</b>, tocca a te! ${infoH(mineTxt)}</div>`
 :`<div class="bubble"><span class="nar">${esc(s.log[s.log.length-1]||'')}</span>Tocca a <b>${esc(s.names[s.cur])}</b><span class="dots"></span>${waitTxt?`<small>${waitTxt}</small>`:''}${ui.busy?'<small>invio mossa…</small>':''}</div>`}
function gameH(){if(!G)return hudH()+'<p class="muted" style="text-align:center">Caricamento…</p>';if(!VIEW[G.g])return hudH()+'<p class="muted" style="text-align:center">Questa partita è di un gioco che non c’è più nella Taverna.</p><div class="row" style="justify-content:center"><button class="b gold" data-a="tolobby">Torna al tavolo</button></div>';
 return VIEW[G.g]()}
/* musica di sottofondo: gioco -> traccia (quelli non elencati usano 'it', i giochi a simulazione 'gang') */
const MUSICA={rlegacy:'rleg',gang:'gang',saboteur:'mine',azul:'azul',island:'island',machiavelli:'mach',valle:'valle',accordi:'accordi',forgia:'forgia',discesa:'disc',trono:'trono',spie:'spie',quiz:'quiz',zucca:'zucca',fantasma:'fantasma',uno:'uno',pets:'pets',catan:'cata',coloniduello:'cduel',kittens:'kitt',perudo:'peru'};
const traccia=()=>(!(ui.screen==='game'&&G&&!G.over)?'menu':isRG(G.g)?(G.en?P(G.en.c).r:'menu'):MUSICA[G.g]||(G.sim?'gang':'it'));
/* render: il primo ridisegno di un fotogramma è subito (chi legge il DOM subito dopo lo trova pronto); i successivi nello stesso fotogramma
   (risposte asincrone che arrivano insieme: profilo, eroi, salvataggi, librerie) si fondono in uno solo, e se l'HTML è identico a quello già
   scritto #app non si tocca. Le animazioni d'ingresso valgono solo al cambio di schermata (data-fermo), lo scorrimento dei [data-sc] si conserva. */
const RD={t:0,to:0,pend:false,html:'',key:'',n:0,saltati:0};
function renderOra(){
 if(RD.t){cancelAnimationFrame(RD.t);clearTimeout(RD.to);RD.t=0}RD.pend=false;
 if(typeof Soglia!=='undefined'){if(Soglia.serve()){RD.pend=true;Soglia.entra();return}if(Soglia.attesa){RD.pend=true;return}}
 applyTheme();const ae=document.activeElement,id=ae&&ae.id,app=$('#app');
 app.classList.toggle('fixed',fxOn());
 const h=(ui.screen==='name'?nameH():ui.screen==='room'?roomH():ui.screen==='tv'?TV.lobbyH():gameH())+(ui.screen==='game'?chatDrawerH():'');
 const key=ui.screen+'|'+Plancia.attivo()+'|'+(G?G.g:'')+'|'+(ui.modal||'');
 if(h!==RD.html||!app.firstChild){
  const sc=[...app.querySelectorAll('[data-sc]')].map(e=>e.scrollTop);
  if(key===RD.key)app.setAttribute('data-fermo','');else app.removeAttribute('data-fermo');
  Mz.prima();app.innerHTML=h;RD.html=h;render.n=++RD.n;
  if(sc.length)[...app.querySelectorAll('[data-sc]')].forEach((e,i)=>{if(sc[i])e.scrollTop=sc[i]});
  if(id){const el=document.getElementById(id);if(el&&el.focus)el.focus({preventScroll:true})}
 }else RD.saltati++;
 RD.key=key;afterRender();Snd.track(traccia())}
function render(){
 if(RD.t){RD.pend=true;return}
 const vai=()=>{if(!RD.t)return;cancelAnimationFrame(RD.t);clearTimeout(RD.to);RD.t=0;if(RD.pend)renderOra()};
 RD.t=requestAnimationFrame(vai);RD.to=setTimeout(vai,100);
 renderOra()}
render.ora=renderOra;render.stat=RD;render.n=0;
/* mano a ventaglio: le carte si sovrappongono quanto basta per stare nello SCHERMO (non solo nel contenitore, che può essere
   più largo), poi si misura il ventaglio vero (le carte ai lati sono ruotate e sporgono) e si stringe ancora se esce dai bordi */
function fitHand(h){const sl=[...h.children].filter(x=>x.classList.contains('slot')),n=sl.length;h.style.setProperty('--ov','0px');if(n<2)return;
 const r=h.getBoundingClientRect(),L=Math.max(r.left,0)+6,R=Math.min(r.right,innerWidth)-6,cw=sl[0].firstElementChild.offsetWidth||64;
 let ov=cw-Math.min(cw+8,(R-L-cw)/(n-1));h.style.setProperty('--ov',ov+'px');
 for(let k=0;k<2;k++){let a=1e9,b=-1e9;sl.forEach(x=>{const q=x.getBoundingClientRect();a=Math.min(a,q.left);b=Math.max(b,q.right)});
  const fuori=Math.max(0,L-a)+Math.max(0,b-R);if(fuori<1)break;ov+=fuori/(n-1)+.5;h.style.setProperty('--ov',ov+'px')}}
/* data-tc: il tavolo di carte in corso (18b-mosse-carte.js, 49d-tavolo-vero.css); poi le misure e, per ultimi, i movimenti */
function afterRender(){document.documentElement.dataset.tc=Mz.gioco()?G.g:'';afterRender0();Mz.dopo()}
function afterRender0(){adaptScreen();Ultima.applica();Tasti.dopo();{const x=ui.screen==='game'&&G&&G.g==='regix',d=document.documentElement.dataset;d.rx=x?'1':'';d.rxs=x&&G.en?P((ui.viewEn||G.en).c).s:''}if(ui.tv)TV.panel();LP.away();if(!(ui.tv&&ui.screen==='game'&&G&&G.g==='catan'))CTV.hide();const u3=lob3()&&(ui.screen==='room'||ui.screen==='name');Plancia.draw();if(typeof C3D!=='undefined')C3D.dopo();if(u3)L3D.show(ui.screen);else if(casa3())L3D.show('casa');else{L3D.hide();if(ui.lobby!=='hall'&&(ui.screen==='room'||ui.screen==='name'))tvIso()}const h=$('#hand');
 if(h&&!h.classList.contains('many'))fitHand(h);
 if(h){const deals=[...h.querySelectorAll('.card.deal')];if(deals.length&&!RM&&!Mz.gioco()){const t=ctr(G&&isRG(G.g)?'#ptav':'#deck');deals.forEach((c,i)=>{const r=c.getBoundingClientRect();if(c.animate)c.animate([{transform:`translate(${t.x-(r.left+r.width/2)}px,${t.y-(r.top+r.height/2)}px) scale(.45) rotate(-25deg)`,opacity:.3},{transform:'none',opacity:1}],{duration:520*Math.max(SP,.1),delay:i*90*SP,easing:'cubic-bezier(.2,1.2,.4,1)',fill:'backwards'});if(i<6)setTimeout(()=>Snd.play('deal'),i*90*SP)})}}
 if(G&&isRG(G.g)&&G.en&&ui.screen==='game'){const en=ui.viewEn||G.en;if(seen.e&&seen.e!==en.c&&!RM){const b=$('#boss');if(b&&b.animate)b.animate([{transform:'translateY(-60px) scale(.6)',opacity:0},{transform:'none',opacity:1}],{duration:600*SP,easing:'cubic-bezier(.2,1.3,.4,1)'})}seen.e=en.c}}
addEventListener('resize',()=>afterRender());

document.addEventListener('input',e=>{if(e.target.id==='tvq'){ui.q=e.target.value;render();const el=document.getElementById('tvq');if(el){el.focus({preventScroll:true});try{el.setSelectionRange(ui.q.length,ui.q.length)}catch(x){}}}});

document.addEventListener('input',e=>{if(e.target.id==='cmsg')ui.cm=e.target.value});
let tvT=0;function tvLater(){clearTimeout(tvT);tvT=setTimeout(()=>{if(ui.screen==='room'){const l=$('#chatlog'),t=l?l.scrollTop:0;render();const l2=$('#chatlog');if(l2)l2.scrollTop=t}},7200)}
let lastChat=0;
async function chatSend(){const t=(ui.cm||'').trim().slice(0,120);if(!t||!R.on||!R.code)return;if(Date.now()-lastChat<600)return;lastChat=Date.now();
 const k=ui.ek||'m',g=(R.mine.guests||[]).find(x=>x.k===k),nm=g?g.name:(R.mine.name||ME.name),id=Date.now()+'_'+rid();ui.cm='';
 try{await R.db.doc('rooms/'+R.code+'/chat/'+id).set({dev:ME.dev,k:g?k:'m',name:nm,text:t,t:Date.now()});
  const old=R.chat.slice(0,Math.max(0,R.chat.length-39));for(const o of old){try{await R.db.doc('rooms/'+R.code+'/chat/'+o.id).delete()}catch(e){ERR.n(e)}}}catch(e){ui.err=netErr(e)}
 render();const l=$('#chatlog');if(l)l.scrollTop=l.scrollHeight;const el=$('#cmsg');if(el)el.focus({preventScroll:true})}
