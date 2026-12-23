/* ================= I COLONI: IL DUELLO – mosse animate =================
   Durante l'animazione il tavolo mostra ui.dqm.s, una copia dello stato di prima che si aggiorna un passo alla volta (dadi, merci, carte, segni);
   alla fine si torna allo stato vero. Vale per le mie mosse, per l'avversario, per il bot e sulla TV. I pezzi volano con volaPezzi (06-effetti.js).
   Dell'avversario si vede solo ciò che è pubblico: le carte pescate o rubate volano coperte. */
const CDMOSSE={segna:e=>e.t==='build'?mCd(e):e.t==='card'?(e.side?mCd(e):mAv(e.p)):e.t==='prod'?mS('cd'+e.p+':'+e.ref):e.t==='trade'?mS('cd'+e.p+':'+e.to):e.t==='steal'?mS('cd'+e.from+':'+e.ref):e.t==='raid'?mAv(e.p):null};
const DQGIRO=[[0,0],[0,-90],[0,180],[0,90],[-90,0],[90,0]];
const dqQ=k=>[...document.querySelectorAll(`#app [data-m="${k}"]`)].find(e=>e.getBoundingClientRect().width>0)||null;
const dqReg=(i,ref)=>dqQ('cd'+i+':'+ref);
/* il posto di un giocatore: la targa accanto al suo principato, o sul telefono il suo posto in alto */
const dqAv=i=>document.querySelector(`#app .dq-targa[data-p="${i}"]`)||document.querySelector(mAv(i));
const dqRid=()=>{render.ora();dqDopo()};
const dqCopia=x=>JSON.parse(JSON.stringify(x));
/* se il pezzo è fuori dalla parte di principato che si vede, lo si porta in vista */
function dqInVista(el){const b=el&&el.closest('.dq-scorri');if(!b||b.scrollWidth<=b.clientWidth+1)return;const r=b.getBoundingClientRect(),q=el.getBoundingClientRect();if(q.left<r.left||q.right>r.right){b.scrollLeft+=q.left+q.width/2-r.left-r.width/2;if(ui.dqx)ui.dqx[b.dataset.p]=b.scrollLeft}}
const dqAnima=(el,k,o)=>el&&el.animate&&!RM?el.animate(k,{easing:'cubic-bezier(.3,.7,.3,1)',...o,duration:o.duration*SP,delay:(o.delay||0)*SP}).finished.catch(()=>0):Promise.resolve();
/* differenze di merci tra ciò che si vede e lo stato d'arrivo; sh = di quanto si spostano i posti se nasce una colonia a sinistra */
function dqDiff(V,ns,i,sh=0){const giu=[],su=[];CDUEL.regs(V.p[i]).forEach(([ref,r])=>{const n=CDUEL.R(ns.p[i],ref[0]+(+ref.slice(1)+sh));if(!n)return;if(n.r<r.r)giu.push({ref,n:r.r-n.r,t:r.t,r:n.r});else if(n.r>r.r)su.push({ref,n:n.r-r.r,t:r.t,r:n.r})});return{giu,su}}
/* le merci lasciano le regioni e volano dove servono */
async function dqPaga(V,i,giu,a,o={}){if(!giu.length)return;const voli=[];let j=0;const T=typeof a==='string'?document.querySelector(a):a;if(!T)return;
 for(const g of giu){const reg=dqReg(i,g.ref);if(!reg)continue;const on=[...reg.querySelectorAll('.dqp i.on')];for(let k=0;k<g.n;k++){const da=on[on.length-1-k]||reg;voli.push(volaPezzi({html:`<span class="dq-vg">${dqImg('g_'+g.t)}</span>`,da},T,{dur:440+60*j,arco:38+6*(j%4),scale:.75,...o}));j++}CDUEL.R(V.p[i],g.ref).r=g.r}
 Snd.play('coin');dqRid();await Promise.all(voli)}
