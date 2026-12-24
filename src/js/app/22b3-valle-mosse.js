/* ================= TERRE DI CASCATA: movimenti =================
   VA tiene le animazioni ancora in corso e le rimette dopo ogni ridisegno (la pagina si rifà da capo, il movimento no).
   VMO sono i gesti di chi gioca: la coppia si alza, la tessera va sul posto e gira, il disco va sulla tessera.
   VLFX sono le mosse di tutti: la tessera cade e fa ondeggiare le vicine, il corridoio si accende, il disco dondola, la pigna vola al suo contatore,
   sul sentiero scivolano i pezzi nuovi, i punti contano; alla fine le specie si contano una alla volta illuminando i gruppi. */
const VA={l:[],
 vai(q,kf,o={}){if(RM||SP<.02)return;const a={q,kf,o:{fill:'backwards',easing:'ease-out',...o,duration:(o.duration||300)*SP,delay:(o.delay||0)*SP},t:performance.now()};VA.l.push(a);VA.metti(a)},
 metti(a){document.querySelectorAll('#app '+a.q).forEach(e=>{if(!e.animate||(e._va||(e._va=new Set())).has(a))return;e._va.add(a);e.animate(a.kf,a.o).currentTime=performance.now()-a.t})},
 /* dopo ogni disegno: animazioni in corso, inquadratura che scivola quando la valle si allarga, uccelli al punto del volo in cui erano */
 dopo(){const n=performance.now();VA.l=VA.l.filter(a=>n-a.t<a.o.duration+a.o.delay);VA.l.forEach(VA.metti);
  document.querySelectorAll('#app .vucc').forEach(e=>{e.style.animationDelay=-(Date.now()/1000%60).toFixed(2)+'s'});
  const v=document.querySelector('#app .vwrap .vboard');if(!v)return;const q=v.dataset.q,p=VMap.quadro;VMap.quadro={k:VMap.k,q};if(!p||p.k!==VMap.k||p.q===q)return;
  const r=v.getBoundingClientRect(),[x0,y0,W0,H0]=p.q.split(',').map(Number),[x1,y1,W1,H1]=q.split(',').map(Number),k=Math.min(r.width/W0,r.height/H0)/Math.min(r.width/W1,r.height/H1);if(!k||!isFinite(k))return;
  VA.vai('.vwrap .vscivola',[{transform:`translate(${W1/2-k*(W1/2+x0-x1)}px,${H1/2-k*(H1/2+y0-y1)}px) scale(${k})`},{transform:'none'}],{duration:420,easing:'cubic-bezier(.3,.8,.3,1)'})}
};
const vCen=r=>({x:r.left+r.width/2,y:r.top+r.height/2,r});
/* lo stesso rettangolo, più stretto e con lo stesso centro */
const vRett=(r,k)=>({left:r.left+r.width*(1-k)/2,top:r.top,width:r.width*k,height:r.height});
const vNodo=h=>{const d=document.createElement('div');d.innerHTML=h;return d.firstElementChild};
/* un pezzo disegnato apposta vola da un rettangolo a un altro: parte e arriva grande quanto i pezzi veri */
function vVolo(html,da,a,o={}){if(!da||!a||!da.width||!a.width)return Promise.resolve();const n=vNodo(html);n.style.width=da.width+'px';n.style.height=da.height+'px';n.style.pointerEvents='none';return volaNodi([{n,r:da}],vCen(a),{scale:a.width/da.width,...o})}
const vNascondi=(q,ms)=>VA.vai(q,[{opacity:0},{opacity:0}],{duration:ms});
const VMO={da:q=>{const e=[...document.querySelectorAll('#app '+q)].find(x=>x.getBoundingClientRect().width>0);return e?e.getBoundingClientRect():null},
 alza(i){VA.vai(`.vpair[data-i="${i}"]`,[{transform:'none'},{transform:'translateY(-12px) scale(1.07)',offset:.55},{transform:'translateY(-5px)'}],{duration:260})},
 /* la tessera scelta va dal sentiero (o dal posto di prima) al posto toccato */
 porta(da){if(!da||RM||SP<.02||!ui.vspot)return;const d=G.disp[ui.vtile],rot=ui.vrot||0;Snd.play('whoosh');vNascondi('.vghost',250);requestAnimationFrame(()=>{const a=VMO.da('.vghost .vgt');if(!a||!d||!d.t)return;const l=a.width*56/60;
   vVolo(vMiniTile(d.t,0,rot),{left:da.left+da.width/2-l*.42,top:da.top+da.height/2-l*.57,width:l*.84,height:l*1.14},vRett(a,56/60),{dur:250,arco:18,zoom:1.1})})},
 gira(v){VA.vai('.vghost .vgt',[{transform:`rotate(${-60*v}deg)`},{transform:`rotate(${5*v}deg)`,offset:.75},{transform:'none'}],{duration:240})},
 portaDisco(da,k){if(!da||RM||SP<.02)return;const q=`[data-c="${G.cur}:${k}"]`;vNascondi('.vwrap '+q,230);requestAnimationFrame(()=>{const a=VMO.da('.vwrap '+q+' .vdk');if(a)vVolo(vGet(G.held),da,a,{dur:230,arco:26,zoom:1.15})})}
};
/* uccelli che passano ogni tanto sulla valle: due sagome, solo trasformazioni (le muove la scheda grafica) */
const vUccelli=()=>RM?'':`<div class="vcielo" aria-hidden="true">${[0,1].map(i=>`<i class="vucc u${i}"><svg viewBox="0 0 40 16" width="26" height="11"><path d="M1 6Q9 -1 20 9Q31 -1 39 6Q30 4 20 14Q10 4 1 6Z" fill="#3b2a1a"/></svg></i>`).join('')}</div>`;
/* i punti salgono contando */
function vConta(da,a,ms=700){if(RM||SP<.02)return;const t0=performance.now(),D=ms*SP,giro=()=>{const t=Math.min(1,(performance.now()-t0)/D),e=1-(1-t)*(1-t);a.forEach((n,i)=>{if(n===da[i])return;document.querySelectorAll(`#app [data-vn="${i}"]`).forEach(x=>{x.textContent=Math.round(da[i]+(n-da[i])*e)})});if(t<1)requestAnimationFrame(giro)};
 a.forEach((n,i)=>{if(n!==da[i])VA.vai(`[data-vn="${i}"]`,[{transform:'none'},{transform:'scale(1.35)',offset:.4},{transform:'none'}],{duration:ms})});requestAnimationFrame(giro)}
