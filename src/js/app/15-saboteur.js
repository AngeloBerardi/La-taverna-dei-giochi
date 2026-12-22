/* ================= SABOTATORI · vista =================
   Disegni in 15a-saboteur-disegni.js, ingrandimento, mouse e tastiera in 15b-saboteur-miniera.js.
   Una galleria si posa con due tocchi: carta, casella. Il verso lo sceglie la vista: ogni casella mostra la tessera già girata nel verso
   che combacia; dove vanno bene tutti e due, «Ruota» (accanto alla casella, nei comandi, R o tasto destro) passa all'altro. */
/* ui.srot = verso preferito (0/1), ui.sfix = {to,tools} scelta dell'attrezzo da riparare, ui.szoom = SZ.k>1, ui.svedi = riepilogo messo da parte */
const SBDIR=[[1,0,-1],[2,1,0],[4,0,1],[8,-1,0]];
/* imbocchi aperti: caselle vuote dove arriva una galleria collegata all'ingresso */
function sabImbocchi(s){const RE=SAB.reachedEdges(s,SAB.reach(s)),out=new Set();for(const k in RE){const[x,y]=k.split(',').map(Number);for(const[d,dx,dy]of SBDIR)if(RE[k]&d){const q=SAB.key(x+dx,y+dy);if(!s.board[q])out.add(q)}}return out}
/* riquadro da mostrare: ingresso, mete, tutto ciò che è posato e le caselle dove si può andare avanti */
function sabRiquadro(s,altre=[]){const l=[...Object.keys(s.board),...altre].map(k=>k.split(',').map(Number)),X=l.map(k=>k[0]),Y=l.map(k=>k[1]);
 const x0=Math.min(0,...X),x1=Math.max(8,...X),y0=Math.min(-2,...Y),y1=Math.max(2,...Y);return{x0,y0,cols:x1-x0+1,righe:y1-y0+1}}
/* bersagli di una carta azione */
function sabTargets(s,c){const out=new Set();if(!c)return out;const K=SAB.C[c];if(K.segs||K.a==='rock'||K.a==='map')return out;const tools=K.tools||[undefined];
 for(let p=0;p<s.n;p++)if(tools.some(t=>!SAB.act(s,{t:'act',c,to:p,tool:t}).err))out.add(p);return out}
const sabFermo=(s,p)=>s.trap[p]||SAB.TOOLS.some(t=>s.broken[p][t]);
/* caselle dove la carta può andare: chiave → versi possibili ([0], [1] o [0,1]); per frana e mappa → [] */
function sabCaselle(s,c){const m=new Map();if(!c)return m;const K=SAB.C[c];
 if(SAB.isPath(c)){if(sabFermo(s,s.cur))return m;SAB.placements(s,c).forEach(p=>{const k=SAB.key(p.x,p.y);m.set(k,[...(m.get(k)||[]),p.r])});
  /* una tessera uguale a testa in giù non ha due versi */
  if(''+SAB.segsOf(c,0).slice().sort()===''+SAB.segsOf(c,1).slice().sort())m.forEach((v,k)=>m.set(k,v.slice(0,1)))}
 else if(K.a==='rock'){for(const k in s.board)if(SAB.isPath(s.board[k].id))m.set(k,[])}
 else if(K.a==='map')[-2,0,2].forEach(y=>{const b=s.board['8,'+y];if(b&&b.hidden)m.set('8,'+y,[])});
 return m}
const sabGiocabile=(s,c)=>sabCaselle(s,c).size>0||sabTargets(s,c).size>0;
const sabVerso=versi=>versi.includes(ui.srot||0)?ui.srot||0:versi[0];
/* il bottone Ruota sta nella casella vuota più vicina a quelle con due versi */
function sabPostoRuota(s,Q,caselle,due){let m=null,mv=1e9;for(let y=Q.y0;y<Q.y0+Q.righe;y++)for(let x=Q.x0;x<Q.x0+Q.cols;x++){const k=SAB.key(x,y);if(s.board[k]||caselle.has(k))continue;
  for(const d of due){const[a,b]=d.split(',').map(Number),v=Math.hypot(x-a,(y-b)*1.4)+(y<b?.1:0)+(x<a?.05:0);if(v<mv){mv=v;m=k}}}return mv<3?m:null}
