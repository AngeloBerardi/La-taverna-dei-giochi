/* ================= IL RICERCATO DI LONDRA: tavolo e animazioni =================
   Ciò che si vede sulla mappa di 22n-fantasma.js: pedine, mezzi in corsa, faro delle apparizioni, biglietti e registro di viaggio.
   Il ricercato: la sua posizione entra nella pagina solo se `vede` (il suo stesso schermo, o partita finita). Agli altri, e alla TV, della sua
   mossa arriva un biglietto che si gira, sempre uguale: niente corse, niente suoni o attese che cambino con la strada fatta. */
const LDN='assets/londra/',fImg=i=>LDN+(i?'d'+((i-1)%5+1):'ombra')+'.webp';
/* biglietto vero: cartoncino con i bordi forati, il mezzo disegnato e il nome */
const fTik=(k,x='')=>`<span class="ftik t-${k}"><img src="${LDN}b-${k}.webp" alt=""><b>${FTK[k]}</b>${x}</span>`;
/* piano della mappa: città, luce, fumo e barche, linee e fermate, pedine.
   mossa: destinazioni {casella:[biglietti]}; sel: casella scelta; io: posto che muove; vede: può vedere il ricercato */
function fantasmaMapH(s,{mossa={},sel=null,io=null,vede=false}={}){const F=FANTASMA,B=FMAP.fondo(ui.fforma),J=B.J,nod=ui.tv?null:ui.fnod,R=J.R,TW=J.W+2*J.bx,TH=J.H+2*J.by,o=FMAP.ore(s.round);
 const pos=(x,y)=>`left:${((x+J.bx)/TW*100).toFixed(2)}%;top:${((y+J.by)/TH*100).toFixed(2)}%`,su=sel!=null?[s.pos[io],sel]:null;
 const linee=nod==null&&!su?B.linee:B.linee.replace(/class="fe (e-\w+)" data-e="(\d+) (\d+)"/g,(t,c,a,b)=>(su?su.includes(+a)&&su.includes(+b):+a===nod||+b===nod)?`class="fe ${c} on" data-e="${a} ${b}"`:t);
 let g='',acc='';
 for(let i=0;i<F.N;i++){const mz=mossa[i];if(mz){const[x,y]=FMAP.pi(J,i),giro=2*Math.PI*(R+5);
   /* anello della casella accesa: uno spicchio per ogni mezzo che ci porta */
   const mm=mz.length>1?mz.filter(k=>k!=='black'||F.isFerry(i)&&F.adj.ferry[s.pos[io]].includes(i)):mz;
   acc=`<circle class="fp" cx="${x}" cy="${y}" r="${R+12}" fill="${FMC[mm[0]]}"/><circle cx="${x}" cy="${y}" r="${R+5}" fill="none" stroke="#fff" stroke-width="9.5"/>`
    +mm.map((k,q)=>`<circle cx="${x}" cy="${y}" r="${R+5}" fill="none" stroke="${FMC[k]}" stroke-width="7" stroke-dasharray="${f1(giro/mm.length)} ${f1(giro)}" transform="rotate(${-90+360/mm.length*q} ${x} ${y})"/>`).join('')}else acc='';
  g+=`<g data-m="n${i}" class="fs${mz?' fd':' off'}${sel===i?' sel':''}${nod===i?' nod':''}" ${sel===i||ui.tv?'':`data-a="${mz?'fmove':'fnodo'}" data-v="${i}"`} role="button" aria-label="${mz?`Vai in ${i+1}: ${mz.map(k=>FTK[k]).join(', ')}`:'Casella '+(i+1)}">${acc}${B.cerchi[i]}</g>`}
 /* pedine, da dietro a davanti; quella di turno ha la base accesa */
 const pd=[];for(let i=vede?0:1;i<s.n;i++){const[x,y]=FMAP.pi(J,s.pos[i]);pd.push([y,`<div class="fpd${i===s.cur&&!s.over?' act':''}${i?'':' ric'}" data-m="d${i}" style="${pos(x,y-R*.6)};--pc:${i?FAC[(i-1)%5]:'#7a4fd0'}"><i></i><img src="${fImg(i)}" alt="${esc(s.names[i])}">${i?`<b>${esc((s.names[i][0]||'?').toUpperCase())}</b>`:''}</div>`])}
 let vis='';if(s.last&&!s.over){const[x,y]=FMAP.pi(J,s.last.pos),sotto=s.pos.some((p,i)=>{const q=i?FMAP.pi(J,p):[1e4,0];return Math.abs(q[0]-x)<52&&q[1]>y+20&&q[1]<y+95});/* il cartellino sta dove non copre una pedina */
  vis=`<div class="fvis${sotto?' su':''}" style="${pos(x,y)}"><i></i><img src="${fImg(0)}" alt=""><span>round ${s.last.round}</span></div>`}
 /* vita della città: fumo della centrale e due barche tra un ponte e l'altro */
 const rv=FMAP.riva(J),fumo=J.fumo.map(([x,y],k)=>`<i class="ffu" style="${pos(x,y)};--d:${k*1.3}s"></i><i class="ffu" style="${pos(x,y)};--d:${k*1.3+2.6}s"></i>`).join('');
 const barche=[[1,4,-.2,34],[4,7,.2,43]].map(([a,b,l,t],k)=>{const p=rv[a+3],q=rv[b+3],y0=p[1]+28,y1=q[1]-34,x=(rv[a+4][0]+rv[b+2][0])/2+l*J.largo;return`<i class="fba" style="${pos(x,y0)};--dy:${f1(y1-y0)};--dx:${f1(rv[b+2][0]-rv[a+4][0])};--dur:${t}s;--d:${-k*17}s"><u></u></i>`}).join('');
 return`<div class="fcit" data-r="${s.round}"><img class="fimg" src="${LDN}citta-${J.forma}.webp" alt=""><i class="fsera" style="opacity:${o.sera.toFixed(2)}"></i><i class="fnotte" style="opacity:${o.notte.toFixed(2)}"></i><img class="fluci" src="${LDN}luci-${J.forma}.webp" alt="" style="opacity:${o.notte.toFixed(2)}">${barche}${fumo}`
  +`<svg class="fm${nod!=null||su?' ev':''}" viewBox="${-J.bx} ${-J.by} ${TW} ${TH}" role="group" aria-label="Mappa della città">${linee}${g}</svg>${vis}${pd.sort((a,b)=>a[0]-b[0]).map(p=>p[1]).join('')}</div><div class="fbuio"></div>`}
