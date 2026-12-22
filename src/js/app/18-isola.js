/* ================= L'ISOLA DEI PREDATORI ================= */
const itop=st=>st[st.length-1];
const IBG=['#8fd16a,#2f8a3f','#e08a5a,#8a3a1c','#a58be0,#4a2c8a','#c9c9d6,#6a6a80','#8ee07a,#2c8a3a','#b89a82,#6a4a32','#9a7ad0,#3a2468','#bfe07a,#5a8a1c','#b0b0bc,#4a4a58','#ffb061,#c4571a','#ecd09a,#8a6a2c','#a9b8cf,#4a5a78','#ffc24a,#c47a00','#78d08a,#1f6a3a','#ffd27a,#b8631a','#e6f4ff,#7aa6d0'];
const IBGW={shark:'#7ad0ff,#1a5a9a',whale:'#6a9aff,#1a2a7a'};

function isleCard(id,o={}){const w=typeof id==='string',bg=(w?IBGW[id]:IBG[id]).split(',');
 return`<div class="ic ${o.cls||''}${o.n>1?' pila':''}${ISCENA[id]?' sc':''}" style="--a:${bg[0]};--b:${bg[1]}" ${o.attrs||''}>${isleArt(id)}${w?'':`<b class="iv">${id}</b>`}${o.n>1?`<em class="ist">×${o.n}</em>`:''}</div>`}
const EATS=id=>id===0?'—':[...Array(3).keys()].map(i=>id-1-i).filter(v=>v>=0).join(' / ');
function isleBig(id){const w=typeof id==='string',bg=(w?IBGW[id]:IBG[id]).split(',');const nm=w?{shark:'Squalo',whale:'Balena'}[id]:ISLE.NAMES[id],pw=w?{shark:'Sposta un animale di 1 casella per mangiare, ma può mangiare qualsiasi animale di valore minore.',whale:'Sposta un animale in una qualsiasi casella vuota.'}[id]:ISLE.POW[id];
 return`<div class="ibig" style="--a:${bg[0]};--b:${bg[1]}">${isleArt(id)}${w?'':`<b class="iv">${id}</b>`}<div class="inm">${nm}</div>${w?'<div class="ie">Carta acquatica</div>':`<div class="ie">Mangia ${EATS(id)}</div>`}<div class="ip">${pw}</div></div>`}
