/* ================= CACCIA AL FANTASMA (inseguimento a biglietti su mappa) =================
   La mappa riempie sempre il riquadro: le strade si allargano o si allungano con la sua forma (FMAP.proietta), così all'apertura si vedono
   tutti gli incroci sul telefono e sul computer. Si ingrandisce con le dita, la rotella o i pulsanti (ui.fv: ingrandimento e centro, 0–1).
   Un tocco su una casella accesa apre il fumetto con i mezzi (ui.fsel), su un'altra mostra i suoi collegamenti (ui.fnod). */
const FAC=['#e8453c','#2f9bd8','#f2b81c','#3aa05a','#e8782a'];
const FTK={taxi:'Taxi',bus:'Bus',metro:'Metro',black:'Nero'},FTC={taxi:'#d9b84a',bus:'#3aa05a',metro:'#d8342c',black:'#8a6fd0'};
const FTV={taxi:'in taxi',bus:'in bus',metro:'in metro',black:'con il nero'},FTU={taxi:'il taxi',bus:'il bus',metro:'la metro',black:'un biglietto nero'};
/* colori sulla mappa e sui biglietti: il nero qui è nero (FTC.black, viola, resta alla TV) */
const FMC={taxi:'#f4c21f',bus:'#1f8f4e',metro:'#d8342c',black:'#17141f'};
const FTI={taxi:'M10 2.5h4V6h1.5l3 5 2.5 1v5h-1.6a2.6 2.6 0 0 1-5.2 0H9.8a2.6 2.6 0 0 1-5.2 0H3v-5l1.5-1L6.5 6H10zM7.6 7.6L6 11h5V7.6zM12.6 7.6V11h4l-2-3.4z',
 bus:'M5 2h14l1 1v15h-1.4a2.5 2.5 0 0 1-5 0h-3.2a2.5 2.5 0 0 1-5 0H4V3zM6 4.5v3.6h3.4V4.5zM10.4 4.5v3.6h3.4V4.5zM14.8 4.5v3.6H18V4.5zM6 10.4V14h3.4v-3.6zM10.4 10.4V14h3.4v-3.6zM14.8 10.4V14H18v-3.6z',
 metro:'M7 2h10q3 0 3 4v11h-2l2 5h-2.4l-1.2-3H7.6l-1.2 3H4l2-5H4V6q0-4 3-4zM6.4 6v5h11.2V6zM6.6 13v2h2.6v-2zM14.8 13v2h2.6v-2z',
 black:'M1.5 7.5Q7 5 12 8q5-3 10.5-.5.5 9.5-5.5 9.5-3.5 0-5-3.5-1.5 3.5-5 3.5-6 0-5.5-9.5zM5 10.2q2.5 3.5 4.8 1.5-1.8-2.6-4.8-1.5zM19 10.2q-3-1.1-4.8 1.5 2.3 2 4.8-1.5z'};
const fIc=(k,n=16)=>`<svg class="fic" viewBox="0 0 24 24" width="${n}" height="${n}" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${FTI[k]}"/></svg>`;
const fBig=(k,n)=>`<span class="ftk t-${k}">${fIc(k,n)}</span>`;
const f1=n=>Math.round(n*10)/10;
/* monumenti di fantasia, disegnati nel riquadro 40×40 e messi in mezzo agli isolati [colonna, riga, disegno] */
const FMON=[
 [5,3,'<path d="M15 38V12l5-9 5 9v26z" fill="#b8935a"/><circle cx="20" cy="17" r="4" fill="#fff6dc"/><path d="M20 14.5V17l2 1" fill="none"/><path d="M15 24h10M15 30h10" fill="none"/>'],
 [1,2,'<path d="M6 38V24h28v14z" fill="#d9ceb4"/><path d="M11 24a9 10 0 0 1 18 0z" fill="#7d9aa8"/><path d="M20 14V7M12 38V28M20 38V28M28 38V28" fill="none"/>'],
 [5,6,'<circle cx="20" cy="18" r="14" fill="#e6efee" fill-opacity=".7"/><path d="M20 4v28M6 18h28M10 8l20 20M30 8L10 28M20 18l-8 20M20 18l8 20" fill="none"/>'],
 [0,5,'<path d="M4 38V20h32v18z" fill="#c98f6b"/><path d="M2 20L20 8l18 12z" fill="#8c4a36"/><path d="M10 38V26M16 38V26M24 38V26M30 38V26" fill="none"/>'],
 [2,6,'<path d="M8 38V16h6V10h4v6h4V10h4v6h6v22z" fill="#a9a390"/><path d="M17 38v-9q3-4 6 0v9" fill="#5b5346"/>']];