function sabMiniera(s,c,caselle,noto){const isP=c&&SAB.isPath(c),imb=s.phase==='play'?sabImbocchi(s):new Set(),Q=sabRiquadro(s,[...imb,...caselle.keys()]),due=isP?[...caselle].filter(e=>e[1].length>1).map(e=>e[0]):[],qr=due.length?sabPostoRuota(s,Q,caselle,due):null;
 let h='';for(let y=Q.y0;y<Q.y0+Q.righe;y++)for(let x=Q.x0;x<Q.x0+Q.cols;x++){const k=SAB.key(x,y),b=s.board[k],t=caselle.get(k),sb=b&&b.hidden&&x===8&&noto[y];let dentro='',dice='';
  if(b){dentro=tileSVG(b.id,b.r,{hidden:b.hidden&&!sb})+(sb?`<span class="svisto">${sabIco('occhio')}</span>`:'');if(b.hidden)dice=sb?`Meta che hai guardato: ${b.id==='GOLD'?'oro':'carbone'}`:'Meta coperta'}
  else if(t&&isP)dentro=`<span class="ghost">${tileSVG(c,sabVerso(t))}</span>`;
  h+=`<div class="cell${t?' hot'+(isP?'':b&&b.hidden?' sbircia':' crolla'):''}${b?' full':imb.has(k)?' imb':''}${sb?' visto':''}${b&&b.hidden?' meta':''}" ${t?`data-a="cell" data-v="${k}" role="button" tabindex="0" aria-label="${isP?'Scava qui':b.hidden?'Guarda questa meta':'Fai crollare questa galleria'}"`:dice?`title="${dice}"`:''} id="cell${x}_${y}">${dentro}${k===qr?`<button class="sruota" data-a="srot" aria-label="Ruota la galleria">${SAB_GIRA}</button>`:''}</div>`}
 return{h:`<div class="mine" data-misura="griglia:${Q.cols}:${Q.righe}:1.4:2:124" data-q="${Q.x0} ${Q.y0} ${Q.cols} ${Q.righe}"><div class="grid" style="grid-template-columns:repeat(${Q.cols},var(--cel));transform:${SZ.stile(s,Q)};--z:${SZ.on(s)?SZ.k.toFixed(2):1}">${h}</div></div>`,due:due.length>0}}
const SAB_GIRA='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 9a8 8 0 0 1 14 1M19 15a8 8 0 0 1-14-1M19.5 4.5V10H14M4.5 19.5V14H10"/></svg>';
const SAB_META={'-2':'in alto','0':'al centro','2':'in basso'};
function sabPosti(s,T){return HUD.posti({names:s.names,cur:s.phase==='summary'?-1:s.cur,over:s.over,log:s.log},i=>({punti:`${s.score[i]}${sabIco('pepita','spep')}`,tgt:T.has(i),tocco:T.has(i)?['target',i]:null,
  ris:[[sabIco('carte'),s.hands[i].length,'carte in mano'],...SAB.TOOLS.map(t=>[sabAttr(t,s.broken[i][t]),'',SAB.TN[t]+(s.broken[i][t]?' rotto: non può scavare':' in ordine')]),
   ...(s.trap[i]?[[sabIco('gabbia','rotto'),'','in prigione: non può scavare']]:[]),...(s.theft[i]?[[sabIco('furto','rotto'),s.theft[i],'furto preparato']]:[])]}))}
const sabTipo=r=>r==='sab'?'sab':'dig';
function sabRuolo(s,v){if(v<0||s.phase==='summary')return'';const r=s.roles[v],fini={dig:'Porta la galleria all’oro',sab:'Impedisci di trovare l’oro',blue:'Oro, senza porte verdi in mezzo',green:'Oro, senza porte blu in mezzo',boss:'Vinci con chi trova l’oro, una pepita in meno',prof:'Vinci sempre, due pepite in meno',geo:'Conta i cristalli scavati'};
 const note=(s.priv[v]||[]).filter(t=>!(t.startsWith('Mappa:')&&s.visto));
 return`<div class="srole ${r}">${sabIco(sabTipo(r))}<span>Sei<b>${SAB.RN[r]}</b></span><small>${fini[r]||''}</small>${note.map(t=>`<em>${esc(t)}</em>`).join('')}</div>`}
