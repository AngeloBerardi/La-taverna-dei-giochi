/* ================= SABOTATORI · la miniera sotto le dita =================
   SZ = vista della miniera: di base si vede tutta; due dita, rotella o «Ingrandisci» la allargano, un dito o il mouse la spostano.
   Il centro è in caselle (non in pixel): resta giusto anche quando la griglia cresce. Tocco impreciso = casella valida più vicina.
   Mouse: passando su una carta si accendono i posti dove può andare; tasto destro (o R) ruota. */
const SZ={k:1,x:4,y:0,id:null,dita:new Map(),mosso:false,ferma:0,MAX:3.5,
 chiave:s=>s.gid+'|'+s.round,on:s=>SZ.id===SZ.chiave(s)&&SZ.k>1.02,
 stile(s,Q){if(!SZ.on(s))return'none';return SZ.trasf((SZ.x-Q.x0)/Q.cols,(SZ.y-Q.y0)/Q.righe)},
 trasf:(a,b)=>`translate(${((.5-a)*SZ.k*100).toFixed(2)}%,${((.5-b)*SZ.k*100).toFixed(2)}%) scale(${SZ.k.toFixed(3)})`,
 box:()=>document.querySelector('.g-saboteur .mine'),
 q:e=>{const[x0,y0,cols,righe]=e.dataset.q.split(' ').map(Number);return{x0,y0,cols,righe}},
 punto(e,x,y){const r=e.firstElementChild.getBoundingClientRect(),Q=SZ.q(e);return[(x-r.left)/r.width*Q.cols+Q.x0,(y-r.top)/r.height*Q.righe+Q.y0]},
 prendi(e){const id=SZ.chiave(G);if(SZ.id!==id||SZ.k<=1.02){const Q=SZ.q(e);SZ.id=id;SZ.k=1;SZ.x=Q.x0+Q.cols/2;SZ.y=Q.y0+Q.righe/2}},
 applica(e){const Q=SZ.q(e),g=e.firstElementChild,lim=(v,a,n,vis,tot)=>{const m=vis/(2*SZ.k*tot)*n;return m>=n/2?a+n/2:Math.max(a+m,Math.min(a+n-m,v))};
  SZ.x=lim(SZ.x,Q.x0,Q.cols,e.clientWidth,g.offsetWidth);SZ.y=lim(SZ.y,Q.y0,Q.righe,e.clientHeight,g.offsetHeight);g.style.setProperty('--z',SZ.k.toFixed(2));g.style.transform=SZ.k<=1.02?'none':SZ.trasf((SZ.x-Q.x0)/Q.cols,(SZ.y-Q.y0)/Q.righe)},
 /* ingrandisce di f tenendo fermo il punto (x,y) dello schermo */
 zoom(e,f,x,y){SZ.prendi(e);const p=SZ.punto(e,x,y);SZ.k=Math.max(1,Math.min(SZ.MAX,SZ.k*f));SZ.applica(e);const q=SZ.punto(e,x,y);SZ.x+=p[0]-q[0];SZ.y+=p[1]-q[1];SZ.applica(e)},
 /* il bottone: si avvicina alla zona dove si può scavare (o all'imbocco più avanzato) */
 vai(si){const e=SZ.box();if(!e)return;SZ.prendi(e);if(!si)SZ.k=1;else{let l=[...e.querySelectorAll('.cell.hot')];if(!l.length)l=[...e.querySelectorAll('.cell.imb')];const p=l.map(c=>c.id.slice(4).split('_').map(Number)).sort((a,b)=>b[0]-a[0])[0]||[4,0];
   SZ.k=innerWidth<820?2:1.6;SZ.x=p[0]+.5;SZ.y=p[1]+.5}SZ.applica(e);render()},
 fine(){if(ui.screen==='game'&&G&&G.g==='saboteur')render()}
};
const szQui=e=>!ui.tv&&ui.screen==='game'&&G&&G.g==='saboteur'&&e.target.closest&&e.target.closest('.mine')?SZ.box():null;
document.addEventListener('pointerdown',e=>{if(!szQui(e)||(e.pointerType==='mouse'&&e.button))return;if(e.isPrimary){SZ.dita.clear();SZ.mosso=false}SZ.dita.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY})});
document.addEventListener('pointermove',e=>{const d=SZ.dita.get(e.pointerId);if(!d)return;const b=SZ.box();if(!b)return;const l=[...SZ.dita.values()],sposta=(m,n)=>{const p=SZ.punto(b,...m),q=SZ.punto(b,...n);SZ.x+=p[0]-q[0];SZ.y+=p[1]-q[1];SZ.applica(b)};
 if(l.length===1){if(!SZ.mosso&&(!SZ.on(G)||Math.hypot(e.clientX-d.x0,e.clientY-d.y0)<9))return;sposta([d.x,d.y],[e.clientX,e.clientY]);d.x=e.clientX;d.y=e.clientY;SZ.mosso=true;return}
 const[a,c]=l,mis=()=>[Math.hypot(a.x-c.x,a.y-c.y),(a.x+c.x)/2,(a.y+c.y)/2],m0=mis();d.x=e.clientX;d.y=e.clientY;const m1=mis();if(m0[0]<8)return;SZ.mosso=true;SZ.zoom(b,m1[0]/m0[0],m0[1],m0[2]);sposta(m0.slice(1),m1.slice(1))});
