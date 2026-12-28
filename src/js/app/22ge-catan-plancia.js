/* ================= CATAN · plancia sotto le dita: ingrandimento, punto più vicino, scorciatoie e voli =================
   CZ = vista della plancia (pizzica, trascina, rotella, tasto +): cambia solo il viewBox dell'SVG, i pezzi restano nitidi e toccabili.
   Sta dopo 22gd-mosse.js perché qui si scrive la riga MOSSE.catan (che cosa segnare come ultima mossa e che cosa vola). */
const CZ={k:1,x:0,y:0,gid:null,dita:new Map(),mosso:false,ferma:0,MAX:4,
 on:s=>CZ.gid===s.gid&&CZ.k>1.02,
 vista(b){if(!G||CZ.gid!==G.gid||CZ.k<=1.02)return b;const w=b[2]/CZ.k,h=b[3]/CZ.k;CZ.x=Math.max(b[0]+w/2,Math.min(b[0]+b[2]-w/2,CZ.x));CZ.y=Math.max(b[1]+h/2,Math.min(b[1]+b[3]-h/2,CZ.y));return[CZ.x-w/2,CZ.y-h/2,w,h]},
 svg:()=>document.querySelector('.cwrap .cboard'),
 box:e=>e.dataset.box.split(' ').map(Number),
 /* punto dello schermo → coordinate della plancia */
 punto(e,x,y){const m=e.getScreenCTM();return m?new DOMPoint(x,y).matrixTransform(m.inverse()):{x:0,y:0}},
 prendi(e){if(CZ.gid!==G.gid){CZ.gid=G.gid;CZ.k=1}if(CZ.k<=1.02){const b=CZ.box(e);CZ.k=1;CZ.x=b[0]+b[2]/2;CZ.y=b[1]+b[3]/2}},
 applica(e){e.setAttribute('viewBox',CZ.vista(CZ.box(e)).join(' '))},
 /* ingrandisce di f tenendo fermo il punto (x,y) dello schermo */
 zoom(e,f,x,y){CZ.prendi(e);const p=CZ.punto(e,x,y);CZ.k=Math.max(1,Math.min(CZ.MAX,CZ.k*f));CZ.applica(e);const q=CZ.punto(e,x,y);CZ.x+=p.x-q.x;CZ.y+=p.y-q.y;CZ.applica(e)},
 vai(si){const e=CZ.svg();if(!e)return;const r=e.getBoundingClientRect(),p=e.querySelector('.ctg.dove'),q=p?p.getBoundingClientRect():r;CZ.prendi(e);if(si)CZ.zoom(e,G.lay?2.4:1.8,q.left+q.width/2,q.top+q.height/2);else CZ.k=1;render()},
 fine(){if(ui.screen==='game'&&G&&G.g==='catan')render()}
};
const czQui=e=>!ui.tv&&ui.screen==='game'&&G&&G.g==='catan'&&e.target.closest&&e.target.closest('.cwrap')&&!e.target.closest('button')?CZ.svg():null;
document.addEventListener('pointerdown',e=>{const b=czQui(e);if(!b){return}if(e.pointerType==='mouse'&&e.button)return;if(e.isPrimary){CZ.dita.clear();CZ.mosso=false}CZ.dita.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY})});
document.addEventListener('pointermove',e=>{const d=CZ.dita.get(e.pointerId);if(!d)return;const b=CZ.svg();if(!b)return;const l=[...CZ.dita.values()];
 if(l.length===1){if(!CZ.mosso&&(CZ.k<=1.02||Math.hypot(e.clientX-d.x0,e.clientY-d.y0)<9))return;const p=CZ.punto(b,d.x,d.y),q=CZ.punto(b,e.clientX,e.clientY);CZ.x+=p.x-q.x;CZ.y+=p.y-q.y;d.x=e.clientX;d.y=e.clientY;CZ.mosso=true;CZ.applica(b);return}
 const[a,c]=l,r0=Math.hypot(a.x-c.x,a.y-c.y),m0=[(a.x+c.x)/2,(a.y+c.y)/2];d.x=e.clientX;d.y=e.clientY;const r1=Math.hypot(a.x-c.x,a.y-c.y),m1=[(a.x+c.x)/2,(a.y+c.y)/2];if(r0<8)return;CZ.mosso=true;
 CZ.zoom(b,r1/r0,...m0);const p=CZ.punto(b,...m0),q=CZ.punto(b,...m1);CZ.x+=p.x-q.x;CZ.y+=p.y-q.y;CZ.applica(b)});
const czSu=e=>{if(!CZ.dita.delete(e.pointerId)||CZ.dita.size||!CZ.mosso)return;CZ.mosso=false;CZ.ferma=Date.now();setTimeout(CZ.fine,0)};
document.addEventListener('pointerup',czSu);document.addEventListener('pointercancel',czSu);
let czT=0;document.addEventListener('wheel',e=>{const b=czQui(e);if(!b)return;e.preventDefault();CZ.zoom(b,Math.exp(-Math.max(-80,Math.min(80,e.deltaY))*.004),e.clientX,e.clientY);clearTimeout(czT);czT=setTimeout(CZ.fine,180)},{passive:false});
/* gli incroci distano poco più di un dito: vale il punto legale più vicino al tocco, anche se il dito è finito su quello accanto o appena fuori */
document.addEventListener('click',e=>{if(!e.isTrusted)return;const b=czQui(e);if(!b)return;if(Date.now()-CZ.ferma<350){CZ.ferma=0;e.preventDefault();e.stopImmediatePropagation();return}
 let m=null,md=1e9;b.querySelectorAll('.ctg:not(.t-h)').forEach(t=>{const r=t.querySelector('.ctz').getBoundingClientRect(),d=Math.hypot(r.left+r.width/2-e.clientX,r.top+r.height/2-e.clientY);if(d<md&&d<Math.max(30,r.width*.6)){md=d;m=t}});
 if(m&&!m.contains(e.target)){e.preventDefault();e.stopImmediatePropagation();m.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}))}},true);
