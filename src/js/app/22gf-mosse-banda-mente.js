/* ================= MOSSE DI BANDA E MENTI =================
   Ultima mossa e voli (vedi 22gd-mosse.js) dei tre cooperativi, e i tasti delle Menti. */
/* gettone in volo: la copia ha la misura che aveva sul tavolo (che è ingrandito dal riquadro) */
const gVolo=(r,st)=>{const e=[...document.querySelectorAll('#app '+mS('ch'+st))][0],w=e?e.getBoundingClientRect().width:46;return`<div style="width:${w}px;height:${w}px"><div style="--cs:${w}px" class="gchip c${GCOL[r]}"><i>${gStelle(st)}</i><b>${st}</b></div></div>`};
MOSSE.gang={
 segna:(e,s)=>e.t==='take'?mS('ch'+e.star):e.t==='reveal'?Array.from({length:e.k},(_,i)=>`#board .bslot:nth-child(${s.board.length-i}) .card`):null,
 /* il gettone va davanti a chi lo prende; quello che lascia torna al centro */
 vola:(e,s,pr)=>{if(e.t!=='take')return null;const v=pr.chips[e.r].indexOf(e.p)+1;return[e.star,v].filter(Boolean).map(st=>({html:gVolo(e.r,st),da:mS('ch'+st),a:mS('ch'+st),dopo:1,zoom:1.3}))}};
/* la carta parte dalla mano (la mia) o dal posto di chi gioca e atterra sulla pila, già della misura giusta */
MOSSE.mind=MOSSE.mindx={
 segna:e=>e.t==='play'?`#mp${MIND.col(e.c)} .mtop`:e.t==='err'||e.t==='star'?'.mbr .mcd':null,
 vola:(e,s,pr,mia)=>{if(e.t!=='play')return null;const k=MIND.col(e.c),a=`#mp${k} .mtop`,t=document.querySelector(`#mp${k} .mst0>:last-child`),w=t?t.getBoundingClientRect().width:120,da=mia?`.mhand .mcd.can.${k}`:null,q=da&&document.querySelector(da);
  return q?{da,a,dopo:1,scale:w/(q.getBoundingClientRect().width||w)}:{html:mcardH(e.blind?null:e.c,{cls:'sm'}),da:mS('ms'+e.p),a,dopo:1,scale:w/64}}};
/* tasti delle Menti: Spazio gioca (se la carta possibile è una sola), F fermi, S shuriken; 1 e 2 li mette la vista */
document.addEventListener('keydown',e=>{if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.repeat||ui.tv||ui.screen!=='game'||!G||(G.g!=='mind'&&G.g!=='mindx')||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName||'')||Tasti.aperto||Tasti.finestra())return;
 if(e.key===' '&&e.target.closest&&e.target.closest('#app [data-a]'))return;
 const q={' ':'.mhand [data-a=mplay]',f:'.h2-az [data-a=mstop]',s:'.h2-az [data-a=mstar]:not([data-v])'}[e.key.toLowerCase()],l=q?document.querySelectorAll('#app '+q):[];
 if(l.length!==1||l[0].disabled){if(e.key===' ')e.preventDefault();return}e.preventDefault();Tasti.segna();Tasti.fuoco=null;l[0].click()},true);
