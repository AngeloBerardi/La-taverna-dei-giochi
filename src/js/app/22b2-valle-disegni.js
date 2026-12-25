/* ================= TERRE DI CASCATA: disegni e mappa =================
   I pezzi sono immagini rese in Blender (tools/cascata3d/, in assets/cascata/): terre in rilievo viste dall'alto, dischi di legno, pigna, scene delle
   carte. Una tessera intera è un'immagine (t-F0…2), una doppia è fatta di due metà già girate (t-F-0a… = Foresta sui lati 0, 1, 2): si gira la forma,
   mai la figura, così la luce resta la stessa. In SVG ci sono la mappa, le evidenziazioni, i segni e le mini-valli.
   VMap è la mappa che si trascina, si pizzica e si ingrandisce con la rotella: muove solo il gruppo .vmap, senza ridisegnare la pagina. */
const vUrl=n=>'/assets/cascata/'+n+'.webp',vN=n=>+n.toFixed(2);
const VDC={o:'#6b3f22',a:'#d9a526',s:'#cf2f63',f:'#3f9fe0',v:'#ea6a1c'};
let vPronte=0;const vTieni=[];
/* le immagini si scaricano appena si apre la partita: una tessera nuova non appare mai vuota */
function vPrecarica(){if(vPronte||typeof Image==='undefined')return;vPronte=1;const l=['pigna','carta'];
 [...'oasfv'].forEach(a=>l.push('d-'+a,'i-'+a,'c-'+a));
 [...'MFPWR'].forEach(h=>{for(let i=0;i<3;i++)l.push('t-'+h+i);for(let r=0;r<6;r++)l.push(`t-${h}-${r}a`,`t-${h}-${r}b`)});
 l.forEach(n=>{const i=new Image();i.decoding='async';i.src=vUrl(n);vTieni.push(i)})}
const vImg=(n,x,y,w,h,cls='')=>`<image href="${vUrl(n)}" x="${vN(x)}" y="${vN(y)}" width="${vN(w)}" height="${vN(h)}"${cls?` class="${cls}"`:''}/>`;
/* terreno della tessera con centro in 0,0 e raggio z: prima lo spessore di cartone e terra, poi le due metà (quella più in alto per prima) */
function vTerra(c,z,o={}){const id=c.t.id||0,u=n=>vImg('t-'+n,-z,-z*1.4533,z*2,z*2.56),l=[];
 if(c.t.h.length===1)l.push(c.t.h[0]+id%3);else{const v='ab'[id&1],r=c.rot%6,q=(r+3)%6,alto=k=>Math.sin((k+1)*Math.PI/3);l.push(...[[c.t.h[0],r],[c.t.h[1],q]].sort((a,b)=>alto(b[1])-alto(a[1])).map(([h,k])=>`${h}-${k}${v}`))}
 const a=z*.876,b=z*.506,s=z*(o.alto||.15);
 return`<path d="M${vN(-a)} ${vN(b)}V${vN(b+s)}L0 ${vN(z*1.012+s)}L${vN(a)} ${vN(b+s)}V${vN(b)}Z" fill="#6d4a2b"/><path d="M0 ${vN(z)}V${vN(z*1.012+s)}L${vN(a)} ${vN(b+s)}V${vN(b)}Z" fill="#0003"/><path d="M${vN(-a)} ${vN(b+s*.45)}L0 ${vN(z*1.012+s*.45)}L${vN(a)} ${vN(b+s*.45)}" fill="none" stroke="#c49a63" stroke-width="${vN(z*.022)}"/>${l.map(u).join('')}`}
/* disco di legno spesso, centrato in x,y con raggio r (l'ombra resta a terra) */
const vDisco=(a,x,y,r,cls='')=>`<ellipse cx="${vN(x+r*.1)}" cy="${vN(y+r*.2)}" rx="${vN(r*1.06)}" ry="${vN(r)}" fill="#0006"/><g class="vdk${cls}">${vImg('d-'+a,x-r*1.01,y-r*1.2,r*2.02,r*2.262)}</g>`;
/* gli animali che la tessera accoglie, stampati; o il disco di chi ci vive. Le tessere di una sola specie hanno il cerchio tratteggiato e la pigna */
const VPO={1:[[0,0,.37]],2:[[-.32,0,.3],[.32,0,.3]],3:[[0,-.3,.285],[-.3,.22,.285],[.3,.22,.285]]};
function vAbit(c,z){if(c.tok)return vDisco(c.tok,0,0,z*.49);let g='';
 if(c.t.k)g+=`<circle r="${vN(z*.49)}" fill="#1b14104d" stroke="#fff6d8" stroke-width="${vN(z*.05)}" stroke-dasharray="${vN(z*.13)} ${vN(z*.08)}"/>`;
 VPO[c.t.a.length].forEach(([x,y,r],j)=>{const a=c.t.a[j];g+=`<ellipse cx="${vN((x+.03)*z)}" cy="${vN((y+.06)*z)}" rx="${vN(r*z)}" ry="${vN(r*z)}" fill="#0006"/>`+vImg('i-'+a,(x-r)*z,(y-r)*z,2*r*z,2*r*z,'vtk')});
 if(c.t.k)g+=vImg('pigna',z*.24,z*.12,z*.42,z*.467,'vpg');return g}
