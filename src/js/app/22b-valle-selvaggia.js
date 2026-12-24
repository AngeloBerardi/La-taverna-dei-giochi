/* ================= TERRE DI CASCATA (vista) =================
   La valle grande con i dintorni toccabili, il sentiero delle quattro coppie (sotto il dito sul telefono, a sinistra della mappa sul computer),
   punti per specie e corridoi sempre in vista, valli altrui in miniatura nei posti. Tessera e animale si posano con anteprima, punti previsti e annulla.
   Disegni e mappa (trascina, pizzica, rotella) in 22b2-valle-disegni.js, movimenti e conteggio finale in 22b3-valle-mosse.js; schermo comune in 24p-valle-tv.js. */
const VHC={M:'#a3a9b2',F:'#2a7034',P:'#ecc544',W:'#8fd65a',R:'#2f7fdd'};
const VPC=['#e8574a','#3a8fe6','#f2c230','#b06be0'];
const VGOAL={o:['Coppie isolate','Due orsi vicini che non toccano altri orsi. Conta il numero di coppie.'],
 a:['File dritte','Ogni alce conta in una sola fila dritta. Conta la lunghezza di ogni fila.'],
 s:['Corsi senza bivi','Gruppi di salmoni in cui nessuno ha più di due salmoni vicini. Conta la lunghezza di ogni corso.'],
 f:['Falchi isolati','Falchi che non hanno altri falchi vicini. Conta quanti sono.'],
 v:['Specie accanto','Ogni volpe vale 1 punto per ogni specie diversa che le sta accanto, volpi comprese.']};
function vPix(q,r,z){return[z*Math.sqrt(3)*(q+r/2),z*1.5*r]}
/* lato i (0=E,1=NE,2=NO,...): E sta tra -30° e +30°, gli altri in senso antiorario */
function vEdgeTri(cx,cy,z,i){const p=a=>(cx+z*Math.cos(a*Math.PI/180)).toFixed(1)+','+(cy+z*Math.sin(a*Math.PI/180)).toFixed(1);return`${cx.toFixed(1)},${cy.toFixed(1)} ${p(-i*60-30)} ${p(-i*60+30)}`}
function vHexPts(cx,cy,z){let s='';for(let i=0;i<6;i++){const a=Math.PI/180*(60*i-30);s+=(cx+z*Math.cos(a)).toFixed(1)+','+(cy+z*Math.sin(a)).toFixed(1)+' '}return s}
/* la valle: ombra, terre in rilievo dalla riga più lontana alla più vicina, bagliori, riflessi, posti liberi, animali.
   o: spots posti toccabili, ghost tessera in anteprima, tokT caselle per l'animale, tokG {k,a} animale in anteprima, fin voce del conteggio finale.
   L'inquadratura comprende i posti liberi solo quando servono: scegliendo una coppia la valle si allontana un poco, poi torna grande (VA.dopo) */
