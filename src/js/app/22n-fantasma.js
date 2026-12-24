/* ================= IL RICERCATO DI LONDRA: la mappa =================
   La città è un disegno (assets/londra, tools/londra3d) dentro un piano (.fcit) che si sposta e si ingrandisce con le dita, la rotella o i pulsanti
   (ui.fv: ingrandimento e centro, 0–1); sopra ci sono linee e fermate in SVG, nitide a ogni ingrandimento, poi pedine e mezzi.
   Un tocco su una casella accesa apre il fumetto con i biglietti (ui.fsel), su un'altra mostra i suoi collegamenti (ui.fnod).
   La vista e le animazioni stanno in 22n2-fantasma-vista.js, lo schermo comune in 24s-tv-giochi.js. */
const FAC=['#d8362c','#2388cc','#eeb011','#2f9450','#e06d1c'];
const FTK={taxi:'Taxi',bus:'Bus',metro:'Metro',black:'Nero'};
const FTV={taxi:'in taxi',bus:'in bus',metro:'in metro',black:'con il nero'},FTU={taxi:'il taxi',bus:'il bus',metro:'la metro',black:'un biglietto nero'};
/* colori dei mezzi sulla mappa e sui biglietti */
const FMC={taxi:'#f4c21f',bus:'#1f8f4e',metro:'#d8342c',black:'#17141f'};
const FTI={taxi:'M10 2.5h4V6h1.5l3 5 2.5 1v5h-1.6a2.6 2.6 0 0 1-5.2 0H9.8a2.6 2.6 0 0 1-5.2 0H3v-5l1.5-1L6.5 6H10zM7.6 7.6L6 11h5V7.6zM12.6 7.6V11h4l-2-3.4z',
 bus:'M5 2h14l1 1v15h-1.4a2.5 2.5 0 0 1-5 0h-3.2a2.5 2.5 0 0 1-5 0H4V3zM6 4.5v3.6h3.4V4.5zM10.4 4.5v3.6h3.4V4.5zM14.8 4.5v3.6H18V4.5zM6 10.4V14h3.4v-3.6zM10.4 10.4V14h3.4v-3.6zM14.8 10.4V14H18v-3.6z',
 metro:'M7 2h10q3 0 3 4v11h-2l2 5h-2.4l-1.2-3H7.6l-1.2 3H4l2-5H4V6q0-4 3-4zM6.4 6v5h11.2V6zM6.6 13v2h2.6v-2zM14.8 13v2h2.6v-2z',
 black:'M1.5 7.5Q7 5 12 8q5-3 10.5-.5.5 9.5-5.5 9.5-3.5 0-5-3.5-1.5 3.5-5 3.5-6 0-5.5-9.5zM5 10.2q2.5 3.5 4.8 1.5-1.8-2.6-4.8-1.5zM19 10.2q-3-1.1-4.8 1.5 2.3 2 4.8-1.5z'};
const fIc=(k,n=16)=>`<svg class="fic" viewBox="0 0 24 24" width="${n}" height="${n}" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${FTI[k]}"/></svg>`;
const fBig=(k,n)=>`<span class="ftk t-${k}">${fIc(k,n)}</span>`;
const f1=n=>Math.round(n*10)/10;
/* ---- La mappa: una città disegnata in Blender (tools/londra3d) sotto linee e fermate in SVG ----
   Due forme sole, con proporzioni fisse: v = in piedi (telefono), o = sdraiata (computer e TV). Lo script che costruisce la città usa queste stesse
   funzioni (tools/londra3d/mappa.js), perciò ogni fermata cade sulla sua strada. Intorno al campo la città continua (bx, by): il riquadro
   può essere più largo o più alto della mappa senza bande vuote. Cambiare un numero qui vuol dire rifare i disegni. */