/* una tessera intera col centro in cx,cy: sentiero, voli, anteprima col mouse */
function vTileSVG(c,cx,cy,z,o={}){return`<g transform="translate(${vN(cx)} ${vN(cy)})"><g class="vgt">${vTerra(c,z)}</g>${o.sel?`<polygon points="${vHexPts(0,0,z)}" fill="none" stroke="#fff6d8" stroke-width="${vN(z*.075)}" stroke-linejoin="round"/>`:''}${vAbit(c,z)}</g>`}
function vMiniTile(t,sel,rot=0){return`<svg viewBox="-28 -40 56 76" width="56" height="76" aria-hidden="true">${vTileSVG({t,rot,tok:null},0,0,30,{sel})}</svg>`}
const VAI=Object.fromEntries([...'oasfv'].map(a=>[a,`<img class="vani" src="${vUrl('i-'+a)}" alt="" draggable="false">`]));
const vGet=a=>`<img class="vget" src="${vUrl('d-'+a)}" alt="" draggable="false">`;
const vPig=()=>`<img class="vani pg" src="${vUrl('pigna')}" alt="" draggable="false">`;
/* habitat nella legenda: la tessera vera, piccola */
const vHab=h=>`<svg class="vhab" viewBox="-27 -40 54 74" aria-hidden="true">${vImg('t-'+h+'0',-30,-43.6,60,76.8)}</svg>`;
/* mini-valle nel posto di ogni giocatore: habitat e segnalini a colpo d'occhio */
function vMiniMap(s,p,segna){const B=s.boards[p].cells,z=10,l=Object.keys(B).map(k=>{const[q,r]=VALLE.QR(k),[x,y]=vPix(q,r,z);return{k,x,y,c:B[k]}});
 const X=l.map(c=>c.x),Y=l.map(c=>c.y),x0=Math.min(...X)-11,y0=Math.min(...Y)-11,w=Math.max(...X)-x0+11,h=Math.max(...Y)-y0+11;
 return`<svg class="vmini" viewBox="${x0.toFixed(0)} ${y0.toFixed(0)} ${w.toFixed(0)} ${h.toFixed(0)}" aria-hidden="true">${l.map(({k,x,y,c})=>`<g${segna?` data-m="${p}:${k}"`:''}>${[0,1,2,3,4,5].map(i=>{const H=VALLE.edgeH(c,i);return`<polygon points="${vEdgeTri(x,y,z,i)}" fill="${VHC[H]}" stroke="${VHC[H]}" stroke-width=".5"/>`}).join('')}${c.tok?`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5.200" fill="${VDC[c.tok]}" stroke="#fff3d8" stroke-width="1.700"/>`:''}</g>`).join('')}</svg>`}
/* gruppi della valle che contano: per illuminare i corridoi e i punti finali (le regole restano nel motore) */
const vVic=k=>{const[q,r]=VALLE.QR(k);return VALLE.DIRS.map(([a,b])=>VALLE.K(q+a,r+b))};
function vCorr(B,h,da){const visto=new Set([da]),out=[{k:da,d:0}];for(let i=0;i<out.length;i++){const{k,d}=out[i];vVic(k).forEach((y,e)=>{if(B[y]&&!visto.has(y)&&VALLE.edgeH(B[k],e)===h&&VALLE.edgeH(B[y],(e+3)%6)===h){visto.add(y);out.push({k:y,d:d+1})}})}return out}
function vCorrMax(B,h){let m=[];Object.keys(B).forEach(k=>{if(B[k].t.h.includes(h)&&!m.some(x=>x.k===k)){const g=vCorr(B,h,k);if(g.length>m.length)m=g}});return m.map(x=>x.k)}
/* la mezza tessera (o tutta) di un habitat, per il bagliore */
function vParte(c,h,z){const l=[0,1,2,3,4,5].filter(i=>VALLE.edgeH(c,i)===h);if(l.length===6)return vHexPts(0,0,z);const r=l.find(i=>!l.includes((i+5)%6)),P=[];
 for(let j=0;j<4;j++){const a=Math.PI/180*(60*(r+j)-30);P.push((z*Math.cos(a)).toFixed(1)+','+(-z*Math.sin(a)).toFixed(1))}return P.join(' ')}