/* fumetto: i biglietti che portano alla casella scelta, con quanti ne restano; oppure i collegamenti di una casella qualunque */
function fantasmaFumettoH(s,mossa,sel){const F=FANTASMA,t=s.tk[s.cur];
 if(sel!=null)return`<div class="ffum" data-n="${sel}"><b>Casella ${sel+1}</b><div class="ffb">${mossa[sel].map((k,i)=>`<button class="fbt" data-a="ftk" data-v="${k}" data-k="${i+1}" aria-label="${FTK[k]}, ne hai ${t[k]}">${fTik(k,`<u>×${t[k]}</u>`)}</button>`).join('')}</div></div>`;
 const n=ui.fnod;if(n==null)return'';const r=[...F.TYPES,'ferry'].filter(k=>F.adj[k][n].length).map(k=>`<div>${fBig(k==='ferry'?'black':k,14)}<span>${k==='ferry'?'Traghetto':FTK[k]}: ${F.adj[k][n].slice().sort((a,b)=>a-b).map(x=>x+1).join(', ')}</span></div>`).join('');
 return`<div class="ffum fvie" data-n="${n}"><b>Dalla ${n+1} si va in</b>${r}</div>`}
/* registro di viaggio: una tavoletta blu con 24 finestrelle; ogni biglietto usato ne copre una, quelle d'ottone sono le apparizioni */
function fantasmaBinarioH(s){const F=FANTASMA,rv=r=>F.REVEAL.includes(r);
 return`<div class="fbin"><div class="fbh"><b>Registro di viaggio</b><span><u></u>si mostra</span></div><div class="ftr bin" role="list" aria-label="Mezzi usati dal Fantasma">${Array.from({length:F.ROUNDS},(_,k)=>{const r=k+1,t=s.trail[k],c=rv(r)?' rv':'';
  return t?`<i class="t-${t}${c}" role="listitem" aria-label="Round ${r}: ${FTK[t]}${rv(r)?', si è mostrato':''}" title="Round ${r}: ${FTK[t]}"><small>${r}</small>${fIc(t,17)}</i>`:`<span class="${c}${r===s.trail.length+1&&!s.over?' ora':''}" role="listitem" aria-label="Round ${r}, da giocare${rv(r)?', si mostrerà':''}"><small>${r}</small></span>`}).join('')}</div></div>`}
