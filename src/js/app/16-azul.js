/* ================= AZUL ================= */
const AZC=[['#1f5fbf','#0e3a7d','#e8f1ff'],['#f2c230','#b8860b','#fff3c4'],['#c8412f','#7d2218','#ffd9cf'],['#2a2d38','#0f1016','#e5c26a'],['#2fb5b0','#12706c','#d8fffd']];
function azT(c,cls=''){const[bg,dk,lt]=AZC[c];let m='';
 if(c===0)m=`<g fill="${lt}"><circle cx="20" cy="20" r="4"/><circle cx="20" cy="11" r="4.5"/><circle cx="20" cy="29" r="4.5"/><circle cx="11" cy="20" r="4.5"/><circle cx="29" cy="20" r="4.5"/></g><circle cx="20" cy="20" r="2" fill="${dk}"/>`;
 else if(c===1)m=`<circle cx="20" cy="20" r="6.5" fill="${lt}" stroke="${dk}" stroke-width="1.5"/><g stroke="${dk}" stroke-width="2" stroke-linecap="round"><path d="M20 5v6M20 29v6M5 20h6M29 20h6M9.5 9.5l4 4M26.5 26.5l4 4M30.5 9.5l-4 4M13.5 26.5l-4 4"/></g>`;
 else if(c===2)m=`<path d="M20 5L35 20L20 35L5 20Z" fill="none" stroke="${lt}" stroke-width="2.4"/><path d="M20 12L28 20L20 28L12 20Z" fill="${lt}"/><circle cx="20" cy="20" r="2.4" fill="${bg}"/>`;
 else if(c===3)m=`<circle cx="20" cy="20" r="11" fill="none" stroke="${lt}" stroke-width="2.4"/><circle cx="20" cy="20" r="4" fill="${lt}"/><g fill="${lt}"><circle cx="7" cy="7" r="2"/><circle cx="33" cy="7" r="2"/><circle cx="7" cy="33" r="2"/><circle cx="33" cy="33" r="2"/></g>`;
 else m=`<g stroke="${lt}" stroke-width="2" fill="none"><path d="M20 4v32M4 20h32M9 9l22 22M31 9L9 31"/></g><circle cx="20" cy="20" r="5" fill="${bg}" stroke="${lt}" stroke-width="2"/>`;
 return`<svg viewBox="0 0 40 40" class="azt ${cls}"><rect x="1" y="1" width="38" height="38" rx="5" fill="${bg}" stroke="${dk}" stroke-width="2"/><rect x="4" y="4" width="32" height="32" rx="3" fill="none" stroke="${lt}" stroke-opacity=".45" stroke-width="1"/>${m}</svg>`}
const azFirst=`<svg viewBox="0 0 40 40" class="azt"><rect x="1" y="1" width="38" height="38" rx="5" fill="#f5efe0" stroke="#8a7a52" stroke-width="2"/><text x="20" y="27" text-anchor="middle" font-size="22" font-weight="900" fill="#8a2a1a">1</text></svg>`;
/* Una plancia. o: {io: la mia, si gioca lì; mini: avversario; piatta: miniatura a colori pieni per i posti; testa: riga col nome; fermo: copia senza id (fogli)}.
   La TV la usa senza opzioni (24o-azul-tv.js). Gli id (azl, azc, azf) e i data-q, data-f servono all'ultima mossa e ai voli (AZMOSSE). */