function vBoardH(s,p,o){const B=s.boards[p].cells,z=30,keys=Object.keys(B).sort((a,b)=>VALLE.QR(a)[1]-VALLE.QR(b)[1]||VALLE.QR(a)[0]-VALLE.QR(b)[0]),sp=o.spots||[],ghost=o.ghost,all=[...keys.map(VALLE.QR),...sp];if(ghost)all.push([ghost.q,ghost.r]);
 const pts=all.map(([q,r])=>vPix(q,r,z)),X=pts.map(p=>p[0]),Y=pts.map(p=>p[1]),x0=Math.min(...X),x1=Math.max(...X),y0=Math.min(...Y),y1=Math.max(...Y),orlo=1.86;
 const W=Math.max(ui.tv?190:210,x1-x0+z*orlo),H=Math.max(180,y1-y0+z*(orlo+.34)),ox=W/2-(x0+x1)/2,oy=H/2-(y0+y1)/2-z*.02,qui=k=>{const[x,y]=vPix(...VALLE.QR(k),z);return[ox+x,oy+y]},tr=k=>{const[x,y]=qui(k);return`transform="translate(${vN(x)} ${vN(y)})"`};
 const fin=o.fin?vFinGruppi(B,o.fin):null,lit=fin&&new Set(fin.flatMap(g=>g[0])),luce=ui.vluce&&ui.vluce.p===p?ui.vluce.l.filter(x=>B[x.k]&&B[x.k].t.h.includes(x.h)):[];let ombra='',terre='',sopra='',acqua=['',''],vivi='',posti='',an='';
 for(const k of keys){const tg=o.tokG&&o.tokG.k===k,c=tg?{...B[k],tok:o.tokG.a}:B[k],tgt=o.tokT&&o.tokT.has(k),buio=o.tokT?!tgt:lit?!lit.has(k):false,t=tr(k);
  ombra+=`<polygon ${t} points="${vHexPts(2,8.500,z*1.02)}"/>`;
  terre+=`<g ${t}><g class="vt" data-t="${p}:${k}">${vTerra(c,z)}</g></g>`;
  const rf=vRiflessi(c,z,k);if(rf)acqua[(k.length+keys.indexOf(k))%2]+=`<g ${t}><g data-t="${p}:${k}">${rf}</g></g>`;
  if(buio)sopra+=`<polygon ${t} points="${vHexPts(0,0,z*1.01)}" class="vbuio"/>`;
  an+=`<g data-m="${p}:${k}" ${t}${tgt?` data-a="vtok" data-v="${k}" role="button" aria-label="Metti qui l’animale"`:''} class="vcas${tgt?' vtap':''}${buio?' off':''}"><polygon points="${vHexPts(0,0,z)}" class="vbase"/>${tgt||tg?`<polygon points="${vHexPts(0,0,z*.93)}" class="${tg?'vscelta':'vglow'}"/>`:''}<g class="vc" data-c="${p}:${k}">${vAbit(c,z)}</g></g>`}
 for(const x of luce)vivi+=`<polygon ${tr(x.k)} points="${vParte(B[x.k],x.h,z*.99)}" class="vluce" data-l="${x.h}:${x.k}"/>`;
 if(fin)for(const[g,n]of fin){const c=g.map(qui),m=c.reduce((a,b)=>[a[0]+b[0]/c.length,a[1]+b[1]/c.length],[0,0]);vivi+=g.map(k=>`<polygon ${tr(k)} points="${o.fin.length===1&&'MFPWR'.includes(o.fin)?vParte(B[k],o.fin,z*.95):vHexPts(0,0,z*.93)}" class="vsegna"/>`).join('');
  if(n)an+=`<g class="vpiu" transform="translate(${vN(m[0])} ${vN(m[1]-z*.62)})"><rect x="-13" y="-9.500" width="26" height="17" rx="8.500"/><text y="3.800">+${n}</text></g>`}
 for(const[q,r]of sp){const k=q+','+r;if(ghost&&ghost.q===q&&ghost.r===r)continue;const[a,b]=qui(k);
  posti+=`<g data-a="vspot" data-v="${k}" data-xy="${a.toFixed(1)},${b.toFixed(1)}" role="button" aria-label="Posa qui la tessera" class="vtap vposto${ghost?' piano':''}"><polygon points="${vHexPts(a,b,z-2.6)}"/><path d="M${(a-6).toFixed(1)} ${b.toFixed(1)}h12M${a.toFixed(1)} ${(b-6).toFixed(1)}v12"/></g>`}
 if(ghost){const k=ghost.q+','+ghost.r,c={t:ghost.t,rot:ghost.rot,tok:null};let lega='';vVic(k).forEach((y,i)=>{if(!B[y]||VALLE.edgeH(B[y],(i+3)%6)!==VALLE.edgeH(c,i))return;const a=-i*Math.PI/3,d=Math.PI/6,f=x=>`${vN(z*Math.cos(x))} ${vN(z*Math.sin(x))}`;lega+=`<path d="M${f(a-d*.8)}L${f(a+d*.8)}"/>`});
  an+=`<g ${tr(k)}><g class="vghost vtap" data-a="vrot" data-v="1" role="button" aria-label="Gira la tessera"><polygon points="${vHexPts(3,10,z)}" fill="#0005"/><g class="vsu"><g class="vgt">${vTerra(c,z)}</g><polygon points="${vHexPts(0,0,z)}" class="vfilo"/>${vAbit(c,z)}<g class="vlega">${lega}</g></g></g></g>`}
 const cx=W/2,cy=H/2;return`<svg class="vboard" viewBox="0 0 ${W.toFixed(0)} ${H.toFixed(0)}" role="img" aria-label="Valle di ${esc(s.names[p])}" data-q="${vN(cx-ox)},${vN(cy-oy)},${W.toFixed(0)},${H.toFixed(0)}"><g class="vmap" data-c="${cx.toFixed(1)},${cy.toFixed(1)}"${ui.tv?'':` transform="${VMap.tr(cx,cy)}"`}><g class="vscivola"><g class="vombra">${ombra}</g>${posti}${terre}<g class="vrif">${acqua[0]}</g><g class="vrif due">${acqua[1]}</g>${sopra}${vivi}${an}<g class="vhov"></g></g></g></svg>`}
