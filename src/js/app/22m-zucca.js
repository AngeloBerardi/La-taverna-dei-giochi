/* ================= ZUCCA MATTA (squadre, prove miste) =================
   Tabellone, luoghi delle prove, pedine, dado, clessidra e mazzi sono immagini nostre rese in Blender (tools/zucca3d, assets/zucca).
   Qui sopra stanno solo numeri, targhe e pedine; percorso, prove e carte li decide il motore (32-zucca.js). ---- */
const ZPC=['#e8453c','#2f9bd8','#f2b81c','#3aa05a','#9a5fd0','#e8782a'],zIm=n=>`/assets/zucca/${n}.webp`;
const zcat=c=>ZUCCA.CATS[c];
const nsqZ=s=>Math.max(...s.sq)+1,multiSq=s=>s.sq.length>nsqZ(s);
/* segni delle prove (disegnati qui quelli che la Taverna non ha): mimo, disegno, traguardo */
const ZIC=[['<circle cx="12" cy="4.5" r="2.5"/><path d="M12 8v7M12 10 5 5M12 10l7-5M12 15l-4 7M12 15l4 7"/>'],['<path d="M4 20l1-5L16 4l4 4L9 19zM14 6l4 4"/>'],'chat','nota','libro'],ZJOL='star',ZTRG=['<path d="M6 22V3h13l-3 4.5 3 4.5H6"/>'];
const zSeg=(d,s)=>typeof d==='string'?ic(d,s):ic('',s).replace('></svg>','>'+d[0]+'</svg>');
const zNome=p=>{const k=ZUCCA.sq(p);return k>=0?zcat(k).n:k===-1?'Jolly':'Traguardo'};
/* ---- IL PERCORSO: un solo conto per la vista e per lo script che rende il tabellone (tools/zucca3d/mondo.py legge queste righe fra i due segni).
   Due forme: tel (in piedi) e pc (sdraiata, anche per la TV). Misure in unità del tabellone: w × h è l'immagine intera, d il diametro di una casella.
   Le file ondeggiano a specchio, così fra l'una e l'altra si aprono le piazze (z) dove stanno i cinque luoghi delle prove. ---- */
/*VIA*/
const ZINC=52*Math.PI/180;/* quanto la camera guarda dall'alto: in profondità tutto si accorcia di sin(ZINC) */
const ZFORME={tel:{w:10,h:11.8,d:1.12,file:[10.72,8.64,6.52,4.44,2.4],a:.34,sx:1.95,dx:8.05,lung:4.5,cap:1.08,
  z:[[3.0,10.42],[7.25,10.42],[5,8.18],[2.75,6.16],[7.25,6.16]]},
 pc:{w:16.5,h:11,d:1.48,file:[9.95,7.6,5.25,2.95],a:.36,sx:2.5,dx:14,lung:5.6,cap:1.5,
  z:[[5.45,9.5],[11.05,9.5],[8.25,7.08],[5.5,4.8],[11.05,4.8]]}};
const ZVIA={};
function zVia(f){if(ZVIA[f])return ZVIA[f];const F=ZFORME[f],C=[],m=(F.sx+F.dx)/2,l=(F.dx-F.sx)/2,on=x=>-Math.cos((x-m)/F.lung*2*Math.PI)*(1-Math.abs((x-m)/l)**8);
 F.file.forEach((y,r)=>{const v=r%2?-1:1;for(let k=0;k<=30;k++){const x=m+v*(k/15-1)*l;C.push([x,y+v*F.a*on(x)])}
  if(r<F.file.length-1){const b=F.file[r+1];for(let k=1;k<16;k++){const t=k/16*Math.PI;C.push([m+v*(l+F.cap*Math.sin(t)),y+(b-y)*(1-Math.cos(t))/2])}}});
 const L=[0],S=Math.sin(ZINC),n=ZUCCA.PATH;for(let i=1;i<C.length;i++)L.push(L[i-1]+Math.hypot(C[i][0]-C[i-1][0],(C[i][1]-C[i-1][1])/S));
 return ZVIA[f]=Array.from({length:n},(_,p)=>{const d=L[L.length-1]*p/(n-1);let i=1;while(i<L.length-1&&L[i]<d)i++;const t=(d-L[i-1])/(L[i]-L[i-1]);return[0,1].map(j=>C[i-1][j]+(C[i][j]-C[i-1][j])*t)})}