const vTot=s=>{try{return VALLE.score(s).map(d=>d.tot)}catch(e){return s.names.map(()=>0)}};
const vSlot=(pr,t)=>pr.disp.findIndex(d=>d.t&&d.t.id===t.id);
/* ultima mossa e voli sul telefono e sul computer (22gd-mosse.js): la mia tessera è già sul posto, quella degli altri va dal sentiero alla loro mini-valle */
const VMOSSE={segna:e=>e.t==='place'||e.t==='token'?mS(e.p+':'+e.q+','+e.r):null,
 vola:(e,s,pr,mia)=>{if(mia)return null;const a=mS(e.p+':'+e.q+','+e.r),c=s.boards[e.p]&&s.boards[e.p].cells[e.q+','+e.r];
  if(e.t==='place'){const i=vSlot(pr,c.t);return[{html:vMiniTile(c.t,0,c.rot),da:`.vpair[data-i="${i}"] .vpt`,a,scale:.4,dur:620,dopo:1},...(s.held?[{html:`<span class="vheld">${vGet(s.held)}</span>`,da:`.vpair[data-i="${i}"] .vpk`,a:mAv(e.p),scale:.6,dur:620}]:[])]}
  return e.t==='token'?{html:`<span class="vheld">${vGet(e.an)}</span>`,da:mAv(e.p),a,scale:.35,dur:560}:null}};