const FPARCO=[[2,3],[6,1],[0,1],[4,6],[1,6],[6,5]];
const FMAP={R:19,memo:{},da:null,dita:new Map(),mosso:0,
 /* posizione di un incrocio in unità di griglia: gli sfalsamenti del motore, un po' ridotti perché i cerchi non si tocchino mai */
 griglia(x,y){const F=FANTASMA;if(x<0||y<0||x>=F.W||y>=F.H)return[x,y];const p=F.pos(y*F.W+x);return[x+(p.x-x)*.66,y+(p.y-y)*.66]},
 /* asp = larghezza/altezza del riquadro → {W,H,sx,sy,p(x,y)} con le stesse proporzioni; il lato corto della maglia vale sempre 62 */
 proietta(asp){asp=Math.max(.5,Math.min(2.6,asp||1));const mx=27,su=50,giu=31,nx=FANTASMA.W-1+.33,ny=FANTASMA.H-1+.33;
  let sx=62,sy=((2*mx+nx*sx)/asp-su-giu)/ny;if(sy<62){sy=62;sx=(asp*(su+giu+ny*sy)-2*mx)/nx}
  return{W:2*mx+nx*sx,H:su+giu+ny*sy,sx,sy,p:(x,y)=>{const g=FMAP.griglia(x,y);return[f1(mx+(g[0]+.165)*sx),f1(su+(g[1]+.165)*sy)]}}},
 /* linea dolce che passa per i punti */
 curva(P){let d='M'+P[0];for(let i=0;i<P.length-1;i++){const a=P[i-1]||P[i],b=P[i],c=P[i+1],e=P[i+2]||c;
   d+=`C${f1(b[0]+(c[0]-a[0])/6)} ${f1(b[1]+(c[1]-a[1])/6)} ${f1(c[0]-(e[0]-b[0])/6)} ${f1(c[1]-(e[1]-b[1])/6)} ${c[0]} ${c[1]}`}return d},
 /* bus, metro e traghetti saltano incroci: la linea scorre di fianco a quelli dove non ferma (bus da un lato, metro dall'altro) */
 linea(J,i,j,lato){const W=FANTASMA.W,x=i%W,y=Math.floor(i/W),u=j%W,v=Math.floor(j/W),n=Math.max(Math.abs(u-x),Math.abs(v-y)),dx=(u-x)/n,dy=(v-y)/n,P=[];
  for(let k=0;k<=n;k++){const q=J.p(x+dx*k,y+dy*k),o=k&&k<n?lato*23:0;P.push([f1(q[0]+(dy?o:0)),f1(q[1]+(dx?o:0))])}return FMAP.curva(P)},
 /* tutto ciò che non cambia durante la partita: isolati, parchi, fiume, ponti, linee */
 fondo(asp){const key=asp.toFixed(2);if(FMAP.memo.key===key)return FMAP.memo;const J=FMAP.proietta(+key),F=FANTASMA,ton=['','','','',''],col=['#dcc9a0','#d3bb91','#e2d2ae','#cdb99a','#d8bfa0'];
  const h=(x,y,k)=>((x+3)*7919+(y+5)*104729+k*1299709)%97;let parchi='',strade='',L='';
  for(let y=-1;y<F.H;y++)for(let x=-1;x<F.W;x++){const a=J.p(x,y),b=J.p(x+1,y),c=J.p(x+1,y+1),d=J.p(x,y+1),
    q=(u,v)=>f1((a[0]*(1-u)+b[0]*u)*(1-v)+(d[0]*(1-u)+c[0]*u)*v)+' '+f1((a[1]*(1-u)+b[1]*u)*(1-v)+(d[1]*(1-u)+c[1]*u)*v),quad=(u,v,s,t)=>`M${q(u,v)}L${q(s,v)}L${q(s,t)}L${q(u,t)}z`;
   if(FPARCO.some(p=>p[0]===x&&p[1]===y)){parchi+=`<path d="${quad(.12,.12,.88,.88)}" fill="#a9bd7c" stroke="#8aa262" stroke-width="1.5"/>`;
    for(let k=0;k<7;k++){const[px,py]=q(.24+h(x,y,k)/97*.54,.24+h(y,x,k+9)/97*.54).split(' ');parchi+=`<circle cx="${px}" cy="${py}" r="${4+k%3}" fill="${k%2?'#7f9c56':'#90ab63'}"/>`}continue}
   const m=.36+h(x,y,1)/97*.28,n=.36+h(x,y,2)/97*.28;[[.12,.12,m-.02,n-.02],[m+.02,.12,.88,n-.02],[.12,n+.02,m-.02,.88],[m+.02,n+.02,.88,.88]].forEach((r,k)=>{ton[h(x,y,k+3)%5]+=quad(...r)})}
  const isolati=ton.map((d,k)=>`<path d="${d}" fill="${col[k]}"/>`).join('');
  const riva=[];for(let y=0;y<F.H;y++){const a=J.p(3,y),b=J.p(4,y);riva.push([f1((a[0]+b[0])/2),f1((a[1]+b[1])/2)])}
  const largo=f1(Math.min(J.sx*.42,58)),fd=FMAP.curva([[riva[0][0]+10,-20],...riva,[riva[F.H-1][0]-12,J.H+20]]);
  const fiume=`<path d="${fd}" stroke="#c9b083" stroke-width="${largo+7}"/><path d="${fd}" stroke="#7fb0c8" stroke-width="${largo}"/><path d="${fd}" stroke="#a9cfde" stroke-width="2" stroke-dasharray="14 22" transform="translate(-5 0)"/>`;
  const ponti=F.BR.map(y=>{const a=J.p(3,y),b=J.p(4,y),l=Math.hypot(b[0]-a[0],b[1]-a[1]),w=(largo+20)/l/2,t=k=>f1(a[0]+(b[0]-a[0])*k)+' '+f1(a[1]+(b[1]-a[1])*k),d=`M${t(.5-w)}L${t(.5+w)}`;
   return`<path d="${d}" stroke="#7a6a50" stroke-width="58"/><path d="${d}" stroke="#eadfc4" stroke-width="53"/>`}).join('');
  for(let i=0;i<F.N;i++)for(const j of F.adj.taxi[i])if(j>i)strade+=`M${J.p(i%F.W,Math.floor(i/F.W))}L${J.p(j%F.W,Math.floor(j/F.W))}`;
  const pezzo=(t,i,j,d)=>`<g class="fe e-${t}" data-e="${i} ${j}"><path d="${d}"/><path d="${d}"/></g>`;
  for(const[t,lato]of[['metro',-1],['bus',1]])for(let i=0;i<F.N;i++)for(const j of F.adj[t][i])if(j>i)L+=pezzo(t,i,j,FMAP.linea(J,i,j,lato));
  F.FERRY.forEach(f=>{const i=f[1]*F.W+f[0],j=f[3]*F.W+f[2];L+=pezzo('ferry',i,j,FMAP.linea(J,i,j,-1))});
  for(let i=0;i<F.N;i++)for(const j of F.adj.taxi[i])if(j>i)L+=pezzo('taxi',i,j,`M${J.p(i%F.W,Math.floor(i/F.W))}L${J.p(j%F.W,Math.floor(j/F.W))}`);
  const mon=FMON.map(([x,y,d])=>{const a=J.p(x,y),c=J.p(x+1,y+1),b=J.p(x+1,y),e=J.p(x,y+1),k=Math.min(1.5,J.sx/62);return`<g transform="translate(${f1((a[0]+b[0]+c[0]+e[0])/4-20*k)} ${f1((a[1]+b[1]+c[1]+e[1])/4-20*k)}) scale(${f1(k)})" stroke="#5d4a30" stroke-width="1.3">${d}</g>`}).join('');
  const barche=F.FERRY.map(f=>{const r=riva[f[1]];return`<g transform="translate(${r[0]} ${f1(r[1]-23)})"><path d="M-11 2H11L7 9H-7ZM-1-11V0H-9ZM1-9 8 0H1Z" fill="#17141f" stroke="#fff6dc" stroke-width="1.5" stroke-linejoin="round"/></g>`}).join('');
  const nome=riva[2],h0=`<rect x="-900" y="-900" width="3600" height="3600" fill="#f0e6cb"/>${isolati}${parchi}<path d="${strade}" stroke="#f0e6cb" stroke-width="11" fill="none"/>${mon}<g fill="none">${fiume}${ponti}</g><text class="ffi" transform="translate(${f1((nome[0]+riva[3][0])/2+5)} ${f1((nome[1]+riva[3][1])/2)}) rotate(-90)">FIUME</text>`;
  return FMAP.memo={key,J,terra:h0,linee:L,barche}},
 /* il pezzo di mappa che si vede: [x, y, larghezza, altezza]; il centro non esce mai dai bordi */
 vista(J){const v=ui.fv,m=.5/v.z;v.x=Math.max(m,Math.min(1-m,v.x));v.y=Math.max(m,Math.min(1-m,v.y));return[(v.x-m)*J.W,(v.y-m)*J.H,J.W/v.z,J.H/v.z]},
 box:()=>document.querySelector('#app .fmw'),
 /* dove sta il fumetto: sopra o sotto la casella, mai fuori dal riquadro */
 posto(J,i){const V=FMAP.vista(J),F=FANTASMA,q=J.p(i%F.W,Math.floor(i/F.W)),k=n=>Math.max(0,Math.min(100,n*100)),x=k((q[0]-V[0])/V[2]),y=k((q[1]-V[1])/V[3]),r=(FMAP.R+9)/V[3]*100,sotto=y<50;
  return`--x:${f1(x)}%;${sotto?`top:${f1(Math.min(72,y+r))}%`:`bottom:${f1(Math.min(72,100-y+r+(ui.fnod===i?6:0)))}%`}`},
 /* sposta la vista senza ridisegnare la pagina */
 muovi(){const e=FMAP.box();if(!e||!FMAP.memo.J)return;const J=FMAP.memo.J;e.firstElementChild.setAttribute('viewBox',FMAP.vista(J).map(f1).join(' '));const f=e.querySelector('.ffum');if(f)f.style.cssText=FMAP.posto(J,+f.dataset.n)},
 zoom(z,cx,cy){const e=FMAP.box(),v=ui.fv;if(!e)return;const r=e.getBoundingClientRect(),a=cx==null?.5:(cx-r.left)/r.width,b=cy==null?.5:(cy-r.top)/r.height,n=Math.max(1,Math.min(4,z));
  v.x+=(a-.5)*(1/v.z-1/n);v.y+=(b-.5)*(1/v.z-1/n);v.z=n;FMAP.muovi()},
 /* il riquadro ha cambiato forma: la città si ridisegna su misura */
 guarda:typeof ResizeObserver==='undefined'?null:new ResizeObserver(l=>{const r=l[l.length-1].contentRect;if(r.width<40||r.height<40)return;const a=r.width/r.height;if(Math.abs(a/(ui.fasp||9)-1)>.02){ui.fasp=a;render()}}),
 dopo(){queueMicrotask(()=>{const e=FMAP.box();if(!e)return;FMAP.muovi();if(!FMAP.guarda)return;FMAP.guarda.disconnect();FMAP.guarda.observe(e)})},
 /* mouse su una casella: accende le sue linee (sul telefono lo fa il tocco, ui.fnod) */
 luce(i){const e=FMAP.box();if(!e||FMAP.acceso===i&&(i==null||e.querySelector('.luc')))return;FMAP.acceso=i;e.querySelectorAll('.luc').forEach(x=>x.classList.remove('luc'));e.firstElementChild.classList.toggle('lu',i!=null);
  if(i!=null)e.querySelectorAll('.fe').forEach(x=>{const l=x.dataset.e.split(' ');if(l.includes(String(i))){x.classList.add('luc');l.forEach(n=>{const g=e.querySelector(`[data-m="n${n}"]`);if(g)g.classList.add('luc')})}})}
};
document.addEventListener('pointerdown',e=>{if(!e.target.closest||!e.target.closest('.fmw')||e.target.closest('.ffum'))return;if(!FMAP.dita.size)FMAP.mosso=0;FMAP.dita.set(e.pointerId,[e.clientX,e.clientY]);
 const c=[...FMAP.dita.values()];FMAP.da={c,z:ui.fv.z,x:ui.fv.x,y:ui.fv.y}});
