/* ================= VALLE DEL RACCOLTO =================
   Una piccola valle di campagna vista un po' dall'alto (HARV.cornice dice quanto è grande): siepe e staccionata sui lati ormai fissati, paletti e corda su
   quelli che possono ancora spostarsi. Scelta la carta, ogni casella dice quanti punti porta; toccandola si vede la tessera al suo posto e quali tessere
   contano; poi si conferma. Disegni in 21a-raccolto-arte.js, movimenti e conteggio finale in 21b-raccolto-mosse.js. */
const HPC=['#e8473a','#2f86e0','#2fae5e','#dca40f','#a55fe0'],HNM={veg:'Ortaggi',fruit:'Frutteto',wheat:'Grano',pond:'Stagno',crow:'Corvo',boar:'Cinghiale',weeds:'Erbacce',tractor:'Trattore',farm:'Fattoria'};
const HDICE={veg:'alle fattorie accanto',fruit:'anche in diagonale',wheat:'Campi uniti: numero di tessere al quadrato',pond:'+1 a ortaggi e frutteti accanto',crow:'Alla fine mangia i frutteti intorno',boar:'Alla fine mangia gli ortaggi accanto',weeds:'Copre una tessera, che torna al mercato',tractor:'Spinge una tessera nella casella accanto',farm:'Raccoglie dalle tessere vicine'};
const hvNome=c=>HNM[c.k]+(c.v?' '+c.v:'')+(c.k==='farm'?' di '+(G.names[c.o]||''):'');
const hvLett=c=>esc((G.names[c.o]||'')[0]||'');
/* tessera sul prato. o: cls, bagna (stagni accanto), pt (punti della fattoria adesso), cresce (con gli stadi di crescita) */
function hcardH(c,o={}){
 return`<div class="hc2 ${c.k} ${c.gone?'gone':''} ${o.cls||''}" ${c.k==='farm'?`style="--pc:${HPC[c.o]}"`:''} title="${esc(hvNome(c))}">${hvTess(c,o.cresce)}${c.v?`<b>${c.v}${o.bagna?`<u>+${o.bagna}</u>`:''}</b>`:''}${c.k==='farm'?`<em>${hvLett(c)}${o.pt!=null?`<u>${o.pt}</u>`:''}</em>`:''}</div>`}
/* carta del mercato: figura, valore, nome e (dove c'è posto) che cosa fa */
function hvCarta(c,o={}){return`<div class="hc2 mk ${c.k} ${o.cls||''}" data-id="${c.id}" ${c.k==='farm'?`style="--pc:${HPC[c.o]}"`:''} aria-label="${esc(hvNome(c))}: ${HDICE[c.k]}" ${o.attrs||''}><span class="hcf">${hvTess(c)}</span>${c.v?`<b>${c.v}</b>`:''}${c.k==='farm'?`<em>${hvLett(c)}</em>`:''}<span class="hct"><small>${HNM[c.k]}</small><q>${c.v?`Vale ${c.v} `:''}${HDICE[c.k]}</q></span></div>`}
const harvSrc=(s,sel)=>sel==='farm'?{k:'farm',o:s.cur,id:'mia'}:s.market[+sel.slice(1)];
const harvMossa=(s,sel,pk,d)=>{const[x,y]=d.split(',').map(Number);return pk?{t:'place',src:sel,x:pk[0],y:pk[1],to:[x,y]}:{t:'place',src:sel,x,y}};
const hvDelta=n=>`<span class="hdl ${n>0?'su':n<0?'giu':''}">${n>0?'+':n<0?'−':''}${Math.abs(n)}</span>`;
/* CONTO: per ogni fattoria, le voci che le danno punti: [{k, c:[caselle], pt}]. Stesse regole di HARV.score, che qui segna soltanto le tessere mangiate */
function hvConti(s){const t=JSON.parse(JSON.stringify(s)),K=(x,y)=>x+','+y,N4=[[0,-1],[1,0],[0,1],[-1,0]],N8=[[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1]],out=[];if(!t.over)HARV.score(t);
 const vic=(x,y,N,k)=>N.map(([a,b])=>[x+a,y+b]).filter(([a,b])=>{const c=t.grid[K(a,b)];return c&&!c.gone&&c.k===k});
 const campo=k=>{const v=new Set([k]),l=[k];while(l.length){const[x,y]=l.pop().split(',').map(Number);vic(x,y,N4,'wheat').forEach(([a,b])=>{const q=K(a,b);if(!v.has(q)){v.add(q);l.push(q)}})}return[...v]};
 for(const[k,c]of Object.entries(t.grid)){if(c.k!=='farm')continue;const[x,y]=k.split(',').map(Number),voci=[],visti=new Set();
  const val=(a,b)=>t.grid[K(a,b)].v+vic(a,b,N4,'pond').length;
  vic(x,y,N4,'veg').forEach(([a,b])=>voci.push({k:'veg',c:[K(a,b)],pt:val(a,b)}));vic(x,y,N8,'fruit').forEach(([a,b])=>voci.push({k:'fruit',c:[K(a,b)],pt:val(a,b)}));
  vic(x,y,N4,'wheat').forEach(([a,b])=>{if(visti.has(K(a,b)))return;const f=campo(K(a,b));f.forEach(q=>visti.add(q));voci.push({k:'wheat',c:f,pt:f.length*f.length})});
  out.push({q:k,o:c.o,voci,tot:voci.reduce((n,v)=>n+v.pt,0)})}
 return out.sort((a,b)=>a.o-b.o)}