const FMAP={forme:{v:{sx:58,sy:62,fiume:34,largo:38,R:17,bx:86,by:72,serpe:3,fumo:[[315.9,503.4],[315.9,493],[343.2,503.4]]},o:{sx:107,sy:62,fiume:54,largo:64,R:15.5,bx:84,by:48,serpe:15,fumo:[[558.8,498.7],[558.8,485.3],[593.9,498.7]]}},memo:{},da:null,dita:new Map(),mosso:0,
 /* posizione di un incrocio in unità di griglia: gli sfalsamenti del motore, un po' ridotti perché i cerchi non si tocchino mai */
 griglia(x,y){const F=FANTASMA;if(x<0||y<0||x>=F.W||y>=F.H)return[x,y];const p=F.pos(y*F.W+x);return[x+(p.x-x)*.66,y+(p.y-y)*.66]},
 /* forma → {W,H,R,bx,by,p(x,y)}: dopo la quarta colonna c'è posto per il fiume */
 proietta(forma){const f=FMAP.forme[forma],F=FANTASMA,mx=27,su=48,giu=31;
  return{...f,forma,W:2*mx+(F.W-1+.33)*f.sx+f.fiume,H:su+giu+(F.H-1+.33)*f.sy,
   p:(x,y)=>{const g=FMAP.griglia(x,y);return[f1(mx+(g[0]+.165)*f.sx+(x>=4?f.fiume:0)),f1(su+(g[1]+.165)*f.sy)]}}},
 pi:(J,i)=>J.p(i%FANTASMA.W,Math.floor(i/FANTASMA.W)),
 /* metà di una strada tra due incroci vicini: appena curva, sempre dalla stessa parte (i ponti sono dritti) */
 mezzo(J,x,y,u,v){const a=J.p(x,y),b=J.p(u,v),q=(y*131+x*17+v*131+u*17)*37%23/11-1,l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,g=Math.min(x,u)===3&&x!==u?0:q*(J.forma==='o'?5:3.5);
  return[f1((a[0]+b[0])/2-(b[1]-a[1])/l*g*(x<u||y<v?1:-1)),f1((a[1]+b[1])/2+(b[0]-a[0])/l*g*(x<u||y<v?1:-1))]},
 /* linea dolce che passa per i punti */
 curva(P){let d='M'+P[0];for(let i=0;i<P.length-1;i++){const a=P[i-1]||P[i],b=P[i],c=P[i+1],e=P[i+2]||c;
   d+=`C${f1(b[0]+(c[0]-a[0])/6)} ${f1(b[1]+(c[1]-a[1])/6)} ${f1(c[0]-(e[0]-b[0])/6)} ${f1(c[1]-(e[1]-b[1])/6)} ${c[0]} ${c[1]}`}return d},
 strada(J,i,j){const W=FANTASMA.W,x=i%W,y=Math.floor(i/W),u=j%W,v=Math.floor(j/W);return[J.p(x,y),FMAP.mezzo(J,x,y,u,v),J.p(u,v)]},
 /* bus, metro e traghetti saltano incroci: la linea segue la strada, di lato, e gira intorno alle fermate dove non si ferma (bus da una parte, metro dall'altra) */
 linea(J,i,j,lato){const W=FANTASMA.W,x=i%W,y=Math.floor(i/W),u=j%W,v=Math.floor(j/W),n=Math.max(Math.abs(u-x),Math.abs(v-y)),dx=(u-x)/n,dy=(v-y)/n,P=[];
  for(let k=0;k<=n;k++){const q=J.p(x+dx*k,y+dy*k),o=k&&k<n?lato*(J.R+5.5):0;P.push([f1(q[0]+(dy?o:0)),f1(q[1]+(dx?o:0))]);
   if(k<n){const m=FMAP.mezzo(J,x+dx*k,y+dy*k,x+dx*(k+1),y+dy*(k+1));const z=n>1?12:6;P.push([f1(m[0]+(dy?lato*z:0)),f1(m[1]+(dx?lato*z:0))])}}return FMAP.curva(P)},
 /* il traghetto taglia le strade: un arco solo, da una riva all'altra */
 rotta(J,i,j){const a=FMAP.pi(J,i),b=FMAP.pi(J,j),c=[(a[0]+b[0])/2,(a[1]+b[1])/2-J.sy*.42];return FMAP.curva([a,[f1((a[0]+c[0])/2),f1((a[1]+c[1])/2-5)],c.map(f1),[f1((b[0]+c[0])/2),f1((b[1]+c[1])/2-5)],b])},
 /* tracciato di una linea qualunque, per disegnarla e per farci correre i mezzi */
 via(J,t,i,j){const[a,b]=i<j?[i,j]:[j,i];return t==='taxi'?FMAP.curva(FMAP.strada(J,a,b)):t==='ferry'?FMAP.rotta(J,a,b):FMAP.linea(J,a,b,t==='bus'?1:-1)},
 /* centro del fiume, dall'alto al basso */
 riva(J){const F=FANTASMA,r=[];for(let y=-3;y<F.H+3;y++){const a=J.p(3,y),b=J.p(4,y);r.push([f1((a[0]+b[0])/2+(F.BR.includes(y)?0:Math.sin(y*1.7+.6)*J.serpe)+(y<0?-16*y*y:y>=F.H?-16*(y-F.H+1)**2:0)),f1((a[1]+b[1])/2)])}return r},
 /* tutto ciò che non cambia durante la partita: linee e fermate */
 fondo(forma){if(FMAP.memo.forma===forma)return FMAP.memo;const J=FMAP.proietta(forma),F=FANTASMA,R=J.R;let L='',N='';
  const pezzo=(t,i,j)=>{const d=FMAP.via(J,t,i,j);return`<g class="fe e-${t}" data-e="${i} ${j}"><path d="${d}"/><path d="${d}"/>${t==='metro'?`<path d="${d}"/>`:''}</g>`};
  for(const t of['metro','bus','taxi'])for(let i=0;i<F.N;i++)for(const j of F.adj[t][i])if(j>i)L+=pezzo(t,i,j);
  F.FERRY.forEach(f=>{L+=pezzo('ferry',f[1]*F.W+f[0],f[3]*F.W+f[2])});
  /* la fermata: anello giallo per il taxi, metà di sotto verde (bus) o rossa (metro), o divisa; la metro ha anche la targa quadrata dietro, il molo il bollo nero */
  const c=[];for(let i=0;i<F.N;i++){const[x,y]=FMAP.pi(J,i),r=f1(R-2.3),b=F.isBus(i),m=F.isMetro(i),arco=(a,z)=>{const q=g=>f1(x+r*Math.cos(g*Math.PI/180))+' '+f1(y+r*Math.sin(g*Math.PI/180));return`M${q(a)}A${r} ${r} 0 0 1 ${q(z)}`};
   c[i]=`<ellipse cx="${x}" cy="${y+3}" rx="${R+(m?3:1.5)}" ry="${R+1}" fill="#1d120455"/>`+(m?`<rect x="${f1(x-R-.6)}" y="${f1(y-R-.6)}" width="${2*R+1.2}" height="${2*R+1.2}" rx="6" fill="${FMC.metro}" stroke="#fff6e4" stroke-width="1.6"/>`:'')
    +`<circle class="fc" cx="${x}" cy="${y}" r="${R}"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${FMC.taxi}" stroke-width="3.8"/>`
    +(b&&m?`<path class="fme" d="${arco(90,180)}" stroke="${FMC.bus}"/><path class="fme" d="${arco(0,90)}" stroke="${FMC.metro}"/>`:b||m?`<path class="fme" d="${arco(0,180)}" stroke="${b?FMC.bus:FMC.metro}"/>`:'')
    +(F.isFerry(i)?`<g transform="translate(${f1(x+R*.78)} ${f1(y-R*.78)})"><circle r="6.6" fill="${FMC.black}" stroke="#fff6e4" stroke-width="1.3"/><path d="M-4 1.4h8L2.6 3.8h-5.2zM-.6-4v4.6h-2.8zM.6-3.2 3.2.6H.6z" fill="#fff6e4"/></g>`:'')
    +`<text x="${x}" y="${f1(y+(R>16?6.5:6))}" class="fn">${i+1}</text>`}
  return FMAP.memo={forma,J,linee:L,cerchi:c}},
 box:()=>document.querySelector('#app .fmw'),cit:()=>document.querySelector('#app .fcit'),
 /* quanto è grande un'unità di mappa e dove comincia il piano: il centro non esce mai dai bordi del campo */
 vista(e,v){const J=FMAP.memo.J,w=e.clientWidth||1,h=e.clientHeight||1,k0=Math.min(w/J.W,h/J.H),k=k0*v.z,m=12,lim=(c,L,l)=>{const q=l/2/k-m;return q*2>=L?L/2:Math.max(q,Math.min(L-q,c))},x=lim(v.x*J.W,J.W,w),y=lim(v.y*J.H,J.H,h);
  v.x=x/J.W;v.y=y/J.H;return{k,x:w/2-(x+J.bx)*k,y:h/2-(y+J.by)*k,w,h}},
 fv:()=>ui.tv?{z:1,x:.5,y:.5}:ui.fv,
 /* posizione di un incrocio nel riquadro, in pixel */
 pix(e,i){const V=FMAP.vista(e,FMAP.fv()),J=FMAP.memo.J,q=FMAP.pi(J,i);return[V.x+(q[0]+J.bx)*V.k,V.y+(q[1]+J.by)*V.k,V]},
 /* dove sta il fumetto: sopra o sotto la casella, mai fuori dal riquadro */
 posto(e,f){const i=+f.dataset.n,[x,y,V]=FMAP.pix(e,i),r=(FMAP.memo.J.R+8)*V.k,w=f.offsetWidth,h=f.offsetHeight,su=y-r-h>=4||y>V.h/2;f.style.left=Math.max(4,Math.min(V.w-w-4,x-w/2))+'px';f.style.top=Math.max(4,Math.min(V.h-h-4,su?y-r-h:y+r))+'px'},
 /* sposta la vista senza ridisegnare la pagina: mentre ci si muove è solo una trasformazione, da ferma torna nitida */
 muovi(vivo){const e=FMAP.box(),c=FMAP.cit();if(!e||!c||!FMAP.memo.J)return;const J=FMAP.memo.J,V=FMAP.vista(e,FMAP.fv());
  if(!vivo||!c._k){c._k=V.k;c.style.width=(J.W+2*J.bx)*V.k+'px';c.style.height=(J.H+2*J.by)*V.k+'px';c.style.setProperty('--k',V.k)}
  c.classList.toggle('vivo',!!vivo);c.style.transform=`translate(${V.x}px,${V.y}px) scale(${V.k/c._k})`;
  const f=e.querySelector('.ffum');if(f)FMAP.posto(e,f);const z=document.querySelector('#app .fzt');if(z)z.textContent=FMAP.fv().z>1.05?'Tutta':'Zoom';
  clearTimeout(FMAP.fermo);if(vivo)FMAP.fermo=setTimeout(()=>FMAP.dita.size?FMAP.muovi(1):FMAP.muovi(),160)},
 zoom(z,cx,cy){const e=FMAP.box(),v=ui.fv;if(!e||!v)return;const r=e.getBoundingClientRect(),J=FMAP.memo.J,V=FMAP.vista(e,v),a=cx==null?V.w/2:cx-r.left,b=cy==null?V.h/2:cy-r.top,n=Math.max(1,Math.min(4,z)),k=V.k/v.z*n,
   px=(a-V.x)/V.k,py=(b-V.y)/V.k;v.z=n;v.x=(px-J.bx-(a-V.w/2)/k)/J.W;v.y=(py-J.by-(b-V.h/2)/k)/J.H;FMAP.muovi(1)},
 /* la vista scivola fino a un'altra inquadratura */
 verso(n,ms=420){const v=ui.fv;if(!v||ui.tv)return Promise.resolve();const d={...v};if(Math.abs(d.z-n.z)+Math.abs(d.x-n.x)+Math.abs(d.y-n.y)<.01)return Promise.resolve();
  return FMAP.tempo(ms,t=>{if(FMAP.dita.size)return;const q=t<.5?2*t*t:1-2*(1-t)*(1-t);v.z=d.z+(n.z-d.z)*q;v.x=d.x+(n.x-d.x)*q;v.y=d.y+(n.y-d.y)*q;FMAP.muovi(t<1)})},
 /* inquadratura che contiene queste caselle (sul telefono, quando tocca a me) */
 inquadra(l,max=1.9){const e=FMAP.box(),J=FMAP.memo.J;if(!e||!l.length)return{z:1,x:.5,y:.5};const P=l.map(i=>FMAP.pi(J,i)),x0=Math.min(...P.map(p=>p[0]))-34,x1=Math.max(...P.map(p=>p[0]))+34,y0=Math.min(...P.map(p=>p[1]))-62,y1=Math.max(...P.map(p=>p[1]))+34,w=e.clientWidth,h=e.clientHeight,k0=Math.min(w/J.W,h/J.H);
  const z=Math.min(max,w/(x1-x0)/k0,h/(y1-y0)/k0);if(z<1.2)return{z:1,x:.5,y:.5};return{z,x:(x0+x1)/2/J.W,y:(y0+y1)/2/J.H}},
 /* fn(t) da 0 a 1 in ms millisecondi (tempo del gioco): un tocco accelera, una scheda nascosta non resta in attesa */
 tempo(ms,fn){if(RM||SP<.05||document.hidden){fn(1);return Promise.resolve()}return new Promise(ok=>{let t=0,p=performance.now(),fatto=0;const fine=()=>{if(fatto)return;fatto=1;clearTimeout(to);fn(1);ok()},to=setTimeout(fine,ms*SP+500);
   const giro=n=>{if(fatto)return;t+=Math.max(0,n-p)*(FMAP.svelto?5:1);p=n;if(t>=ms*SP)return fine();fn(t/(ms*SP));requestAnimationFrame(giro)};requestAnimationFrame(giro)})},
 /* forma del riquadro: in piedi o sdraiata */
 forma:()=>{const e=FMAP.box(),a=e&&e.clientHeight>40?e.clientWidth/e.clientHeight:innerWidth/innerHeight>1&&innerWidth>=820?1.5:.86;return a>1.16?'o':'v'},
 guarda:typeof ResizeObserver==='undefined'?null:new ResizeObserver(()=>{const f=FMAP.forma();if(f!==ui.fforma){ui.fforma=f;render()}else FMAP.muovi()}),
 /* luce del giorno: i ventiquattro round vanno dall'alba alla notte fonda */
 ore(r){const q=(a,b)=>Math.max(0,Math.min(1,(r-a)/(b-a)));return{sera:Math.max(.5*(1-q(0,4)),q(11,16)*(1-.55*q(18,22))),notte:q(15,22)}},
 dopo(){queueMicrotask(()=>{const e=FMAP.box();if(!e)return;const c=FMAP.cit();FMAP.muovi();
  if(!c._t){c._t=1;c.style.setProperty('--t',-(performance.now()/1000%600).toFixed(2)+'s');const o=FMAP.ore(+c.dataset.r),p=FMAP.ora;if(p&&!RM&&(p.sera!==o.sera||p.notte!==o.notte))[['.fsera',p.sera,o.sera],['.fnotte',p.notte,o.notte],['.fluci',p.notte,o.notte]].forEach(([q,a,b])=>c.querySelector(q).animate([{opacity:a},{opacity:b}],{duration:1600*SP}));FMAP.ora=o}
  if(!FMAP.guarda)return;FMAP.guarda.disconnect();FMAP.guarda.observe(e)})},
 /* mouse su una casella: accende le sue linee (sul telefono lo fa il tocco, ui.fnod) */
 luce(i){const e=FMAP.box();if(!e||FMAP.acceso===i&&(i==null||e.querySelector('.luc')))return;FMAP.acceso=i;e.querySelectorAll('.luc').forEach(x=>x.classList.remove('luc'));e.querySelector('.fm').classList.toggle('lu',i!=null);
  if(i!=null)e.querySelectorAll('.fe').forEach(x=>{const l=x.dataset.e.split(' ');if(l.includes(String(i))){x.classList.add('luc');l.forEach(n=>{const g=e.querySelector(`[data-m="n${n}"]`);if(g)g.classList.add('luc')})}})}
};
document.addEventListener('pointerdown',e=>{if(ui.anim)FMAP.svelto=1;if(!e.target.closest||!e.target.closest('.fmw')||e.target.closest('.ffum')||!ui.fv||ui.tv)return;if(!FMAP.dita.size)FMAP.mosso=0;FMAP.dita.set(e.pointerId,[e.clientX,e.clientY]);
 FMAP.da={c:[...FMAP.dita.values()],...ui.fv}});