/* le regioni si accendono e le merci crescono fino al loro posto */
async function dqCresci(V,l){l=l.filter(x=>x);if(!l.length)return;const era=l.map(x=>CDUEL.R(V.p[x.i],x.ref).r);l.forEach(x=>{CDUEL.R(V.p[x.i],x.ref).r=x.r});dqRid();Snd.play('redeem');if(l[0])dqInVista(dqReg(l[0].i,l[0].ref));
 await Promise.all(l.map((x,j)=>{const reg=dqReg(x.i,x.ref);if(!reg)return 0;reg.classList.add('lampo');const n=[...reg.querySelectorAll('.dqp i.on')].slice(era[j]),R=reg.getBoundingClientRect();
  return Promise.all([dqAnima(reg,[{filter:'brightness(1)'},{filter:'brightness(1.45)'},{filter:'brightness(1)'}],{duration:640}),...n.map((g,k)=>{const q=g.getBoundingClientRect(),dx=R.left+R.width/2-q.left-q.width/2,dy=R.top+R.height*.36-q.top-q.height/2;
   return dqAnima(g,[{transform:`translate(${dx}px,${dy}px) scale(.1)`,opacity:0},{transform:`translate(${dx}px,${dy-6}px) scale(2.1)`,opacity:1,offset:.45},{transform:`translate(${dx*.3}px,${dy*.2}px) scale(1.5)`,offset:.72},{transform:'translate(0,2px) scale(1.15,.82)',offset:.88},{transform:'none'}],{duration:660,delay:k*140,fill:'backwards'})})])}));
 document.querySelectorAll('.dqr.lampo').forEach(e=>e.classList.remove('lampo'))}
/* polvere e colpo quando un pezzo tocca il tavolo */
function dqPolvere(el){if(!el||RM||SP<.1)return;const r=el.getBoundingClientRect(),w=document.createElement('div');w.className='dq-polvere';w.setAttribute('aria-hidden','true');w.style.cssText=`left:${r.left+r.width/2}px;top:${r.bottom-r.height*.12}px;--w:${r.width*.62}px`;
 w.innerHTML=Array.from({length:12},(_,i)=>`<i style="--a:${i/11*2-1};--t:${(i*37)%90}ms;--s:${.7+(i*29%50)/70}"></i>`).join('');$('#fx').appendChild(w);setTimeout(()=>w.remove(),900)}
/* atterra e la costruzione si alza */
function dqAlza(el){if(!el)return Promise.resolve();dqInVista(el);dqPolvere(el);const im=el.querySelector('.dq-sc');
 return Promise.all([dqAnima(el,[{transform:'scale(1.16)'},{transform:'scale(1.06,.9)',offset:.35},{transform:'scale(.98,1.05)',offset:.65},{transform:'none'}],{duration:380}),dqAnima(im,[{transform:'translateY(45%) scale(1.05,.35)',filter:'brightness(1.6)'},{transform:'translateY(-4%) scale(.98,1.1)',offset:.65},{transform:'none',filter:'none'}],{duration:460})])}
/* una carta vola: dalla mano, o dal posto di chi la gioca passando grande in mezzo al tavolo perché si legga */
const dqPausa=ms=>W(ms);
async function dqVolaCarta(id,da,a,mostra){const r=da&&da.width?da:null,T=typeof a==='string'?document.querySelector(a):a,Z=document.querySelector('#app .dqt');if(RM||SP<.02||!Z)return;
 const z=Z.getBoundingClientRect(),W=Math.min(230,z.width*.5),H=W*1.42,c=document.createElement('div');c.className='dq-volo';c.innerHTML=cduCardH(id,'','tabindex="-1"');c.style.cssText=`width:${W}px;height:${H}px`;$('#fx').appendChild(c);
 const at=(x,y,s,g=0)=>`translate(${x-W/2}px,${y-H/2}px) scale(${s}) rotate(${g}deg)`,cx=z.left+z.width/2,cy=Math.max(H/2+8,z.top+z.height/2),t=T?T.getBoundingClientRect():null,p0=r?at(r.left+r.width/2,r.top+r.height/2,r.width/W):at(cx,z.top,.2),m=at(cx,cy,1),fine=t?at(t.left+t.width/2,t.top+t.height/2,t.width/W):at(cx,cy-30,.7);
 try{if(mostra){await dqAnima(c,[{transform:p0,opacity:.4},{transform:m,opacity:1}],{duration:380,fill:'forwards'});c.style.transform=m;await dqPausa(mostra);await dqAnima(c,[{transform:m},{transform:fine,opacity:t?1:0}],{duration:360,fill:'forwards',easing:'cubic-bezier(.5,0,.8,.6)'})}
  else await dqAnima(c,[{transform:p0},{transform:t?at((r?r.left:cx)*.4+t.left*.6,Math.min(r?r.top:cy,t.top)-20,Math.min(.8,t.width/W*1.7),-4):m,offset:.55},{transform:fine}],{duration:520,fill:'forwards'})}finally{c.remove()}}