/* le voci cambiate tra due stati, fattoria per fattoria */
const hvCambi=(p,n)=>n.map(f=>{const v=p.find(x=>x.q===f.q),id=x=>x.k+x.c.slice().sort().join()+':'+x.pt,era=new Set(v?v.voci.map(id):[]);return{...f,d:f.tot-(v?v.tot:0),nuove:f.voci.filter(x=>!era.has(id(x)))}});
/* cosa fa la carta scelta: frase per la riga di stato */
function harvAiuto(card,pk,n){if(!card)return'Scegli una carta del mercato o una tua fattoria.';
 if(card.k==='weeds')return n?'Tocca la tessera da coprire: tornerà nel mercato.':'Nessuna tessera da coprire: scegli un’altra carta.';
 if(card.k==='tractor')return pk?(n?'Tocca dove spingerla.':'Di qui non si muove: annulla e scegline un’altra.'):n?'Tocca la tessera da spostare.':'Nessuna tessera da spostare: scegli un’altra carta.';
 return({farm:'Fattoria',veg:`Ortaggi: ${card.v} a ogni fattoria accanto`,fruit:`Frutteto: ${card.v}, anche in diagonale`,wheat:'Grano: i campi uniti valgono di più',pond:'Stagno: +1 a ogni coltura accanto',crow:'Corvo: mangia i frutteti intorno',boar:'Cinghiale: mangia gli ortaggi accanto'})[card.k]+'. Tocca una casella chiara.'}
