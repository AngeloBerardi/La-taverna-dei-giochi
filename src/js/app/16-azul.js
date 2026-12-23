/* ================= AZUL ================= */
/* I pezzi (piastrelle, fabbriche, sacchetto, plancia, caselle, cubetto, tavolo) sono resi in Blender: tools/azulejos3d/, immagini in assets/azulejos/.
   AZC: tinte piene di ogni colore, per le scintille e per il muro delle miniature. */
const AZC=[['#1f5fcf','#0e3a7d','#e8f1ff'],['#f6a81c','#b8630b','#fff3c4'],['#b8202a','#7d1218','#ffd9cf'],['#23252f','#0f1016','#2cc4bd'],['#27b3b2','#12706c','#f4fffe']];
/* una piastrella: v = 'd' dritta (righe, muro, pavimento) oppure 0-2, le tre pose storte di fabbriche e centro. L'immagine sporge dal riquadro: c'è l'ombra */
const azImg=(k,v)=>`<image href="/assets/azulejos/${k}-${v}.webp" ${v==='d'?'x="-4" y="-4" width="48" height="48"':'x="-10" y="-10" width="60" height="60"'}/>`;
function azT(c,cls='',v='d'){return`<svg viewBox="0 0 40 40" class="azt ${cls}" aria-hidden="true">${azImg('t'+c,v)}</svg>`}
const azUno=v=>`<svg viewBox="0 0 40 40" class="azt" aria-hidden="true">${azImg('uno',v)}</svg>`,azFirst=azUno('d');
/* le immagini servono tutte subito: si caricano insieme alla prima vista, così i pezzi in volo non arrivano vuoti */
function azPrecarica(){if(azPrecarica.ok||typeof Image==='undefined')return;azPrecarica.ok=['d',0,1,2].flatMap(v=>['t0','t1','t2','t3','t4','uno'].map(k=>k+'-'+v)).concat('disco','sacchetto','plancia','cubo').map(n=>{const i=new Image();i.src='/assets/azulejos/'+n+'.webp';return i})}
/* segnapunti in cima alla plancia: venti caselle alla volta, il cubetto nero sta sul punteggio */
function azTrac(p,v,id){const b=Math.floor(v/20)*20;return`<div class="aztr" aria-hidden="true">${Array.from({length:21},(_,k)=>`<i class="${k%5?'':'n'}">${k%5?'':b+k}</i>`).join('')}<b class="azcu"${id('azcu'+p)} style="--k:${v-b}"></b></div>`}
/* Una plancia. o: {io: la mia, si gioca lì; mini: avversario; piatta: miniatura a colori pieni per i posti; testa: riga col nome; fermo: copia senza id (fogli)}.
   La TV la usa senza opzioni (24o-azul-tv.js). Gli id (azl, azc, azf) e i data-q, data-f servono all'ultima mossa e ai voli (AZMOSSE). */