/* scorciatoie del gioco: R tira i dadi (quando si può, altrimenti apre le regole come ovunque), S scambia, E chiude il turno */
document.addEventListener('keydown',e=>{if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.repeat||ui.tv||ui.screen!=='game'||!G||G.g!=='catan'||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName||'')||Tasti.aperto||Tasti.finestra())return;
 const a={r:'croll',s:'ctr',e:'cend'}[e.key.toLowerCase()],b=a&&document.querySelector(`#app .h2-az [data-a=${a}]`);if(!b||b.disabled)return;e.preventDefault();Tasti.segna();b.click()},true);
/* ---- MOSSE: ultima mossa e voli. Le carte prodotte partono dal terreno che ha reso e arrivano al loro proprietario, dopo i dadi ---- */
const cVol=k=>`<span class="cvol" style="--kc:${CKC[k]}">${resI(k,20)}</span>`,CDORSO='<span class="vol-c"></span>',CMERCE={wool:'cloth',ore:'coin',wood:'paper'};
const cTratti=e=>mS((e.k==='road'||e.k==='ship'?'e':'v')+e.x);
/* carte passate di mano tra due stati: quante di ogni tipo ha perso (o preso) un posto */
const cDiff=(a,b,i)=>Object.keys(b.res[i]).map(k=>[k,b.res[i][k]-a.res[i][k]]).filter(x=>x[1]);
MOSSE.catan={
 segna:e=>e.t==='build'?cTratti(e):e.t==='mship'?mS('e'+e.y):e.t==='robber'?mS('ladro'):e.t==='pirate'?mS('pirata'):e.t==='kn'?mS('k'+e.v):e.t==='wall'?mS('w'+e.v):e.t==='metro'||e.t==='pillage'?mS('v'+e.v):null,
 vola:(e,s,pr)=>{
  if(e.t==='build')return{html:`<svg viewBox="-20 -24 40 36" width="38" height="34">${e.k==='road'?`<rect class="cbd" x="-16" y="-4" width="32" height="8" rx="3" fill="${CPC[e.p]}"/>`:e.k==='ship'?`<path class="csh" fill="${CPC[e.p]}" d="M-12,1 L12,1 L8,8 L-8,8Z M-1.5,-1 L-1.5,-13 L8,-1Z"/>`:(e.k==='city'?cCittaG:cCasaG)(0,0,CPC[e.p])}</svg>`,da:mAv(e.p),a:cTratti(e),dopo:1};
  if(e.t==='mship')return{da:mS('e'+e.x),a:mS('e'+e.y),dopo:1};
  if(e.t==='kn')return e.k==='mv'?{da:mS('k'+e.from),a:mS('k'+e.v),dopo:1}:null;
  if(e.t==='robber')return{da:mS('ladro'),a:mS('ladro'),dopo:1};if(e.t==='pirate')return{da:mS('pirata'),a:mS('pirata'),dopo:1};
  if(e.t==='steal')return{html:CDORSO,da:mAv(e.from),a:mAv(e.p)};
  if(e.t==='buydev')return{html:CDORSO,da:'.ctile[data-v=dev]',a:mAv(e.p)};
  if(e.t==='discard')return Array.from({length:Math.min(5,e.n)},(_,i)=>({html:CDORSO,da:mAv(e.p),a:'.cboard',fade:true,attesa:i*50}));
  if(e.t==='counter')return{html:CDORSO,da:mAv(e.p),a:mAv(e.q)};
  if(e.t==='trade'&&(e.give||pr.trade)){const T=e.give?e:pr.trade,via=(o,da,a)=>Object.keys(o).filter(k=>o[k]>0).map(k=>({html:cVol(k),da:mAv(da),a:mAv(a)}));return via(T.give,e.p,e.q).concat(via(T.want,e.q,e.p))}
  if(e.t==='bank')return cDiff(pr,s,e.p).map(([k,n])=>n>0?{html:cVol(k),da:'.cboard',a:mAv(e.p),attesa:260}:{html:cVol(k),da:mAv(e.p),a:'.cboard',fade:true});
  if(e.t==='mono')return s.names.flatMap((_,i)=>i===e.p?[]:cDiff(pr,s,i).filter(x=>x[1]<0).map(([k])=>({html:cVol(k),da:mAv(i),a:mAv(e.p)})));
  if(e.t==='gain'){const out=[],Q=CATAN.geo(s),all=e.all||s.names.map((_,i)=>i===e.p?e.res:{});let n=0;const parte=(k,da,p)=>out.push({html:cVol(k),da,a:mAv(p),scale:.7,attesa:e.all?500+40*n++:60*n++});
   const resto=all.map(g=>Object.assign({},g||{})),num=s.dice?s.dice[0]+s.dice[1]:0;
   if(e.all)s.hexes.forEach((x,i)=>{if(x.num!==num||x.fog||(i===s.robber&&!s.robOff))return;Q.HX[i].v.forEach(v=>{const b=s.bld[v];if(b)[x.t,CMERCE[x.t]].forEach(k=>{const r=resto[b.p];if(k&&r[k]>0){r[k]-=Math.min(r[k],b.k);parte(k,mS('h'+i),b.p)}})})});
   resto.forEach((g,p)=>Object.keys(g).filter(k=>g[k]>0).forEach(k=>parte(k,'.cboard',p)));return out}
  return null}};