function azBoard(s,p,o={}){const b=s.boards[p],me=!!o.io,mio=me&&myTurn()&&s.cur===p,sel=mio?azSel(s):null,id=o.fermo?()=>'':x=>` id="${x}"`,T=o.piatta?(c,cls)=>`<i class="azq ${cls||''}" style="background:${AZC[c][0]}"></i>`:azT;
 const presa=mio&&s.phase==='pick'&&sel,posa=mio&&s.phase==='tile',r0=posa?b.lines.findIndex((l,i)=>l.k===i+1):-1,fc=r0>=0?AZUL.freeCols(b,r0,b.lines[r0].c):[],scelta=presa&&sel.line!=null?azProva(s,sel,sel.line):null;
 let h='';for(let r=0;r<5;r++){const L=b.lines[r],pv=presa?azProva(s,sel,r):null,su=pv&&sel.line===r,colore=pv?sel.color:L.c,meta=pv?(pv.col!=null?pv.col:s.grey?-1:AZUL.colOf(s,r,colore)):-1;let ln='',wl='';
  for(let k=0;k<5;k++){const q=k-(4-r)+1;if(q<1){ln+='<i class="azs azvu"></i>';continue}const pieno=q>r+1-L.k,arriva=pv&&!pieno&&q>r+1-L.k-pv.riga;
   ln+=`<i class="azs ${pieno?'f':arriva?'azom':''}" data-q="${q}">${pieno?T(L.c):arriva?T(sel.color):''}</i>`}
  for(let c=0;c<5;c++){const v=b.wall[r][c],hot=posa&&r===r0&&fc.includes(c),messa=hot&&sel&&sel.col===c,gh=s.grey?-1:AZUL.colOf(s,r,c);
   wl+=`<i class="azw ${v>=0?'f':''}${hot?' hot':''}${messa?' su':''}"${id('azc'+p+'_'+r+'_'+c)}${hot?` data-a="azcell" data-v="${c}" data-k="${c+1}" role="button" tabindex="0" aria-label="Riga ${r+1}, colonna ${c+1}"`:''}>${v>=0?T(v):messa?T(b.lines[r].c,'azom'):gh>=0?T(gh,'gh'):''}${v<0&&c===meta?`<b class="azpv ${pv.punti>0?'su':pv.punti<0?'giu':''}">${azSegno(pv.punti)}</b>`:''}</i>`}
  const dice=pv?`Riga ${r+1}: ${pv.riga} in riga, ${pv.terra} a terra, ${azSegno(pv.punti)} a fine round`:'';
  h+=`<div class="azro${pv?' hot':presa?' no':''}${su?' su':''}${r===r0?' posa':''}"${pv?` data-a="azline" data-v="${r}" data-k="${r+1}" role="button" tabindex="0" aria-label="${dice}" title="${dice}"`:''}><div class="azl"${id('azl'+p+'_'+r)}>${ln}</div>`
   +`<div class="aze">${me?pv?`<span>${pv.riga} in riga</span>${pv.terra||pv.primo?`<span class="giu">${pv.terra?pv.terra+' a terra':'e il «1»'}</span>`:''}`:'<i></i>':''}</div><div class="azr">${wl}</div></div>`}
 const pf=presa?azProva(s,sel,'f'):null,fh=pf||(posa&&r0>=0&&!fc.length),cade=scelta?[...(scelta.primo?['F']:[]),...Array(scelta.terra).fill(sel.color)]:[];
 let fl='';for(let i=0;i<7;i++){const t=b.floor[i],n=t==null?cade[i-b.floor.length]:null,x=t!=null?t:n;fl+=`<i class="azf${x!=null?' f':''}${n!=null?' azom':''}" data-f="${i}">${x==null?o.piatta?'':`<em>${azSegno(AZUL.FLOOR[i])}</em>`:x==='F'?(o.piatta?'<i class="azq uno"></i>':azFirst):T(x)}</i>`}
 const pen=[...b.floor,...cade].slice(0,7).reduce((t,_,i)=>t+AZUL.FLOOR[i],0),tot=o.piatta?'':`<b class="azpen${pen?' giu':''}">${pen?azSegno(pen):me?'a terra':''}</b>`;
 return`<div class="azb${o.mini?' mini':''}${o.piatta?' piatta':''}${me?' io':''}${s.cur===p&&!s.over?' cur':''}"${id('azb'+p)}>${o.testa===false?'':`<div class="azh"><b>${esc(s.names[p])}</b><span class="azsc"${id('azsc'+p)}>${b.score}</span></div>`}<div class="azg${s.grey?' grey':''}">${h}</div>
 <div class="azfl${fh?' hot':''}${sel&&sel.line==='f'?' su':''}"${id('azf'+p)}${fh?` data-a="azfloor" data-k="6" role="button" tabindex="0" aria-label="Pavimento${pf?': tutte a terra, '+azSegno(pf.punti)+' a fine round':''}"`:''}>${fl}${tot}</div></div>`}