/* la tessera tocca terra: rimbalzo, le vicine ondeggiano, poi si accendono i corridoi che si sono uniti */
function vCade(ns,e){const B=ns.boards[e.p].cells,k=e.q+','+e.r,id=e.p+':'+k,su=[{transform:'translate(0,-9px) scale(1.09)'},{transform:'translate(0,1px) scale(1)',offset:.5},{transform:'translate(0,-2px) scale(1.01)',offset:.74},{transform:'none'}];
 VA.vai(`[data-t="${id}"]`,su,{duration:420,easing:'ease-in'});VA.vai(`[data-c="${id}"]`,su,{duration:420,easing:'ease-in'});
 const v=vVic(k),due=new Set();v.forEach(y=>{if(B[y])vVic(y).forEach(x=>{if(B[x]&&x!==k&&!v.includes(x))due.add(x)})});
 const spinta=(y,f,d)=>{const[x0,y0]=vPix(e.q,e.r,1),[x1,y1]=vPix(...VALLE.QR(y),1),n=Math.hypot(x1-x0,y1-y0)||1,dx=(x1-x0)/n*f,dy=(y1-y0)/n*f,kf=[{transform:'none'},{transform:`translate(${dx}px,${dy-f*.6}px)`,offset:.3},{transform:`translate(${-dx*.3}px,${f*.25}px)`,offset:.65},{transform:'none'}];
  VA.vai(`[data-t="${e.p}:${y}"]`,kf,{duration:460,delay:d});VA.vai(`[data-c="${e.p}:${y}"]`,kf,{duration:460,delay:d})};
 v.forEach(y=>{if(B[y])spinta(y,2.6,170)});due.forEach(y=>spinta(y,1.1,260));
 const l=[];let nome='';B[k].t.h.forEach(h=>{const g=vCorr(B,h,k);if(g.length<2)return;g.forEach(x=>l.push({k:x.k,h,d:x.d}));if(g.length>=vCorrMax(B,h).length)nome=(nome?nome+' · ':'')+VALLE.HN[h]+' '+g.length});
 ui.vluce=l.length?{p:e.p,l}:null;l.forEach(x=>VA.vai(`[data-l="${x.h}:${x.k}"]`,[{opacity:0},{opacity:.85,offset:.3},{opacity:.5,offset:.6},{opacity:0}],{duration:900,delay:380+x.d*130}));
 setTimeout(()=>{Snd.play('rock');const c=VMO.da(`[data-t="${id}"]`);if(!c)return;burst(c.left+c.width/2,c.top+c.height*.8,['#d8c49a','#b89a68','#8fbf5a'],14,{v:2.4,jx:c.width*.8,up:1,g:.08,r:2.4,dec:.03});if(nome&&VMO.da(`[data-t="${id}"]`))setTimeout(()=>flt(`#app [data-t="${id}"]`,nome,'vfl',0,-c.height*.42),260*SP)},190*SP)}
function vPosa(ns,e){const id=e.p+':'+e.q+','+e.r;VA.vai(`[data-c="${id}"] .vdk`,[{transform:'translate(0,-13px) rotate(-9deg)'},{transform:'translate(0,1px) rotate(7deg)',offset:.38},{transform:'translate(0,-2px) rotate(-4deg)',offset:.6},{transform:'rotate(2deg)',offset:.8},{transform:'none'}],{duration:560,easing:'ease-in-out'});
 VA.vai(`[data-t="${id}"]`,[{transform:'none'},{transform:'translate(0,1.600px) scale(.985)',offset:.45},{transform:'none'}],{duration:480})}
/* sul sentiero: i dischi rimescolati rotolano, le coppie nuove scivolano dentro */
function vSentiero(prev,ns){const mescola=ns.ev.some(e=>e.t==='wipe');let n=0;ns.disp.forEach((d,i)=>{const p=prev.disp[i],q=`.vpair[data-i="${i}"]`;
  if(d.t&&(!p.t||p.t.id!==d.t.id))VA.vai(q+' .vpt',[{transform:'translate(46px,-14px) rotate(14deg)',opacity:0},{transform:'translate(-4px,0) rotate(-2deg)',opacity:1,offset:.7},{transform:'none',opacity:1}],{duration:460,delay:120+n*70});
  if(d.k&&(p.k!==d.k||!p.k||mescola)){VA.vai(q+' .vpk',[{transform:'translate(34px,-20px) rotate(200deg)',opacity:0},{transform:'translate(-3px,0) rotate(-16deg)',opacity:1,offset:.7},{transform:'none',opacity:1}],{duration:520,delay:200+n*80});n++}})}
/* conteggio finale: specie, corridoi, pigne; sulla valle si accende ciò che dà punti, accanto i punti di ognuno */
const VNF={M:'Montagna più lunga',F:'Foresta più lunga',P:'Prateria più lunga',W:'Palude più lunga',R:'Fiume più lungo',n:'Pigne rimaste'};
function vFinH(s,f){const v=f.v,an='oasfv'.includes(v);
 return`<div class="vfin">${an?`<img src="${vUrl('c-'+v)}" alt="">`:v==='n'?vPig():vHab(v)}<div><b>${an?VALLE.AN[v]+': '+VGOAL[v][0].toLowerCase():VNF[v]}</b><ul>${s.names.map((n,i)=>`<li style="--pc:${VPC[i]}"><span>${esc(n)}</span><strong>+${f.pt[i]}</strong></li>`).join('')}</ul></div>${ui.tv?'':'<button data-a="vsalta" aria-label="Salta il conteggio">Salta</button>'}</div>`}