/* LA VALLE: prato, recinto, tessere. o: {targets, sel, pk, dove, card, live, mio}. La usano il telefono, il computer e la TV */
function hvValleH(s,o={}){const fin=ui.hfin,q=HARV.cornice(s,o.largo),certe=new Set(q.certe),forse=new Set(q.forse),tset=new Set((o.targets||[]).map(t=>t.join(','))),{card,pk,dove,sel}=o,m=q.mobile;
 /* tessere che corvi e cinghiali mangerebbero adesso */
 const prova=JSON.parse(JSON.stringify(s)),conto=s.over?null:HARV.score(prova),rischio=new Map((conto?conto.eaten:[]).map(e=>[e.x+','+e.y,e.by])),conti=hvConti(s),ptf=Object.fromEntries(conti.map(f=>[f.q,f.tot]));
 const spinta=card&&card.k==='tractor'&&!pk,topo=matchMedia('(hover:hover)').matches,luci=new Map();let gr='',dopo=null;
 /* tessera provata: si accendono le caselle che cambiano i punti, col colore di chi li prende */
 if(dove){const r=HARV.act(s,harvMossa(s,sel,pk,dove));if(!r.err){dopo=r.s;hvCambi(conti,hvConti(dopo)).forEach(f=>{if(f.nuove.length){luci.set(f.q,f.o);f.nuove.forEach(v=>v.c.forEach(k=>luci.set(k,f.o)))}})}}
 if(fin&&fin.luci)fin.luci.forEach(k=>luci.set(k,fin.o));
 for(let y=q.y0;y<q.y0+q.rows;y++)for(let x=q.x0;x<q.x0+q.cols;x++){const k=x+','+y,c0=s.grid[k],c=c0&&c0.gone&&fin&&fin.salve.has(k)?{...c0,gone:0}:c0,t=tset.has(k),qui=k===dove,isP=pk&&pk[0]===x&&pk[1]===y,d=t&&!spinta?HARV.anteprima(s,harvMossa(s,sel,pk,k),o.live):null;
  const tocca=t?`data-a="hcell" data-v="${k}" role="button" tabindex="0" aria-label="${c?HNM[c.k]:'Casella libera'}${d?', '+d[s.cur]+' punti':''}"`:'';
  const segno=(d?hvDelta(d[s.cur]):'')+(rischio.has(k)&&c?`<u class="hrk" title="Lo mangia un ${rischio.get(k)==='crow'?'corvo':'cinghiale'} a fine partita">${hvIco(rischio.get(k))}</u>`:'')+(fin&&fin.dado&&fin.dado.k===k?`<span class="hpiu" style="--lc:${HPC[fin.o]}">+${fin.dado.pt}</span>`:'');
  const posata=pk&&card.k==='tractor'?s.grid[pk.join(',')]:card,luce=`<i class="hvlu ${luci.has(k)?'on':''}" ${luci.has(k)?`style="--lc:${HPC[luci.get(k)]}"`:''}></i>`;
  const bagna=c&&c.v&&!c.gone?[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>(s.grid[(x+a)+','+(y+b)]||{}).k==='pond').length:0,ponte=c&&c.k==='wheat'?((s.grid[(x+1)+','+y]||{}).k==='wheat'?' pe':'')+((s.grid[x+','+(y+1)]||{}).k==='wheat'?' ps':''):'';
  gr+=c?`<div class="hcell piena${ponte} ${t?'tgt':''} ${isP?'pick':''} ${qui?'dove':''} ${card&&!t&&!isP&&!luci.has(k)?'cal':''}" data-m="${k}" ${tocca}>${luce}${hcardH(qui&&card.k==='weeds'?card:c,{bagna,pt:c.k==='farm'?(fin?(fin.pf||{})[k]??0:ptf[k]):null,cresce:ui.hcr===c.id})}${segno}</div>`
   :`<div class="hcell ${certe.has(k)?'prato':forse.has(k)?'prato forse':'void'} ${qui?'tgt dove':t?'tgt empty':''}" data-c="${k}" ${tocca}>${luce}${qui?hcardH(posata):t&&topo?`<div class="hgh">${hcardH(posata)}</div>`:''}${segno}</div>`}
 return`<div class="hwrap" id="hv" data-misura="griglia:${q.cols}:${q.rows}:1:0:220" style="--ora:-${(Date.now()/1000%3600).toFixed(2)}s"><div class="hgrid" style="grid-template-columns:repeat(${q.cols},var(--cs));--nc:${q.cols};--nr:${q.rows}">${hvPaese(m)}${gr}</div>${hvCielo()}${fin?'<button class="hfretta" data-a="hfast" aria-label="Accelera il conteggio"></button>':''}</div>`}
function harvH(){hvPrecarica();queueMicrotask(VA.dopo);if(ui.tv)return harvTVH();const s=G,mine=myTurn(),fin=ui.hfin,pk=ui.hpick,sel=ui.hsel&&harvSrc(s,ui.hsel)?ui.hsel:null,card=sel?harvSrc(s,sel):null,dove=sel&&ui.hdove||null;let targets=[];
 if(mine&&card)targets=card.k==='weeds'||card.k==='tractor'?(pk&&card.k==='tractor'?HARV.dests(s,pk[0],pk[1]):HARV.covers(s)):HARV.spots(s);
 const conto=s.over?{det:s.over.det,eaten:[]}:HARV.score(JSON.parse(JSON.stringify(s))),live=fin?fin.par:conto.det.map(d=>d.tot),m=HARV.cornice(s,innerWidth>=820).mobile,[A,B]=s.dims;
 const scelta=(c,v)=>hvCarta(c,{cls:(sel===v?'sel ':'')+(sel&&sel!==v?'giu':''),attrs:mine?`data-a="hsrc" data-v="${v}" role="button" tabindex="0" aria-pressed="${sel===v}"`:''});
 const mk=fin?hvFinH(s,fin):`<div class="hmarket">${s.market.map((c,i)=>scelta(c,'m'+i)).join('')||'<span class="muted">Mercato vuoto</span>'}${s.farms[s.cur]>0&&!s.over?scelta({k:'farm',o:s.cur,id:'mia'},'farm'):s.deck.length?`<div class="hvmaz"><i></i><span class="hct"><small>Mazzo ${s.deck.length}</small><q>Il mercato si riempie da qui</q></span></div>`:''}</div>`;
 const pl=HUD.posti(s,i=>{const d=fin?null:conto.det[i];return{c:HPC[i],punti:`<span data-vn="${i}">${live[i]}</span>`,ris:[['casa',s.farms[i],'fattorie da piazzare'],...(d?[['veg','ortaggi'],['fruit','frutteti'],['wheat','grano']].map(([k,n])=>[`<span class="hvd">${hvIco(k)}</span>`,d[k],'punti da '+n]):[])]}});
 let ctl='',hint=harvAiuto(card,pk,targets.length);const spinta=card&&card.k==='tractor'&&!pk;
 if(sel){let pv=null;if(dove){const d=HARV.anteprima(s,harvMossa(s,sel,pk,dove),live);if(d){pv=s.names.map((n,i)=>[n,d[i]]).filter((x,i)=>x[1]||i===s.cur);hint='Ecco come cambiano i punti.'}}
  ctl=confermaH({si:['hgo','',dove?'Gioca qui':pk||!spinta?'Scegli dove':'Scegli la tessera'],no:['hcancel'],spento:!dove,punti:pv,testo:pv?'':'&nbsp;'})}
 const mobile=m.n||m.e||m.s||m.o,guida=`La valle è ${A}×${B}. I lati chiusi dalla corda possono ancora spostarsi: arriva la siepe quando le tessere occupano tutta la larghezza.`;
 return HUD.html({titolo:GN('harvest'),cls:(fin?'conta ':'')+(mine?'mio':''),fatti:[`Valle <b>${Object.keys(s.grid).length}/${s.cap}</b>${mobile?infoH(guida):''}`,`Mazzo <b>${s.deck.length}</b>`,...(conto.eaten.length?[`${ic('teschio',14)} A rischio <b>${conto.eaten.length}</b>`]:[])],posti:pl,
  tavolo:hvValleH(s,{targets,card,pk,dove,sel,live,largo:innerWidth>=820}),scheda:mk,stato:fin?'':HUD.stato(s,'',mine?hint:''),azioni:ctl,fine:s.over&&!ui.anim?harvEnd(s):''})}