const azSegno=n=>(n>0?'+':n<0?'−':'')+Math.abs(n);
/* la scelta in corso (ui.azs) vale solo sullo stato in cui è nata: se intanto la partita è andata avanti, si butta */
function azSel(s){const z=ui.azs;return z&&z.st===s.gid+':'+s.evn?z:null}
const azProva=(s,z,line)=>AZUL.prova(s,{src:z.src,color:z.color,line});
/* chi sta in grande: io; con più giocatori sullo stesso telefono, chi è di turno (e resta lui finché la sua mossa si sta animando) */
const azVisto={gid:null,p:0};
function azIo(s){if(ui.anim&&azVisto.gid===s.gid)return azVisto.p;const L=local(),v=viewer(),p=L.includes(s.cur)&&!s.over?s.cur:v>=0?v:L[0]??0;azVisto.gid=s.gid;return azVisto.p=p}
/* computer: le fabbriche stanno su un'ellisse, a distanza uguale lungo il bordo (proporzione 3:1), la prima in alto */
const AZANELLO={};
function azAnello(n){if(AZANELLO[n])return AZANELLO[n];const K=720,l=[0];for(let i=1;i<=K;i++){const a=2*Math.PI*(i-.5)/K;l.push(l[i-1]+Math.hypot(3*Math.cos(a),Math.sin(a)))}
 return AZANELLO[n]=Array.from({length:n},(_,j)=>{const m=l[K]*j/n,i=l.findIndex(x=>x>=m),a=2*Math.PI*i/K;return[Math.sin(a).toFixed(3),(-Math.cos(a)).toFixed(3)]})}
const AZPC=matchMedia('(min-width:1100px) and (min-height:600px)');AZPC.addEventListener('change',()=>{if(ui.screen==='game'&&G&&G.g==='azul')render()});
/* fabbriche e centro: un tocco sceglie il colore. data-j numera le piastrelle uguali: così ognuna vola nella sua casella */
function azMercato(s,mio){const sel=mio?azSel(s):null,on=mio&&s.phase==='pick',nome=(n,c)=>n+' '+(n>1?AZUL.CN[c]:AZUL.CN1[c]),A=azAnello(s.factories.length);
 const fab=s.factories.map((f,i)=>{const visti={},qui=sel&&sel.src===i;return`<div class="azfa${f.length?'':' e'}${qui?' qui':''}" id="azfa${i}" style="--ax:${A[i][0]};--ay:${A[i][1]}">${f.map((c,k)=>{const j=visti[c]=(visti[c]??-1)+1,hl=qui&&sel.color===c;
  return`<span class="azp${hl?' hl':''}" data-col="${c}" data-j="${j}"${on?` data-a="azp" data-v="${i}|${c}" role="button" tabindex="${j?-1:0}"${!sel&&!k?` data-k="${i+1}"`:''} aria-label="${nome(f.filter(x=>x===c).length,c)}, fabbrica ${i+1}"`:''}>${azT(c)}</span>`}).join('')}</div>`}).join('');
 const cen=[0,1,2,3,4].map(c=>[c,s.center.filter(x=>x===c).length]).filter(x=>x[1]).map(([c,n],i)=>`<div class="azgr${sel&&sel.src==='c'&&sel.color===c?' hl':''}" style="--n:${n}"${on?` data-a="azp" data-v="c|${c}" role="button" tabindex="0"${!sel&&!i?' data-k="0"':''} aria-label="${nome(n,c)}, al centro"`:''}>${Array.from({length:n},(_,j)=>`<span class="azp" data-col="${c}" data-j="${j}">${azT(c)}</span>`).join('')}${n>1?`<b>${n}</b>`:''}</div>`).join('');
 return`<div class="azfab" style="--tot:${Math.max(6,s.center.length)}">${fab}<div class="azcen${sel&&sel.src==='c'?' qui':''}" id="azfc">${s.firstInCenter?`<span class="azuno" id="azuno" title="Chi prende per primo dal centro mette questo segnalino a terra e comincia il prossimo round">${azFirst}</span>`:''}${cen||'<em>Centro</em>'}</div></div>`}