/*FINE*/
const zPrecarica=(()=>{let f=0;return()=>{if(f)return;f=1;['dado','clessidra','mazzi','blocco',...[0,1,2,3,4,5].map(i=>'p'+i),...[0,1,2,3,4].flatMap(i=>['dorso'+i,'luogo'+i])].forEach(n=>{new Image().src=zIm(n)})}})();
/* ---- pezzi: pedina della squadra q (posa: 0 ferma, 1 salta felice, 2 ci è rimasta male), mazzo della prova k ---- */
const zPedH=(q,posa=0,cls='')=>`<i class="zpm k${q%6} ${cls}" style="--po:${posa}" aria-hidden="true"></i>`;
const zMazH=(k,cls='')=>`<i class="zmz ${cls}" style="--k:${k}" aria-hidden="true"></i>`;
/* dove si mettono le pedine che stanno insieme, in raggi di casella */
const ZPOS={1:[[0,0]],2:[[-.42,0],[.42,0]],3:[[0,-.3],[-.5,.16],[.5,.16]],4:[[-.42,-.34],[.42,-.34],[-.42,.24],[.42,.24]],5:[[-.9,-.5],[0,-.62],[.9,-.5],[-.46,.3],[.46,.3]],6:[[-.9,-.5],[0,-.62],[.9,-.5],[-.9,.26],[0,.4],[.9,.26]]};
const zXY=p=>['tel','pc'].map((f,i)=>{const F=ZFORME[f],[x,y]=zVia(f)[p];return`--${'ab'[i]}x:${(x/F.w*100).toFixed(2)};--${'ab'[i]}y:${(y/F.h*100).toFixed(2)}`}).join(';');
/* casella da scrivere accanto al nome: finché la pedina cammina resta quella di partenza */
const zCas=(s,i)=>(ui.zmos&&ui.zmos.sq===s.sq[i]?ui.zmos.from:s.pos[i])+1;
/* tabellone: le due forme (a = telefono, b = computer e TV) stanno insieme e sceglie il CSS */
function zuccaBoardH(s){zPrecarica();const at={},mos=ui.zmos,po=ui.zposa,sqs=[...new Set(s.sq)];
 sqs.forEach(q=>{const i=s.sq.indexOf(q),p=mos&&mos.sq===q?mos.from:s.pos[i];(at[p]=at[p]||[]).push({q,i})});let o='',ped='';
 for(let p=0;p<ZUCCA.PATH;p++){const l=at[p]||[],k=ZUCCA.sq(p);
  o+=`<div data-m="z${p}" class="zs ${k===-1?'jol':k===-2?'goal':''} ${p===s.pos[s.cur]&&!mos&&!ui.zult&&!s.over?'here':''}" style="${zXY(p)}" role="img" aria-label="Casella ${p+1}: ${zNome(p)}${l.length?', '+l.map(x=>esc(ZUCCA.tn(s,x.i))).join(', '):''}"><b>${p+1}</b></div>`;
  l.forEach((x,j)=>{const[dx,dy]=ZPOS[Math.min(6,l.length)][j],act=x.q===s.sq[s.cur]&&!s.over&&!mos&&!ui.zult;
   ped+=`<div class="zped m${l.length} ${act?'act':''}" data-m="g${x.i}" style="${zXY(p)};--dx:${dx};--dy:${dy};z-index:${20+Math.round(dy*10)}"><i class="zom"></i>${zPedH(x.q,s.over&&s.sq[s.over.win]===x.q?1:po&&po.q===x.q?po.k:0)}${act?`<span class="zchi" style="--pc:${ZPC[x.q%6]};--sx:${zVia('pc')[p][0]>ZFORME.pc.w*.88?-86:zVia('pc')[p][0]<ZFORME.pc.w*.12?-14:-50}%">${esc(ZUCCA.tn(s,x.i))}</span>`:''}</div>`})}
 const tar=ZUCCA.CATS.map((c,i)=>`<span class="ztar" style="--zc:${c.c};${['tel','pc'].map((f,j)=>{const F=ZFORME[f],[x,y]=F.z[i];return`--${'ab'[j]}x:${(x/F.w*100).toFixed(2)};--${'ab'[j]}y:${(y/F.h*100).toFixed(2)}`}).join(';')}">${c.n}</span>`).join('');
 return`<div class="ztav${mos&&!mos.v?' lancio':''}" onpointerdown="zPresto()"><div class="zb" id="ztab">${tar}${o}${ped}</div></div>`}

/* ---- la clessidra della prova: un minuto, si avvia e si ferma (Spazio) sullo schermo di chi la fa.
   Gli altri telefoni e la TV la vedono scendere: nel documento del giocatore passa solo il tempo rimasto (mai la carta), lo stato della partita non cambia. ---- */