function azBoard(s,p,o={}){const b=s.boards[p],me=!!o.io,mio=me&&myTurn()&&s.cur===p,sel=mio?azSel(s):null,id=o.fermo?()=>'':x=>` id="${x}"`,T=azT;
 const presa=mio&&s.phase==='pick'&&sel,posa=mio&&s.phase==='tile',r0=posa?b.lines.findIndex((l,i)=>l.k===i+1):-1,fc=r0>=0?AZUL.freeCols(b,r0,b.lines[r0].c):[],scelta=presa&&sel.line!=null?azProva(s,sel,sel.line):null;
 let h='';for(let r=0;r<5;r++){const L=b.lines[r],pv=presa?azProva(s,sel,r):null,su=pv&&sel.line===r,colore=pv?sel.color:L.c,meta=pv?(pv.col!=null?pv.col:s.grey?-1:AZUL.colOf(s,r,colore)):-1;let ln='',wl='';
  for(let k=0;k<5;k++){const q=k-(4-r)+1;if(q<1){ln+='<i class="azs azvu"></i>';continue}const pieno=q>r+1-L.k,arriva=pv&&!pieno&&q>r+1-L.k-pv.riga;
   ln+=`<i class="azs ${pieno?'f':arriva?'azom':''}" data-q="${q}">${pieno?T(L.c):arriva?T(sel.color):''}</i>`}
  for(let c=0;c<5;c++){const v=b.wall[r][c],hot=posa&&r===r0&&fc.includes(c),messa=hot&&sel&&sel.col===c,gh=s.grey?-1:AZUL.colOf(s,r,c);
   wl+=`<i class="azw ${v>=0?'f ':''}${gh>=0?'m'+gh:''}${hot?' hot':''}${messa?' su':''}"${id('azc'+p+'_'+r+'_'+c)}${hot?` data-a="azcell" data-v="${c}" data-k="${c+1}" role="button" tabindex="0" aria-label="Riga ${r+1}, colonna ${c+1}"`:''}>${v>=0?T(v):messa?T(b.lines[r].c,'azom'):''}${v<0&&c===meta?`<b class="azpv ${pv.punti>0?'su':pv.punti<0?'giu':''}">${azSegno(pv.punti)}</b>`:''}</i>`}
  const dice=pv?`Riga ${r+1}: ${pv.riga} in riga, ${pv.terra} a terra, ${azSegno(pv.punti)} a fine round`:'';
  h+=`<div class="azro${pv?' hot':presa?' no':''}${su?' su':''}${r===r0?' posa':''}" style="--r:${r}"${pv?` data-a="azline" data-v="${r}" data-k="${r+1}" role="button" tabindex="0" aria-label="${dice}" title="${dice}"`:''}><div class="azl"${id('azl'+p+'_'+r)}>${ln}</div><u class="azar"></u>`
   +`<div class="aze">${me?pv?`<span>${pv.riga} in riga</span>${pv.terra||pv.primo?`<span class="giu">${pv.terra?pv.terra+' a terra':'e il «1»'}</span>`:''}`:'':''}</div><div class="azr">${wl}</div></div>`}
 const pf=presa?azProva(s,sel,'f'):null,fh=pf||(posa&&r0>=0&&!fc.length),cade=scelta?[...(scelta.primo?['F']:[]),...Array(scelta.terra).fill(sel.color)]:[];
 let fl='';for(let i=0;i<7;i++){const t=b.floor[i],n=t==null?cade[i-b.floor.length]:null,x=t!=null?t:n;fl+=`<i class="azf${x!=null?' f':''}${n!=null?' azom':''}" data-f="${i}">${x==null?o.piatta?'':`<em>${azSegno(AZUL.FLOOR[i])}</em>`:x==='F'?azFirst:T(x)}</i>`}
 const pen=[...b.floor,...cade].slice(0,7).reduce((t,_,i)=>t+AZUL.FLOOR[i],0),tot=o.piatta?'':`<b class="azpen${pen?' giu':''}">${pen?azSegno(pen):me?'a terra':''}</b>`;
 return`<div class="azb${o.mini?' mini':''}${o.piatta?' piatta':''}${me?' io':''}${s.cur===p&&!s.over?' cur':''}" style="--pc:${VPC[p]}"${id('azb'+p)}>${o.piatta?'':azTrac(p,b.score,id)}<div class="azg${s.grey?' grey':''}">${o.testa===false?'':`<div class="azh"><b>${esc(s.names[p])}</b><span class="azsc"${id('azsc'+p)}>${b.score}</span></div>`}${h}</div>
 <div class="azfl${fh?' hot':''}${sel&&sel.line==='f'?' su':''}"${id('azf'+p)}${fh?` data-a="azfloor" data-k="6" role="button" tabindex="0" aria-label="Pavimento${pf?': tutte a terra, '+azSegno(pf.punti)+' a fine round':''}"`:''}>${fl}${tot}</div></div>`}