function sabotH(){const s=G,v=viewer(),cover=needCover(),mine=myTurn()&&!cover&&s.phase==='play',h=s.hands[s.cur]||[],c=mine&&h.includes(ui.sel[0])?ui.sel[0]:null,K=c&&SAB.C[c],caselle=sabCaselle(s,c),T=mine?sabTargets(s,c):new Set();
 const M=sabMiniera(s,c,caselle,v>=0&&!cover&&s.visto&&s.visto[v]||{}),gioca=c&&(caselle.size||T.size),scelta=c&&ui.sfix&&K.a==='fix'?ui.sfix:null,fermo=mine&&sabFermo(s,s.cur);
 const fatti=[`Round <b>${s.round}/3</b>`,`Mazzo <b>${s.deck.length}</b>`,...(s.exp?['Espansione']:[]),`<button class="h2-txt" data-a="szoom">${SZ.on(s)?'Vista intera':'Ingrandisci'}</button>`];
 let cosa='',az='';
 if(mine){const rotti=SAB.TOOLS.filter(t=>s.broken[s.cur][t]).map(t=>SAB.TN[t]),perche=s.trap[s.cur]?'Sei in prigione':`Hai ${rotti.length>1?'attrezzi rotti':(rotti[0]==='lanterna'?'la lanterna rotta':'il '+rotti[0]+' rotto')}`;
  if(!h.length){cosa='Non hai più carte';az='<button class="b play" data-a="spass">Passa</button>'}
  else if(!c)cosa=fermo?`${perche}: non puoi scavare. Ripara, usa un’azione o scarta`:'Scegli una carta';
  else{if(scelta)cosa=`Che cosa ripari a ${esc(s.names[scelta.to])}?`;
   else if(SAB.isPath(c))cosa=fermo?`${perche}: non puoi scavare`:!caselle.size?'Questa galleria non combacia da nessuna parte':M.due?'Tocca dove scavare; puoi anche ruotarla':'Tocca dove scavare';
   else if(K.a==='rock')cosa=caselle.size?'Tocca la galleria da far crollare':'Non c’è ancora nessuna galleria da far crollare';
   else if(K.a==='map')cosa='Tocca la meta da guardare in segreto';
   else cosa=T.size?`${sabDice(c).split(':')[0]}: tocca chi`:{fix:'Nessuno ha questo attrezzo rotto',break:'Tutti hanno già questo attrezzo rotto',free:'Nessuno è in prigione',handsoff:'Nessuno ha preparato un furto'}[K.a]||'Nessun bersaglio valido';
   az='<button class="b cfb-no" data-annulla data-a="annulla">Annulla</button>'+(scelta?scelta.tools.map(t=>`<button class="b sripara" data-a="sfixt" data-v="${t}">${sabAttr(t)}${SAB.TN[t]}</button>`).join('')
    :(M.due?`<button class="b" data-a="srot">Ruota</button>`:'')+`<button class="b${gioca?'':' play'}" data-a="spass">Scarta</button>`)}}
 const giri=c&&caselle.size?sabVerso([...caselle.values()].find(x=>x.length>1)||[...caselle.values()][0]||[0])||0:0;
 const hand=cover?coverH(s.cur):v>=0?fanH(s.hands[v],(id,o)=>sabCardH(id,{...o,cls:o.cls+(mine&&!sabGiocabile(s,id)?' nog':''),r:id===c?giri:0}),{mine}):'';
 const chiuso=s.phase==='summary'||s.phase==='gold',vedi=chiuso&&ui.svedi===s.round&&s.phase==='summary';if(vedi)az='<button class="b play" data-a="svedi">Torna al riepilogo</button>';
 return HUD.html({titolo:GN('saboteur'),fatti,posti:sabPosti(s,T),tavolo:M.h,scheda:cover?'':sabRuolo(s,v),stato:HUD.stato(s,'A ogni turno giochi una carta o la scarti, poi peschi. Le carte più scure adesso non si possono giocare, solo scartare.',cosa),azioni:az,mano:hand,fine:chiuso&&!vedi&&!ui.anim?sabSummary(s):''})}