document.addEventListener('pointermove',e=>{if(!FMAP.dita.has(e.pointerId)||!ui.fv)return;const b=FMAP.box();if(!b){FMAP.dita.clear();return}FMAP.dita.set(e.pointerId,[e.clientX,e.clientY]);
 const d=FMAP.da,c=[...FMAP.dita.values()],med=l=>[l.reduce((a,p)=>a+p[0],0)/l.length,l.reduce((a,p)=>a+p[1],0)/l.length],a=med(d.c),m=med(c),r=b.getBoundingClientRect(),v=ui.fv;
 if(c.length<2&&!FMAP.mosso&&Math.hypot(m[0]-a[0],m[1]-a[1])<8)return;FMAP.mosso=1;
 const ap=l=>Math.hypot(l[0][0]-l[1][0],l[0][1]-l[1][1])||1,z=c.length>1&&d.c.length>1?Math.max(1,Math.min(4,d.z*ap(c)/ap(d.c))):d.z,u=(a[0]-r.left)/r.width-.5,w=(a[1]-r.top)/r.height-.5;
 v.z=z;v.x=d.x+u/d.z-((m[0]-r.left)/r.width-.5)/z;v.y=d.y+w/d.z-((m[1]-r.top)/r.height-.5)/z;FMAP.muovi()},{passive:true});
