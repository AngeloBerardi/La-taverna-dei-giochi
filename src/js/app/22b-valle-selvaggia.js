/* ================= TERRE DI CASCATA (vista) =================
   La valle grande con i dintorni toccabili, il sentiero delle quattro coppie (sotto il dito sul telefono, a sinistra della mappa sul computer),
   punti per specie e corridoi sempre in vista, valli altrui in miniatura nei posti. Tessera e animale si posano con anteprima, punti previsti e annulla.
   Disegni e mappa (trascina, pizzica, rotella) in 22b2-valle-disegni.js; sullo schermo comune valleTVH (24p-valle-tv.js). */
const VHC={M:'#8f9aa8',F:'#2f7d4a',P:'#cdb54c',W:'#5aa99c',R:'#3d74c9'};
const VPC=['#e8574a','#3a8fe6','#f2c230','#b06be0'];
const VGOAL={o:['Coppie isolate','4 · 11 · 19 · 27','Conta le coppie di orsi vicini che non toccano altri orsi: 4, 11, 19 o 27 punti per 1, 2, 3 o 4 coppie.'],
 a:['File dritte','2 · 5 · 9 · 13','Ogni alce conta in una sola fila dritta: 2, 5, 9 o 13 punti per una fila lunga da 1 a 4.'],
 s:['Corsi senza bivi','2 · 4 · 7 · 11 · 15 · 20 · 26','Un corso è un gruppo di salmoni in cui nessuno ha più di due salmoni vicini: 2, 4, 7, 11, 15, 20 o 26 punti da 1 a 7 salmoni.'],
 f:['Falchi isolati','2 · 5 · 8 · 11 · 14 · 18 · 22 · 26','Contano i falchi che non hanno altri falchi vicini: 2, 5, 8, 11, 14, 18, 22 o 26 punti da 1 a 8 falchi.'],
 v:['Specie accanto','1 per ogni specie diversa','Ogni volpe vale 1 punto per ogni specie diversa che le sta accanto, volpi comprese.']};
function vPix(q,r,z){return[z*Math.sqrt(3)*(q+r/2),z*1.5*r]}
/* lato i (0=E,1=NE,2=NO,...): E sta tra -30° e +30°, gli altri in senso antiorario */
function vEdgeTri(cx,cy,z,i){const p=a=>(cx+z*Math.cos(a*Math.PI/180)).toFixed(1)+','+(cy+z*Math.sin(a*Math.PI/180)).toFixed(1);return`${cx.toFixed(1)},${cy.toFixed(1)} ${p(-i*60-30)} ${p(-i*60+30)}`}
function vHexPts(cx,cy,z){let s='';for(let i=0;i<6;i++){const a=Math.PI/180*(60*i-30);s+=(cx+z*Math.cos(a)).toFixed(1)+','+(cy+z*Math.sin(a)).toFixed(1)+' '}return s}
/* una tessera: sei spicchi col loro paesaggio; al centro gli animali che accoglie, o quello che ci vive */
function vTileSVG(c,cx,cy,z,o={}){let g='',m='';for(let i=0;i<6;i++){const h=VALLE.edgeH(c,i),a=-i*Math.PI/3;g+=`<polygon points="${vEdgeTri(cx,cy,z,i)}" fill="${VHC[h]}" stroke="${VHC[h]}" stroke-width=".6"/>`;
  m+=`<g transform="translate(${(cx+z*.665*Math.cos(a)).toFixed(1)} ${(cy+z*.665*Math.sin(a)).toFixed(1)}) scale(${(z*.0155).toFixed(3)})">${VHM[h]}</g>`}
 g+=m+`<polygon points="${vHexPts(cx,cy,z)}" fill="none" stroke="${o.sel?'#fff3d8':'#1b1410'}" stroke-width="${o.sel?z*.09:z*.05}" stroke-linejoin="round"/>`;
 if(c.tok)g+=vTok(c.tok,cx,cy,z*.52,{om:1});
 else{const n=c.t.a.length,P={1:[[0,0,.37]],2:[[-.31,0,.29],[.31,0,.29]],3:[[0,-.29,.275],[-.29,.21,.275],[.29,.21,.275]]}[n];
  if(c.t.k)g+=`<circle cx="${cx}" cy="${cy}" r="${(z*.47).toFixed(1)}" fill="none" stroke="#fff3b8" stroke-width="${(z*.05).toFixed(1)}" stroke-dasharray="${(z*.13).toFixed(1)} ${(z*.08).toFixed(1)}"/>`;
  c.t.a.split('').forEach((a,j)=>{g+=vTok(a,cx+P[j][0]*z,cy+P[j][1]*z,P[j][2]*z)});
  if(c.t.k)g+=`<g transform="translate(${(cx+z*.38).toFixed(1)} ${(cy+z*.36).toFixed(1)}) scale(${(z*.011).toFixed(3)})">${VPIG}</g>`}
 if(o.glow)g+=`<polygon points="${vHexPts(cx,cy,z*.94)}" fill="#ffffff1c" stroke="#ffe27a" stroke-width="${z*.1}" class="vglow"/>`;
 return g}