/* gruppi di caselle che danno punti per una specie: [[caselle], punti] */
function vPunti(B,a){const T=VALLE,ks=Object.keys(B).filter(k=>B[k].tok===a),vic=k=>vVic(k).filter(y=>B[y]&&B[y].tok===a);
 if(a==='v')return ks.map(k=>[[k],new Set(vVic(k).filter(y=>B[y]&&B[y].tok).map(y=>B[y].tok)).size]).filter(g=>g[1]);
 if(a==='f')return ks.filter(k=>!vic(k).length).map(k=>[[k],0]);
 if(a==='a'){const usati=new Set(),out=[];for(;;){let m=null;ks.forEach(k=>{if(usati.has(k))return;[0,1,5].forEach(d=>{const l=[k];let[q,r]=T.QR(k);for(;;){q+=T.DIRS[d][0];r+=T.DIRS[d][1];const y=T.K(q,r);if(B[y]&&B[y].tok==='a'&&!usati.has(y))l.push(y);else break}if(!m||l.length>m.length)m=l})});
   if(!m)return out;m=m.slice(0,4);m.forEach(k=>usati.add(k));out.push([m,T.T_ELK[m.length]])}}
 const visto=new Set(),gr=[];ks.forEach(k=>{if(visto.has(k))return;const g=[k];visto.add(k);for(let i=0;i<g.length;i++)vic(g[i]).forEach(y=>{if(!visto.has(y)){visto.add(y);g.push(y)}});gr.push(g)});
 return a==='o'?gr.filter(g=>g.length===2).map(g=>[g,0]):gr.filter(g=>g.every(k=>vic(k).length<=2)).map(g=>[g,T.T_SALM[Math.min(7,g.length)]])}
/* schema di una carta dei punti: esagoni con i dischi al posto giusto */
const VSC={o:[[0,0,'o'],[1,0,'o'],[0,1,''],[1,-1,''],[-1,1,''],[2,-1,'']],a:[[0,0,'a'],[1,0,'a'],[2,0,'a'],[3,0,'a']],s:[[0,1,'s'],[1,0,'s'],[2,0,'s'],[2,1,'s'],[1,1,'']],f:[[0,0,'f'],[1,0,''],[-1,0,''],[0,-1,''],[1,-1,''],[0,1,''],[-1,1,'']],v:[[0,0,'v'],[1,0,'o'],[-1,0,'s'],[1,-1,'f'],[-1,1,'a'],[0,1,''],[0,-1,'']]};
function vSchema(a){const z=10,l=VSC[a].map(([q,r,t])=>[...vPix(q,r,z),t]),X=l.map(c=>c[0]),Y=l.map(c=>c[1]),x0=Math.min(...X)-10,y0=Math.min(...Y)-11,w=Math.max(...X)-x0+10,h=Math.max(...Y)-y0+11;
 return`<svg class="vsch" viewBox="${vN(x0)} ${vN(y0)} ${vN(w)} ${vN(h)}" aria-hidden="true">${l.map(([x,y,t])=>`<polygon points="${vHexPts(x,y,9.4)}" fill="${t?'#fff8e4':'#e0cfa4'}" stroke="#a98a55" stroke-width="1"/>${t?vImg('i-'+t,x-7,y-7,14,14):''}`).join('')}</svg>`}