document.addEventListener('pointermove',e=>{if(!FMAP.dita.has(e.pointerId)||!ui.fv)return;const b=FMAP.box();if(!b){FMAP.dita.clear();return}FMAP.dita.set(e.pointerId,[e.clientX,e.clientY]);
 const d=FMAP.da,c=[...FMAP.dita.values()],med=l=>[l.reduce((a,p)=>a+p[0],0)/l.length,l.reduce((a,p)=>a+p[1],0)/l.length],a=med(d.c),m=med(c),r=b.getBoundingClientRect(),v=ui.fv,J=FMAP.memo.J;
 if(c.length<2&&!FMAP.mosso&&Math.hypot(m[0]-a[0],m[1]-a[1])<8)return;FMAP.mosso=1;
 /* il punto della mappa che era sotto le dita resta sotto le dita */
 const ap=l=>Math.hypot(l[0][0]-l[1][0],l[0][1]-l[1][1])||1,z=c.length>1&&d.c.length>1?Math.max(1,Math.min(4,d.z*ap(c)/ap(d.c))):d.z,k0=Math.min(b.clientWidth/J.W,b.clientHeight/J.H),X=r.left+r.width/2,Y=r.top+r.height/2;
 v.z=z;v.x=d.x+((a[0]-X)/(k0*d.z)-(m[0]-X)/(k0*z))/J.W;v.y=d.y+((a[1]-Y)/(k0*d.z)-(m[1]-Y)/(k0*z))/J.H;FMAP.muovi(1)},{passive:true});