/* sul computer, sotto il registro: legenda dei mezzi e comandi della vista */
const fleg=()=>`<div class="fleg"><div class="fll">${[['taxi','Taxi'],['bus','Bus'],['metro','Metro'],['black','Traghetto']].map(([k,t])=>`<span>${fBig(k,13)}${t}</span>`).join('')}</div>${[['-1','−','Riduci la mappa'],['1','+','Ingrandisci la mappa'],['tutta','Tutta','Mostra tutta la mappa'],['me','Io','Centra la mappa su di me']].map(([v,t,l])=>`<button class="b sm off" data-a="fzoom" data-v="${v}" aria-label="${l}" title="${l}">${t}</button>`).join('')}</div>`;
/* manifesto del ricercato: la fine della partita */
const fManif=(preso,sotto)=>`<div class="fman"><small>Ricercato</small><div><img src="${fImg(0)}" alt=""></div><p>${sotto}</p><b class="${preso?'':'via'}">${preso?'Preso':'Sfuggito'}</b></div>`;
/* casella su cui centrare: la mia pedina; chi non può sapere dov'è il Fantasma torna all'ultimo avvistamento */
function fantasmaIo(s){const v=viewer();if(s.over||v===0)return s.pos[0];const i=v>0?v:s.cur;return i>0?s.pos[i]:s.last?s.last.pos:s.pos[1]}
const fMosse=s=>{const m={};if(s.phase==='ghost'||s.phase==='det')FANTASMA.moves(s,s.cur).forEach(x=>{(m[x.to]=m[x.to]||[]).push(x.tk)});return m};
/* finché il faro non si è fermato, avvistamento, registro e risultato restano quelli di prima: niente anticipi a parole */
const fStato=()=>FMAP.velo&&ui.anim?{...G,...FMAP.velo}:G;
function fantasmaH(){if(ui.tv)return fantasmaTVH();const s=fStato(),F=FANTASMA,cover=needCover(),mine=myTurn()&&!cover&&!s.over,cur=s.cur,key=s.gid+':'+s.evn;
 if(ui.fk!==key){ui.fk=key;ui.fsel=null;ui.fnod=null}if(!ui.fv||ui.fvg!==s.gid){ui.fvg=s.gid;ui.fv={z:1,x:.5,y:.5};FMAP.ora=null}if(!ui.fforma)ui.fforma=FMAP.forma();
 const mossa=mine?fMosse(s):{},sel=ui.fsel!=null&&mossa[ui.fsel]?ui.fsel:null,opz=sel!=null?mossa[sel]:[],pross=F.REVEAL.find(r=>r>s.round);
 const fatti=[`Round <b>${s.round}</b>/${F.ROUNDS}`,s.dbl?`<span class="h2-mod">Doppia mossa, ${s.dbl===1?'prima':'seconda'}</span>`:pross?`si mostra al <b>${pross}</b>`:'ultima apparizione fatta',s.last?`visto alla <b>${s.last.pos+1}</b> (round ${s.last.round})`:'mai visto'];
 const posti=HUD.posti(s,i=>({c:i?FAC[(i-1)%5]:'#4a3f66',punti:`<img class="fvo" src="${fImg(i)}" alt="">`,ultima:i?null:s.trail.length?'ha usato '+FTU[s.trail[s.trail.length-1]]:'',
  ris:['taxi','bus','metro',...(i?[]:['black'])].map(k=>[fBig(k,12),s.tk[i][k],FTK[k]]).concat(i?[]:[['<span class="fdp">2×</span>',s.tk[0].dbl,'doppie mosse']])}));
 const cosa=sel!=null?(opz.length>1?`Casella ${sel+1}: con quale biglietto?`:`Casella ${sel+1}, ${FTV[opz[0]]}`):cur===0?'Scegli dove nasconderti, tra le fermate accese':'Scegli una fermata accesa: raggiungi il Fantasma';
 const stato=cover?HUD.riga('Passa il telefono a '+esc(s.names[cur]),cur===0?'Il Fantasma si nasconde: nessun altro guardi':'&nbsp;',1):HUD.stato(s,'',mine?cosa:null);
 let az='';if(cover)az=`<button class="b play" data-conferma data-a="reveal">Sono ${esc(s.names[cur])}</button>`;
 else if(mine)az=confermaH({si:['ftk',opz[0]||'',sel!=null?'Vai '+FTV[opz[0]]:cur===0&&s.tk[0].dbl>0&&!s.dbl?'Scegli':'Scegli una fermata'],no:sel!=null?['fcancel']:null,spento:sel==null})
  +(sel==null&&cur===0&&!s.dbl&&s.tk[0].dbl>0&&s.round<F.ROUNDS-1?`<button class="b" data-a="fdouble">Doppia mossa (${s.tk[0].dbl})</button>`:'');
 az=`<button class="b fzt" data-a="fzoom" data-v="cambia" aria-label="Ingrandisci o mostra tutta la mappa">Zoom</button>`+(az||'<span></span>');
 const scappa=s.over&&s.over.winners.includes(0),fine=s.over&&!ui.anim?`<div class="modal late" style="--late:${(.6*SP).toFixed(2)}s"><div class="box endbox win">${fManif(!scappa,'era alla '+(s.pos[0]+1))}<h2>${scappa?'Il Fantasma sfugge alla caccia!':'I detective hanno preso il Fantasma!'}</h2><p class="muted">Round ${s.round} di ${F.ROUNDS}</p><div class="col"><button class="b play" data-a="rematch">Rivincita</button><button class="b disc" data-a="tolobby">Torna alla stanza</button></div></div></div>`:'';
 const mappa=fantasmaMapH(s,{mossa,sel,io:cur,vede:!!s.over&&!ui.anim||viewer()===0});FMAP.dopo();if(mine&&ui.fin!==key){ui.fin=key;queueMicrotask(()=>fantasmaSegui(s,Object.keys(mossa).map(Number)))}
 return HUD.html({titolo:GN('fantasma'),fatti,posti,tavolo:`<div class="fmw" data-f="${ui.fforma}">${mappa}${cover?'':fantasmaFumettoH(s,mossa,sel)}</div>`,scheda:fantasmaBinarioH(s)+fleg(),stato,azioni:az,fine})}