function islandH(){const s=G,mine=myTurn(),it=s.pend[0],wm=ui.wm,sel=ui.isel;
 iskPrima=null;if(needCover())return`${hudH('Isola')}${coverH(s.cur)}${rulesH()}${cfgH()}`;
 const sK=sel?sel[0]+','+sel[1]:null;let hot=new Set(),pick=new Set();
 if(mine&&!s.over){
  if(it){const opts=ISLE.pendOpts(s,it);
   if(it.k==='mv'){if(sel)opts.filter(o=>o.from[0]===sel[0]&&o.from[1]===sel[1]).forEach(o=>hot.add(o.to.join(',')));else opts.forEach(o=>pick.add(o.from.join(',')))}
   else if(it.k==='rm')opts.forEach(o=>pick.add(o.at.join(',')));
   else if(it.k==='sw'){const ks=Object.keys(s.cells);ks.forEach(k=>pick.add(k))}}
  else if(wm==='whale'){if(sel)ISLE.whaleOpts(s).filter(o=>o.from[0]===sel[0]&&o.from[1]===sel[1]).forEach(o=>hot.add(o.to.join(',')));else Object.keys(s.cells).forEach(k=>pick.add(k))}
  else{const eo=ISLE.eatOpts(s,wm==='shark');if(sel)eo.filter(o=>o.from[0]===sel[0]&&o.from[1]===sel[1]).forEach(o=>hot.add(o.to.join(',')));else eo.forEach(o=>pick.add(o.from.join(',')))}}
 /* righe e colonne esterne vuote: strisce sottili, si allargano solo quando ci si può andare (così le carte restano grandi) */
 const caccia=mine&&!s.over&&!it&&wm!=='whale',frecce=caccia?ISLE.eatOpts(s,wm==='shark').filter(o=>!sK||o.from.join(',')===sK):[],ks=[...Object.keys(s.cells),...hot].map(k=>k.split(',').map(Number)),lim=i=>{const v=ks.map(p=>p[i]);return[Math.min(...v),Math.max(...v)]},[cx0,cx1]=lim(0),[cy0,cy1]=lim(1);
 const tr=(a,b)=>Array.from({length:ISLE.HI-ISLE.LO+1},(_,i)=>i+ISLE.LO>=a&&i+ISLE.LO<=b?1:.3),TC=tr(cx0,cx1),TR=tr(cy0,cy1),som=v=>v.reduce((x,y)=>x+y,0).toFixed(1);
 let cells='';for(let y=ISLE.LO;y<=ISLE.HI;y++)for(let x=ISLE.LO;x<=ISLE.HI;x++){const k=x+','+y,st=s.cells[k],h=hot.has(k),p=pick.has(k)&&!sel||(it&&it.k==='sw'&&pick.has(k)),isS=sK===k||(ui.isw&&ui.isw.join(',')===k),spento=st&&!isS&&(caccia&&sel&&!h||it&&!sel&&!p);
  const fr=frecce.filter(o=>o.from[0]===x&&o.from[1]===y).map(o=>{const dx=Math.sign(o.to[0]-x),dy=Math.sign(o.to[1]-y);return`<i class="ifr" style="left:${50+dx*50}%;top:${50+dy*50}%;--g:${Math.atan2(dy,dx)*180/Math.PI}deg"></i>`}).join('');
  const nome=st?ISLE.NAMES[itop(st)]+', valore '+itop(st)+(h?': preda':p?': può mangiare':''):h?'Casella libera':'';
  cells+=`<div class="icell ${st?'full':''} ${h?'hot':''} ${p?'pk':''} ${isS?'sel':''} ${spento?'spento':''} ${x>=0&&x<=3&&y>=0&&y<=3?'in':''}" id="ic${x}_${y}" ${nome?`aria-label="${nome}"`:''} ${st?`onmouseenter="isleVedi(${itop(st)})" onmouseleave="isleVedi()"`:''} ${(h||p||(st&&!s.over&&mine))?`data-a="icell" data-v="${k}" role="button" tabindex="0"`:''}>${st?isleCard(itop(st),{n:st.length}):''}${fr}</div>`}
 const view=ui.iinfo!=null?ui.iinfo:(sel&&s.cells[sK]?itop(s.cells[sK]):null);
 const wbar=s.water.map(w=>`<button class="b sm${wm===w?' gold':''}" data-a="iwater" data-v="${w}" aria-pressed="${wm===w}" ${mine&&!it&&!s.over?'':'disabled'}>${w==='shark'?'Squalo':'Balena'}</button>`).join('');
 let hint='';if(mine){if(it)hint=({mv:sel?'Tocca la casella vuota di destinazione':'Potere: scegli l’animale da spostare',rm:'Potere: tocca un animale non impilato da eliminare',sw:ui.isw?'Tocca la seconda carta':'Potere: tocca la prima carta da scambiare'})[it.k];
  else if(wm==='whale')hint=sel?'Balena: tocca la casella vuota':'Balena: scegli l’animale da spostare';
  else hint=sel?(hot.size?(hot.size===1?'Una preda: toccala per mangiarla':hot.size+' prede: tocca quella da mangiare'):ISLE.NAMES[itop(s.cells[sK])]+': nessuna preda adesso'):wm==='shark'?'Squalo: scegli l’animale che mangia':'Scegli un predatore: segui le frecce'}
 const mods=(s.mods||[]).map(m=>({fox:'Prossima mossa: diagonale di 1',lynx:'Prossima mossa: salto su 1 carta',tiger:'Prossima mossa: due caselle',lion:'Prossima mossa: solo 1 in meno',polar:'L’Orso polare non può mangiare',raccoon:'Se mangi 1 in meno: elimini un animale'})[m.k]).filter(Boolean).map(t=>`<b class="h2-mod">${t}</b>`);
 const left=Object.keys(s.cells).length;
 const sum=s.over&&!ui.anim?islSummary(s):'';
 const scheda=`<div class="isk" id="isk">${isleScheda(view)}</div>${isleCatena(s)}`;
 const puo=(ui.ih||[]).length&&!ui.busy&&!ui.anim;
 return HUD.html({titolo:GN('island'),fatti:[`Animali <b>${left}</b>`,`Turno <b>${s.turn}</b>`,...mods],tavolo:`<div class="isl" data-misura="griglia:${som(TC)}:${som(TR)}:1.38:4.5:190"><div class="isl-w">${isleSfondo()}<div class="igrid" id="igrid" style="grid-template-columns:${isleTr(TC,1)};grid-template-rows:${isleTr(TR,1.38)}">${cells}</div></div>${[...hot].some(k=>!s.cells[k])?'':s.water.map(w=>isleNuota(w,wm===w,mine&&!it&&!s.over)).join('')}</div>`,scheda,
  stato:s.over||ui.anim?HUD.riga('&nbsp;',esc(s.log[s.log.length-1]||'')):HUD.riga((hint||'Attendi…')+infoH('Mangia in ordine di catena alimentare: ne deve restare uno solo!'),esc(s.log[s.log.length-1]||''),mine),
  azioni:`${wbar}${wm?'<button class="b sm" data-annulla data-a="iwater" data-v="">Annulla</button>':`<button class="b sm" data-a="iundo" aria-label="Annulla mossa" title="Ctrl+Z" ${puo?'':'disabled'}>${ic('indietro',18)} Annulla</button>`}<button class="h2-txt" data-a="iend" ${mine&&!it?'':'disabled'}>Concludi</button>`,
  schede:[['iinfo','','libro','Animali'],['fxsheet','log','diario','Registro'],['rules','island','libro','Regole']],fine:(ui.iall?islAll():'')+sum})}
