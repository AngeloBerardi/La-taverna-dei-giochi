/* ================= TERRE DI CASCATA: disegni e mappa =================
   Tutto in SVG disegnato da noi, senza emoji: cinque segnalini di legno (un colore e una sagoma per specie), i paesaggi degli habitat, la pigna.
   VMap è la mappa che si trascina, si pizzica e si ingrandisce con la rotella: muove solo il gruppo .vmap, senza ridisegnare la pagina. */
const VDC={o:'#94623a',a:'#dcb671',s:'#f3b4a6',f:'#5b9fd0',v:'#e88a2c'};
const vOc=(x,y,c='#1c100a',r=1.7)=>`<circle cx="${-x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
/* gli animali stanno in un disco di raggio 20 centrato in 0,0 */
const VDA={
 o:'<circle cx="-9" cy="-9" r="5.4" fill="#3d2313"/><circle cx="9" cy="-9" r="5.4" fill="#3d2313"/><circle cx="-9" cy="-9" r="2.5" fill="#b98a5a"/><circle cx="9" cy="-9" r="2.5" fill="#b98a5a"/><ellipse cy="1.5" rx="13" ry="12" fill="#4a2c17"/><ellipse cy="6.8" rx="6.6" ry="5" fill="#e0bd92"/><ellipse cy="4.6" rx="2.8" ry="2" fill="#1c100a"/><path d="M0 6.5V9M-3 9.6Q0 11.4 3 9.6" fill="none" stroke="#1c100a" stroke-width="1.1" stroke-linecap="round"/>'+vOc(5,-1.5,'#f6ecd2'),
 a:'<path d="M-3 -6C-8 -7 -12 -10 -12 -17M-9.5 -10L-16.5 -11M-6.5 -8L-6 -15.5M3 -6C8 -7 12 -10 12 -17M9.5 -10L16.5 -11M6.5 -8L6 -15.5" fill="none" stroke="#5a3718" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="-9.5" cy="-2" rx="4.4" ry="2.2" fill="#6b4322"/><ellipse cx="9.5" cy="-2" rx="4.4" ry="2.2" fill="#6b4322"/><path d="M-6 -6Q0 -9 6 -6L7 3Q5 15 0 16Q-5 15 -7 3Z" fill="#7d4f2a"/><ellipse cy="11.2" rx="4.5" ry="4" fill="#d9b083"/><ellipse cy="9.4" rx="2.6" ry="1.7" fill="#1c100a"/>'+vOc(3.7,-.5),
 s:'<path d="M-5 -7L1 -13.5L6 -5.5ZM-3 8L1 13.5L5 6.5Z" fill="#a83322"/><path d="M-16 1.5Q-4 -13 9 -2.5L17 -9.5Q14 1 17 10.5L9 4Q-4 15 -16 1.5Z" fill="#d2452f"/><path d="M-15.4 2.4Q-3 8 9 3.8Q-4 14.6 -15.4 2.4Z" fill="#ffe3d6"/><path d="M-7.4 -4.6Q-4.6 1 -7.6 6" fill="none" stroke="#8a2616" stroke-width="1.5"/><circle cx="-10.6" cy="-.4" r="1.7" fill="#1c100a"/><g fill="#8a2616"><circle cx="-1" cy="-3.6" r="1"/><circle cx="3" cy="-2" r="1"/><circle cx=".6" cy=".2" r="1"/></g>',
 f:'<path d="M0 -3Q8 -15 19 -9Q16.5 -7 17 -4Q13.5 -3.5 13.5 -.5Q9.5 0 6 4.500L4 10H-4L-6 4.500Q-9.5 0 -13.5 -.5Q-13.5 -3.5 -17 -4Q-16.5 -7 -19 -9Q-8 -15 0 -3Z" fill="#4a2f1c"/><path d="M-5 9H5L7 17L3.5 15.600L0 17.600L-3.5 15.600L-7 17Z" fill="#c96a3a"/><path d="M-4.6 -3Q0 13 4.6 -3Z" fill="#f0dcb8"/><circle cy="-6.5" r="5" fill="#fff6e2"/><path d="M-2 -5.500H2L0 -1Z" fill="#f2b21c"/>'+vOc(2.4,-7.4,'#1c100a',1.2),
 v:'<path d="M-14 -15L-4.5 -8H4.500L14 -15L15 1L0 16.500L-15 1Z" fill="#a83d0c"/><path d="M-11.8 -10.500L-7 -6.500L-11.5 -2.500ZM11.8 -10.500L7 -6.500L11.5 -2.500Z" fill="#3d1a0a"/><path d="M-15 1L-5.5 1.500L0 11L5.5 1.500L15 1L0 16.500Z" fill="#fff4e2"/><ellipse cy="13.6" rx="2.7" ry="2.2" fill="#1c100a"/>'+vOc(5.4,-1.6)};
/* segnalino di legno: r = raggio */
function vTok(a,x,y,r,o={}){return`<g class="vtk${o.cls?' '+o.cls:''}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(r/21).toFixed(3)})">${o.om?'<ellipse cx="1.5" cy="4" rx="21" ry="20" fill="#0007"/>':''}<circle r="20" fill="${VDC[a]}" stroke="${o.om?'#fff3d8':'#2a1b0f'}" stroke-width="${o.om?2.6:1.8}"/>${VDA[a]}</g>`}
const vSvg=(g,cls='')=>`<svg class="vani ${cls}" viewBox="-21.5 -21.5 43 43" aria-hidden="true">${g}</svg>`;
const VAI=Object.fromEntries([...'oasfv'].map(a=>[a,vSvg(vTok(a,0,0,20.5))]));
const VPIG='<path d="M0 -15Q-3 -19 1 -20" fill="none" stroke="#4a2c12" stroke-width="3" stroke-linecap="round"/><path d="M0 -16Q15 -8 12 6Q9 18 0 19Q-9 18 -12 6Q-15 -8 0 -16Z" fill="#a8642c" stroke="#4a2c12" stroke-width="2"/><path d="M-11 -4Q-5 2 0 -5Q5 2 11 -4M-13 4Q-6 10 0 3Q6 10 13 4M-10 12Q-4 16 0 11Q4 16 10 12" fill="none" stroke="#5e3414" stroke-width="2.2"/>';
const vPig=()=>vSvg(VPIG,'pg');
/* paesaggi: un disegnino per spicchio, in una casella da -10 a 10 */
const VHM={M:'<path d="M-11 8L-4 -8L1 1L5 -4L11 8Z" fill="#66717f"/><path d="M-4 -8L-6.8 -1.600L-4.2 -3L-2 -1.200L-.9 -2.400ZM5 -4L3 .4L5 -.4L7 .4Z" fill="#fff"/>',
 F:'<path d="M-5 -9L0 0H-2.500L1 7H-11L-7.5 0H-10Z" fill="#195230"/><path d="M5.5 -4L9.5 3H8L11 8.500H0L3 3H1.500Z" fill="#23683d"/>',
 P:'<path d="M-6 8Q-7 0 -10 -4M-6 8Q-5 -1 -4 -7M-6 8Q-3 1 0 -1M6 8Q5 2 2 -2M6 8Q7 0 8 -5M6 8Q9 3 11 1" fill="none" stroke="#8a741c" stroke-width="2" stroke-linecap="round"/><circle cx="-4" cy="-7" r="2.2" fill="#fff0b8"/><circle cx="8" cy="-5" r="2.2" fill="#e8734a"/>',
 W:'<path d="M-4 8V-4M3 8V-7" stroke="#24604f" stroke-width="1.8"/><rect x="-5.6" y="-8" width="3.2" height="7" rx="1.6" fill="#7a4a22"/><rect x="1.4" y="-10" width="3.2" height="7" rx="1.6" fill="#7a4a22"/><path d="M-11 8.500Q-7 5.5 -3 8.500T5 8.500T12 8.5" fill="none" stroke="#d5f2ea" stroke-width="2"/>',
 R:'<path d="M-11 -4Q-7 -8 -3 -4T5 -4T12 -4M-11 3Q-7 -1 -3 3T5 3T12 3" fill="none" stroke="#bcdcff" stroke-width="2.2" stroke-linecap="round"/>'};
const vHab=h=>`<svg class="vhab" viewBox="-15 -15 30 30" aria-hidden="true"><polygon points="${vHexPts(0,0,14.5)}" fill="${VHC[h]}" stroke="#1b1410"/>${VHM[h]}</svg>`;
/* mini-valle nel posto di ogni giocatore: habitat e segnalini a colpo d'occhio */
function vMiniMap(s,p,segna){const B=s.boards[p].cells,z=10,l=Object.keys(B).map(k=>{const[q,r]=VALLE.QR(k),[x,y]=vPix(q,r,z);return{k,x,y,c:B[k]}});
 const X=l.map(c=>c.x),Y=l.map(c=>c.y),x0=Math.min(...X)-11,y0=Math.min(...Y)-11,w=Math.max(...X)-x0+11,h=Math.max(...Y)-y0+11;
 return`<svg class="vmini" viewBox="${x0.toFixed(0)} ${y0.toFixed(0)} ${w.toFixed(0)} ${h.toFixed(0)}" aria-hidden="true">${l.map(({k,x,y,c})=>`<g${segna?` data-m="${p}:${k}"`:''}>${[0,1,2,3,4,5].map(i=>{const H=VALLE.edgeH(c,i);return`<polygon points="${vEdgeTri(x,y,z,i)}" fill="${VHC[H]}" stroke="${VHC[H]}" stroke-width=".5"/>`}).join('')}${c.tok?`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" fill="${VDC[c.tok]}" stroke="#fff3d8" stroke-width="1.6"/>`:''}</g>`).join('')}</svg>`}
/* ---- mappa: spostamento e ingrandimento restano tra un ridisegno e l'altro, per ogni valle guardata ---- */
const VMap={k:'',s:1,x:0,y:0,hov:null,pt:new Map(),mosso:0,ferma:0,
 per(k){if(VMap.k!==k){VMap.k=k;VMap.centra()}},
 centra(){VMap.s=1;VMap.x=VMap.y=0},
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
  const[x,y]=e.dataset.xy.split(',').map(Number);g.innerHTML=vTileSVG({t:d.t,rot:ui.vrot||0,tok:null},x,y,29,{sel:1})},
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