['pointerup','pointercancel'].forEach(n=>document.addEventListener(n,e=>{if(!FMAP.dita.delete(e.pointerId)||!ui.fv)return;FMAP.da={c:[...FMAP.dita.values()],...ui.fv}}));
document.addEventListener('wheel',e=>{if(!e.target.closest||!e.target.closest('.fmw')||!ui.fv||ui.tv)return;e.preventDefault();FMAP.zoom(ui.fv.z*Math.exp(-Math.max(-120,Math.min(120,e.deltaY))*.0025),e.clientX,e.clientY)},{passive:false});
document.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse'||!FMAP.box())return;const n=e.target.closest&&e.target.closest('.fmw [data-m^="n"]');FMAP.luce(n?+n.dataset.m.slice(1):null)});
/* un trascinamento non è un tocco; un tocco vicino a una casella accesa vale per quella (le caselle, sulla mappa intera, sono più piccole di un dito) */
document.addEventListener('click',e=>{const b=e.isTrusted&&e.detail&&e.target.closest&&e.target.closest('.fmw');if(!b||e.target.closest('.ffum'))return;
 if(FMAP.mosso){FMAP.mosso=0;e.preventDefault();e.stopImmediatePropagation();return}
 let m=null,mv=1e9;const toc=e.target.closest('[data-m^="n"]');b.querySelectorAll('.fd').forEach(x=>{const r=x.querySelector('.fc').getBoundingClientRect(),d=Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2);if(d<mv){mv=d;m=x}});
 if(m&&m!==toc&&mv<(toc?14:26)){e.preventDefault();e.stopImmediatePropagation();m.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}))}},true);