const ZT={k:'',acc:0,da:0,t:0,D:60,n:0,
 per(s){const k=s.gid+':'+s.evn;if(ZT.k!==k){ZT.ferma(1);ZT.k=k;ZT.acc=0}},
 va:()=>ZT.da>0,resta:()=>Math.max(0,ZT.D-ZT.acc-(ZT.da?(Date.now()-ZT.da)/1000:0)),
 ferma(zitto){const era=ZT.da;if(ZT.da)ZT.acc+=(Date.now()-ZT.da)/1000;ZT.da=0;clearInterval(ZT.t);ZT.t=0;if(era&&!zitto)ZT.invia()},
 avvia(){if(ZT.resta()<=0)return;ZT.da=Date.now();ZT.t=setInterval(ZT.batti,200);ZT.invia()},
 invia(){if(!R.on||!R.code||R.mode!=='rt'||ui.tv)return;R.mine.zt={k:ZT.k,r:+ZT.resta().toFixed(1),va:ZT.va(),n:Date.now()};R.db.doc('rooms/'+R.code+'/members/'+ME.dev).set(R.mine).catch(e=>ERR.n(e))},
 /* figura del foglio: 0 piena, 13 vuota */
 fig:r=>{const f=Math.max(0,Math.min(13,r>=ZT.D?0:r<=0?13:1+Math.floor((1-r/ZT.D)*12)));return`${f%7/6*100}% ${f>6?100:0}%`},
 segna(e,r){const n=e.querySelector('b'),c=e.querySelector('.zcl'),x=Math.ceil(r),cambia=n&&n.textContent!==String(x);if(cambia){n.textContent=x;if(r<=10&&r>0)zAn(n,[{transform:'scale(1.35)'},{transform:'none'}],300)}if(c)c.style.backgroundPosition=ZT.fig(r);e.classList.toggle('poco',r<=10&&r>0);return cambia?x:0},
 batti(){if(!G||G.g!=='zucca'||ui.screen!=='game'||ZT.k!==G.gid+':'+G.evn)return ZT.ferma();const r=ZT.resta(),w=document.getElementById('ztime');
  if(w){const x=ZT.segna(w,r);if(x&&x<=10)Snd.play(x<=5?'sel':'ok')}
  if(r<=0){ZT.ferma();ZT.acc=ZT.D;Snd.play('alarm');render()}},
 html(){const r=ZT.resta();return`<button class="zt ${ZT.va()?'va':''} ${r<=10&&r>0?'poco':''}" id="ztime" data-a="ztempo" ${r<=0?'disabled':''} aria-label="${ZT.va()?'Ferma':'Avvia'} il tempo"><i class="zcl" style="background-position:${ZT.fig(r)}"></i><span><b id="ztn">${Math.ceil(r)}</b><small>${r<=0?'tempo scaduto':ZT.va()?'tocca per fermare':ZT.acc?'tocca per riprendere':'tocca per avviare'}${r>0?tkH('Spazio'):''}</small></span></button>`}};
/* la stessa clessidra vista dagli altri: conta da quando arriva l'avviso, così gli orologi dei telefoni possono anche non andare d'accordo */
const ZV={n:0,r:60,va:false,da:0,t:0,
 leggi(s){const k=s.gid+':'+s.evn;if(ZT.k===k&&(ZT.da||ZT.acc))return{r:ZT.resta(),va:ZT.va()};const m=members().find(x=>x.zt&&x.zt.k===k);if(!m)return{r:60,va:false};
  if(m.zt.n!==ZV.n)Object.assign(ZV,{n:m.zt.n,r:m.zt.r,va:m.zt.va,da:Date.now()});return{r:Math.max(0,ZV.r-(ZV.va?(Date.now()-ZV.da)/1000:0)),va:ZV.va}},
 frase:x=>x.r<=0?'tempo scaduto':x.va?'secondi':x.r<60?'in pausa':'un minuto',
 batti(){const e=document.getElementById('zvede');if(!e||!G||G.g!=='zucca'||G.phase!=='play'){clearInterval(ZV.t);ZV.t=0;return}const x=ZV.leggi(G),c=ZT.segna(e,x.r);e.querySelector('small').textContent=ZV.frase(x);e.classList.toggle('va',x.va);if(c&&ui.tv&&x.va&&c<=5)Snd.play('sel')},
 html(s){const x=ZV.leggi(s);if(!ZV.t)ZV.t=setInterval(ZV.batti,250);return`<div class="zt zve ${x.va?'va':''} ${x.r<=10&&x.r>0?'poco':''}" id="zvede" role="timer"><i class="zcl" style="background-position:${ZT.fig(x.r)}"></i><span><b>${Math.ceil(x.r)}</b><small>${ZV.frase(x)}</small></span></div>`}};