function sabSummary(s){const E=s.res;if(!E)return'';const oro=s.phase==='gold';
 const righe=s.names.map((n,i)=>`<tr class="${E.win.includes(i)?'w':''}"><td>${esc(n)}</td><td><span class="rtag ${E.roles[i]}">${sabIco(sabTipo(E.roles[i]))}${SAB.RN[E.roles[i]]}</span></td><td>+${E.gold[i]}</td><td><b>${s.score[i]}</b></td></tr>`).join('');
 const tab=`<table class="sumt"><tr><th>Giocatore</th><th>Ruolo</th><th>Round</th><th>Totale</th></tr>${righe}</table>${(E.steal||[]).map(([t,v])=>`<p class="muted">${esc(s.names[t])} ruba una pepita a ${esc(s.names[v])}</p>`).join('')}`;let b=`${oro&&s.n>5?'':`<div class="sfig ${E.finder!=null?'oro':'buio'}">${tileSVG(E.finder!=null?'GOLD':'COAL1',0)}</div>`}<h2>${esc(E.txt)}</h2>${oro?'':tab}`;
 if(oro){const me=myTurn()&&!needCover();b+=`<h3>Spartizione dell’oro</h3><p class="muted">${me?(multiLocal()?esc(s.names[s.cur])+', scegli':'Scegli')+' la tua pepita: le altre passano al prossimo cercatore.':esc(s.names[s.cur])+' sta scegliendo una pepita…'}</p><div class="nuggets">${s.gp.cards.map((v,i)=>`<button class="nug" data-a="sgold" data-v="${i}" aria-label="${v} ${v>1?'pepite':'pepita'}" ${me?'':'disabled'}><span>${sabIco('pepita').repeat(v)}</span><b>${v}</b></button>`).join('')}</div>${tab}`}
 else if(s.over){const w=s.over.winners||[];b+=`<h3>Fine della partita</h3><p>${w.map(i=>esc(s.names[i])).join(' e ')} ${w.length>1?'vincono':'vince'} con ${s.over.scores[w[0]]} pepite!</p><div class="col"><button class="b play" data-a="rematch">Rivincita</button><button class="b disc" data-a="tolobby">Torna alla stanza</button></div>`}
 else b+=myTurn()?'<button class="b play" data-a="next">Prossimo round</button>':`<p class="muted">${esc(s.names[s.cur])} avvia il prossimo round…</p>`;
 if(!oro)b+='<button class="h2-txt" data-a="svedi">Guarda la miniera</button>';
 return`<div class="modal"><div class="box ssum">${b}</div></div>`}
function sabClick(a,v){const s=G;if(a==='szoom')return SZ.vai(!SZ.on(s));if(a==='svedi'){ui.svedi=ui.svedi===s.round?null:s.round;return render()}
 if(a==='srot'){ui.srot=ui.srot?0:1;Snd.play('sel');return render()}
 if(!myTurn())return;
 if(a==='sgold')return dispatch({t:'gold',i:+v});
 if(a==='sel'){if(s.phase!=='play')return;ui.sel=ui.sel[0]===v?[]:[v];ui.sfix=null;ui.srot=0;ui.err='';Snd.play('sel');return render()}
 const c=ui.sel[0];if(!c){if(a==='spass'&&!s.hands[s.cur].length)dispatch({t:'pass'});return}const K=SAB.C[c],manda=m=>{captureSel();ui.sfix=null;return dispatch(m)};
 if(a==='cell'){const[x,y]=v.split(',').map(Number);if(SAB.isPath(c)){const t=sabCaselle(s,c).get(v);return manda({t:'path',c,x,y,r:t?sabVerso(t):ui.srot||0})}if(K.a==='rock')return manda({t:'rock',c,x,y});if(K.a==='map')return manda({t:'map',c,y})}
 if(a==='target'){const p=+v;if(K.a==='fix'&&K.tools.length>1){const br=K.tools.filter(t=>s.broken[p][t]);if(br.length>1){ui.sfix={to:p,tools:br};return render()}}return manda({t:'act',c,to:p})}
 if(a==='sfixt'&&ui.sfix)return manda({t:'act',c,to:ui.sfix.to,tool:v});
 if(a==='spass')return manda({t:'pass',c})}