/* o: spots posti toccabili, ghost tessera in anteprima, tokT caselle per l'animale, tokG {k,a} animale in anteprima, giro: lascia spazio intorno */
function vBoardH(s,p,o){const B=s.boards[p].cells,z=30,keys=Object.keys(B),sp=o.spots||[],ghost=o.ghost,all=[...keys.map(VALLE.QR),...(o.giro||sp)];if(ghost)all.push([ghost.q,ghost.r]);
 const pts=all.map(([q,r])=>vPix(q,r,z)),X=pts.map(p=>p[0]),Y=pts.map(p=>p[1]),x0=Math.min(...X),x1=Math.max(...X),y0=Math.min(...Y),y1=Math.max(...Y);
 const W=Math.max(236,x1-x0+z*1.85),H=Math.max(200,y1-y0+z*2.1),ox=W/2-(x0+x1)/2,oy=H/2-(y0+y1)/2;let g='';
 for(const k of keys){const[q,r]=VALLE.QR(k),[x,y]=vPix(q,r,z),tg=o.tokG&&o.tokG.k===k,c=tg?{...B[k],tok:o.tokG.a}:B[k],tgt=o.tokT&&o.tokT.has(k);
  g+=`<g data-m="${p}:${k}"${tgt?` data-a="vtok" data-v="${k}" role="button" aria-label="Metti qui l’animale" class="vtap"`:''}>${vTileSVG(c,ox+x,oy+y,z-1,{glow:tgt&&!tg,sel:tg})}</g>`}
 for(const[q,r]of sp){const k=q+','+r;if(ghost&&ghost.q===q&&ghost.r===r)continue;const[x,y]=vPix(q,r,z),a=ox+x,b=oy+y;
  g+=`<g data-a="vspot" data-v="${k}" data-xy="${a.toFixed(1)},${b.toFixed(1)}" role="button" aria-label="Posa qui la tessera" class="vtap"><polygon points="${vHexPts(a,b,z-3)}" fill="#f7c94822" stroke="#f7c948" stroke-width="1.6" stroke-dasharray="4 3"/><path d="M${(a-6).toFixed(1)} ${b.toFixed(1)}h12M${a.toFixed(1)} ${(b-6).toFixed(1)}v12" stroke="#f7c948" stroke-width="2.5" stroke-linecap="round"/></g>`}
 if(ghost){const[x,y]=vPix(ghost.q,ghost.r,z);g+=`<g class="vghost vtap" data-a="vrot" data-v="1" role="button" aria-label="Gira la tessera">${vTileSVG({t:ghost.t,rot:ghost.rot,tok:null},ox+x,oy+y,z-1,{sel:1})}</g>`}
 const cx=W/2,cy=H/2;return`<svg class="vboard" viewBox="0 0 ${W.toFixed(0)} ${H.toFixed(0)}" role="img" aria-label="Valle di ${esc(s.names[p])}"><g class="vmap" data-c="${cx.toFixed(1)},${cy.toFixed(1)}"${ui.tv?'':` transform="${VMap.tr(cx,cy)}"`}>${g}<g class="vhov"></g></g></svg>`}