/* scheda della prova: mazzo (la carta parte da lì), luogo, nome e che cosa si fa */
const zCartaH=(k,t,d,o={})=>`<div class="zcard ${o.cls||''}" style="--zc:${o.c||zcat(k).c}">${o.img!=null?`<img src="${zIm('luogo'+o.img)}" alt="" class="zluo">`:''}${k!=null?zMazH(k,'on'):`<i class="zsg">${zSeg(o.i,34)}</i>`}<span><b>${t}</b>${d}</span>${o.dopo||''}</div>`;
/* i cinque mazzi in fila: si sceglie toccandone uno (a = azione), altrimenti si alza quello di turno */
const zMazziH=(on,a)=>`<div class="zmazzi${a?' scegli':''}">${ZUCCA.CATS.map((c,i)=>`<${a?`button data-a="${a}" data-v="${i}" data-k="${i+1}"`:'div'} class="zm${i===on?' su':''}" style="--zc:${c.c}">${zMazH(i)}<b>${c.n}</b>${a?tkH(i+1):''}</${a?'button':'div'}>`).join('')}</div>`;
const zCorsa=s=>{const n=esc(ZUCCA.tn(s,s.sq.indexOf(ui.zmos.sq)));return ui.zmos.v?`${n} avanza di ${ui.zmos.d}`:`${n} tira il dado`};
function zuccaH(){if(ui.tv)return zuccaTVH();const s=G,v=viewer(),cover=needCover(),mine=myTurn()&&!cover&&!s.over,ph=s.phase,c=s.card,cat=zcat(s.cat),seen=!cover&&v===s.cur,es=ui.zes;ZT.per(s);
 const posti=HUD.posti(s,i=>({c:ZPC[s.sq[i]%6],punti:zCas(s,i),sotto:multiSq(s)?'squadra '+(s.sq[i]+1):'casella'})).replace(/id="av(\d+)"/g,(m,i)=>`${m} data-q="${s.sq[i]%6}"`);
 const io=v>=0&&!cover&&multiSq(s)?[`Squadra: <b>${esc(ZUCCA.tn(s,v))}</b>`]:[];
 const chi=multiSq(s)?`${esc(s.names[s.cur])} per la squadra ${esc(ZUCCA.tn(s,s.cur))}`:esc(s.names[s.cur]);
 let sopra='',scheda='',azioni='',cosa='',aiuto='',mazzi=null;const fin=s.final?' · prova finale':'';
 if(es)sopra=qDomandaH({cat:'Cultura',ico:'libro',col:zcat(4).c,chi:`Risponde ${esc(s.names[es.p])}`,t:es.c.t,o:es.c.o,a:es.c.a,es,mia:false,az:'zans',finale:es.f});
 else if(s.over);
 else if(ui.anim&&ph!=='play')scheda=ui.zult?`<div class="zcard" style="--zc:${ZPC[ui.zult.q%6]}">${zPedH(ui.zult.q,ui.zult.ok?1:2)}<span><b>${esc(ZUCCA.tn(s,s.sq.indexOf(ui.zult.q)))}</b>${ui.zult.ok?'Prova riuscita: si tira il dado e si avanza.':'Prova non riuscita: si resta fermi.'}</span></div>`:'';
 else if(ph==='draw'){mazzi=s.cat;scheda=zCartaH(s.cat,cat.n+fin,cat.d,{img:s.cat});
  if(mine){cosa='Prendi il telefono e pesca la carta.';aiuto='Solo chi fa la prova guarda lo schermo: gli altri devono indovinare. Il minuto parte quando giri la clessidra.';azioni='<button class="b play" data-a="zdraw">Pesca la carta</button>'}else cosa=`sta per fare una prova: ${cat.n}`}
 else if(ph==='play'&&c&&c.o&&!cover){mazzi=s.cat;sopra=qDomandaH({cat:cat.n,ico:'libro',col:cat.c,chi:mine?'Rispondi tu':`Risponde ${chi}`,t:c.t,o:c.o,a:c.a,mia:mine,az:'zans',finale:s.final});cosa=mine?'Scegli la risposta giusta.':'risponde alla domanda'}
 else if(ph==='play'&&seen&&c){const t=`<p class="qz-t">${esc(c.t)}</p>`,va=ZT.va(),pronto=!va&&!ZT.acc;mazzi=s.cat;cosa=pronto?'Leggi la carta, poi gira la clessidra.':ZT.resta()<=0?'Tempo scaduto: com’è andata?':'Fate indovinare alla squadra.';
  sopra=`<div class="qz-ov"><div class="qz-card zprova c${s.cat}" style="--qc:${cat.c}"><div class="qz-cat">${zSeg(ZIC[s.cat],26)}<b>${cat.n}</b>${s.final?'<em>Finale</em>':''}</div><p class="qz-chi">${esc(cat.d)}</p>
   <div class="zfig"><img src="${zIm(s.cat===1?'blocco':'luogo'+s.cat)}" alt="">${s.cat===1?t:''}</div>${s.cat===1?'':t}${ZT.html()}</div></div>`;
  if(mine)azioni=`<div class="zbt ${pronto?'pr':''}"><button class="b zno" data-a="zres" data-v="0">Non riuscita</button>${pronto?`<button class="b play" data-a="ztempo" data-conferma>Avvia il tempo</button>`:''}<button class="b ${pronto?'zsi':'play'}" data-a="zres" data-v="1" ${pronto?'':'data-conferma'}>Indovinato!</button></div>`}
 else if(ph==='play'){mazzi=s.cat;scheda=zCartaH(s.cat,cat.n+fin,`${chi} sta facendo la prova.`,{cls:'gira',dopo:c&&!c.o?ZV.html(s):''});cosa='sta facendo la prova'}
 else if(ph==='choose'){scheda=mine?zMazziH(-1,'zchoose'):zCartaH(null,'Jolly',`${chi} sceglie la prova.`,{c:'#7a2fa0',i:ZJOL});cosa=mine?'Jolly! Tocca il mazzo della prova che vuoi fare.':'è su un Jolly: sceglie la prova'}
 else if(ph==='pick'){const t=`${esc(ZUCCA.tn(s,s.who))} è al traguardo`;scheda=mine?zMazziH(-1,'zpick'):zCartaH(null,'Traguardo',`${t}: la prova finale la scelgono gli avversari.`,{c:'#26202c',i:ZTRG});cosa=mine?`${t}: scegli la sua prova finale.`:'sceglie la prova finale'}
 const w=s.over&&s.sq[s.over.win],fine=s.over&&!ui.anim?`<div class="modal late" style="--late:${(.6*SP).toFixed(2)}s"><div class="box endbox win zfine"><div class="crown">${zPedH(w,1)}</div><h2>Vince ${esc(ZUCCA.tn(s,s.over.win))}!</h2><div class="col"><button class="b play" data-a="rematch">Rivincita</button><button class="b disc" data-a="tolobby">Torna alla stanza</button></div></div></div>`:'';
 const corre=ui.anim&&ui.zmos&&!s.over,stato=corre?HUD.riga(zCorsa(s),'','','Tocca il tabellone per fare più in fretta'):HUD.stato(s,aiuto,cosa);
 return HUD.html({titolo:GN('zucca'),fatti:[s.final?'<b class="h2-mod">Prova finale</b>':'Prova riuscita: tiri il dado e avanzi',...io],posti,tavolo:zuccaBoardH(s)+sopra,scheda:(mazzi!=null?`<div class="zsolopc">${zMazziH(mazzi)}</div>`:'')+scheda,stato,azioni,mano:cover?coverH(s.cur):'',fine})}