['pointerup','pointercancel'].forEach(n=>document.addEventListener(n,e=>{if(!FMAP.dita.delete(e.pointerId)||!ui.fv)return;FMAP.da={c:[...FMAP.dita.values()],z:ui.fv.z,x:ui.fv.x,y:ui.fv.y}}));
document.addEventListener('wheel',e=>{if(!e.target.closest||!e.target.closest('.fmw')||!ui.fv)return;e.preventDefault();FMAP.zoom(ui.fv.z*Math.exp(-Math.max(-120,Math.min(120,e.deltaY))*.0025),e.clientX,e.clientY)},{passive:false});
document.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse'||!FMAP.box())return;const n=e.target.closest&&e.target.closest('.fmw [data-m^="n"]');FMAP.luce(n?+n.dataset.m.slice(1):null)});
/* un trascinamento non è un tocco; un tocco vicino a una casella accesa vale per quella (le caselle, sulla mappa intera, sono più piccole di un dito) */
document.addEventListener('click',e=>{const b=e.isTrusted&&e.detail&&e.target.closest&&e.target.closest('.fmw');if(!b||e.target.closest('.ffum'))return;
 if(FMAP.mosso){FMAP.mosso=0;e.preventDefault();e.stopImmediatePropagation();return}
 let m=null,mv=1e9;const toc=e.target.closest('[data-m^="n"]');b.querySelectorAll('.fd').forEach(x=>{const r=x.querySelector('.fc').getBoundingClientRect(),d=Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2);if(d<mv){mv=d;m=x}});
 if(m&&m!==toc&&mv<(toc?14:26)){e.preventDefault();e.stopImmediatePropagation();m.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}))}},true);