async function vFinale(ns){const D=ns.over.det,par=ns.names.map(()=>0),val=(d,v)=>'oasfv'.includes(v)?d.an[v]:v==='n'?d.nat:d.cor[v]+(d.bon[v]||0);ui.vsalta=0;
 for(const v of 'oasfvMFPWRn'){const pt=D.map(d=>val(d,v)||0);if(ui.vsalta||!pt.some(x=>x))continue;const da=par.slice();ui.vfin={v,pt,par:par.slice()};render();
  VA.vai('.vfin',[{transform:'translateY(-14px)',opacity:0},{transform:'none',opacity:1}],{duration:220});VA.vai('.vsegna',[{opacity:0},{opacity:1}],{duration:260});VA.vai('.vpiu rect,.vpiu text',[{transform:'scale(0)'},{transform:'scale(1.25)',offset:.6},{transform:'none'}],{duration:420,delay:180});Snd.play(v==='n'?'redeem':'chip');
  pt.forEach((x,i)=>{par[i]+=x});await W(260);if(!ui.vsalta){ui.vfin.par=par.slice();render();vConta(da,par,420)}
  for(let t=0,n='oasfv'.includes(v)?17:11;t<n&&!ui.vsalta;t++)await W(50)}
 ui.vfin=null}
const VLFX={async pre(prev,ns){const c={sc:vTot(prev)};if(ui.tv)for(const e of ns.ev){if(e.t==='place'){const t=ns.boards[e.p].cells[e.q+','+e.r].t;c.da=VMO.da(`.vpair[data-i="${vSlot(prev,t)}"] .vpt svg`)}else if(e.t==='token')c.dk=VMO.da('.vtv-held img')}return c},
 async run(prev,ns,own,cx={}){if(!ui.tv)ui.vview=null;const calmo=RM||SP<.02,adesso=vTot(ns);if(!ns.over)vConta(cx.sc||adesso,adesso);
  for(const e of ns.ev){const id=e.p+':'+e.q+','+e.r;
   if(e.t==='place'){const c=ns.boards[e.p].cells[e.q+','+e.r];if(ui.tv&&cx.da&&!calmo){vNascondi(`[data-t="${id}"]`,620);vNascondi(`[data-c="${id}"]`,620);Snd.play('whoosh');await W(40);const a=VMO.da(`[data-t="${id}"]`);if(a)await vVolo(vMiniTile(c.t,0,c.rot),cx.da,vRett(a,56/60),{dur:560,arco:70})}
    vCade(ns,e);await W(own?230:420)}
   else if(e.t==='token'){if(ui.tv&&cx.dk&&!calmo){vNascondi(`[data-c="${id}"]`,520);await W(40);const a=VMO.da(`[data-t="${id}"]`);if(a)await vVolo(vGet(e.an),cx.dk,vRett(a,.5),{dur:460,arco:60})}
    vPosa(ns,e);await W(own?120:220);Snd.play(e.pine?'redeem':'build');
    if(e.pine&&!calmo){const a=document.querySelector(`#app [data-t="${id}"]`)||document.querySelector(`#app [data-m="${id}"]`),q=ui.tv?`[data-vpig="${e.p}"]`:`#players .h2-p:nth-child(${e.p+1}) .pg`;if(a){volaPezzi({html:`<span class="vheld pigna">${vPig()}</span>`,da:a},'#app '+q,{dur:620,scale:.4,arco:70}).then(()=>VA.vai(q,[{transform:'none'},{transform:'scale(1.8)',offset:.4},{transform:'none'}],{duration:420}));await W(own?120:260)}}}
   else if(e.t==='skip'){if(!calmo&&!ui.tv)flt(own?'.h2-st':mAv(e.p),'Torna nel sacchetto','vfl');await W(160)}
   else if(e.t==='wipe'){Snd.play('dice');await W(180)}
   else if(e.t==='end'&&ns.over){if(SP>=.02){banner('LA VALLE È COMPLETA','Si contano i punti');await W(1300);await vFinale(ns)}}}
  if(!ns.over)vSentiero(prev,ns);endFx(ns)}};