/* cartello: immagine, titolo e che cosa succede */
async function dqAvviso(img,tit,txt,ms,cls=''){const Z=document.querySelector('#app .dqt');if(!Z||SP<.02)return;const z=Z.getBoundingClientRect(),w=document.createElement('div');w.className='dq-avviso '+cls;w.setAttribute('role','status');w.style.cssText=`left:${z.left}px;top:${z.top}px;width:${z.width}px;height:${z.height}px`;
 w.innerHTML=`<div>${dqImg(img)}<b>${esc(tit)}</b><p>${esc(txt)}</p></div>`;$('#fx').appendChild(w);const k=w.firstChild;try{await dqAnima(k,[{transform:'perspective(900px) rotateY(90deg) scale(.6)',opacity:0},{transform:'perspective(900px) rotateY(-8deg) scale(1.04)',opacity:1,offset:.7},{transform:'none'}],{duration:420});await W(ms);await dqAnima(k,[{transform:'none',opacity:1},{transform:'scale(.7)',opacity:0}],{duration:200,fill:'forwards'})}finally{w.remove()}}
/* I DADI: due cubi rotolano sul tavolo, si fermano, si legge che cosa è uscito e vanno al loro posto nella fila di mezzo */
async function dqTiro(e,sotto){const Z=document.querySelector('#app .dqt');if(!Z)return;const z=Z.getBoundingClientRect(),cu=Math.round(Math.max(54,Math.min(120,z.width*.2,z.height*.24))),w=document.createElement('div');w.className='dq-tiro';w.setAttribute('aria-hidden','true');
 w.style.cssText=`left:${z.left}px;top:${z.top}px;width:${z.width}px;height:${z.height}px;--cu:${cu}px`;
 const cubo=(f,q)=>`<span class="dq-cubo"><i class="dq-om"></i><span class="dq-cu" data-q="${q}">${f.map((h,i)=>`<i class="l${i}">${h}</i>`).join('')}</span></span>`;
 w.innerHTML=`<div class="dq-td">${cubo([1,2,3,4,5,6].map(n=>dqDado(n)),e.n-1)}${cubo([0,1,2,3,4,5].map(n=>dqDadoEv(n)),e.e)}</div><p><b>${e.n} · ${esc(CDUEL.EVN[e.e])}</b><span>${esc(sotto)}</span></p>`;$('#fx').appendChild(w);
 try{Snd.play('dice');await Promise.all([...w.querySelectorAll('.dq-cu')].map((c,i)=>{const[x,y]=DQGIRO[+c.dataset.q],I='rotateX(-24deg) rotateY(22deg) ',f=I+`rotateX(${x}deg) rotateY(${y}deg)`,g=i?-1:1,k=z.width*(i?.42:-.42);c.style.transform=f;dqAnima(c.previousSibling,[{transform:`translateX(${k}px) scale(.4)`,opacity:0},{transform:`translateX(${k*.2}px) scale(1.1)`,opacity:.8,offset:.55},{transform:'none',opacity:1}],{duration:820+i*110});
   return dqAnima(c,[{transform:`translate3d(${k}px,-${cu*1.7}px,0) ${I}rotateX(${x+g*700}deg) rotateY(${y-g*560}deg)`},{transform:`translate3d(${k*.45}px,${cu*.1}px,0) ${I}rotateX(${x+g*330}deg) rotateY(${y-g*250}deg)`,offset:.4,easing:'ease-out'},{transform:`translate3d(${k*.2}px,-${cu*.5}px,0) ${I}rotateX(${x+g*180}deg) rotateY(${y-g*140}deg)`,offset:.58,easing:'ease-in'},{transform:`translate3d(${k*.05}px,${cu*.04}px,0) ${I}rotateX(${x+g*40}deg) rotateY(${y-g*22}deg)`,offset:.82},{transform:'translate3d(0,0,0) '+f}],{duration:820+i*110,easing:'linear'})}));
  w.classList.add('fermi');Snd.play('impact');await W(850)}finally{w.dataset.via='1'}
 return w}