const azSegno=n=>(n>0?'+':n<0?'−':'')+Math.abs(n);
/* la scelta in corso (ui.azs) vale solo sullo stato in cui è nata: se intanto la partita è andata avanti, si butta */
function azSel(s){const z=ui.azs;return z&&z.st===s.gid+':'+s.evn?z:null}
const azProva=(s,z,line)=>AZUL.prova(s,{src:z.src,color:z.color,line});
/* chi sta in grande: io; con più giocatori sullo stesso telefono, chi è di turno (e resta lui finché la sua mossa si sta animando) */
const azVisto={gid:null,p:0};
function azIo(s){if(ui.anim&&azVisto.gid===s.gid)return azVisto.p;const L=local(),v=viewer(),p=L.includes(s.cur)&&!s.over?s.cur:v>=0?v:L[0]??0;azVisto.gid=s.gid;return azVisto.p=p}
/* computer e TV: le fabbriche stanno su un'ellisse (rap = larghezza su altezza), a distanza uguale lungo il bordo, la prima in alto */
const AZANELLO={};
function azAnello(n,rap){const k0=n+'/'+rap;if(AZANELLO[k0])return AZANELLO[k0];const K=720,l=[0];for(let i=1;i<=K;i++){const a=2*Math.PI*(i-.5)/K;l.push(l[i-1]+Math.hypot(rap*Math.cos(a),Math.sin(a)))}
 return AZANELLO[k0]=Array.from({length:n},(_,j)=>{const m=l[K]*j/n,i=l.findIndex(x=>x>=m),a=2*Math.PI*i/K;return[Math.sin(a).toFixed(3),(-Math.cos(a)).toFixed(3)]})}
const AZPC=matchMedia('(min-width:1100px) and (min-height:600px)');AZPC.addEventListener('change',()=>{if(ui.screen==='game'&&G&&G.g==='azul')render()});
/* fabbriche, centro e sacchetto: un tocco sceglie il colore. data-j numera le piastrelle uguali: così ognuna vola nella sua casella.
   Telefono: due file con il centro in mezzo (--gr); computer e TV: in cerchio (--ax, --ay) */