/* sul telefono, quando tocca a me, la mappa si stringe sulla mia pedina e sulle fermate che posso raggiungere (finché non si preferisce vederla tutta) */
function fantasmaSegui(s,l){if(ui.fforma!=='v'||ui.fintera||ui.tv||!l.length)return;FMAP.verso(FMAP.inquadra([s.pos[s.cur],...l]),520)}
function fantasmaClick(a,v){const s=G;
 if(a==='fzoom'){const J=FMAP.memo.J,q=FMAP.pi(J,fantasmaIo(s)),me={z:Math.max(2.2,ui.fv.z),x:q[0]/J.W,y:q[1]/J.H};if(v==='cambia')v=ui.fv.z>1.05?'tutta':'me';
  if(v==='tutta'||v==='me'){ui.fintera=v==='tutta';FMAP.verso(v==='me'?me:{z:1,x:.5,y:.5});return}return FMAP.zoom(ui.fv.z*(+v>0?1.5:1/1.5))}
 if(a==='fnodo'){ui.fnod=ui.fnod===+v?null:+v;ui.fsel=null;return render()}
 if(a==='fcancel'){ui.fsel=null;return render()}
 if(!myTurn())return;
 if(a==='fmove'){ui.fsel=+v;ui.fnod=null;Snd.play('sel');return render()}
 if(a==='ftk'){const to=ui.fsel;if(to==null||!v)return;ui.fsel=null;return dispatch({t:'move',to,tk:v})}
 if(a==='fdouble')return dispatch({t:'double'})}