/* la carta giocata vola: la galleria nella sua casella, le azioni (ingrandite a metà strada, così tutti vedono quale) sul bersaglio */
const SBFX={async pre(prev,ns,own){const e=ns.ev[0],mia=own&&cap&&cap.length?cap[0]:null;if(!e||RM)return{};
  if(e.t==='path'){if(mia){Snd.play('whoosh');const b=ns.board[e.x+','+e.y],q=ctr('#cell'+e.x+'_'+e.y).r;await flyCards([mia],'#cell'+e.x+'_'+e.y,{fade:false,dur:380,scale:q?q.width/mia.r.width:.6},id=>sabCardH(id,{r:b?b.r:0}))}}
  else if(e.c&&(e.t==='act'||e.t==='rock'||e.t==='map')){Snd.play('whoosh');const a=e.t==='act'?'#av'+e.to:e.t==='rock'?`#cell${e.x}_${e.y}`:'#cell8_'+e.y,T=ctr(a);
   const d=document.createElement('div');d.innerHTML=sabCardH(e.c,{style:'--cw:'+(innerWidth>1099?96:72)+'px'});const n=d.firstElementChild,w=innerWidth>1099?96:72,o=mia?mia.r:ctr('#av'+e.p).r;
   if(T.r&&o)await volaNodi([{n,r:{left:o.left+o.width/2-w/2,top:o.top+o.height/2-w*.7,width:w,height:w*1.4}}],T,{dur:own?520:820,arco:40,zoom:1.5,scale:.4,fade:true})}
  return{}},
 async run(prev,ns,own){for(const e of ns.ev){const q='#cell'+e.x+'_'+e.y;
  if(e.t==='path'){Snd.play('pick');const c=ctr(q);burst(c.x,c.y,['#c8a27a','#8a6a4a'],14,{v:3,sq:true});bump(q,'newt',700)}
  else if(e.t==='goal'){const c=ctr(q);bump(q,'gira',700);await W(350);if(e.gold){Snd.play('gold');banner('ORO!','Il filone è stato trovato');burst(c.x,c.y,['#ffd34d','#fff1a0','#fff'],120,{v:9,sq:true});await W(1100)}else{Snd.play('coal');flt(q,'carbone…','gry');await W(500)}}
  else if(e.t==='rock'){Snd.play('rock');shake(10);const c=ctr(q);burst(c.x,c.y,['#6b5240','#3a2a1e','#9a8a7a'],40,{v:5,sq:true})}
  else if(e.t==='act'){const male=e.a==='break'||e.a==='trap',txt={break:'rotto!',fix:'riparato',trap:'in prigione',free:'libero',theft:'furto',handsoff:'furto fermato',hats:'nuovo ruolo',inspect:'ispezione',swap:'scambio'}[e.a]||'';flt('#av'+e.to,txt,male?'red':'grn');bump('#av'+e.to,male?'scossa':'newt',600);Snd.play(male?'impact':'heal')}
  else if(e.t==='map'){Snd.play('deal');if(own&&isMine(e.p)&&!ui.tv){const b=ns.board['8,'+e.y];banner(b&&b.id==='GOLD'?'È L’ORO':'Solo carbone',`La meta ${SAB_META[e.y]}: lo sai solo tu`);await W(1500)}else flt('#av'+e.p,'guarda una meta','gold')}
  else if(e.t==='pass')flt('#av'+e.p,e.sc?'scarta':'passa','gry');
  else if(e.t==='nugget'){Snd.play('draw');flt('#av'+e.p,'+'+e.v,'gold')}
  else if(e.t==='deal'){Snd.play('deal');banner('ROUND '+ns.round,'Controlla in segreto il tuo ruolo')}
  else if(e.t==='round')Snd.play(e.finder!=null?'win':'lose');
  else if(e.t==='win')confetti()}}};