async function dqPosa(w){if(!w)return;const D=document.querySelectorAll('#app .dq-dadi .dq-f'),c=[...w.querySelectorAll('.dq-cubo')];w.classList.add('via');await Promise.all(c.map((x,i)=>{const t=D[i]&&D[i].getBoundingClientRect(),r=x.getBoundingClientRect();return t&&dqAnima(x,[{transform:'none'},{transform:`translate(${t.left+t.width/2-r.left-r.width/2}px,${t.top+t.height/2-r.top-r.height/2}px) scale(${t.width/r.width})`}],{duration:260,fill:'forwards'})}));w.remove()}
/* i banditi attraversano il principato e portano via lana e oro */
async function dqBanditi(V,i){const Z=document.querySelector(`#app .dqside[data-chi="${i}"] .dqb`)||document.querySelector('#app .dqmini')||document.querySelector('#app .dqt'),P=V.p[i],sf=CDUEL.safe(P),giu=CDUEL.regs(P).filter(([ref,r])=>(r.t==='N'||r.t==='O')&&!sf.has(ref)&&r.r).map(([ref,r])=>({ref,n:r.r,t:r.t,r:0}));if(!Z)return;
 Snd.play('alarm');const z=Z.getBoundingClientRect(),h=Math.max(110,Math.min(240,z.height*.6)),b=document.createElement('div');b.className='dq-bandito';b.innerHTML=dqImg('bandito');b.style.cssText=`width:${h}px;height:${h}px;top:${z.top+z.height/2-h/2}px;left:0`;$('#fx').appendChild(b);
 const x0=Math.max(-h,z.left-h),x1=z.left+z.width/2-h/2,x2=Math.min(innerWidth,z.right),passo=(a,c,n)=>Array.from({length:n+1},(_,k)=>({transform:`translate(${a+(c-a)*k/n}px,${k%2?-14:0}px) rotate(${k%2?5:-5}deg)`}));
 try{await dqAnima(b,passo(x0,x1,4),{duration:620,fill:'forwards',easing:'linear'});if(!RM)b.style.transform=`translate(${x1}px,0)`;if(giu.length)await dqPaga(V,i,giu,b,{scale:.4});else await W(250);await dqAnima(b,passo(x1,x2,4),{duration:460,fill:'forwards',easing:'linear'})}finally{b.remove()}}
/* il segno passa di mano */
async function dqSegno(V,e){const q=`#app .dq-segno.k-${e.k}`,a=document.querySelector(q),era=a&&a.getBoundingClientRect(),T=e.k==='eroe'?['Segno del comando','forza']:['Segno del commercio','commercio'];Snd.play('gold');
 await dqAvviso('s_'+e.k,T[0],e.p==null?'Nessuno ha abbastanza '+T[1]+': torna in mezzo.':V.names[e.p]+' ha più '+T[1]+': 1 punto in più.',900,'segno');V.tok[e.k]=e.p;dqRid();const b=document.querySelector(q);
 if(b&&era){const r=b.getBoundingClientRect(),dx=era.left-r.left,dy=era.top-r.top;await dqAnima(b,[{transform:`translate(${dx}px,${dy}px)`},{transform:`translate(${dx/2}px,${dy/2}px) scale(1.7) rotate(-12deg)`,offset:.45},{transform:'scale(1.12)',offset:.85},{transform:'none'}],{duration:620})}}
async function dqCartaGiocata(prev,ns,V,e,own,cx){const i=e.p,cd=CDUEL.CARDS[e.id],{giu,su}=dqDiff(V,ns,i),av=()=>{const a=dqAv(i);return a&&a.getBoundingClientRect()};
 if(e.side){const k='cd'+i+':'+e.col+e.side+e.k;dqInVista(dqQ(k));await dqPaga(V,i,giu,dqQ(k)||dqAv(i));V.hands=dqCopia(ns.hands);if(own)dqRid();let t=dqQ(k)||dqQ('cd'+i+':c'+e.col);await dqVolaCarta(e.id,own?cx.da:av(),t,own?0:850);
  V.p[i].cols[e.col][e.side][e.k]=e.id;dqRid();Snd.play(cd.k==='eroe'?'shield':'build');return dqAlza(dqQ(k))}
 V.hands=dqCopia(ns.hands);dqRid();Snd.play('whoosh');const vola=dqVolaCarta(e.id,own?cx.da:av(),null,own?500:950);
 if(e.id==='trasloco'){await vola;const A=CDUEL.regs(V.p[i]).filter(([ref,r])=>{const n=CDUEL.R(ns.p[i],ref);return n.t!==r.t||n.n!==r.n}).map(x=>x[0]);if(A.length===2){const el=A.map(r=>dqReg(i,r)),p=Promise.all([volaPezzi(el[0],el[1],{dur:620,arco:60}),volaPezzi(el[1],el[0],{dur:620,arco:-60})]);el.forEach(x=>{if(x)x.style.opacity=.15});await p}V.p[i]=dqCopia(ns.p[i]);dqRid();Snd.play('impact');return Promise.all(A.map(r=>dqAlza(dqReg(i,r))))}
 await vola;if(giu.length)await dqPaga(V,i,giu,su.length&&dqReg(i,su[0].ref)||'#app .dq-mezzo');await dqCresci(V,su.map(x=>({i,...x})))}
