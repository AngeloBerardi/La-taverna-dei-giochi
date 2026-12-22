/* ================= VALLE DEL RACCOLTO =================
   La valle è un prato recintato, sempre disegnato per intero (HARV.cornice): staccionata piena sui lati ormai fissati, a tratti su quelli che possono
   ancora spostarsi. Scelta la carta, ogni casella dice quanti punti porta; poi si conferma. Disegni delle tessere in 21a-raccolto-arte.js. */
const HPC=['#e8574a','#3a8fe6','#35b866','#f2c230','#b06be0'],HNM={veg:'Ortaggi',fruit:'Frutteto',wheat:'Grano',pond:'Stagno',crow:'Corvo',boar:'Cinghiale',weeds:'Erbacce',tractor:'Trattore',farm:'Fattoria'};
function hcardH(c,o={}){const own=c.k==='farm'?`style="--pc:${HPC[c.o]}"`:'';
 return`<div class="hc2 ${c.k} ${c.gone?'gone':''} ${o.cls||''}" ${own} title="${HNM[c.k]}${c.v?' '+c.v:''}${c.k==='farm'?' di '+esc(G.names[c.o]||''):''}" ${o.attrs||''}>${hvSvg(c)}${c.v?`<b>${c.v}</b>`:''}${c.k==='farm'?`<em>${esc((G.names[c.o]||'')[0]||'')}</em>`:''}<small>${HNM[c.k]}</small></div>`}
const harvSrc=(s,sel)=>sel==='farm'?{k:'farm',o:s.cur}:s.market[+sel.slice(1)];
const harvMossa=(s,sel,pk,d)=>{const[x,y]=d.split(',').map(Number);return pk?{t:'place',src:sel,x:pk[0],y:pk[1],to:[x,y]}:{t:'place',src:sel,x,y}};
const hvDelta=n=>`<span class="hdl ${n>0?'su':n<0?'giu':''}">${n>0?'+':n<0?'−':''}${Math.abs(n)}</span>`;
/* cosa fa la carta scelta: frase per la riga di stato */
function harvAiuto(card,pk,n){if(!card)return'Scegli una carta del mercato o una tua fattoria.';
 if(card.k==='weeds')return n?'Tocca la tessera da coprire: tornerà nel mercato.':'Nessuna tessera da coprire: scegli un’altra carta.';
 if(card.k==='tractor')return pk?(n?'Tocca dove spingerla.':'Di qui non si muove: annulla e scegline un’altra.'):n?'Tocca la tessera da spostare.':'Nessuna tessera da spostare: scegli un’altra carta.';
 return({farm:'Fattoria',veg:'Ortaggi',fruit:'Frutteto',wheat:'Grano',pond:'Stagno: +1 a ogni coltura accanto',crow:'Corvo: mangia i frutteti intorno',boar:'Cinghiale: mangia gli ortaggi accanto'})[card.k]+'. Tocca una casella chiara: il numero dice i punti che guadagni.'}