/* mossa: destinazioni {casella:[biglietti]}; sel: casella scelta; io: posto che muove */
function fantasmaMapH(s,{mossa={},sel=null,io=null}={}){const F=FANTASMA,B=FMAP.fondo(ui.fasp),J=B.J,vede=s.over||viewer()===0,nod=ui.fnod,R=FMAP.R,P=i=>J.p(i%F.W,Math.floor(i/F.W));
 const su=sel!=null?[s.pos[io],sel]:null,linee=nod==null&&!su?B.linee:B.linee.replace(/class="fe (e-\w+)" data-e="(\d+) (\d+)"/g,(t,c,a,b)=>(su?su.includes(+a)&&su.includes(+b):+a===nod||+b===nod)?`class="fe ${c} on" data-e="${a} ${b}"`:t);
 let o=`<svg class="fm${nod!=null||su?' ev':''}" viewBox="${FMAP.vista(J).map(f1).join(' ')}" role="group" aria-label="Mappa della città">${B.terra}${linee}${B.barche}`;
 for(let i=0;i<F.N;i++){const[x,y]=P(i),mz=mossa[i],bus=F.isBus(i),met=F.isMetro(i),seg=[bus?FMC.bus:0,met?FMC.metro:0,F.isFerry(i)?FMC.black:0].filter(Boolean),
   /* anello della casella accesa: uno spicchio per ogni mezzo che ci porta */
   mm=mz?(mz.length>1?mz.filter(k=>k!=='black'||F.isFerry(i)&&F.adj.ferry[s.pos[io]].includes(i)):mz):[],giro=2*Math.PI*(R+4.5);
  o+=`<g data-m="n${i}" class="fs${mz?' fd':' off'}${sel===i?' sel':''}${nod===i?' nod':''}" ${sel===i?'':`data-a="${mz?'fmove':'fnodo'}" data-v="${i}"`} role="button" aria-label="${mz?`Vai in ${i+1}: ${mz.map(k=>FTK[k]).join(', ')}`:'Casella '+(i+1)}">`
   +(mz?`<circle class="fp" cx="${x}" cy="${y}" r="${R+8}"/>${mm.map((k,q)=>`<circle cx="${x}" cy="${y}" r="${R+4.5}" fill="none" stroke="${FMC[k]}" stroke-width="6" stroke-dasharray="${f1(giro/mm.length)} ${f1(giro)}" transform="rotate(${-90+360/mm.length*q} ${x} ${y})"/>`).join('')}`:'')
   +seg.map((c,k)=>`<rect x="${f1(x-(seg.length*12-1)/2+k*12)}" y="${f1(y+R-3)}" width="11" height="10" rx="2" fill="${c}" stroke="#fff6dc" stroke-width="1"/>`).join('')
   +`<circle class="fc" cx="${x}" cy="${y}" r="${R}" stroke="${met?FMC.metro:bus?FMC.bus:'#6b5836'}" stroke-width="${met||bus?3.6:2}"/><text x="${x}" y="${f1(y+6.6)}" class="fn">${i+1}</text></g>`}
 /* ultimo avvistamento: il cartellino sta dal lato con meno pedine attorno */
 if(s.last){const[x,y]=P(s.last.pos),pd=s.pos.map((_,i)=>i).filter(i=>i||vede).map(i=>{const q=P(s.pos[i]);return[q[0],q[1]-26]}),lati=[[0,35],[0,-35]].map(d=>[Math.max(38,Math.min(J.W-38,x+d[0])),y+d[1]]).filter(c=>c[1]>12&&c[1]<J.H-10),
   lib=c=>Math.min(70,...pd.map(q=>Math.hypot((q[0]-c[0])*.7,q[1]-c[1]))),c=lati.reduce((m,k)=>lib(k)>lib(m)+1?k:m);
  o+=`<g class="fvis"><circle cx="${x}" cy="${y}" r="27"/><g transform="translate(${f1(c[0])} ${f1(c[1])})"><rect x="-36" y="-9" width="72" height="19" rx="3"/><text y="6">round ${s.last.round}</text></g></g>`}
 const pedina=(i,c,t,act)=>{const[x,y]=P(s.pos[i]);return`<g data-m="d${i}" class="ft${act?' act':''}">${act?`<circle class="fa" cx="${x}" cy="${y}" r="${R+8}"/>`:''}<path d="M${x} ${y-9}l-9-10a17.5 17.5 0 1 1 18 0z" fill="${c}"/>${t(x,f1(y-34))}</g>`};
 const lett=i=>(x,y)=>`<text x="${x}" y="${f1(+y+6.5)}" class="fn w">${esc((s.names[i][0]||'?').toUpperCase())}</text>`;
 for(let i=1;i<s.n;i++)o+=pedina(i,FAC[(i-1)%5],lett(i),i===s.cur&&!s.over);
 if(vede)o+=pedina(0,'#17141f',(x,y)=>`<path transform="translate(${x-13} ${y-13}) scale(1.09)" fill="#fff6dc" fill-rule="evenodd" stroke="none" d="${FTI.black}"/>`,s.cur===0&&!s.over);
 return o+'</svg>'}