const isleTr=(v,k)=>v.map(x=>`calc(var(--cz)*${+(x*k).toFixed(3)})`).join(' '),isleScheda=v=>v!=null?isleRiga(v):'<span class="isk-0">Tocca un animale per leggerne il potere</span>';
/* mouse sopra una carta: la scheda mostra il suo potere senza ridisegnare; uscendo torna quella dell'animale scelto */
let iskPrima=null;function isleVedi(id){if(!matchMedia('(hover:hover)').matches)return;const e=document.getElementById('isk');if(!e)return;if(id==null){if(iskPrima!=null)e.innerHTML=iskPrima;iskPrima=null;return}if(iskPrima==null)iskPrima=e.innerHTML;e.innerHTML=isleRiga(id)}
/* catena alimentare (computer): chi è ancora in cima, chi è sotto una pila, chi non c'è più */
function isleCatena(s){const cima=new Set(),sotto=new Set();Object.values(s.cells).forEach(p=>p.forEach((id,i)=>(i===p.length-1?cima:sotto).add(id)));
 return`<div class="icat"><h4>Catena alimentare</h4><div>${ISLE.NAMES.map((n,i)=>`<span class="${cima.has(i)?'':'no'}" title="${n}${cima.has(i)?'':sotto.has(i)?': mangiato':': eliminato'}"><svg-a>${isleArt(i)}</svg-a><b>${i}</b></span>`).join('')}</div></div>`.replace(/svg-a/g,'i')}
/* scheda compatta dell'animale scelto: una riga sotto l'isola (la carta grande resta in «Animali») */
function isleRiga(id){const w=typeof id==='string',bg=(w?IBGW[id]:IBG[id]).split(','),nm=w?{shark:'Squalo',whale:'Balena'}[id]:ISLE.NAMES[id];
 const pw=w?{shark:'Sposta un animale di 1 casella per mangiare, ma può mangiare qualsiasi animale di valore minore.',whale:'Sposta un animale in una qualsiasi casella vuota.'}[id]:ISLE.POW[id];
 return`<span class="isk-a" style="--a:${bg[0]};--b:${bg[1]}">${isleArt(id)}</span><span class="isk-t"><b>${w?'':id+' · '}${nm}</b><small>${w?'Carta acquatica':'Mangia '+EATS(id)}</small><span>${pw}</span></span>`}
function islAll(){return`<div class="modal"><div class="box" style="max-width:520px"><h2>Tutti gli animali</h2><div class="iall">${[...Array(16).keys(),'shark','whale'].map(id=>isleBig(id)).join('')}</div><button class="b gold" data-a="iall">Chiudi</button></div></div>`}
function islSummary(s){const o=s.over;return`<div class="modal late" style="--late:${(.6*SP).toFixed(2)}s"><div class="box endbox ${o.win?'win':'lose'}"><div class="crown">${ic(o.win?'corona':'teschio',44)}</div><h2>${esc(o.txt)}</h2><p>${o.left} ${o.left===1?'animale rimasto':'animali rimasti'} sull’isola.</p><div class="col"><button class="b gold" data-a="iundo" ${(ui.ih||[]).length?'':'disabled'}>Annulla ultima mossa</button><button class="b play" data-a="rematch">Rivincita</button><button class="b disc" data-a="tolobby">Torna alla stanza</button></div></div></div>`}
async function islUndo(){if(!ui.ih||!ui.ih.length||ui.busy||ui.anim)return;const prev=JSON.parse(ui.ih.pop());ui.isel=null;ui.wm=null;ui.isw=null;ui.iinfo=null;ui.err='';fxDone=prev.evn;
 if(!R.on){pushState(prev,true);saveOff(prev);return}
 const base=R.grev!=null?R.grev:R.rev,gid=G.gid;R.rev=Math.max(R.rev,base+1);
 ui.busy=true;pushState(prev,true,base+1);
 try{const e=await SYNC.esegui(R.ref,cur=>SYNC.mossa(cur,{base,gid,s:prev},ENG));if(e.err){ui.err='Annullamento non inviato: '+e.err;await risincronizza()}}
 catch(e){ui.err='Annullamento non inviato: '+netErr(e);await risincronizza()}
 ui.busy=false;render()}