function vMiniTile(t,sel){return`<svg viewBox="0 0 50 56" width="50" height="56" aria-hidden="true">${vTileSVG({t,rot:0,tok:null},25,28,26.5,{sel})}</svg>`}
const vZero={an:{},cor:{},bon:{},nat:0,tot:0};
/* punti previsti dalla mossa a, provata sul motore */
function vPrev(s,a,ora){const r=VALLE.act(s,a);return r.err?null:VALLE.score(r.s)[s.cur].tot-ora}
const vCor=(d,h)=>`${d.cor[h]||0}${d.bon[h]?`<i>+${d.bon[h]}</i>`:''}`;
/* foglio degli obiettivi: testo per esteso, punti della valle guardata */
function vFoglioH(s,d,nome){if(!ui.vgoal)return'';
 return`<div class="h2-fg" data-a="vgoal"><div class="h2-fc vfg" onclick="event.stopPropagation()"><button class="h2-x" data-annulla data-a="vgoal" aria-label="Chiudi">${ic('x',20)}</button><h3>Obiettivi</h3><p class="vfg-n">Punti di ${esc(nome)}</p>
 ${'oasfv'.split('').map(a=>`<div class="vfg-r">${VAI[a]}<span><b>${VALLE.AN[a]}: ${VGOAL[a][0].toLowerCase()}</b>${VGOAL[a][2]}</span><strong>${d.an[a]||0}</strong></div>`).join('')}
 <div class="vfg-r"><span><b>Corridoi</b>Per ogni habitat, 1 punto per tessera del gruppo più grande collegato da lati uguali${s.n===1?'; +2 se arriva a 7':', più il bonus a chi ha il più lungo'}.</span></div><div class="vfg-c">${'MFPWR'.split('').map(h=>`<span>${vHab(h)}${VALLE.HN[h]} <b>${vCor(d,h)}</b></span>`).join('')}</div>
 <div class="vfg-r">${vPig()}<span><b>Pigne</b>Ogni pigna rimasta vale 1 punto.</span><strong>${d.nat||0}</strong></div></div></div>`}