function harvEnd(s){const o=s.over,w=o.win,ord=s.names.map((_,i)=>i).sort((a,b)=>o.scores[b]-o.scores[a]);
 return`<div class="modal late" style="--late:${(.6*SP).toFixed(2)}s"><div class="box endbox win hvend"><h2>${w==null?'Pareggio!':'Vince '+esc(s.names[w])+'!'}</h2>${w==null?'':`<div class="hvtro">${hvImg('casa'+w)}</div>`}
 <table class="hvtab"><tr><th></th>${['veg','fruit','wheat'].map(k=>`<th title="${HNM[k]}">${hvIco(k)}</th>`).join('')}<th>Totale</th></tr>${ord.map(i=>`<tr class="${i===w?'w':''}" style="--pc:${HPC[i]}"><th><i></i>${esc(s.names[i])}</th><td>${o.det[i].veg}</td><td>${o.det[i].fruit}</td><td>${o.det[i].wheat}</td><td><b>${o.scores[i]}</b></td></tr>`).join('')}</table>
 ${o.eaten.length?`<p class="muted">Corvi e cinghiali hanno mangiato ${o.eaten.length} ${o.eaten.length===1?'tessera':'tessere'}.</p>`:''}
 <div class="col"><button class="b play" data-a="rematch">Rivincita</button><button class="b disc" data-a="tolobby">Torna alla stanza</button></div></div></div>`}
function harvClick(a,v){const s=G;
 if(a==='hfast'){if(ui.hfin){ui.hfin.vel=ui.hfin.vel>1?12:3.5;document.querySelectorAll('#app .hvfr').forEach(e=>{e.textContent='Più veloce…'})}return}
 if(a==='hcancel'){if(ui.hdove)ui.hdove=null;else if(ui.hpick)ui.hpick=null;else ui.hsel=null;return render()}
 if(!myTurn())return;
 if(a==='hsrc'){ui.hsel=ui.hsel===v?null:v;ui.hpick=null;ui.hdove=null;ui.err='';Snd.play('sel');render();if(ui.hsel)HVMO.alza(v);return}
 if(a==='hcell'){const sel=ui.hsel,card=sel&&harvSrc(s,sel);if(!card)return;ui.err='';
  if(card.k==='tractor'&&!ui.hpick){ui.hpick=v.split(',').map(Number);Snd.play('sel');return render()}
  if(ui.hdove===v)return harvClick('hgo');
  ui.hdove=v;Snd.play('sel');render();return HVMO.prova(v)}
 if(a==='hgo'&&ui.hsel&&ui.hdove){const m=harvMossa(s,ui.hsel,ui.hpick,ui.hdove);ui.hsel=ui.hpick=ui.hdove=null;return dispatch(m)}}