function harvH(){const s=G,mine=myTurn(),pk=ui.hpick,sel=ui.hsel&&harvSrc(s,ui.hsel)?ui.hsel:null,card=sel?harvSrc(s,sel):null,dove=sel&&ui.hdove||null;let targets=[];
 if(mine&&card)targets=card.k==='weeds'||card.k==='tractor'?(pk&&card.k==='tractor'?HARV.dests(s,pk[0],pk[1]):HARV.covers(s)):HARV.spots(s);
 /* conto in corso, con le tessere che corvi e cinghiali mangerebbero adesso */
 const prova=JSON.parse(JSON.stringify(s)),conto=s.over?{det:s.over.det,eaten:s.over.eaten}:HARV.score(prova),live=conto.det.map(d=>d.tot),rischio=new Map(conto.eaten.map(e=>[e.x+','+e.y,e.by]));
 const q=HARV.cornice(s,innerWidth>=820),certe=new Set(q.certe),forse=new Set(q.forse),tset=new Set(targets.map(t=>t.join(','))),spinta=card&&card.k==='tractor'&&!pk,topo=matchMedia('(hover:hover)').matches;let gr='';
 for(let y=q.y0;y<q.y0+q.rows;y++)for(let x=q.x0;x<q.x0+q.cols;x++){const k=x+','+y,c=s.grid[k],t=tset.has(k),qui=k===dove,isP=pk&&pk[0]===x&&pk[1]===y,d=t&&!spinta?HARV.anteprima(s,harvMossa(s,sel,pk,k),live):null;
  const tocca=t?`data-a="hcell" data-v="${k}" role="button" tabindex="0" aria-label="${c?HNM[c.k]:'Casella libera'}${d?', '+d[s.cur]+' punti':''}"`:'',segno=(d?hvDelta(d[s.cur]):'')+(rischio.has(k)&&c&&!s.over?`<u class="hrk" title="Lo mangia un ${rischio.get(k)==='crow'?'corvo':'cinghiale'} a fine partita">${ic('teschio',13)}</u>`:'');
  const posata=pk&&card.k==='tractor'?s.grid[pk.join(',')]:card;
  gr+=c?`<div class="hcell ${t?'tgt':''} ${isP?'pick':''} ${qui?'dove':''} ${card&&!t&&!isP?'cal':''}" data-m="${k}" ${tocca}>${hcardH(qui&&card.k==='weeds'?card:c)}${segno}</div>`
   :`<div class="hcell ${certe.has(k)?'prato':forse.has(k)?'prato forse':'void'} ${qui?'tgt dove':t?'tgt empty':''}" ${tocca}>${qui?hcardH(posata):t&&topo?`<div class="hgh">${hcardH(posata)}</div>`:''}${segno}</div>`}
 const m=q.mobile,[A,B]=s.dims,grid=`<div class="hwrap" id="hv" data-misura="griglia:${q.cols}:${q.rows}:1:3:132"><div class="hgrid ${['n','e','s','o'].map(l=>m[l]?'':'f'+l).join(' ')}" style="grid-template-columns:repeat(${q.cols},var(--cs))">${gr}</div></div>`;
 const scelta=(c,v)=>hcardH(c,{cls:'mk '+(sel===v?'sel':''),attrs:mine?`data-a="hsrc" data-v="${v}" role="button" tabindex="0" aria-pressed="${sel===v}"`:''});
 const mk=`<div class="hmarket">${s.market.map((c,i)=>scelta(c,'m'+i)).join('')||'<span class="muted">Mercato vuoto</span>'}${s.farms[s.cur]>0?scelta({k:'farm',o:s.cur},'farm'):''}</div>`;
 const pl=HUD.posti(s,i=>{const d=conto.det[i];return{c:HPC[i],punti:live[i],ris:[['casa',s.farms[i],'fattorie da piazzare'],...[['veg','ortaggi'],['fruit','frutteti'],['wheat','grano']].map(([k,n])=>[`<span class="hvd">${hvIco(k)}</span>`,d[k],'punti da '+n])]}});
 let ctl='',hint=harvAiuto(card,pk,targets.length);
 if(sel){let pv=null;if(dove){const d=HARV.anteprima(s,harvMossa(s,sel,pk,dove),live);if(d){pv=s.names.map((n,i)=>[n,d[i]]).filter((x,i)=>x[1]||i===s.cur);hint='Ecco come cambiano i punti.'}}
  ctl=confermaH({si:['hgo','',dove?'Gioca qui':pk||!spinta?'Scegli dove':'Scegli la tessera'],no:['hcancel'],spento:!dove,punti:pv,testo:pv?'':'&nbsp;'})}
 const mobile=m.n||m.e||m.s||m.o,guida=`La valle è ${A}×${B}. I lati tratteggiati possono ancora spostarsi: si fissano quando le tessere arrivano a occupare tutta la larghezza.`;
 return HUD.html({titolo:GN('harvest'),fatti:[`Valle <b>${Object.keys(s.grid).length}/${s.cap}</b>${mobile?infoH(guida):''}`,`Mazzo <b>${s.deck.length}</b>`,...(rischio.size&&!s.over?[`${ic('teschio',14)} A rischio <b>${rischio.size}</b>`]:[])],posti:pl,tavolo:grid,scheda:mk,stato:HUD.stato(s,'',mine?hint:''),azioni:ctl,fine:s.over&&!ui.anim?harvEnd(s):''})}
function harvEnd(s){const o=s.over,w=o.win,v=(k,n)=>`<i title="${k}">${hvIco(k)}${n}</i>`;return`<div class="modal late" style="--late:${(.6*SP).toFixed(2)}s"><div class="box endbox win"><div class="crown">${ic(w==null?'stretta':'coppa',44)}</div><h2>${w==null?'Pareggio!':'Vince '+esc(s.names[w])+'!'}</h2>
 <div class="scores hvs">${s.names.map((n,i)=>`<div class="${i===w?'w':''}"><span>${esc(n)}</span><b>${o.scores[i]}</b><small>${v('veg',o.det[i].veg)}${v('fruit',o.det[i].fruit)}${v('wheat',o.det[i].wheat)}</small></div>`).join('')}</div>${o.eaten.length?`<p class="muted">Corvi e cinghiali hanno mangiato ${o.eaten.length} ${o.eaten.length===1?'tessera':'tessere'}.</p>`:''}
 <div class="col"><button class="b play" data-a="rematch">Rivincita</button><button class="b disc" data-a="tolobby">Torna alla stanza</button></div></div></div>`}
function harvClick(a,v){const s=G;
 if(a==='hcancel'){if(ui.hdove)ui.hdove=null;else if(ui.hpick)ui.hpick=null;else ui.hsel=null;return render()}
 if(!myTurn())return;
 if(a==='hsrc'){ui.hsel=ui.hsel===v?null:v;ui.hpick=null;ui.hdove=null;ui.err='';Snd.play('sel');return render()}
 if(a==='hcell'){const sel=ui.hsel,card=sel&&harvSrc(s,sel);if(!card)return;ui.err='';
  if(card.k==='tractor'&&!ui.hpick){ui.hpick=v.split(',').map(Number);Snd.play('sel');return render()}
  if(ui.hdove===v)return harvClick('hgo');
  ui.hdove=v;Snd.play('sel');return render()}
 if(a==='hgo'&&ui.hsel&&ui.hdove){const m=harvMossa(s,ui.hsel,ui.hpick,ui.hdove);ui.hsel=ui.hpick=ui.hdove=null;return dispatch(m)}}
const HVFX={async pre(){return{}},async run(prev,ns){for(const e of ns.ev){
  if(e.t==='place'){Snd.play(e.card.k==='farm'?'redeem':'deal');await W(120)}
  else if(e.t==='weeds'||e.t==='tractor'){Snd.play('impact');await W(250)}
  else if(e.t==='end'){banner('RACCOLTO!',e.eaten.length?e.eaten.length+' tessere mangiate':'');Snd.play('win');await W(900)}}
  endFx(ns)}};