/* ---- mappa: spostamento e ingrandimento restano tra un ridisegno e l'altro, per ogni valle guardata ---- */
const VMap={k:'',s:1,x:0,y:0,hov:null,pt:new Map(),mosso:0,ferma:0,
 per(k){if(VMap.k!==k){VMap.k=k;VMap.centra()}},
 centra(){VMap.s=1;VMap.x=VMap.y=0},quadro:null,
 get fuori(){return VMap.s!==1||!!VMap.x||!!VMap.y},
 tr:(cx,cy)=>`translate(${(cx+VMap.x-cx*VMap.s).toFixed(2)} ${(cy+VMap.y-cy*VMap.s).toFixed(2)}) scale(${VMap.s.toFixed(3)})`,
 el:()=>document.querySelector('#app .vwrap .vmap'),
 applica(){const g=VMap.el();if(!g)return;const[cx,cy]=g.dataset.c.split(',').map(Number);VMap.x=Math.max(-cx*2*VMap.s,Math.min(cx*2*VMap.s,VMap.x));VMap.y=Math.max(-cy*2*VMap.s,Math.min(cy*2*VMap.s,VMap.y));
  g.setAttribute('transform',VMap.tr(cx,cy));g.closest('.vwrap').classList.toggle('mosso',VMap.fuori)},
 /* ingrandisce tenendo fermo il punto dello schermo indicato (o il centro) */
 zoom(f,px,py){const g=VMap.el();if(!g)return;const svg=g.ownerSVGElement,m=svg.getScreenCTM(),[cx,cy]=g.dataset.c.split(',').map(Number),s=Math.max(.6,Math.min(4,VMap.s*f)),k=s/VMap.s;
  const ux=px==null?0:(px-m.e)/m.a-cx,uy=py==null?0:(py-m.f)/m.d-cy;VMap.x=ux-k*(ux-VMap.x);VMap.y=uy-k*(uy-VMap.y);VMap.s=s;VMap.applica()},
 passo(v){if(v==='0')VMap.centra();else VMap.zoom(+v>0?1.3:1/1.3);VMap.applica()},
 giu(e){if(e.button||!e.target.closest||!e.target.closest('#app .vwrap')||e.target.closest('.vzoom'))return;if(!VMap.pt.size)VMap.mosso=0;VMap.pt.set(e.pointerId,{x:e.clientX,y:e.clientY})},
 muovi(e){const a=VMap.pt.get(e.pointerId);if(!a)return;const g=VMap.el();if(!g){VMap.pt.clear();return}const m=g.ownerSVGElement.getScreenCTM(),dx=e.clientX-a.x,dy=e.clientY-a.y;
  if(!VMap.mosso){if(VMap.pt.size<2&&Math.hypot(dx,dy)<8)return;VMap.mosso=1}
  if(VMap.pt.size===1){VMap.x+=dx/m.a;VMap.y+=dy/m.d;VMap.applica()}
  else{const b=[...VMap.pt].find(([i])=>i!==e.pointerId)[1],d0=Math.hypot(a.x-b.x,a.y-b.y)||1,d1=Math.hypot(e.clientX-b.x,e.clientY-b.y)||1;VMap.x+=dx/2/m.a;VMap.y+=dy/2/m.d;VMap.zoom(d1/d0,(e.clientX+b.x)/2,(e.clientY+b.y)/2)}
  a.x=e.clientX;a.y=e.clientY},
 su(e){if(!VMap.pt.delete(e.pointerId)||VMap.pt.size||!VMap.mosso)return;VMap.ferma=1;setTimeout(()=>{VMap.ferma=0},60)},
 /* la tessera scelta appare dove passa il mouse (o il fuoco della tastiera) prima di toccare */
 mostra(e){const k=e?e.dataset.v:null,g=document.querySelector('#app .vwrap .vhov');VMap.hov=k;if(!g)return;const d=k&&ui.vtile!=null&&G.disp[ui.vtile];if(!d||!d.t){g.innerHTML='';return}
  const[x,y]=e.dataset.xy.split(',').map(Number);g.innerHTML=vTileSVG({t:d.t,rot:ui.vrot||0,tok:null},x,y,30,{sel:1})},
 tasto(e){if(e.ctrlKey||e.metaKey||e.altKey||ui.tv||!(ui.screen==='game'&&G&&G.g==='valle')||ui.modal||ui.sheet||ui.rules||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName||''))return;const k=e.key;
  if(k==='+'||k==='-'){e.preventDefault();return VMap.passo(k==='+'?'1':'-1')}
  if(!/^r$/i.test(k)||!myTurn()||ui.vtile==null||G.phase!=='pick')return;e.preventDefault();valClick('vrot',e.shiftKey?'-1':'1')}
};
document.addEventListener('pointerdown',VMap.giu);document.addEventListener('pointermove',VMap.muovi,{passive:true});['pointerup','pointercancel'].forEach(n=>document.addEventListener(n,VMap.su));
document.addEventListener('click',e=>{if(VMap.ferma){VMap.ferma=0;e.preventDefault();e.stopImmediatePropagation()}},true);
document.addEventListener('wheel',e=>{if(!e.target.closest||!e.target.closest('#app .vwrap'))return;e.preventDefault();VMap.zoom(Math.exp(-Math.max(-60,Math.min(60,e.deltaY))/300),e.clientX,e.clientY)},{passive:false});
document.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse'||!e.target.closest)return;const t=e.target.closest('#app [data-a=vspot]');if(t)VMap.mostra(t);else if(VMap.hov)VMap.mostra(null)});
document.addEventListener('focusin',e=>{const t=e.target.closest&&e.target.closest('#app [data-a=vspot]');if(t)VMap.mostra(t)});
document.addEventListener('keydown',VMap.tasto,true);