function zuccaClick(a,v){
 if(a==='ztempo'){if(!(G.phase==='play'&&viewer()===G.cur&&!needCover()))return;const prima=!ZT.va()&&!ZT.acc;ZT.va()?ZT.ferma():ZT.avvia();Snd.play(prima?'whoosh':'sel');render();
  if(prima)zAn(document.querySelector('#ztime .zcl'),[{transform:'rotate(-180deg) scale(.86)'},{transform:'rotate(8deg) scale(1.06)',offset:.75},{transform:'none'}],480);return}
 if(!myTurn())return;
 if(a==='zdraw')return dispatch({t:'draw'});
 if(a==='zres'){ZT.ferma();return dispatch({t:'result',ok:v==='1'})}
 if(a==='zans')return dispatch({t:'answer',k:+v});
 if(a==='zchoose')return dispatch({t:'choose',cat:+v});
 if(a==='zpick')return dispatch({t:'pick',cat:+v})}
/* Spazio avvia e ferma la clessidra */
tastiDi('zucca',k=>k===' '&&G.phase==='play'&&G.card&&!G.card.o&&myTurn()&&!needCover()?(zuccaClick('ztempo'),true):false);
/* la pedina cammina da sé (zCammina): qui si segna soltanto la casella d'arrivo */
MOSSE.zucca={segna:e=>e.t==='move'?mS('z'+e.to):null};