/* fumetto: i mezzi che portano alla casella scelta, con i biglietti che restano; oppure i collegamenti di una casella qualunque */
function fantasmaFumettoH(s,mossa,sel){const F=FANTASMA,J=FMAP.memo.J,t=s.tk[s.cur];
 if(sel!=null)return`<div class="ffum" data-n="${sel}" style="${FMAP.posto(J,sel)}"><b>Casella ${sel+1}</b><div class="ffb">${mossa[sel].map((k,i)=>`<button class="fbt t-${k}" data-a="ftk" data-v="${k}" data-k="${i+1}" aria-label="${FTK[k]}, ne hai ${t[k]}">${fIc(k,24)}<span>${FTK[k]}</span><u>×${t[k]}</u></button>`).join('')}</div></div>`;
 const n=ui.fnod;if(n==null)return'';const r=[...F.TYPES,'ferry'].filter(k=>F.adj[k][n].length).map(k=>`<div>${fBig(k==='ferry'?'black':k,14)}<span>${k==='ferry'?'Traghetto':FTK[k]}: ${F.adj[k][n].slice().sort((a,b)=>a-b).map(x=>x+1).join(', ')}</span></div>`).join('');
 return`<div class="ffum fvie" data-n="${n}" style="${FMAP.posto(J,n)}"><b>Dalla ${n+1} si va in</b>${r}</div>`}