/* scintille sull'acqua di fiumi e paludi: si accendono a turno, a scatti lenti (poca batteria) */
function vRiflessi(c,z,k){const P=[];['R','W'].forEach(h=>{const l=[0,1,2,3,4,5].filter(i=>VALLE.edgeH(c,i)===h);l.forEach((i,j)=>{if(h==='W'&&j%2)return;const a=-i*Math.PI/3+((k.charCodeAt(0)+i)%3-1)*.22,d=z*(j%2?.7:.62);P.push(`M${vN(d*Math.cos(a)-2)} ${vN(d*Math.sin(a))}q2 -1.500 4 0q-2 .8 -4 0`)})});return P.length?`<path d="${P.join('')}"/>`:''}
/* una voce del conteggio finale: quali caselle si illuminano sulla valle */
const vFinGruppi=(B,v)=>'oasfv'.includes(v)?vPunti(B,v):'MFPWR'.includes(v)?[[vCorrMax(B,v),0]]:[[Object.keys(B).filter(k=>B[k].t.k&&B[k].tok),0]];
const vZero={an:{},cor:{},bon:{},nat:0,tot:0};
/* punti previsti dalla mossa a, provata sul motore */
function vPrev(s,a,ora){const r=VALLE.act(s,a);return r.err?null:VALLE.score(r.s)[s.cur].tot-ora}
const vCor=(d,h)=>`${d.cor[h]||0}${d.bon[h]?`<i>+${d.bon[h]}</i>`:''}`;
/* carta dei punti di una specie: scena, scala dei punti con i gradini raggiunti, schema, punti di adesso; lungo = con la regola per esteso */
const VTAB={o:VALLE.T_BEAR,a:VALLE.T_ELK,s:VALLE.T_SALM,f:VALLE.T_HAWK};
function vCartaH(a,d,B,lungo){const g=vPunti(B,a),fatti=new Set(a==='o'||a==='f'?[Math.min(g.length,VTAB[a].length-1)]:g.map(x=>x[0].length)),t=VTAB[a];
 return`<div class="vcar" style="--c:${VDC[a]}"><img class="vcar-f" src="${vUrl('c-'+a)}" alt="" draggable="false"><img class="vcar-d" src="${vUrl('i-'+a)}" alt=""><div class="vcar-t"><b>${lungo?VALLE.AN[a]+': '+VGOAL[a][0].toLowerCase():VGOAL[a][0]}</b>${lungo?`<p>${VGOAL[a][1]}</p>`:''}${t?`<span class="vgr n${t.length-1}">${t.slice(1).map((n,i)=>`<i${fatti.has(i+1)?' class="ok"':''}><small>${i+1}</small>${n}</i>`).join('')}</span>`:lungo?'':`<span class="vgr-t">1 punto per ogni specie diversa accanto</span>`}</div>${vSchema(a)}<strong>${d.an[a]||0}</strong></div>`}
/* foglio degli obiettivi: le cinque carte per esteso, punti della valle guardata */
function vFoglioH(s,d,nome,B){if(!ui.vgoal)return'';
 return`<div class="h2-fg" data-a="vgoal"><div class="h2-fc vfg"><button class="h2-x" data-annulla data-a="vgoal" aria-label="Chiudi">${ic('x',20)}</button><h3>Obiettivi</h3><p class="vfg-n">Punti di ${esc(nome)}</p>
 ${'oasfv'.split('').map(a=>vCartaH(a,d,B,1)).join('')}
 <div class="vfg-r"><span><b>Corridoi</b>Per ogni habitat, 1 punto per tessera del gruppo più grande collegato da lati uguali${s.n===1?'; +2 se arriva a 7':', più il bonus a chi ha il più lungo'}.</span></div><div class="vfg-c">${'MFPWR'.split('').map(h=>`<span>${vHab(h)}${VALLE.HN[h]} <b>${vCor(d,h)}</b></span>`).join('')}</div>
 <div class="vfg-r">${vPig()}<span><b>Pigne</b>Ogni pigna rimasta vale 1 punto.</span><strong>${d.nat||0}</strong></div></div></div>`}