/* ================= ANIMAZIONI (telefono, computer e TV: stesso tabellone) ================= */
let zfretta=1;/* un tocco sul tabellone fa correre dado e pedina */
function zPresto(){if(ui.anim){zfretta=.3;ZAN.forEach(a=>{try{a.playbackRate=3.3}catch(e){ERR.n(e)}})}}
const ZAN=new Set(),zFermo=()=>RM||SP<.02,zW=ms=>W(ms*zfretta);
function zAn(e,k,ms,o={}){if(!e||!e.animate||zFermo())return Promise.resolve();const a=e.animate(k,{duration:ms*SP*zfretta,easing:'ease-out',...o});if(o.iterations!==Infinity){ZAN.add(a);return a.finished.catch(()=>0).then(()=>{ZAN.delete(a)})}return a}
const zEl=q=>document.querySelector('#app '+q),zRe=e=>e&&e.getBoundingClientRect(),zPed=(s,p)=>zEl(`[data-m="g${s.sq.indexOf(s.sq[p])}"]`);
const zPosa=(e,k)=>{const m=e&&e.querySelector('.zpm');if(m)m.style.setProperty('--po',k)};
function zScoppio(e,col,n=26){const r=zRe(e);if(r)burst(r.left+r.width/2,r.top+r.height*.4,col,n*(ui.tv?2:1),{v:ui.tv?9:5.5,up:2.5,r:ui.tv?6:3.4,g:.2,sq:1})}
/* la carta esce dal mazzo, vola e si gira: davanti a chi fa la prova diventa la carta vera, per tutti gli altri resta coperta */
async function zPesca(da,k){Snd.play('whoosh');const ov=zEl('.qz-ov'),T=ov?ov.firstElementChild:zEl('.zve')||zEl('.zcard .zmz')||zEl('.ztav'),a=da&&da.width?da:zRe(zEl('.zm.su .zmz')||zEl('.ztav')),b=zRe(T);if(zFermo()||!b||!a)return W(200);
 const h=ov?Math.min(b.height*.78,b.width*1.1,420):Math.min(zRe(zEl('.ztav')).height*.5,420),w=h/1.4,d=document.createElement('i');d.className='zvola';d.style.cssText=`width:${w}px;height:${h}px;background-image:url(${zIm('dorso'+k)})`;$('#fx').appendChild(d);
 const t=ov?b:zRe(zEl('.ztav')),X0=a.left+a.width/2-w/2,Y0=a.top+a.height/2-h/2,X1=t.left+t.width/2-w/2,Y1=t.top+t.height/2-h/2,m=(x,y,c,r)=>`translate(${x}px,${y}px) perspective(1200px) ${r||''} scale(${c})`,s0=Math.max(.12,a.width*.55/w);if(ov)ov.style.visibility='hidden';
 try{await zAn(d,[{transform:m(X0,Y0,s0,'rotateX(50deg) rotateZ(-14deg)'),opacity:1},{transform:m(X0,Y0-h*.16,s0*1.15,'rotateX(40deg) rotateZ(-10deg)'),offset:.22},{transform:m(X1,Y1,1,'rotateZ(2deg)'),opacity:1}],520,{easing:'cubic-bezier(.4,0,.3,1)',fill:'forwards'});
  if(ov){Snd.play('draw');await zAn(d,[{transform:m(X1,Y1,1)},{transform:m(X1,Y1,1.04,'rotateY(90deg)')}],170,{easing:'ease-in',fill:'forwards'});d.remove();ov.style.visibility='';
   await zAn(ov.firstElementChild,[{transform:'perspective(1200px) rotateY(-90deg) scale(.9)'},{transform:'perspective(1200px) rotateY(10deg) scale(1.03)',offset:.7},{transform:'none'}],340)}
  else{await zW(420);Snd.play('deal');await zAn(d,[{transform:m(X1,Y1,1)},{transform:m(b.left+b.width/2-w/2,b.top+b.height/2-h/2,.16,'rotateZ(-8deg)'),opacity:.3}],380,{easing:'ease-in',fill:'forwards'})}}
 finally{d.remove();if(ov)ov.style.visibility=''}}