/* ---- Animazioni ---- */
const fLis=t=>t<.5?2*t*t:1-2*(1-t)*(1-t),fSalto=t=>1+2.7*(t-1)**3+1.7*(t-1)**2;
/* posto di un giocatore nella colonna (telefono, computer, TV) */
const fDove=i=>[...document.querySelectorAll(`#av${i},.fav${i}`)].map(e=>e.getBoundingClientRect().width>0?e:e.closest('.h2-p')||e).find(e=>e.closest('#app')&&e.getBoundingClientRect().width>0);
/* la pedina sale sul mezzo, il mezzo corre lungo la strada, la pedina scende con un saltello. La metro va sottoterra: resta solo una luce che scorre */
async function fCorsa(p,da,a,t){const F=FANTASMA,J=FMAP.memo.J;if(!J||RM||SP<.05||!FMAP.box())return;
 const tipo=t!=='black'?t:[...F.TYPES,'ferry'].find(k=>F.adj[k][da].includes(a)),via=document.createElementNS('http://www.w3.org/2000/svg','path');via.setAttribute('d',FMAP.via(J,tipo,da,a));
 const L=via.getTotalLength(),gira=da>a,TW=J.W+2*J.bx,TH=J.H+2*J.by,riga={taxi:0,bus:1,metro:2,ferry:3}[tipo],n=document.createElement('div'),A=FMAP.pi(J,da),B=FMAP.pi(J,a);
 n.className='fcorsa';n.innerHTML=`<div class="fpd" style="--pc:${p?FAC[(p-1)%5]:'#7a4fd0'}"><img src="${fImg(p)}" alt=""></div><i class="fmz"></i><u></u>`;const[om,mz,luce]=n.children;
 const punto=d=>{const q=via.getPointAtLength(gira?L-d:d);return[q.x,q.y]},metti=(e,x,y)=>{e.style.left=(x+J.bx)/TW*100+'%';e.style.top=(y+J.by)/TH*100+'%'};
 const tieni=()=>{const c=FMAP.cit();if(!c)return;if(n.parentNode!==c)c.appendChild(n);c.querySelectorAll(`[data-m="d${p}"]`).forEach(e=>{if(e.style.visibility!=='hidden')e.style.visibility='hidden'})};
 const verso=d=>{const u=punto(Math.max(0,d-4)),v=punto(Math.min(L,d+4)),g=Math.atan2(-(v[1]-u[1])/.83,v[0]-u[0]);mz.style.backgroundPosition=`${((Math.round(g/(Math.PI/8))+16)%16)/15*100}% ${riga/3*100}%`};
 /* la vista segue la corsa quando la mappa è ingrandita */
 const seg=(x,y)=>{const v=FMAP.fv();if(ui.tv||!v||v.z<1.05||FMAP.dita.size)return;v.x+=(x/J.W-v.x)*.12;v.y+=(y/J.H-v.y)*.12;FMAP.muovi(1)};
 const y0=A[1]-J.R*.6,yb=B[1]-J.R*.6,sotto=tipo==='metro';verso(0);tieni();metti(om,A[0],y0);metti(mz,...A);metti(luce,...A);mz.style.opacity=0;luce.style.opacity=0;
 try{await FMAP.tempo(300,q=>{tieni();const e=fLis(q);mz.style.opacity=Math.min(1,q*2);mz.style.transform=`translate(-50%,-62%) scale(${fSalto(q)})`;metti(om,A[0],y0-Math.sin(q*Math.PI)*16+(A[1]-7-y0)*e);om.style.transform=`translate(-50%,-94%) scale(${1-.36*e})`;seg(...A)});
  Snd.play(tipo==='ferry'?'whoosh':'deal');
  await FMAP.tempo(Math.max(520,Math.min(1150,300+L*3.4)),q=>{tieni();const d=L*fLis(q),[x,y]=punto(d);verso(d);const giu=sotto?Math.max(0,Math.min(1,Math.min(q/.2,(1-q)/.2))):0,sb=sotto?0:Math.sin(d*.45)*.5;
   metti(mz,x,y);metti(om,x,y-7+sb);metti(luce,x,y);for(const e of[mz,om]){e.style.opacity=1-giu}mz.style.transform=`translate(-50%,-62%) translateY(${giu*24}%) scale(${1-.45*giu})`;om.style.transform=`translate(-50%,-94%) translateY(${giu*30}%) scale(${.64-.3*giu})`;luce.style.opacity=giu;seg(x,y)});
  await FMAP.tempo(260,q=>{tieni();const e=fLis(q);mz.style.opacity=1-q;metti(om,B[0],B[1]-7-Math.sin(q*Math.PI)*14+(yb-B[1]+7)*e);om.style.transform=`translate(-50%,-94%) scale(${.64+.36*e})`;seg(...B)});
 }finally{n.remove();const c=FMAP.cit();if(c)c.querySelectorAll(`[data-m="d${p}"]`).forEach(e=>{e.style.visibility='';if(!RM&&e.animate)e.animate([{transform:'translate(-50%,-94%) scale(1.12,.86)'},{transform:'translate(-50%,-94%) scale(.95,1.07)',offset:.5},{transform:'translate(-50%,-94%)'}],{duration:240*SP})})}}