/* le quattro coppie sul vassoio: mai i comandi, solo i pezzi (telefono, computer, schermo comune) */
function vVassoioH(s,f){return`<div class="vdisp">${s.disp.map((c,i)=>{const o=f(i);return`<div class="vpair${o.sel?' sel':''}" data-i="${i}"><button class="vpt${o.t?' on':''}" ${o.ta} aria-label="${c.t?'Tessera '+c.t.h.map(h=>VALLE.HN[h]).join(' e ')+': '+c.t.a.split('').map(a=>VALLE.AN[a].toLowerCase()).join(', '):'Vuoto'}">${c.t?vMiniTile(c.t):''}</button><button class="vpk${o.k?' on':''}${o.w?' wipe':''}" ${o.ka} aria-label="${c.k?VALLE.AN[c.k]:'Vuoto'}">${c.k?vGet(c.k):''}</button></div>`}).join('')}</div>`}
function valleH(){vPrecarica();queueMicrotask(VA.dopo);if(ui.tv)return valleTVH();const s=G,mine=myTurn(),me=s.cur,L=local();
 const view=ui.vview!=null&&ui.vview<s.n?ui.vview:(mine?me:(L.length?L[0]:me)),b=s.boards[me];
 let det;try{det=VALLE.score(s)}catch(e){det=s.names.map(()=>vZero)}const d=det[view],ora=det[me].tot,fin=s.over&&ui.vfin,BV=s.boards[view].cells;VMap.per((s.gid||'')+':'+view);
 const pl=HUD.posti(s,i=>({c:VPC[i],punti:`<span data-vn="${i}">${fin?fin.par[i]:s.over?s.over.scores[i]:det[i].tot}</span>`,sotto:vMiniMap(s,i,i!==view),ris:[[vPig(),s.boards[i].nature,'pigne']],tocco:['vview',i]}));
 const pick=s.phase==='pick'&&mine&&view===me,tokPh=s.phase==='token'&&mine&&view===me,free=!!ui.vfree,ti=ui.vtile,ki=free?ui.vtk:ti;
 const spots=pick&&!ui.vwmode&&ti!=null&&(!free||ki!=null)?VALLE.spots(s,me):[];
 const ghost=spots.length&&ui.vspot&&s.disp[ti].t?{q:ui.vspot[0],r:ui.vspot[1],t:s.disp[ti].t,rot:ui.vrot||0}:null;
 const tokT=tokPh?new Set(VALLE.tokSpots(s,me,s.held).map(([q,r])=>q+','+r)):null,vtp=tokT&&tokT.has(ui.vtp)?ui.vtp:null;
 /* punti per specie e corridoi: riga di icone sul telefono (si tocca per il testo), pannello sempre aperto sul computer */
 const riga=`<button class="vgs" data-a="vgoal" aria-label="Obiettivi e punti di ${esc(s.names[view])}">${'oasfv'.split('').map(a=>`<span>${VAI[a]}<b>${d.an[a]||0}</b></span>`).join('')}${'MFPWR'.split('').map(h=>`<span>${vHab(h)}<b>${vCor(d,h)}</b></span>`).join('')}</button>`;
 const pan=`<section class="vgp" aria-label="Obiettivi, punti di ${esc(s.names[view])}">${'oasfv'.split('').map(a=>vCartaH(a,d,BV)).join('')}</section>`;
 const leg=`<div class="vleg">${'MFPWR'.split('').map(h=>`<span>${vHab(h)}<em>${VALLE.HN[h]}</em><b>${vCor(d,h)}</b></span>`).join('')}</div>`;
 const wipe=ui.vwipe||[],w=ui.vwmode,disp=()=>vVassoioH(s,i=>{const c=s.disp[i],t=ti===i,k=free?ui.vtk===i:t;
  return{sel:t||k,t,k,w:wipe.includes(i),ta:!pick||w?'disabled':`data-a="vtile" data-v="${i}"`,ka:(!pick||!c.k?'disabled':`data-a="${free||w?'vtk':'vtile'}" data-v="${i}"`)+(w?` data-k="${i+1}"`:'')}});
 let ctl='',cosa='Scegli una coppia tessera e animale.';
 if(pick&&ui.vwmode){cosa='Tocca gli animali da rimettere nel sacchetto: costa una pigna.';ctl=confermaH({si:['vwgo','','Cambia'+(wipe.length?' '+wipe.length:'')],no:['vcancel'],spento:!wipe.length})}
 else if(ghost){cosa='Tocca la tessera per girarla, poi conferma.';
  ctl=`<button class="b vr" data-a="vrot" data-v="-1" aria-label="Gira a sinistra">${vGira(1)}</button>`+confermaH({si:['vgo','','Posa'],no:['vcancel'],punti:vPrev(s,{t:'place',tile:ti,tok:ki,q:ghost.q,r:ghost.r,rot:ghost.rot},ora)})+`<button class="b vr" data-a="vrot" data-v="1" aria-label="Gira a destra">${vGira()}</button>`}
 else if(pick){if(ti!=null&&(!free||ki!=null))cosa='Tocca un posto accanto alla tua valle.';else if(free)cosa=ti==null?'Scelta libera: tocca una tessera…':'…e ora un animale qualsiasi.';
  if(b.nature>0&&(ti==null||free))ctl+=`<button class="b sm${free?' on':''}" data-a="vfree">${vPig()}Scelta libera</button>`+(free?'':`<button class="b sm" data-a="vwmode">${vPig()}Cambia animali</button>`);
  if(VALLE.three(s)&&!s.used3&&ti==null)ctl+='<button class="b sm" data-a="vthree">Rimescola i 3 uguali</button>';if(ti!=null)ctl+='<button class="b sm" data-annulla data-a="vcancel">Annulla</button>'}
 else if(tokPh){const an=VALLE.AN[s.held].toLowerCase(),held=`<span class="vheld">${vGet(s.held)}</span>`,q=vtp&&vtp.split(',').map(Number);
  if(vtp){cosa='Ecco come resterebbe: conferma o scegli un’altra tessera.';ctl=held+confermaH({si:['vtgo','','Metti qui'],no:['vcancel'],punti:vPrev(s,{t:'token',q:q[0],r:q[1]},ora),testo:s.boards[me].cells[vtp].t.k?'più una pigna':''})}
  else if(ui.vskq){cosa='L’animale torna nel sacchetto.';ctl=held+confermaH({si:['vskip','1','Lascia andare'],no:['vcancel']})}
  else{cosa=`Tocca la tessera che accoglierà: ${an}.`;ctl=held+'<button class="b sm" data-a="vskip">Lascia andare</button>'}}
 if(mine&&view!==me)cosa=`Guardi la valle di ${esc(s.names[view])}.`,ctl=`<button class="b sm" data-annulla data-a="vview" data-v="${me}">Torna alla tua valle</button>`;
 const lente=`<div class="vzoom"><button data-a="vzoom" data-v="1" class="solo-pc" aria-label="Ingrandisci">+</button><button data-a="vzoom" data-v="-1" class="solo-pc" aria-label="Rimpicciolisci">−</button><button data-a="vzoom" data-v="0" class="ce" aria-label="Rimetti al centro la valle">Centra</button></div>`;
 const tavolo=`${riga}<div class="vcampo"><div class="vlato">${disp()}</div><div class="vwrap${VMap.fuori?' mosso':''}">${fin?vFinH(s,fin):''}${vBoardH(s,view,{spots,ghost,tokT,tokG:vtp&&{k:vtp,a:s.held},fin:fin&&fin.v})}${vUccelli()}${fin?'':lente}</div></div>${leg}`;
 return HUD.html({titolo:GN('valle'),cls:mine?'mio':'',fatti:[`Turni rimasti <b>${s.left[view]}</b>`,`Tessere nella pila <b>${s.pile.length}</b>`],posti:pl+pan,giocatori:pl.replace(/ data-m="[^"]*"/g,'').replace(/ id="[a-z]+\d*"/g,''),tavolo,scheda:fin?'':disp(),stato:HUD.stato(s,'',mine?cosa:''),azioni:ctl,fine:vFoglioH(s,d,s.names[view],BV)+(s.over&&!ui.anim?valleEnd(s):'')})}
const vGira=sx=>`<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${sx?' style="transform:scaleX(-1)"':''}><path d="M20 12a8 8 0 1 1-3-6.200M17.5 1.500V6H13"/></svg>`;
function valleEnd(s){const o=s.over,w=o.win;const row=(lab,f)=>`<tr><th>${lab}</th>${s.names.map((_,i)=>`<td>${f(o.det[i])}</td>`).join('')}</tr>`;
 return`<div class="modal late" style="--late:${(.6*SP).toFixed(2)}s"><div class="box endbox win"><div class="crown">${ic(w==null?'stretta':'corona',48)}</div><h2>${s.n===1?o.scores[0]+' punti':w==null?'Pareggio!':'Vince '+esc(s.names[w])+'!'}</h2>
 <table class="vscore"><tr><th></th>${s.names.map(n=>`<th>${esc(n)}</th>`).join('')}</tr>${'oasfv'.split('').map(a=>row(VAI[a],d=>d.an[a])).join('')}${'MFPWR'.split('').map(h=>row(vHab(h),d=>d.cor[h]+(d.bon[h]?'<small>+'+d.bon[h]+'</small>':''))).join('')}${row(vPig(),d=>d.nat)}<tr class="tot"><th>Totale</th>${o.scores.map((v,i)=>`<td class="${o.winners.includes(i)?'w':''}">${v}</td>`).join('')}</tr></table>
 <div class="col"><button class="b play" data-a="rematch">Rivincita</button><button class="b disc" data-a="tolobby">Torna alla stanza</button></div></div></div>`}
function vReset(){ui.vtile=null;ui.vtk=null;ui.vspot=null;ui.vrot=0;ui.vfree=false;ui.vwmode=false;ui.vwipe=[];ui.vtp=null;ui.vskq=false}
function valClick(a,v){const s=G;
 if(a==='vview'){ui.vview=+v;ui.sheet=null;return render()}
 if(a==='vsalta'){ui.vsalta=1;return}
 if(a==='vgoal'){ui.vgoal=!ui.vgoal;return render()}
 if(a==='vzoom')return VMap.passo(v);
 if(a==='vcancel'){ui.err='';if(ui.vspot||ui.vtp||ui.vskq){ui.vspot=null;ui.vtp=null;ui.vskq=false}else vReset();return render()}
 if(!myTurn())return;ui.err='';
 if(a==='vtile'){const i=+v;ui.vtile=ui.vtile===i?null:i;ui.vspot=null;ui.vrot=0;if(ui.vtile!=null){Snd.play('sel');VMO.alza(i)}return render()}
 if(a==='vtk'){const i=+v;if(ui.vwmode){const w=ui.vwipe||[];ui.vwipe=w.includes(i)?w.filter(x=>x!==i):[...w,i];return render()}ui.vtk=ui.vtk===i?null:i;ui.vspot=null;return render()}
 if(a==='vfree'){const f=!ui.vfree;vReset();ui.vfree=f;return render()}
 if(a==='vwmode'){vReset();ui.vwmode=true;return render()}
 if(a==='vwgo'){const idx=ui.vwipe||[];if(!idx.length)return;vReset();return dispatch({t:'wipe',idx})}
 if(a==='vthree'){vReset();return dispatch({t:'wipe3'})}
 if(a==='vspot'){const da=VMO.da('.vghost .vsu')||VMO.da('.vpair.sel .vpt svg');ui.vspot=v.split(',').map(Number);render();return VMO.porta(da)}
 if(a==='vrot'){ui.vrot=((ui.vrot||0)+(+v)*5+6)%6;Snd.play('ok');VMO.gira(+v);return render()}
 if(a==='vgo'){if(!ui.vspot||ui.vtile==null)return;const act={t:'place',tile:ui.vtile,tok:ui.vfree?ui.vtk:ui.vtile,q:ui.vspot[0],r:ui.vspot[1],rot:ui.vrot||0};vReset();return dispatch(act)}
 if(a==='vtok'){const da=VMO.da('.h2-az .vheld');ui.vskq=false;ui.vtp=ui.vtp===v?null:v;Snd.play('ok');render();if(ui.vtp)VMO.portaDisco(da,v);return}
 if(a==='vtgo'){if(!ui.vtp)return;const[q,r]=ui.vtp.split(',').map(Number);vReset();return dispatch({t:'token',q,r})}
 if(a==='vskip'){if(v!=='1'){ui.vskq=true;return render()}vReset();return dispatch({t:'skip'})}}