function azMercato(s,mio){const sel=mio?azSel(s):null,on=mio&&s.phase==='pick',nome=(n,c)=>n+' '+(n>1?AZUL.CN[c]:AZUL.CN1[c]),nf=s.factories.length,A=azAnello(nf,ui.tv?.56:nf===5?2.6:1.5),su=sel&&sel.line==null?' su':'';
 const fab=s.factories.map((f,i)=>{const visti={},qui=sel&&sel.src===i;return`<div class="azfa${f.length?'':' e'}${qui?' qui':''}" id="azfa${i}" style="--ax:${A[i][0]};--ay:${A[i][1]};--gr:${i<(nf+1)/2?1:3}">${f.map((c,k)=>{const j=visti[c]=(visti[c]??-1)+1,hl=qui&&sel.color===c;
  return`<span class="azp${hl?' hl'+su:''}" data-col="${c}" data-j="${j}"${on?` data-a="azp" data-v="${i}|${c}" role="button" tabindex="${j?-1:0}"${!sel&&!k?` data-k="${i+1}"`:''} aria-label="${nome(f.filter(x=>x===c).length,c)}, fabbrica ${i+1}"`:''}>${azT(c,'',(i*7+k*4+c)%3)}</span>`}).join('')}</div>`}).join('');
 const quanti=[0,1,2,3,4].map(c=>[c,s.center.filter(x=>x===c).length]).filter(x=>x[1]),cen=quanti.map(([c,n],i)=>`<div class="azgr${sel&&sel.src==='c'&&sel.color===c?' hl'+su:''}" style="--n:${n}"${on?` data-a="azp" data-v="c|${c}" role="button" tabindex="0"${!sel&&!i?' data-k="0"':''} aria-label="${nome(n,c)}, al centro"`:''}>${Array.from({length:n},(_,j)=>`<span class="azp" data-col="${c}" data-j="${j}">${azT(c,'',(j*2+c)%3)}</span>`).join('')}${n>1?`<b>${n}</b>`:''}</div>`).join('');
 return`<div class="azfab" style="--max:${Math.max(4,...quanti.map(x=>x[1]))};--tot:${Math.max(6,s.center.length+quanti.length*.6)}">${fab}<div class="azcen${sel&&sel.src==='c'?' qui':''}" id="azfc">${s.firstInCenter?`<span class="azuno" id="azuno" title="Chi prende per primo dal centro mette questo segnalino a terra e comincia il prossimo round">${azUno(1)}</span>`:''}${cen||(s.firstInCenter?'':'<em>Il centro è vuoto</em>')}</div>
  <div class="azsac" id="azsac" title="Piastrelle nel sacchetto"><img src="/assets/azulejos/sacchetto.webp" alt=""><b>${s.bag.length}</b></div></div>`}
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
function azulH(){azPrecarica();azInizio();if(ui.tv)return azulTVH();const s=azS(G),io=azIo(s),mio=myTurn(),pc=AZPC.matches,altri=s.names.map((_,i)=>i).filter(i=>i!==io),[cosa,ctl]=mio?azGuida(s,io):['',''],st=s.boards.map((_,i)=>AZUL.stima(s,i).punti);
 const posti=HUD.posti(s,i=>({c:VPC[i],punti:s.boards[i].score,sotto:s.over?'':`<span class="azrd" title="Punti previsti a fine round con le righe piene e il pavimento di adesso">round <b class="${st[i]<0?'giu':''}">${azSegno(st[i])}</b></span>${pc?'':i===io?'<span class="azqui">la tua è qui sotto</span>':azBoard(s,i,{mini:1,piatta:1,testa:false})}`,tocco:['azguarda',i]}));
 const guarda=ui.azg!=null&&ui.azg!==io?[ui.azg,...altri.filter(i=>i!==ui.azg)]:altri;
 const tavolo=needCover()&&!ui.anim?coverH(s.cur):`<div class="azx cielo n${s.n}${s!==G?' fase':''}"><div class="azin">${azMercato(s,mio)}<div class="azmia">${azBoard(s,io,{io:1,testa:pc})}</div>${pc?`<div class="azo">${altri.map(i=>azBoard(s,i,{mini:1})).join('')}</div>`:''}</div></div>`;
 return HUD.html({titolo:GN('azul'),fatti:[`Round <b>${s.round}</b>`,`Sacchetto <b>${s.bag.length}</b>`,...(s.grey?['Muro libero']:[])],posti,tavolo,stato:s!==G?HUD.riga(s.over?'Fine della partita':'Fine del round','un tocco per andare più veloce',0,s.dice):HUD.stato(s,'',cosa),azioni:ctl,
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
/* TAPPE: il motore chiude il round in un colpo solo; qui si rivede passo per passo. ui.azv è lo stato mostrato nel frattempo (solo grafica, vale per quella mossa) */
const azS=s=>{const v=ui.azv;return v&&ui.anim&&v.evn===s.evn&&v.gid===s.gid?v:s};
const azCopia=o=>JSON.parse(JSON.stringify(o)),azFermo=()=>RM||SP<.02,azQuadro=()=>new Promise(r=>{let f=0;const v=()=>{if(!f){f=1;r()}};requestAnimationFrame(v);setTimeout(v,60)});
/* com'era il tavolo appena fatta la mossa, prima di chiudere il round */
function azTappa(prev,ns){const ev=ns.ev,t=ev.find(e=>e.t==='take');if(!ev.some(e=>/^(floor|round|win)$/.test(e.t)||e.t==='wall'&&t))return null;let v;
 if(t){/* una piastrella finta in un'altra fabbrica: il motore fa la presa vera senza chiudere il round */
  const p=azCopia(prev),f=p.factories.findIndex((x,i)=>i!==t.src);p.factories[f]=[9];const r=AZUL.act(p,{t:'take',src:t.src,color:t.color,line:t.line});if(r.err)return null;v=r.s;v.factories[f]=[]}
 else{v=azCopia(prev);const e=ev.find(x=>x.t==='wall'||x.t==='tofloor');if(!e)return null;const b=v.boards[e.p],c=b.lines[e.r].c;b.lines[e.r]={c:-1,k:0};if(e.t==='wall'){b.wall[e.r][e.col]=c;b.score+=e.pts}else for(let k=0;k<=e.r&&b.floor.length<7;k++)b.floor.push(c)}
 v.evn=ns.evn;v.gid=ns.gid;v.cur=(t||ev[0]).p??prev.cur;v.over=null;v.dice='';return v}
/* ultima mossa e voli (la voce di Azulejos in MOSSE, 22gd-mosse.js): ogni piastrella va nella sua casella, quelle in più a terra, le altre della fabbrica al centro */
function azArrivi(e,s){const b=s.boards[e.p],l=[],put=e.line==='f'?0:e.n-e.over,L=e.line==='f'?null:b.lines[e.line];
 for(let i=0;i<put;i++)l.push(`#azl${e.p}_${e.line} [data-q="${e.line+1-L.k+put-i}"]`);
 let uguali=0;while(uguali<e.over&&b.floor[b.floor.length-1-uguali]===e.color)uguali++;
 for(let i=0;i<e.over;i++)l.push(i<uguali?`#azf${e.p} [data-f="${b.floor.length-uguali+i}"]`:`#azf${e.p}`);return l}
/* le altre della fabbrica scivolano al centro, ognuna in coda al suo mucchio */
function azResto(e,s,pr){if(e.src==='c')return[];const f=pr.factories[e.src]||[],n={},tot=c=>s.center.filter(x=>x===c).length;f.forEach(c=>{n[c]=(n[c]||0)+1});
 return Object.keys(n).map(Number).filter(c=>c!==e.color).flatMap(c=>Array.from({length:n[c]},(_,j)=>({da:`#azfa${e.src} [data-col="${c}"][data-j="${j}"] svg`,a:`#azfc [data-col="${c}"][data-j="${tot(c)-n[c]+j}"]`,dopo:1,attesa:90+j*50,arco:8,zoom:1.04,dur:420})))}
const azGrande=p=>ui.tv||p===azVisto.p;
const AZMOSSE={
 segna:(e,s)=>{const fine=s.ev.some(x=>x.t==='tiling')&&s.phase!=='tile';if(ui.azv&&e.t==='wall'&&fine)return null;return e.t==='take'?fine?null:[...azArrivi(e,s).filter(q=>/\[data/.test(q)),...(e.src!=='c'&&!s.factories[e.src].length?['#azfa'+e.src]:[])]:e.t==='first'?fine?null:`#azf${e.p} [data-f="${s.boards[e.p].floor.indexOf('F')}"]`:e.t==='wall'?`#azc${e.p}_${e.r}_${e.col}`:null},
 vola:(e,s0,pr)=>{const s=ui.azv||s0,k=azGrande(e.p)?1:AZPC.matches?.75:.34,da=e.src==='c'?'#azfc':'#azfa'+e.src;
  if(e.t==='first')return{da:'#azuno svg',a:`#azf${e.p} [data-f="${s.boards[e.p].floor.indexOf('F')}"]`,scale:k,nascondi:`#azf${e.p} [data-f="${s.boards[e.p].floor.indexOf('F')}"] svg`};
  if(e.t==='take')return[...azArrivi(e,s).map((a,j)=>({da:`${da} [data-col="${e.color}"][data-j="${j}"] svg`,a,attesa:j*70,scale:k,rot:0,zoom:1.3,arco:70,dur:460,...(/\[data/.test(a)?{nascondi:a+' svg'}:{fade:true})})),...azResto(e,s,pr)];
  return e.t==='wall'&&pr.phase==='tile'?{da:`#azl${e.p}_${e.r} .azs.f:last-child svg`,a:`#azc${e.p}_${e.r}_${e.col}`,nascondi:`#azc${e.p}_${e.r}_${e.col} svg`,dur:420}:null}};
/* ---- gesti: rimbalzo di chi atterra, piastrelle che cadono, punti che saltano fuori, cubetto che cammina ---- */
const azAnima=(e,k,o)=>e&&e.animate&&!RM?e.animate(k,{...o,duration:(o.duration||300)*SP,delay:(o.delay||0)*SP}):null;
const azTocca=q=>document.querySelectorAll(q).forEach(e=>{const x=e.querySelector('svg')||e;azAnima(x,[{transform:'scale(1.16) translateY(-9%)'},{transform:'scale(.95)',offset:.5},{transform:'scale(1.03)',offset:.75},{transform:'none'}],{duration:300,easing:'ease-out'})});
function azCadono(els){if(azFermo())return;els.forEach((e,i)=>{const r=e.getBoundingClientRect();if(!r.width)return;const c=clonaPezzo(e);Object.assign(c.style,{position:'fixed',left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px',margin:0,zIndex:77});$('#fx').appendChild(c);
  const a=azAnima(c,[{transform:'none',opacity:1},{transform:`translate(${(i%2?1:-1)*r.width*.4}px,${-r.height*.4}px) rotate(${i%2?25:-25}deg)`,opacity:1,offset:.3},{transform:`translate(${(i%2?1:-1)*r.width*.9}px,${r.height*2.6}px) rotate(${i%2?110:-110}deg) scale(.7)`,opacity:0}],{duration:560,delay:i*35,easing:'ease-in',fill:'both'});if(a)a.finished.then(()=>c.remove(),()=>c.remove());else c.remove()})}
function azPunti(q,n,p){const c=ctr(q);if(!c.r)return;const d=add(null,'azpop'+(n<0?' giu':'')+(azGrande(p)?'':' pic'),Math.min(innerWidth-24,Math.max(24,c.x)),c.r.top,1500);d.textContent=azSegno(n)}
/* il punteggio di p passa da v0 a v1: il cubetto va di casella in casella, il numero conta */
function azConta(p,v0,v1){if(v0===v1||azFermo())return;const cu=document.getElementById('azcu'+p),n=Math.abs(v1-v0),dur=Math.min(700,140*n);
 if(cu){const w=cu.parentElement.getBoundingClientRect().width/21,k1=v1%20,k0=Math.floor(v0/20)===Math.floor(v1/20)?v0%20:v1>v0?0:20,m=Math.max(1,Math.abs(k1-k0));
  azAnima(cu,Array.from({length:m*2+1},(_,i)=>({transform:`translateX(${(k0+(k1-k0)*i/(m*2)-k1)*w}px)${i%2?' translateY(-45%)':''}`})),{duration:dur,easing:'linear'})}
 const t0=performance.now(),L=[document.getElementById('azsc'+p),document.querySelector(`#av${p}~.h2-pt`),document.querySelector(`[data-azp="${p}"]`)].filter(Boolean),passo=()=>{const t=Math.min(1,(performance.now()-t0)/(dur*SP));L.forEach(e=>{if(e.isConnected)e.firstChild.nodeValue=Math.round(v0+(v1-v0)*t)});if(t<1)requestAnimationFrame(passo)};passo()}
/* dal sacchetto alle fabbriche: una piastrella dietro l'altra */
async function azVersa(){const sac=document.getElementById('azsac'),l=[...document.querySelectorAll('.azfa .azt')];if(!sac||!l.length||azFermo())return;const q=sac.getBoundingClientRect(),bx=q.left+q.width/2,by=q.top+q.height*.3,passo=Math.min(30,700/l.length);
 azAnima(sac.firstElementChild,[0,-9,8,-9,8,-6,4,0].map(g=>({transform:`rotate(${g}deg) scale(${g?1.08:1})`})),{duration:l.length*passo+200});
 l.forEach((e,i)=>{const r=e.getBoundingClientRect(),dx=bx-r.left-r.width/2,dy=by-r.top-r.height/2;azAnima(e,[{transform:`translate(${dx}px,${dy}px) scale(.45) rotate(-60deg)`,opacity:0},{transform:`translate(${dx*.92}px,${dy*.92-24}px) scale(.8) rotate(-40deg)`,opacity:1,offset:.12},{transform:`translate(${dx*.35}px,${dy*.35-46}px) scale(1.2) rotate(-12deg)`,offset:.6},{transform:'none',offset:.86},{transform:'translateY(-7%)',offset:.93},{transform:'none'}],{duration:460,delay:i*passo,easing:'ease-in-out',fill:'backwards'});if(i%4===0)setTimeout(()=>Snd.play('pick'),(i*passo+400)*SP)});
 await W(l.length*passo+480)}
/* prima mano della partita: non c'è una mossa da cui partire, la si riconosce qui */
function azInizio(){if(!G||G.evn||azVisto.via===G.gid)return;azVisto.via=G.gid;if(!azFermo())setTimeout(()=>{if(G&&!G.evn&&ui.screen==='game')azVersa()},40)}
/* il round si chiude: riga per riga su tutte le plance insieme, poi i pavimenti, poi (a fine partita) i premi */
async function azChiudi(v,ns){const ev=ns.ev,muri=ev.some(e=>e.t==='take')?ev.filter(e=>e.t==='wall'):[],q=(p,x)=>`#azl${p}_${x}`,posa=e=>`#azc${e.p}_${e.r}_${e.col}`;
 for(let r=0;r<5;r++){const L=muri.filter(e=>e.r===r);if(!L.length)continue;v.dice=`Riga ${r+1}: una piastrella va sul muro, le altre nella scatola`;
  const voli=L.map(e=>{const l=[...document.querySelectorAll(q(e.p,r)+' .azs.f svg')],n=l.pop();azCadono(l);return n?{n:clonaPezzo(n),r:n.getBoundingClientRect()}:null}),prima=v.boards.map(b=>b.score);
  L.forEach(e=>{const b=v.boards[e.p];b.wall[r][e.col]=b.lines[r].c;b.lines[r]={c:-1,k:0};b.score+=e.pts});render.ora();const st=document.createElement('style');st.textContent=L.map(e=>posa(e)+' svg').join()+'{visibility:hidden}';document.head.appendChild(st);
  try{await Promise.all(L.map((e,i)=>{const c=ctr(posa(e));return voli[i]&&voli[i].r.width&&c.r?volaNodi([voli[i]],c,{dur:360,scale:c.r.width/voli[i].r.width,arco:30,zoom:1.25}):null}))}finally{st.remove()}
  Snd.play('pick');L.forEach(e=>{azTocca(posa(e));azVicine(v,e);azPunti(posa(e),e.pts,e.p);azConta(e.p,prima[e.p],v.boards[e.p].score);const c=ctr(posa(e));if(c.r&&azGrande(e.p))burst(c.x,c.y,[AZC[v.boards[e.p].wall[r][e.col]][0],'#fff3c4','#ffd34d'],8+e.pts*2,{v:3,sq:true})});if(L.some(e=>e.pts>=6))Snd.play('gold');await W(300)}
 const F=ev.filter(e=>e.t==='floor');if(F.length){v.dice='Le piastrelle a terra tolgono punti';render.ora();await azQuadro();const prima=v.boards.map(b=>b.score);
  F.forEach(e=>{azPunti('#azf'+e.p,e.pen,e.p);azCadono([...document.querySelectorAll(`#azf${e.p} .azf.f svg`)]);v.boards[e.p].score=Math.max(0,v.boards[e.p].score+e.pen)});v.boards.forEach(b=>{b.floor=[]});Snd.play('impact');render.ora();F.forEach(e=>azConta(e.p,prima[e.p],v.boards[e.p].score));await W(700)}
 if(ns.over&&ns.res)await azPremi(v,ns)}
/* le vicine che hanno dato punti si accendono con quella appena posata */
function azVicine(v,e){const b=v.boards[e.p].wall,l=[];[[0,1],[0,-1],[1,0],[-1,0]].forEach(([a,c])=>{for(let y=e.r+a,x=e.col+c;y>=0&&y<5&&x>=0&&x<5&&b[y][x]>=0;y+=a,x+=c)l.push(`#azc${e.p}_${y}_${x}`)});l.push(`#azc${e.p}_${e.r}_${e.col}`);azAccendi(l)}
const azAccendi=(l,ms=620)=>l.forEach((q,i)=>azAnima(document.querySelector(q),[{boxShadow:'0 0 0 0 #ffd34d00',filter:'none'},{boxShadow:'0 0 0 3px #ffd34d,0 0 14px 4px #ffd34d',filter:'brightness(1.35)',offset:.3},{boxShadow:'0 0 0 0 #ffd34d00',filter:'none'}],{duration:ms,delay:i*25}));
/* premi finali, uno alla volta: righe +2, colonne +7, colori completi +10 */
async function azPremi(v,ns){const tutte=(p,ok)=>[0,1,2,3,4].flatMap(r=>[0,1,2,3,4].filter(c=>ok(r,c)).map(c=>`#azc${p}_${r}_${c}`)),W5=[0,1,2,3,4];v.over=ns.over;
 for(const[k,pt,dice,gruppi]of[['rows',2,'Righe complete: 2 punti l’una',b=>W5.filter(r=>b[r].every(x=>x>=0)).map(r=>(y)=>y===r)],['cols',7,'Colonne complete: 7 punti l’una',b=>W5.filter(c=>b.every(w=>w[c]>=0)).map(c=>(y,x)=>x===c)],['colors',10,'Colori completi: 10 punti l’uno',b=>W5.filter(c=>b.flat().filter(x=>x===c).length===5).map(c=>(y,x)=>b[y][x]===c)]]){
  if(!ns.res.some(r=>r[k]))continue;v.dice=dice;const prima=v.boards.map(b=>b.score);v.boards.forEach((b,p)=>{b.score+=ns.res[p][k]*pt});render.ora();Snd.play('gold');
  v.boards.forEach((b,p)=>{gruppi(b.wall).forEach(ok=>{const l=tutte(p,ok);azAccendi(l,1000);azPunti(l[l.length-1],pt,p)});azConta(p,prima[p],b.score)});await W(1150)}}
const AZFX={async pre(prev,ns){ui.azv=azFermo()?null:azTappa(prev,ns);await azQuadro();const tv=ui.tv;let volo=null;if(tv)try{ui.tv=false;volo=prepara(prev,ns,false)}finally{ui.tv=tv}return{v:ui.azv,volo}},
 async run(prev,ns,own,cx={}){try{if(cx.volo&&cx.volo.length){render.ora();await parti(cx.volo)}const v=cx.v,s=v||ns,ferma=azFermo();
  for(const e of ns.ev){
   if(e.t==='take'){const giu=()=>{Snd.play('draw');azArrivi(e,s).forEach(azTocca);if(e.over){const c=ctr('#azf'+e.p);if(c.r)burst(c.x,c.y,AZC[e.color].slice(0,2),8,{v:3,sq:true})}};if(ferma)Snd.play('draw');else if(own&&!v)setTimeout(giu,(380+e.n*70)*SP);else{if(own)await W(380+e.n*70);giu()}await W(180)}
   else if(e.t==='first'){if(!ferma)setTimeout(()=>flt('#azf'+e.p,'1° giocatore','gold'),400*SP)}
   else if(e.t==='wall'&&prev.phase==='tile'){if(own)await W(420);const q=`#azc${e.p}_${e.r}_${e.col}`;Snd.play(e.pts>=6?'gold':'pick');if(!ferma){azTocca(q);azVicine(s,e);azPunti(q,e.pts,e.p);azConta(e.p,s.boards[e.p].score-e.pts,s.boards[e.p].score)}await W(420)}
   else if(e.t==='tofloor')Snd.play('impact')}
  if(v){/* un tocco qualsiasi manda avanti veloce la chiusura del round */
   const sp=SP,corri=()=>{SP=sp*.12};document.addEventListener('pointerdown',corri,{once:true});try{await W(200);await azChiudi(v,ns)}finally{document.removeEventListener('pointerdown',corri);SP=sp}
   ui.azv=null;Ultima.sel=ns.ev.filter(e=>e.t==='wall').map(e=>`#azc${e.p}_${e.r}_${e.col}`);render.ora()}
  const R0=ns.ev.find(e=>e.t==='round');if(R0){banner('ROUND '+R0.r,'Il sacchetto riempie le fabbriche');Snd.play('deal');await azVersa()}
  if(ns.ev.some(e=>e.t==='win')){Snd.play('win');confetti()}
 }finally{ui.azv=null}}};