function valleH(){if(ui.tv)return valleTVH();const s=G,mine=myTurn(),me=s.cur,L=local();
 const view=ui.vview!=null&&ui.vview<s.n?ui.vview:(mine?me:(L.length?L[0]:me)),b=s.boards[me];
 let det;try{det=VALLE.score(s)}catch(e){det=s.names.map(()=>vZero)}const d=det[view],ora=det[me].tot;VMap.per((s.gid||'')+':'+view);
 const pl=HUD.posti(s,i=>({c:VPC[i],punti:s.over?s.over.scores[i]:det[i].tot,sotto:vMiniMap(s,i,i!==view),ris:[[vPig(),s.boards[i].nature,'pigne']],tocco:['vview',i]}));
 const pick=s.phase==='pick'&&mine&&view===me,tokPh=s.phase==='token'&&mine&&view===me,free=!!ui.vfree,ti=ui.vtile,ki=free?ui.vtk:ti;
 const intorno=pick?VALLE.spots(s,me):null,spots=pick&&!ui.vwmode&&ti!=null&&(!free||ki!=null)?intorno:[];
 const ghost=spots.length&&ui.vspot&&s.disp[ti].t?{q:ui.vspot[0],r:ui.vspot[1],t:s.disp[ti].t,rot:ui.vrot||0}:null;
 const tokT=tokPh?new Set(VALLE.tokSpots(s,me,s.held).map(([q,r])=>q+','+r)):null,vtp=tokT&&tokT.has(ui.vtp)?ui.vtp:null;
 /* punti per specie e corridoi: riga di icone sul telefono (si tocca per il testo), pannello sempre aperto sul computer */
 const riga=`<button class="vgs" data-a="vgoal" aria-label="Obiettivi e punti di ${esc(s.names[view])}">${'oasfv'.split('').map(a=>`<span>${VAI[a]}<b>${d.an[a]||0}</b></span>`).join('')}${'MFPWR'.split('').map(h=>`<span>${vHab(h)}<b>${vCor(d,h)}</b></span>`).join('')}</button>`;
 const pan=`<section class="vgp"><h3>Obiettivi<small>punti di ${esc(s.names[view])}</small></h3>${'oasfv'.split('').map(a=>`<div>${VAI[a]}<span><b>${VGOAL[a][0]}</b> ${VGOAL[a][1]}</span><strong>${d.an[a]||0}</strong></div>`).join('')}</section>`;
 const leg=`<div class="vleg"><em>Corridoi</em>${'MFPWR'.split('').map(h=>`<span>${vHab(h)}${VALLE.HN[h]} <b>${vCor(d,h)}</b></span>`).join('')}</div>`;
 const wipe=ui.vwipe||[],disp=()=>`<div class="vdisp">${s.disp.map((c,i)=>{const tsel=ti===i,ksel=free?ui.vtk===i:tsel,w=ui.vwmode,ta=!pick?'disabled':w?'disabled':`data-a="vtile" data-v="${i}"`,ka=!pick||!c.k?'disabled':free||w?`data-a="vtk" data-v="${i}"`:`data-a="vtile" data-v="${i}"`;
  return`<div class="vpair${tsel||ksel?' sel':''}"><button class="vpt${tsel?' on':''}" ${ta} aria-label="${c.t?'Tessera '+c.t.h.map(h=>VALLE.HN[h]).join(' e ')+': '+c.t.a.split('').map(a=>VALLE.AN[a].toLowerCase()).join(', '):'Vuoto'}">${c.t?vMiniTile(c.t):''}</button><button class="vpk${ksel?' on':''}${wipe.includes(i)?' wipe':''}" ${ka}${w?` data-k="${i+1}"`:''} aria-label="${c.k?VALLE.AN[c.k]:'Vuoto'}">${c.k?VAI[c.k]:''}</button></div>`}).join('')}</div>`;
 let ctl='',cosa='Scegli una coppia tessera e animale.';
 if(pick&&ui.vwmode){cosa='Tocca gli animali da rimettere nel sacchetto: costa una pigna.';ctl=confermaH({si:['vwgo','','Cambia'+(wipe.length?' '+wipe.length:'')],no:['vcancel'],spento:!wipe.length})}
 else if(ghost){cosa='Tocca la tessera per girarla, poi conferma.';
  ctl=`<button class="b vr" data-a="vrot" data-v="-1" aria-label="Gira a sinistra">${vGira(1)}</button>`+confermaH({si:['vgo','','Posa'],no:['vcancel'],punti:vPrev(s,{t:'place',tile:ti,tok:ki,q:ghost.q,r:ghost.r,rot:ghost.rot},ora)})+`<button class="b vr" data-a="vrot" data-v="1" aria-label="Gira a destra">${vGira()}</button>`}
 else if(pick){if(ti!=null&&(!free||ki!=null))cosa='Tocca un posto accanto alla tua valle.';else if(free)cosa=ti==null?'Scelta libera: tocca una tessera…':'…e ora un animale qualsiasi.';
  if(b.nature>0&&(ti==null||free))ctl+=`<button class="b sm${free?' on':''}" data-a="vfree">${vPig()}Scelta libera</button>`+(free?'':`<button class="b sm" data-a="vwmode">${vPig()}Cambia animali</button>`);
  if(VALLE.three(s)&&!s.used3&&ti==null)ctl+='<button class="b sm" data-a="vthree">Rimescola i 3 uguali</button>';if(ti!=null)ctl+='<button class="b sm" data-annulla data-a="vcancel">Annulla</button>'}
 else if(tokPh){const an=VALLE.AN[s.held].toLowerCase(),held=`<span class="vheld">${VAI[s.held]}</span>`,q=vtp&&vtp.split(',').map(Number);
  if(vtp){cosa='Ecco come resterebbe: conferma o scegli un’altra tessera.';ctl=held+confermaH({si:['vtgo','','Metti qui'],no:['vcancel'],punti:vPrev(s,{t:'token',q:q[0],r:q[1]},ora),testo:s.boards[me].cells[vtp].t.k?'più una pigna':''})}
  else if(ui.vskq){cosa='L’animale torna nel sacchetto.';ctl=held+confermaH({si:['vskip','1','Lascia andare'],no:['vcancel']})}
  else{cosa=`Tocca la tessera che accoglierà: ${an}.`;ctl=held+'<button class="b sm" data-a="vskip">Lascia andare</button>'}}
 if(mine&&view!==me)cosa=`Guardi la valle di ${esc(s.names[view])}.`,ctl=`<button class="b sm" data-annulla data-a="vview" data-v="${me}">Torna alla tua valle</button>`;
 const lente=`<div class="vzoom"><button data-a="vzoom" data-v="1" class="pc" aria-label="Ingrandisci">+</button><button data-a="vzoom" data-v="-1" class="pc" aria-label="Rimpicciolisci">−</button><button data-a="vzoom" data-v="0" class="ce" aria-label="Rimetti al centro la valle">Centra</button></div>`;
 const tavolo=`${riga}<div class="vcampo"><div class="vlato">${disp()}</div><div class="vwrap${VMap.fuori?' mosso':''}">${vBoardH(s,view,{spots,ghost,tokT,tokG:vtp&&{k:vtp,a:s.held},giro:intorno})}${lente}</div></div>${leg}`;
 return HUD.html({titolo:GN('valle'),cls:mine?'mio':'',fatti:[`Turni rimasti <b>${s.left[view]}</b>`,`Tessere nella pila <b>${s.pile.length}</b>`],posti:pl+pan,giocatori:pl.replace(/ data-m="[^"]*"/g,'').replace(/ id="[a-z]+\d*"/g,''),tavolo,scheda:disp(),stato:HUD.stato(s,'',mine?cosa:''),azioni:ctl,fine:vFoglioH(s,d,s.names[view])+(s.over&&!ui.anim?valleEnd(s):'')})}
const vGira=sx=>`<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${sx?' style="transform:scaleX(-1)"':''}><path d="M20 12a8 8 0 1 1-3-6.200M17.5 1.500V6H13"/></svg>`;
function valleEnd(s){const o=s.over,w=o.win;const row=(lab,f)=>`<tr><th>${lab}</th>${s.names.map((_,i)=>`<td>${f(o.det[i])}</td>`).join('')}</tr>`;
 return`<div class="modal late" style="--late:${(.6*SP).toFixed(2)}s"><div class="box endbox win"><div class="crown">${ic(w==null?'stretta':'corona',48)}</div><h2>${s.n===1?o.scores[0]+' punti':w==null?'Pareggio!':'Vince '+esc(s.names[w])+'!'}</h2>
 <table class="vscore"><tr><th></th>${s.names.map(n=>`<th>${esc(n)}</th>`).join('')}</tr>${'oasfv'.split('').map(a=>row(VAI[a],d=>d.an[a])).join('')}${'MFPWR'.split('').map(h=>row(vHab(h),d=>d.cor[h]+(d.bon[h]?'<small>+'+d.bon[h]+'</small>':''))).join('')}${row(vPig(),d=>d.nat)}<tr class="tot"><th>Totale</th>${o.scores.map((v,i)=>`<td class="${o.winners.includes(i)?'w':''}">${v}</td>`).join('')}</tr></table>
 <div class="col"><button class="b play" data-a="rematch">Rivincita</button><button class="b disc" data-a="tolobby">Torna alla stanza</button></div></div></div>`}
function vReset(){ui.vtile=null;ui.vtk=null;ui.vspot=null;ui.vrot=0;ui.vfree=false;ui.vwmode=false;ui.vwipe=[];ui.vtp=null;ui.vskq=false}
function valClick(a,v){const s=G;
 if(a==='vview'){ui.vview=+v;ui.sheet=null;return render()}
 if(a==='vgoal'){ui.vgoal=!ui.vgoal;return render()}
 if(a==='vzoom')return VMap.passo(v);
 if(a==='vcancel'){ui.err='';if(ui.vspot||ui.vtp||ui.vskq){ui.vspot=null;ui.vtp=null;ui.vskq=false}else vReset();return render()}
 if(!myTurn())return;ui.err='';
 if(a==='vtile'){const i=+v;ui.vtile=ui.vtile===i?null:i;ui.vspot=null;ui.vrot=0;return render()}
 if(a==='vtk'){const i=+v;if(ui.vwmode){const w=ui.vwipe||[];ui.vwipe=w.includes(i)?w.filter(x=>x!==i):[...w,i];return render()}ui.vtk=ui.vtk===i?null:i;ui.vspot=null;return render()}
 if(a==='vfree'){const f=!ui.vfree;vReset();ui.vfree=f;return render()}
 if(a==='vwmode'){vReset();ui.vwmode=true;return render()}
 if(a==='vwgo'){const idx=ui.vwipe||[];if(!idx.length)return;vReset();return dispatch({t:'wipe',idx})}
 if(a==='vthree'){vReset();return dispatch({t:'wipe3'})}
 if(a==='vspot'){ui.vspot=v.split(',').map(Number);return render()}
 if(a==='vrot'){ui.vrot=((ui.vrot||0)+(+v)*5+6)%6;Snd.play('ok');return render()}
 if(a==='vgo'){if(!ui.vspot||ui.vtile==null)return;const act={t:'place',tile:ui.vtile,tok:ui.vfree?ui.vtk:ui.vtile,q:ui.vspot[0],r:ui.vspot[1],rot:ui.vrot||0};vReset();return dispatch(act)}
 if(a==='vtok'){ui.vskq=false;ui.vtp=ui.vtp===v?null:v;Snd.play('ok');return render()}
 if(a==='vtgo'){if(!ui.vtp)return;const[q,r]=ui.vtp.split(',').map(Number);vReset();return dispatch({t:'token',q,r})}
 if(a==='vskip'){if(v!=='1'){ui.vskq=true;return render()}vReset();return dispatch({t:'skip'})}}
const VLFX={async pre(){return{}},async run(prev,ns){ui.vview=null;for(const e of ns.ev){
  if(e.t==='place'){Snd.play('deal');await W(140)}
  else if(e.t==='token'){Snd.play(e.pine?'redeem':'ok');if(e.pine)banner('Pigna!','Tessera con una sola specie');await W(e.pine?500:160)}
  else if(e.t==='wipe'){Snd.play('impact');await W(220)}
  else if(e.t==='end'){banner('LA VALLE È COMPLETA','Si contano i punti');Snd.play('win');await W(900)}}
  endFx(ns)}};