/* che cosa posso fare adesso, e il pannello Conferma / Annulla con l'anteprima */
function azGuida(s,io){const sel=azSel(s),b=s.boards[io];
 if(s.phase==='tile'){const r=b.lines.findIndex((l,i)=>l.k===i+1);if(r<0)return['',''];const fc=AZUL.freeCols(b,r,b.lines[r].c),c=b.lines[r].c;
  if(!fc.length)return[`Riga ${r+1}: nessun posto libero sul muro, le piastrelle vanno a terra`,confermaH({si:['azfloor','','A terra']})];
  const pt=sel?AZUL.vicine(b,r,sel.col):0;return[sel?`Riga ${r+1}, colonna ${sel.col+1} ${deltaH(pt)}`:`Riga ${r+1}: scegli dove posare la piastrella ${AZUL.CN1[c]}`,sel?confermaH({si:['azgo','','Posa'],no:['azno']}):'']}
 if(!sel)return['Scegli un colore in una fabbrica o al centro',''];
 const n=(sel.src==='c'?s.center:s.factories[sel.src]).filter(c=>c===sel.color).length,cosa=`${n} ${n>1?AZUL.CN[sel.color]:AZUL.CN1[sel.color]}`,p=sel.line!=null?azProva(s,sel,sel.line):null;
 if(!p)return[`Prendi ${cosa}: ora scegli la riga o il pavimento`,confermaH({si:['azgo','','Scegli la riga'],no:['azno'],spento:true})];
 const dove=sel.line==='f'?'tutte a terra':`${p.riga} in riga ${sel.line+1}`+(p.terra?`, ${p.terra} a terra`:'');
 return[`${cosa}: ${dove}${p.primo?' e il «1»':''} ${deltaH(p.punti)} a fine round`,confermaH({si:['azgo','','Posa'],no:['azno']})]}
function azulH(){if(ui.tv)return azulTVH();MOSSE.azul=AZMOSSE;const s=G,io=azIo(s),mio=myTurn(),pc=AZPC.matches,altri=s.names.map((_,i)=>i).filter(i=>i!==io),[cosa,ctl]=mio?azGuida(s,io):['',''],st=s.boards.map((_,i)=>AZUL.stima(s,i).punti);
 const posti=HUD.posti(s,i=>({punti:s.boards[i].score,sotto:s.over?'':`<span class="azrd" title="Punti previsti a fine round con le righe piene e il pavimento di adesso">round <b class="${st[i]<0?'giu':''}">${azSegno(st[i])}</b></span>${pc?'':i===io?'<span class="azqui">la tua plancia è qui sotto</span>':azBoard(s,i,{mini:1,piatta:1,testa:false})}`,tocco:['azguarda',i]}));
 const guarda=ui.azg!=null&&ui.azg!==io?[ui.azg,...altri.filter(i=>i!==ui.azg)]:altri;
 const tavolo=needCover()?coverH(s.cur):`<div class="azx n${s.n}"><div class="azin">${azMercato(s,mio)}<div class="azmia">${azBoard(s,io,{io:1,testa:pc})}</div>${pc?`<div class="azo">${altri.map(i=>azBoard(s,i,{mini:1})).join('')}</div>`:''}</div></div>`;
 return HUD.html({titolo:GN('azul'),fatti:[`Round <b>${s.round}</b>`,`Sacchetto <b>${s.bag.length}</b>`,...(s.grey?['Muro libero']:[])],posti,tavolo,stato:HUD.stato(s,'',cosa),azioni:ctl,
  giocatori:guarda.map(i=>azBoard(s,i,{mini:1,fermo:1})).join(''),fine:s.over&&!ui.anim?azSummary(s):''})}
function azSummary(s){const o=s.over,R0=s.res||[];const rows=s.names.map((n,i)=>`<tr class="${o.winners.includes(i)?'w':''}"><td>${esc(n)}</td><td>${R0[i].rows}×2</td><td>${R0[i].cols}×7</td><td>${R0[i].colors}×10</td><td><b>${o.scores[i]}</b></td></tr>`).join('');
 return`<div class="modal late" style="--late:${(.6*SP).toFixed(2)}s"><div class="box endbox win"><div class="crown">${ic('corona',40)}</div><h2>${o.winners.length>1?'Pareggio tra '+o.winners.map(i=>esc(s.names[i])).join(' e '):esc(s.names[o.win])+' vince!'}</h2><table class="sumt"><tr><th>Giocatore</th><th>Righe</th><th>Colonne</th><th>Colori</th><th>Totale</th></tr>${rows}</table><div class="col"><button class="b play" data-a="rematch">Rivincita</button><button class="b disc" data-a="tolobby">Torna alla stanza</button></div></div></div>`}