async function dqCostruisci(ns,V,e){const i=e.p,sin=e.w==='colonia'&&e.col===0,{giu}=dqDiff(V,ns,i,sin?1:0),k='cd'+i+':'+(e.w==='citta'?'c'+e.col:e.w==='strada'?e.side:sin?'L':'R');dqInVista(dqQ(k));await dqPaga(V,i,giu,dqQ(k)||dqAv(i));V.p[i]=dqCopia(ns.p[i]);V.hands[i]=dqCopia(ns.hands[i]);V.regs=ns.regs;
 if(sin&&ui.dqx)ui.dqx[i]=0;else if(e.w==='colonia'&&ui.dqx)ui.dqx[i]=1e4;dqRid();Snd.play('build');const el=dqQ('cd'+i+':'+(e.w==='strada'?e.side:'c'+e.col));
 if(e.w==='colonia'){const j=sin?0:V.p[i].rt.length-1,n=['t','b'].map(s=>dqReg(i,s+j));n.forEach(x=>{if(x&&!RM)x.style.opacity=0});await dqAlza(el);Snd.play('deal');
  return Promise.all(n.map((x,q)=>{if(!x)return 0;x.style.opacity='';return dqAnima(x,[{transform:`perspective(600px) translateY(${q?-40:40}px) rotateY(90deg)`,opacity:0},{transform:'perspective(600px) rotateY(-10deg) scale(1.08)',opacity:1,offset:.7},{transform:'none'}],{duration:480,delay:q*160,fill:'backwards'})}))}
 if(e.w==='citta'){dqAnima(el,[{boxShadow:'0 0 0 0 #ffe27a'},{boxShadow:'0 0 34px 16px #ffe27a',offset:.4},{boxShadow:'0 0 0 0 #ffe27a00'}],{duration:900})}
 return dqAlza(el)}
async function dqTiroIntero(ns,V,e,evs){const r=evs.filter(x=>x.t==='raid'),w=await dqTiro(e,e.e===0&&!r.length?'Nessuno ha più di 7 risorse: i banditi se ne vanno.':DQEV[e.e]);V.dice=ui.dqu={n:e.n,e:e.e};V.hands=e.id?V.hands:dqCopia(ns.hands);dqRid();await dqPosa(w);
 for(const x of r)await dqBanditi(V,x.p);
 /* prima la produzione del dado, poi (se c'è) quella dell'annata d'oro, dopo la sua carta */
 const iE=evs.findIndex(x=>x.t==='event'),prod=l=>{const m=new Map();l.filter(x=>x.t==='prod').forEach(x=>m.set(x.p+x.ref,x));return[...m.values()]},cresci=(l,ultimo)=>dqCresci(V,prod(l).map(x=>{const a=CDUEL.R(V.p[x.p],x.ref),b=CDUEL.R(ns.p[x.p],x.ref);return a&&b&&b.r>a.r?{i:x.p,ref:x.ref,r:ultimo||!prod(evs.slice(iE)).some(y=>y.p===x.p&&y.ref===x.ref)?b.r:Math.min(b.r,a.r+1)}:null}));
 await cresci(iE<0?evs:evs.slice(0,iE),iE<0);
 for(const x of evs.filter(q=>q.t==='event')){V.nev=x.c==='solstizio'?V.nev:x.c;V.evs=ns.evs;Snd.play('turn');const m=x.c==='annata'&&(ns.log.slice().reverse().find(l=>/si tira \d/.test(l))||'').match(/si tira (\d)/);await dqAvviso('e_'+x.c,CDUEL.EVNAME[x.c],m?'Si tira di nuovo: esce '+m[1]+'.':CDUEL.EVDESC[x.c],1500);dqRid();
  if(x.c==='discordia'){const f=[0,1].map(i=>CDUEL.pts(ns,i,'fr')),v=f[0]>f[1]?0:1;if(f[0]!==f[1])await volaPezzi({html:`<span class="dq-vd">${dqImg('dorso')}</span>`,da:dqAv(1-v)},dqAv(v),{dur:620})}}
 if(iE>=0)await cresci(evs.slice(iE),true);
 for(const i of[0,1])await dqCresci(V,dqDiff(V,ns,i).su.map(x=>({i,...x})))}