function islClick(a,v){const s=G;
 if(a==='iundo')return islUndo();
 if(a==='iinfo'){ui.iall=!ui.iall;return render()}if(a==='iall'){ui.iall=false;return render()}
 if(a==='iwater'){ui.wm=v||null;ui.isel=null;ui.isw=null;ui.err='';return render()}
 if(!myTurn())return;if(a==='iend')return dispatch({t:'end'});
 if(a!=='icell')return;const p=v.split(',').map(Number),st=s.cells[v],it=s.pend[0],sel=ui.isel;ui.err='';
 if(st)ui.iinfo=itop(st);
 if(it){
  if(it.k==='rm')return dispatch({t:'rm',at:p});
  if(it.k==='sw'){if(!st)return;if(!ui.isw){ui.isw=p;Snd.play('sel');return render()}const a1=ui.isw;ui.isw=null;if(a1[0]===p[0]&&a1[1]===p[1])return render();return dispatch({t:'sw',a:a1,b:p})}
  if(it.k==='mv'){if(sel&&!st){ui.isel=null;return dispatch({t:'mv',from:sel,to:p})}if(st){ui.isel=p;Snd.play('sel');return render()}return}}
 if(ui.wm==='whale'){if(sel&&!st){ui.isel=null;const w=ui.wm;ui.wm=null;return dispatch({t:'whale',from:sel,to:p})}if(st){ui.isel=p;Snd.play('sel');return render()}return}
 if(sel&&st&&!(sel[0]===p[0]&&sel[1]===p[1])){const sh=ui.wm==='shark';const ok=ISLE.eatOpts(s,sh).some(o=>o.from[0]===sel[0]&&o.from[1]===sel[1]&&o.to[0]===p[0]&&o.to[1]===p[1]);if(ok){ui.isel=null;ui.wm=null;return dispatch({t:'eat',from:sel,to:p,shark:sh})}}
 if(st){ui.isel=sel&&sel[0]===p[0]&&sel[1]===p[1]?null:p;Snd.play('sel');return render()}
 ui.isel=null;render()}
/* il predatore salta dalla sua casella sulla preda (la carta è già nella casella d'arrivo: parte spostata e atterra) */
async function isleSalto(q,da,a){const cella=document.querySelector(q),el=cella&&cella.querySelector('.ic');
 if(!el||!el.animate||!da||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 const r=cella.getBoundingClientRect(),o=document.querySelector('#ic'+da.join('_')).getBoundingClientRect(),dx=o.left+o.width/2-r.left-r.width/2,dy=o.top+o.height/2-r.top-r.height/2;cella.style.zIndex=5;Snd.play('whoosh');
 try{await el.animate([{transform:`translate(${dx}px,${dy}px)`},{transform:`translate(${dx*.45}px,${dy*.45-r.height*.35}px) scale(1.18)`,offset:.6},{transform:'none'}],{duration:320*SP,easing:'ease-in'}).finished}catch(e){}
 cella.style.zIndex=''}
const ISFX={async pre(){return{}},
 async run(prev,ns){ui.isel=null;for(const e of ns.ev){
  if(e.t==='eat'){const q='#ic'+e.to[0]+'_'+e.to[1];await isleSalto(q,e.from,e.to);const c=ctr(q);Snd.play('impact');shake(6);burst(c.x,c.y,['#ffd34d','#ff7a5a','#fff'],26,{v:5,sq:true});flt(q,'GNAM!','gold');await W(300)}
  else if(e.t==='move'){Snd.play('whoosh');await W(120)}
  else if(e.t==='rm'){const c=ctr('#ic'+e.at[0]+'_'+e.at[1]);Snd.play('rock');burst(c.x,c.y,['#6b5240','#999'],24,{v:4,sq:true})}
  else if(e.t==='swap'){Snd.play('deal')}
  else if(e.t==='whale'){Snd.play('heal');banner('Balena','Sposta un animale')}
  else if(e.t==='win'){Snd.play('win');confetti()}else if(e.t==='lose'){Snd.play('lose')}}}};