function azClick(a,v){const s=G;if(a==='azguarda'){ui.azg=+v;ui.sheet='players';return render()}
 const z=azSel(s),st=s.gid+':'+s.evn;
 if(a==='azno'){ui.err='';ui.azs=z&&z.line!=null?{...z,line:null}:null;return render()}
 if(!myTurn())return;ui.err='';
 if(a==='azp'){const[q,c]=v.split('|'),src=q==='c'?'c':+q,color=+c;ui.azs=z&&z.src===src&&z.color===color?null:{st,src,color,line:null};Snd.play('sel');return render()}
 if(a==='azcell'){if(z&&z.col===+v)return azClick('azgo');ui.azs={st,col:+v};Snd.play('sel');return render()}
 if(a==='azfloor'&&s.phase==='tile'){ui.azs=null;return dispatch({t:'wall',col:-1})}
 if(!z)return;
 if(a==='azline'||a==='azfloor'){const line=a==='azfloor'?'f':+v;if(z.line===line)return azClick('azgo');ui.azs={...z,line};Snd.play('sel');return render()}
 if(a==='azgo'){if(z.col!=null){ui.azs=null;return dispatch({t:'wall',col:z.col})}if(z.line==null)return;ui.azs=null;return dispatch({t:'take',src:z.src,color:z.color,line:z.line})}}
/* ultima mossa e voli (la voce di Azulejos in MOSSE, 22gd-mosse.js): ogni piastrella va nella sua casella, quelle in più a terra, le altre della fabbrica al centro */
function azArrivi(e,s){const b=s.boards[e.p],l=[],put=e.line==='f'?0:e.n-e.over,L=e.line==='f'?null:b.lines[e.line],piena=L&&!L.k;
 for(let i=0;i<put;i++)l.push(piena?`#azl${e.p}_${e.line}`:`#azl${e.p}_${e.line} [data-q="${e.line+1-L.k+put-i}"]`);
 let uguali=0;while(uguali<e.over&&b.floor[b.floor.length-1-uguali]===e.color)uguali++;
 for(let i=0;i<e.over;i++)l.push(i<uguali?`#azf${e.p} [data-f="${b.floor.length-uguali+i}"]`:`#azf${e.p}`);return l}
const AZMOSSE={
 segna:(e,s)=>e.t==='take'?[...azArrivi(e,s).filter(q=>/\[data/.test(q)),...(e.src!=='c'&&!s.factories[e.src].length?['#azfa'+e.src]:[])]:e.t==='first'?`#azf${e.p} [data-f="${s.boards[e.p].floor.indexOf('F')}"]`:e.t==='wall'?`#azc${e.p}_${e.r}_${e.col}`:null,
 vola:(e,s,pr)=>{const k=e.p===azVisto.p?1:AZPC.matches?.5:.28,da=e.src==='c'?'#azfc':'#azfa'+e.src;
  if(e.t==='first')return{da:'#azuno svg',a:`#azf${e.p}`,scale:k};
  if(e.t==='take')return[...azArrivi(e,s).map((a,j)=>({da:`${da} [data-col="${e.color}"][data-j="${j}"] svg`,a,attesa:j*50,scale:k,...(/\[data/.test(a)?{dopo:1}:{})})),...(e.src==='c'?[]:[{da:`${da} .azp:not([data-col="${e.color}"]) svg`,a:'#azfc',passo:40,sp:14,arco:16}])];
  return e.t==='wall'?{da:`#azl${e.p}_${e.r} .azs.f:last-child`,a:`#azc${e.p}_${e.r}_${e.col}`,dopo:1,dur:380}:null}};
const AZFX={async pre(){return{}},
 async run(prev,ns){const P3=ui.tv&&AZ3.ready;for(const e of ns.ev){
  if(e.t==='round'){banner('ROUND '+e.r,'Le fabbriche si riempiono');Snd.play('deal');await W(500)}
  else if(e.t==='take'){Snd.play('draw');if(!P3){const t=e.line==='f'?'#azf'+e.p:'#azl'+e.p+'_'+e.line;const c=ctr(t);burst(c.x,c.y,AZC[e.color].slice(0,2),10,{v:3,sq:true});if(e.over)flt(t,'−'+e.over,'red')}await W(180)}
  else if(e.t==='first'){if(!P3)flt('#azf'+e.p,'1° giocatore','gold')}
  else if(e.t==='wall'){await W(160);Snd.play('pick');if(!P3){const q='#azc'+e.p+'_'+e.r+'_'+e.col,c=ctr(q);bump(q,'newt',700);burst(c.x,c.y,['#f5efe0','#2f8be6','#ffd34d'],10+e.pts*3,{v:3+e.pts/2,sq:true});flt(q,'+'+e.pts,'gold')}if(e.pts>=6)Snd.play('gold');if(P3)await W(120)}
  else if(e.t==='floor'){Snd.play('impact');if(!P3)flt('#azf'+e.p,String(e.pen),'red');await W(250)}
  else if(e.t==='tofloor'){Snd.play('impact')}
  else if(e.t==='win'){Snd.play('win');confetti()}}}};