const CDFX={async pre(prev,ns,own){document.querySelectorAll('.dq-tiro,.dq-avviso,.dq-volo,.dq-bandito').forEach(e=>e.remove());const V=dqCopia(prev);V.over=null;V.cur=prev.cur;V.log=ns.ev.some(e=>e.t==='roll')?[...prev.log,prev.names[prev.turn]+' tira i dadi…']:ns.log;ui.dqm={gid:ns.gid,evn:ns.evn,s:V};
  const c=own&&document.querySelector('#app .dqhand .dqc.sel'),r=c&&c.getBoundingClientRect();return{da:r&&{left:r.left,top:r.top,width:r.width,height:r.height}}},
 async run(prev,ns,own,cx){const V=ui.dqm&&ui.dqm.s,ev=ns.ev;
  try{if(V&&SP>=.02)for(let k=0;k<ev.length;k++){const e=ev[k];
   if(e.t==='roll'){await dqTiroIntero(ns,V,e,ev.slice(k+1).filter(x=>x.t==='raid'||x.t==='prod'||x.t==='event'));k=ev.length;break}
   if(e.t==='build')await dqCostruisci(ns,V,e);
   else if(e.t==='card')await dqCartaGiocata(prev,ns,V,e,own,cx||{});
   else if(e.t==='draw'){const m=document.querySelector(`#app .dqstack[data-v="${e.k}"]`),mio=own&&document.querySelector('#app .dqhand');Snd.play('draw');await volaPezzi({html:`<span class="dq-vd">${dqImg('dorso')}</span>`,da:m},mio||dqAv(e.p),{dur:own?340:480,arco:30});V.hands=dqCopia(ns.hands);V.stacks=ns.stacks;if(own){dqRid();const l=[...document.querySelectorAll('#app .dqhand .dqc')].pop();if(l)dqAnima(l,[{transform:'translateY(-30px) rotateY(90deg)'},{transform:'none'}],{duration:200})}}
   else if(e.t==='trade'){const{giu,su}=dqDiff(V,ns,e.p);await dqPaga(V,e.p,giu,dqReg(e.p,e.to)||dqAv(e.p));await dqCresci(V,su.map(x=>({i:e.p,...x})))}
   else if(e.t==='steal'){const a=dqDiff(V,ns,e.from).giu,b=dqDiff(V,ns,e.p).su;Snd.play('slash');await dqPaga(V,e.from,a,(b[0]&&dqReg(e.p,b[0].ref))||dqAv(e.p),{dur:760,arco:70});await dqCresci(V,b.map(x=>({i:e.p,...x})))}
   else if(e.t==='prod')await dqCresci(V,dqDiff(V,ns,e.p).su.map(x=>({i:e.p,...x})));
   else if(e.t==='tok')await dqSegno(V,e);
   else if(e.t==='end'){banner('VITTORIA',ns.names[e.win]+' ha '+ns.over.scores[e.win]+' punti');document.querySelectorAll(`#app .dqside[data-chi="${e.win}"] .dqs,#app .dqside[data-chi="${e.win}"] .dqx`).forEach((x,j)=>dqAnima(x,[{transform:'none'},{transform:'translateY(-14px) scale(1.08)',offset:.4},{transform:'none'}],{duration:520,delay:j*90}));Snd.play('win');await W(1300)}}}
  finally{ui.dqm=null;document.querySelectorAll('.dq-tiro,.dq-avviso,.dq-volo,.dq-bandito').forEach(e=>e.remove())}
  endFx(ns)}};