/* binario dei 24 round: i mezzi usati (elementi i, l'ultimo è l'ultima mossa), i posti ancora vuoti e le apparizioni */
function fantasmaBinarioH(s){const F=FANTASMA,rv=r=>F.REVEAL.includes(r);
 return`<div class="fbin"><div class="fbh"><b>Mezzi usati dal Fantasma</b><span><u></u>si mostra</span></div><div class="ftr bin" role="list" aria-label="Mezzi usati dal Fantasma">${Array.from({length:F.ROUNDS},(_,k)=>{const r=k+1,t=s.trail[k],c=rv(r)?' rv':'';
  return t?`<i class="t-${t}${c}" role="listitem" aria-label="Round ${r}: ${FTK[t]}${rv(r)?', si è mostrato':''}" title="Round ${r}: ${FTK[t]}"><small>${r}</small>${fIc(t,17)}</i>`:`<span class="${c}${r===s.trail.length+1&&!s.over?' ora':''}" role="listitem" aria-label="Round ${r}, da giocare${rv(r)?', si mostrerà':''}"><small>${r}</small></span>`}).join('')}</div></div>`}
/* sotto la mappa: legenda dei mezzi e comandi della vista */
const fleg=()=>`<div class="fleg"><div class="fll">${[['taxi','Taxi'],['bus','Bus'],['metro','Metro'],['black','Traghetto (nero)']].map(([k,t])=>`<span>${fBig(k,13)}${t}</span>`).join('')}</div>${[['-1','−','Riduci la mappa'],['1','+','Ingrandisci la mappa'],['tutta','Tutta','Mostra tutta la mappa'],['me','Io','Centra la mappa su di me']].map(([v,t,l])=>`<button class="b sm off" data-a="fzoom" data-v="${v}" aria-label="${l}" title="${l}">${t}</button>`).join('')}</div>`;
/* casella su cui centrare: la mia pedina; chi non può sapere dov'è il Fantasma torna all'ultimo avvistamento */
function fantasmaIo(s){const v=viewer();if(s.over||v===0)return s.pos[0];const i=v>0?v:s.cur;return i>0?s.pos[i]:s.last?s.last.pos:s.pos[1]}
function fantasmaH(){if(ui.tv)return fantasmaTVH();const s=G,F=FANTASMA,cover=needCover(),mine=myTurn()&&!cover&&!s.over,cur=s.cur,key=s.gid+':'+s.evn;
 if(ui.fk!==key){ui.fk=key;ui.fsel=null;ui.fnod=null}if(!ui.fv||ui.fvg!==s.gid){ui.fvg=s.gid;ui.fv={z:1,x:.5,y:.5}}if(!ui.fasp)ui.fasp=innerWidth>=820?1.45:.95;
 const mossa={};if(mine&&(s.phase==='ghost'||s.phase==='det'))F.moves(s,cur).forEach(m=>{(mossa[m.to]=mossa[m.to]||[]).push(m.tk)});
 const sel=ui.fsel!=null&&mossa[ui.fsel]?ui.fsel:null,opz=sel!=null?mossa[sel]:[],pross=F.REVEAL.find(r=>r>s.round);
 const fatti=[`Round <b>${s.round}</b>/${F.ROUNDS}`,s.dbl?`<span class="h2-mod">Doppia mossa, ${s.dbl===1?'prima':'seconda'}</span>`:pross?`si mostra al <b>${pross}</b>`:'ultima apparizione fatta',s.last?`visto alla <b>${s.last.pos+1}</b> (round ${s.last.round})`:'mai visto'];
 const posti=HUD.posti(s,i=>({c:i?FAC[(i-1)%5]:'#4a3f66',punti:i?'':`<span class="fma" title="Fantasma">${fIc('black',22)}</span>`,ultima:i?null:s.trail.length?'ha usato '+FTU[s.trail[s.trail.length-1]]:'',
  ris:['taxi','bus','metro',...(i?[]:['black'])].map(k=>[fBig(k,12),s.tk[i][k],FTK[k]]).concat(i?[]:[['<span class="fdp">2×</span>',s.tk[0].dbl,'doppie mosse']])}));
 const cosa=sel!=null?`Casella ${sel+1}: con quale biglietto?`:cur===0?'Scegli dove nasconderti, tra le caselle accese':'Scegli una casella accesa: raggiungi il Fantasma';
 const stato=cover?HUD.riga('Passa il telefono a '+esc(s.names[cur]),cur===0?'Il Fantasma si nasconde: nessun altro guardi':'&nbsp;',1):HUD.stato(s,'',mine?cosa:null);
 let az='<span></span>';if(cover)az=`<button class="b play" data-conferma data-a="reveal">Sono ${esc(s.names[cur])}</button>`;
 else if(mine)az=confermaH({si:['ftk',opz[0]||'',sel!=null?'Vai '+FTV[opz[0]]:'Scegli una casella'],no:sel!=null?['fcancel']:null,spento:sel==null})
  +(sel==null&&cur===0&&!s.dbl&&s.tk[0].dbl>0&&s.round<F.ROUNDS-1?`<button class="b" data-a="fdouble">Doppia mossa (${s.tk[0].dbl})</button>`:'');
 const fine=s.over&&!ui.anim?`<div class="modal late" style="--late:${(.6*SP).toFixed(2)}s"><div class="box endbox win"><div class="crown">${ic('corona',48)}</div><h2>${s.over.winners.includes(0)?'Il Fantasma sfugge alla caccia!':'I detective hanno preso il Fantasma!'}</h2><p class="muted">Il Fantasma era in ${s.pos[0]+1}.</p><div class="col"><button class="b play" data-a="rematch">Rivincita</button><button class="b disc" data-a="tolobby">Torna alla stanza</button></div></div></div>`:'';
 const mappa=fantasmaMapH(s,{mossa,sel,io:cur});FMAP.dopo();
 return HUD.html({titolo:GN('fantasma'),fatti,posti,tavolo:`<div class="fmw">${mappa}${cover?'':fantasmaFumettoH(s,mossa,sel)}</div>${fleg()}`,scheda:fantasmaBinarioH(s),stato,azioni:az,fine})}