/* riuscita: la pedina salta e volano i coriandoli; non riuscita: scuote la testa */
async function zEsito(e,s){const P=zPed(s,e.p),f=P&&P.querySelector('.zpm'),q=s.sq[e.p];ui.zposa={q,k:e.ok?1:2};zPosa(P,e.ok?1:2);banner(e.ok?'INDOVINATO!':'NON RIUSCITA',ZUCCA.tn(s,e.p),e.ok?'zban':'red zban');
 if(zFermo())return W(500);
 if(e.ok){zScoppio(P,[ZPC[q%6],'#ffe27a','#fff']);for(let i=0;i<2;i++)await zAn(f,[{transform:'scale(1.18,.8)'},{transform:'translateY(-34%) scale(.92,1.1)',offset:.45},{transform:'scale(1.12,.86)',offset:.88},{transform:'none'}],360)}
 else await zAn(f,[0,1,2,3,4,5,6].map(i=>({transform:i%6?`translateX(${i%2?-7:7}%) rotate(${i%2?-5:5}deg)`:'none'})),560);
 await zW(260)}
/* il dado attraversa il tabellone rotolando, rimbalza e si ferma sul valore: ogni riga del foglio finisce sulla faccia giusta */
async function zDado(v){Snd.play('dice');const T=zRe(zEl('#ztab'));if(!T||zFermo()){await W(300);return null}
 const l=Math.max(76,T.width*(T.width>T.height?.125:.22)),d=document.createElement('i'),X=T.left+T.width*.5-l/2,Y=T.top+T.height*.5-l/2;d.className='zdado';d.setAttribute('role','img');d.setAttribute('aria-label','Dado: '+v);d.style.cssText=`width:${l}px;height:${l}px`;d.innerHTML='<u></u><i></i>';$('#fx').appendChild(d);
 const fa=d.lastChild,D=1050*SP*zfretta,L=T.width*.46;let fine=false;const gira=async()=>{const t0=performance.now();while(!fine){const t=Math.min(1,(performance.now()-t0)/D),q=1-(1-t)**2.1,k=Math.min(24,Math.round(q*24)),f=k===24?8:k%8;fa.style.backgroundPosition=`${f/8*100}% ${(v-1)/5*100}%`;if(t>=1)break;await new Promise(r=>requestAnimationFrame(r))}fa.style.backgroundPosition=`100% ${(v-1)/5*100}%`};
 const g=gira();await Promise.all([zAn(d,[{transform:`translate(${X-L}px,${Y-T.height*.1}px)`},{transform:`translate(${X}px,${Y}px)`}],1050,{easing:'cubic-bezier(.25,.65,.4,1)',fill:'forwards'}),
  zAn(fa,[[0,-150],[.2,0],[.36,-62],[.54,0],[.66,-22],[.78,0],[1,0]].map(([o,y])=>({offset:o,transform:`translateY(${y}%)`})),1050,{easing:'linear'}),zAn(d.firstChild,[[0,.35],[.2,1],[.36,.6],[.54,1],[1,1]].map(([o,q])=>({offset:o,transform:`scale(${.5+q*.5})`,opacity:q})),1050,{easing:'linear'})]);fine=true;await g;d.style.transform=`translate(${X}px,${Y}px)`;
 Snd.play('chip');zAn(fa,[{transform:'none'},{transform:'scale(1.22)'},{transform:'none'}],260);await zW(380);return d}
/* la pedina percorre le caselle: si schiaccia, si allunga in volo, atterra; ogni casella toccata si accende */
async function zCammina(e,s){const P=zPed(s,e.p);if(!P||zFermo())return W(200);const f=P.querySelector('.zpm'),om=P.querySelector('.zom'),r0=zRe(zEl(`[data-m="z${e.from}"]`)),n=e.to-e.from;P.style.zIndex=70;P.classList.add('cammina');const m=p=>{const r=zRe(zEl(`[data-m="z${p}"]`));return[r.left-r0.left,r.top-r0.top]};
 const cs=[+P.style.getPropertyValue('--dx'),+P.style.getPropertyValue('--dy')],k=r0.width/2;let[a,b]=[0,0];
 for(let i=1;i<=n;i++){const z=zEl(`[data-m="z${e.from+i}"]`),[x0,y0]=m(e.from+i),x=x0-cs[0]*k,y=y0-cs[1]*k*.8,D=i===n?300:225,alto=i===n?-62:-44;zPosa(P,1);
  zAn(om,[{transform:'none',opacity:1},{transform:'scale(.6)',opacity:.5,offset:.5},{transform:'none',opacity:1}],D);
  zAn(f,[{transform:'scale(1.16,.8)'},{transform:`translateY(${alto*.7}%) scale(.88,1.16)`,offset:.28},{transform:`translateY(${alto}%) scale(1,1)`,offset:.5},{transform:'translateY(-14%) scale(.92,1.1)',offset:.8},{transform:'scale(1.18,.78)'}],D,{easing:'linear'});
  await zAn(P,[{transform:`translate(${a}px,${b}px)`},{transform:`translate(${x}px,${y}px)`}],D,{easing:'cubic-bezier(.4,.1,.6,.9)',fill:'forwards'});[a,b]=[x,y];P.style.transform=`translate(${x}px,${y}px)`;
  Snd.play('deal');z.classList.remove('tocca');void z.offsetWidth;z.classList.add('tocca')}
 zPosa(P,0);await zAn(f,[{transform:'scale(1.2,.76)'},{transform:'scale(.93,1.08)',offset:.5},{transform:'none'}],240);const t=ZUCCA.sq(e.to),z=zEl(`[data-m="z${e.to}"]`);
 if(t===-1){Snd.play('gold');zScoppio(z,['#ffe27a','#ff7a2e','#9b45c4','#2f9bd8','#3aa05a'],44);flt(z,'Jolly!','gold',0,-20);zPosa(P,1);await zAn(f,[{transform:'none'},{transform:'translateY(-40%) rotate(-10deg)',offset:.3},{transform:'translateY(-40%) rotate(10deg)',offset:.6},{transform:'none'}],560)}
 else if(t===-2){Snd.play('coin');zScoppio(z,['#ffe27a','#fff','#f6b91f'],40);zPosa(P,1);await zW(420)}
 else{Snd.play('ok');await zW(160)}}