const szSu=e=>{if(!SZ.dita.delete(e.pointerId)||SZ.dita.size||!SZ.mosso)return;SZ.mosso=false;SZ.ferma=Date.now();setTimeout(SZ.fine,0)};
document.addEventListener('pointerup',szSu);document.addEventListener('pointercancel',szSu);
let szT=0;document.addEventListener('wheel',e=>{const b=szQui(e);if(!b)return;e.preventDefault();SZ.zoom(b,Math.exp(-Math.max(-80,Math.min(80,e.deltaY))*.004),e.clientX,e.clientY);clearTimeout(szT);szT=setTimeout(SZ.fine,180)},{passive:false});
/* dopo un trascinamento il clic non conta; altrimenti vale la casella valida più vicina al dito */
document.addEventListener('click',e=>{if(!e.isTrusted)return;const b=szQui(e);if(!b)return;const ferma=x=>{x.preventDefault();x.stopImmediatePropagation()};if(Date.now()-SZ.ferma<350){SZ.ferma=0;return ferma(e)}
 if(e.target.closest('[data-a]'))return;let m=null,md=1e9;b.querySelectorAll('.cell.hot').forEach(t=>{const r=t.getBoundingClientRect(),d=Math.hypot(r.left+r.width/2-e.clientX,(r.top+r.height/2-e.clientY)*.8);if(d<md&&d<Math.max(32,r.width*.8)){md=d;m=t}});
 if(m){ferma(e);m.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}))}},true);
/* tasto destro e R: ruotano la galleria scelta (senza una galleria da ruotare, R apre le regole come ovunque) */
const sabRuota=()=>{const b=!ui.tv&&ui.screen==='game'&&G&&G.g==='saboteur'&&document.querySelector('#app .h2-az [data-a=srot]');if(!b)return false;b.click();return true};
document.addEventListener('contextmenu',e=>{if(e.pointerType==='touch'||!e.target.closest||!e.target.closest('.g-saboteur .mine,.g-saboteur .h2-mano'))return;if(sabRuota())e.preventDefault()});
document.addEventListener('keydown',e=>{if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.key.toLowerCase()!=='r'||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName||'')||Tasti.aperto||(ui.screen==='game'&&Tasti.finestra()))return;if(sabRuota()){e.preventDefault();Tasti.segna()}},true);
/* passando il mouse su una carta della mano, senza averla scelta, si accendono i posti e i giocatori dove può andare */
const sabDove=l=>{document.querySelectorAll('.g-saboteur .dove').forEach(x=>x.classList.remove('dove'));l.forEach(q=>{const x=document.querySelector(q);if(x)x.classList.add('dove')})};
document.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse'||ui.tv||ui.screen!=='game'||!G||G.g!=='saboteur'||!e.target.closest)return;const c=e.target.closest('.g-saboteur #hand [data-a=sel]');if(!c||ui.sel.length||!myTurn()||G.phase!=='play'||!SAB.C[c.dataset.v])return sabDove([]);
 sabDove([...[...sabCaselle(G,c.dataset.v).keys()].map(k=>'#cell'+k.replace(',','_')),...[...sabTargets(G,c.dataset.v)].map(p=>'#av'+p)])});