function fantasmaClick(a,v){const s=G;
 if(a==='fzoom'){if(v==='tutta')ui.fv={z:1,x:.5,y:.5};else if(v==='me'){const J=FMAP.memo.J,i=fantasmaIo(s),q=J.p(i%FANTASMA.W,Math.floor(i/FANTASMA.W));ui.fv={z:Math.max(2.2,ui.fv.z),x:q[0]/J.W,y:q[1]/J.H}}else return FMAP.zoom(ui.fv.z*(+v>0?1.5:1/1.5));return FMAP.muovi()}
 if(a==='fnodo'){ui.fnod=ui.fnod===+v?null:+v;ui.fsel=null;return render()}
 if(a==='fcancel'){ui.fsel=null;return render()}
 if(!myTurn())return;
 if(a==='fmove'){ui.fsel=+v;ui.fnod=null;return render()}
 if(a==='ftk'){const to=ui.fsel;if(to==null||!v)return;ui.fsel=null;return dispatch({t:'move',to,tk:v})}
 if(a==='fdouble')return dispatch({t:'double'})}
const FAFX={async pre(){return{}},async run(prev,ns){for(const e of ns.ev){
  if(e.t==='ghost'){Snd.play('whoosh');await W(350)}
  else if(e.t==='det'){Snd.play('deal');await W(300)}
  else if(e.t==='reveal'){Snd.play('redeem');await W(500)}
  else if(e.t==='double'){Snd.play('dice');await W(300)}
  else if(e.t==='over'){Snd.play(e.ghost?'lose':'atk');await W(300)}}
  endFx(ns)}};