/* vittoria: la pedina balla davanti al castello, i fuochi scoppiano sopra le torri */
async function zTrionfo(s){const P=zPed(s,s.over.win),f=P&&P.querySelector('.zpm');if(!f||zFermo())return W(200);P.style.zIndex=70;zPosa(P,1);
 for(let i=0;i<4;i++){const r=zRe(P),u=r.width;Snd.play(i%2?'chip':'boom');burst(r.left+u*(.5+(i%2?1:-1)*(.5+i*.3)),r.top-u*(.3+i%3*.25),[['#ffe27a','#fff'],['#ff5a7a','#ffd0dc'],['#5cc8ff','#e0f6ff'],['#7be08a','#fff']][i],34,{v:ui.tv?9:6,g:.1,dec:.014,r:ui.tv?5:3});
  await zAn(f,[{transform:'scale(1.16,.82)'},{transform:`translateY(-46%) rotate(${i%2?14:-14}deg) scale(.95,1.08)`,offset:.45},{transform:'scale(1.12,.86)',offset:.9},{transform:'none'}],400)}}
const ZUFX={async pre(prev,ns){const m=ns.ev.find(e=>e.t==='move'),r=ns.ev.find(e=>e.t==='result'),dr=ns.ev.find(e=>e.t==='roll'),c=prev.card;zfretta=1;ui.zposa=null;ui.zult=r?{q:ns.sq[r.p],ok:r.ok}:null;ui.zmos=m?{sq:ns.sq[m.p],from:m.from,d:dr?dr.d:m.to-m.from}:null;
  ui.zes=r&&r.k!=null&&c&&c.o?{p:r.p,c,k:r.k,ok:r.ok,f:prev.final,txt:r.ok?(ns.over?'Giusto: partita vinta!':'Giusto! Si avanza'):`Sbagliato: era «${esc(c.o[c.a])}»`}:null;
  const q=[...document.querySelectorAll('#app .zmz.on,#app .zm.su .zmz')].map(zRe).find(x=>x.width>0);return{da:q}},
 async run(prev,ns,own,cx){const via=k=>{if(ui[k]){ui[k]=null;render()}};let dado=null;
 try{for(const e of ns.ev){
  if(e.t==='draw')await zPesca(cx.da,e.cat);
  else if(e.t==='result'){Snd.play(e.ok?'redeem':'nope');if(ui.zes&&!ui.tv)await W(1700);via('zes');await zEsito(e,ns)}
  else if(e.t==='roll')dado=await zDado(e.d);
  else if(e.t==='move'){if(ui.zmos){ui.zmos.v=1;render()}if(dado)zAn(dado,[{opacity:1},{opacity:1,offset:.6},{opacity:0}],900,{fill:'forwards'}).then(()=>dado.remove());ui.zposa=null;await zCammina(e,ns);via('zmos')}
  else if(e.t==='final'){Snd.play('whoosh');banner('TRAGUARDO!','Ora la prova finale','zban');await zW(500)}
  else if(e.t==='over'){ui.zposa=null;await zTrionfo(ns)}}}
 finally{if(dado)dado.remove();via('zes');via('zmos');ui.zposa=ui.zult=null}
 endFx(ns)}};