/* un biglietto passa da una mano all'altra; giro: parte coperto e si volta (la mossa del ricercato) */
async function fBiglietto(t,da,a,{giro=0,dur=620}={}){if(RM||SP<.05||!da||!a)return;const p=da.getBoundingClientRect(),q=a.getBoundingClientRect(),w=ui.tv?150:92,n=document.createElement('div');n.className='fvolo';n.style.width=w+'px';
 n.innerHTML=`<div>${fTik(t)}${giro?'<span class="ftik retro">'+fIc('black',30)+'</span>':''}</div>`;$('#fx').appendChild(n);const x0=p.left+p.width/2,y0=p.top+p.height/2,x1=q.left+q.width/2,y1=q.top+q.height/2,c=n.firstElementChild,xm=(x0+x1)/2,ym=Math.min(y0,y1)-(ui.tv?90:46),fin=Math.max(.2,Math.min(.5,q.width/w));
 try{await FMAP.tempo(dur,k=>{const e=fLis(k),x=(1-e)*(1-e)*x0+2*e*(1-e)*xm+e*e*x1,y=(1-e)*(1-e)*y0+2*e*(1-e)*ym+e*e*y1,z=k<.45?.5+k/.45*.6:1.1-(k-.45)/.55*(1.1-fin);n.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%) scale(${z})`;c.style.transform=giro?`rotateY(${180*(1-Math.max(0,Math.min(1,(k-.2)/.4)))}deg)`:`rotate(${Math.sin(k*Math.PI)*-9}deg)`})}finally{n.remove()}}
/* il faro: la città si spegne, un cerchio di luce la cerca e si ferma sulla casella. I primi giri sono uguali per ogni round: non dicono niente in anticipo */
async function fFaro(casella,{testo='',via=false,timbro='',tieni=750}={}){const J=FMAP.memo.J;if(!J||RM||SP<.05||!FMAP.box())return;if(!ui.tv&&ui.fv&&ui.fv.z>1.05)await FMAP.verso({z:1,x:.5,y:.5},300);
 const e0=FMAP.box(),W0=e0.clientWidth,H0=e0.clientHeight,[tx,ty,V]=FMAP.pix(e0,casella),r=Math.max(46,J.R*3.4*V.k),P=[[W0*.12,-r],[W0*.8,H0*.2],[W0*.2,H0*.52],[W0*.78,H0*.82],[tx,ty]],bu=()=>document.querySelector('#app .fbuio');
 const metti=(x,y,q,o)=>{const b=bu();if(!b)return;b.style.cssText=`opacity:${o};--fx:${x}px;--fy:${y}px;--fr:${q}px`};let n=null;
 try{Snd.play('whoosh');await FMAP.tempo(260,k=>metti(...P[0],r*1.25,k));
  await FMAP.tempo(1500,k=>{const u=Math.min(3.9999,(1-(1-k)**1.7)*4),i=Math.floor(u),t=u-i,a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(4,i+2)],f=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t**3);metti(f(0),f(1),r*(1.25-.25*k),1)});
  Snd.play('redeem');if(FMAP.velo){FMAP.velo=null;render.ora()}n=document.createElement('div');n.className='fappare';n.innerHTML=`<img src="${fImg(0)}" alt="">${testo?`<span>${testo}</span>`:''}${timbro?`<b class="${via?'via':''}">${timbro}</b>`:''}`;n.style.cssText=`left:${Math.max(70,Math.min(W0-70,tx))}px;top:${Math.max(r*1.7,ty)}px;--r:${r}px`;
  const fig=n.firstElementChild,tim=n.querySelector('b'),app=()=>{const e=FMAP.box();if(e&&n.parentNode!==e)e.appendChild(n)};
  await FMAP.tempo(380,k=>{app();metti(tx,ty,r,1);fig.style.transform=`translate(-50%,-92%) scale(${Math.max(0,fSalto(k))})`;if(tim)tim.style.opacity=0});
  if(timbro){Snd.play(via?'lose':'atk');await FMAP.tempo(260,k=>{app();metti(tx,ty,r,1);tim.style.opacity=k;tim.style.transform=`translate(-50%,-50%) rotate(-9deg) scale(${2.6-1.6*k})`})}
  await FMAP.tempo(tieni,()=>{app();metti(tx,ty,r,1)});
  if(via)await FMAP.tempo(620,k=>{app();metti(tx+k*k*W0*.5,ty-k*r*.4,r,1-k*.4);fig.style.transform=`translate(-50%,-92%) translate(${k*k*W0*.5}px,${-k*r*.4}px) scale(${1-.5*k})`;fig.style.opacity=1-k});
  await FMAP.tempo(300,k=>{app();metti(tx,ty,r*(1+k*6),(via?.6:1)*(1-k));n.style.opacity=1-k})
 }finally{if(n)n.remove();const b=bu();if(b)b.style.cssText=''}}
const FAFX={async pre(prev,ns){FMAP.svelto=0;FMAP.velo=ns.ev.some(e=>e.t==='reveal'||e.t==='over')?{last:prev.last,log:prev.log,over:null}:null;return{}},async run(prev,ns){const vede=!ui.tv&&viewer()===0;for(const e of ns.ev){
  if(e.t==='ghost'){/* agli altri solo il biglietto; il ricercato, sul suo schermo, vede anche la propria corsa */
   const slot=()=>document.querySelector('#app .ftr i:last-of-type'),s=slot();if(s)s.style.opacity=0;Snd.play('deal');
   await fBiglietto(e.tk,fDove(0),s,{giro:1,dur:900});const f=slot();if(f){f.style.opacity='';if(!RM&&f.animate)f.animate([{transform:'scale(1.35)'},{transform:'scale(.94)',offset:.6},{transform:'none'}],{duration:260*SP})}Snd.play('sel');
   if(vede&&!ns.over)await fCorsa(0,prev.pos[0],ns.pos[0],e.tk)}
  else if(e.t==='det'){await fCorsa(e.p,prev.pos[e.p],e.to,e.tk);const v=fBiglietto(e.tk,fDove(e.p),fDove(0),{dur:480});if(ns.over)await v}
  else if(e.t==='reveal')await fFaro(e.pos,{testo:'alla '+(e.pos+1)});
  else if(e.t==='double'){Snd.play('dice');const a=fDove(0),r=a&&a.getBoundingClientRect(),b=FMAP.box();if(b&&r&&!RM&&SP>=.05){const n=document.createElement('div');n.className='fdoppia';n.innerHTML=`<span class="ftik t-dbl"><b>2×</b><b>Doppia mossa</b></span>`;$('#fx').appendChild(n);const q=b.getBoundingClientRect(),X=q.left+q.width/2,Y=q.top+q.height/2;
    try{await FMAP.tempo(900,k=>{const m=Math.min(1,k/.35),g=fLis(m);n.style.transform=`translate(${r.left+(X-r.left)*g}px,${r.top+(Y-r.top)*g}px) translate(-50%,-50%) rotateY(${360*g}deg) scale(${.3+.9*g})`;n.style.opacity=k>.8?(1-k)*5:1})}finally{n.remove()}}}
  else if(e.t==='over')await fFaro(ns.pos[0],{timbro:e.ghost?'Sfuggito':'Preso',via:e.ghost,tieni:900})}
  FMAP.velo=null;endFx(ns)}};
