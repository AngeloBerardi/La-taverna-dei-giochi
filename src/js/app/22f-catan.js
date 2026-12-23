/* ================= CATAN · glifi, colori e plancia 2D (SVG) ================= */
/* La plancia 2D serve al telefono e al computer (dove si gioca) e alla TV quando manca WebGL. Le espansioni aggiungono i loro pezzi con CXB.push((s,C,cv)=>svg).
   Paesaggi, pezzi e segnalini sono disegnati da noi (docs/rules/catan.md, «Riferimento visivo»). */
const CPC=['#e8574a','#3a8fe6','#35b866','#f2c230','#b06be0','#e8742c','#2fc5c0','#e86bb0'];
const CKC={wood:'#2f7a3c',brick:'#bf5a30',wool:'#6fae3e',grain:'#c9a21f',ore:'#6c7184',cloth:'#a65bb8',coin:'#c9892a',paper:'#9b8d6c'};
const CRN={wood:'Legno',brick:'Argilla',wool:'Lana',grain:'Grano',ore:'Roccia',cloth:'Stoffa',coin:'Moneta',paper:'Carta'};
const CRG={wood:'<path d="M12 3l5 7h-3l4 6H6l4-6H7zM12 16v5"/>',brick:'<rect x="3" y="7" width="18" height="10"/><path d="M3 12h18M9 7v5M15 12v5"/>',
 wool:'<circle cx="8" cy="11" r="4"/><circle cx="14" cy="9" r="4"/><circle cx="16" cy="14" r="3"/><path d="M8 16v4M15 17v3"/>',
 grain:'<path d="M12 21V8M12 8C9 7 8 5 8 3c3 0 4 2 4 5zM12 8c3-1 4-3 4-5-3 0-4 2-4 5zM12 14c-3-1-4-3-4-5M12 14c3-1 4-3 4-5"/>',ore:'<path d="M2 19l7-12 4 7 3-4 6 9z"/>',road:'<path d="M7 21L10 3M17 21L14 3M12 5v3M12 11v3M12 17v3"/>',
 cloth:'<path d="M4 6c3-2 5 2 8 0s5-2 8 0v12c-3-2-5 2-8 0s-5-2-8 0zM4 12c3-2 5 2 8 0s5-2 8 0"/>',coin:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/>',
 paper:'<path d="M6 4h10a2 2 0 0 1 2 2v12a2 2 0 0 0 2 2H8a2 2 0 0 1-2-2zM9 8h6M9 12h6M9 16h4"/>',
 knight:'<path d="M12 3l7 3v6c0 5-3 8-7 9-4-1-7-4-7-9V6zM12 8v8M9 11h6"/>',wall:'<path d="M3 20V9h3V6h3v3h3V6h3v3h3V6h3v14zM9 20v-5h6v5"/>',
 ship:'<path d="M3 15h18l-3 5H6zM12 3v12M12 4l6 8h-6"/>',gate:'<path d="M4 21V9l3 2V6l5-3 5 3v5l3-2v12zM10 21v-5h4v5"/>',fish:'<path d="M3 12c4-6 10-6 14 0-4 6-10 6-14 0zM17 12l4-4v8zM8 11h.01"/>',
 boot:'<path d="M9 3h5v8l6 3v4H7V9z"/>',anchor:'<path d="M12 3v15M7 8h10M4 14c0 4 4 7 8 7s8-3 8-7"/>',nugget:'<path d="M5 17l3-7 4 3 3-6 5 10z"/>',
 scroll:'<path d="M6 4h11a2 2 0 0 1 2 2v2h-3M6 4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8M9 10h6M9 14h6"/>',
 sword:'<path d="M5 19L17 7M14 4h6v6M7 17l-3 3M9 15l-2-2"/>',skull:'<path d="M12 3a8 8 0 0 0-8 8c0 3 1.6 5 4 6v3h8v-3c2.4-1 4-3 4-6a8 8 0 0 0-8-8zM9 12h.01M15 12h.01"/>',
 casa:'<path d="M4 20V11l8-7 8 7v9zM10 20v-6h4v6"/>',
 tower:'<path d="M7 21V8l-2-1V3h4v2h2V3h4v2h2V3h2v4l-2 1v13zM10 21v-5h4v5"/>',barrel:'<path d="M7 4h10c2 3 2 13 0 16H7c-2-3-2-13 0-16zM6 9h12M6 15h12"/>',
 camel:'<path d="M4 20V10c2-1 3 1 3 3 1-4 3-4 4-1 1-3 3-3 4 0l2-5h3v5l-2 2v6M8 20v-3M16 20v-3"/>',bridge:'<path d="M3 17c4-8 14-8 18 0M3 17v3M21 17v3M7 12v8M17 12v8M12 10v10"/>',
 harbor:'<path d="M12 3v13M8 7h8M5 13c0 4 3 7 7 7s7-3 7-7M3 21h18"/>',flag:'<path d="M6 21V4M6 5h11l-3 4 3 4H6"/>'};
const resI=(k,sz)=>`<svg class="rgl ${k}" viewBox="0 0 24 24" width="${sz||20}" height="${sz||20}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${CRG[k]||''}</svg>`;
const CDV={knight:['Cavaliere'],rb:['Costruzione strade'],yop:['Invenzione'],mono:['Monopolio'],vp:['Punto vittoria']};
const CS=38;let cGeo=null;const cV=v=>[cGeo.V[v].x*CS,cGeo.V[v].y*CS];
const cRes=(o,cls)=>Object.keys(o).filter(k=>o[k]>0).map(k=>`<span class="cri ${cls||''}" style="--kc:${CKC[k]}">${o[k]}${resI(k,16)}</span>`).join('')||'—';
const CXB=[];
const cHexPts=(H,k=1)=>H.v.map(v=>{const[x,y]=cV(v);return(H.x*CS+(x-H.x*CS)*k).toFixed(1)+','+(H.y*CS+(y-H.y*CS)*k).toFixed(1)}).join(' ');
/* ---- paesaggi dei terreni: un disegno per tipo, centrato sull'esagono (raggio 38); il segnalino del numero copre la zona attorno a (0,9) ---- */
const CTA=(()=>{const P=(d,f,x='')=>`<path d="${d}" fill="${f}" ${x}/>`,C=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`,ln=(d,c,w)=>P(d,'none',`stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`);
 const abete=(x,y,h,c='#1f5a30')=>P(`M${x-1.2} ${y}v3h2.4v-3z`,'#5b3b1e')+P(`M${x} ${y-h}l${h*.36} ${h*.55}h${-h*.72}z`,c)+P(`M${x} ${y-h*.66}l${h*.46} ${h*.66}h${-h*.92}z`,c)+P(`M${x} ${y-h}l${h*.36} ${h*.55}h${-h*.36}z`,'#ffffff1c');
 const pecora=(x,y,v=1)=>C(x,y,4.6,'#fbf7ea')+C(x-3.6*v,y+1,3.4,'#efe8d4')+C(x+3*v,y-1.4,3.4,'#fbf7ea')+C(x+6.6*v,y-.6,2.3,'#3a332c')+ln(`M${x-2} ${y+4}v3M${x+2.4} ${y+4}v3`,'#3a332c',1.3);
 const covone=(x,y)=>P(`M${x-4.6} ${y}q3-6 1.6-13h6q-1.4 7 1.6 13z`,'#b77f17')+P(`M${x-5.4} ${y-12}q5.4-9 10.8 0q-5.4 4-10.8 0z`,'#ffe487')+ln(`M${x-3} ${y-7}h6`,'#7a4f0c',1.6);
 const monte=(x,y,w,h)=>P(`M${x-w} ${y}L${x} ${y-h}l${w} ${h}z`,'#6b7083')+P(`M${x} ${y-h}l${w} ${h}h${-w*.8}l${w*.1}-${h*.5}z`,'#525769')+P(`M${x-w*.3} ${y-h*.7}L${x} ${y-h}l${w*.3} ${h*.3}l-${w*.18} ${h*.1}l-${w*.14}-${h*.1}l-${w*.12} ${h*.12}z`,'#f6f8fb');
 const mattoni=(x,y)=>[[0,0],[8,0],[4,-4.6]].map(([a,b])=>`<rect x="${x+a}" y="${y+b}" width="7.4" height="4" rx=".8" fill="#a5411f" stroke="#6e2710" stroke-width=".8"/>`).join('');
 return{
 wood:['#4c9150',P('M-38 4q20-9 38-2t38-4v40h-76z','#3f8145')+abete(-20,-12,15)+abete(20,-11,15)+abete(-8,-14,18,'#26693a')+abete(8,-13,17)+abete(-26,6,16,'#26693a')+abete(26,7,16,'#26693a')+abete(-17,29,14)+abete(18,29,14)+abete(0,37,11,'#26693a')],
 brick:['#d9824f',P('M-38-8q14-16 28-4t24-6 24 8v48h-76z','#c4653a')+P('M-38 14q18-12 34 2t42-4v28h-76z','#ae5029')+ln('M-24-16q7-8 14-1M10-18q8-7 15 1M-28 22q8-6 14 0','#8a3b1a',1.6)+mattoni(-9,-14)+mattoni(16,28)+mattoni(-30,8)],
 wool:['#a6d86d',P('M-38-6q18-13 38-4t38-3v52h-76z','#94ca5b')+P('M-38 20q22-10 40 0t36-4v24h-76z','#83ba4d')+pecora(-13,-17)+pecora(10,-20,-1)+pecora(23,-5,-1)+pecora(-24,24)+pecora(21,27)+ln('M-28-2l1.6-3 1.6 3M-2 34l1.6-3 1.6 3M27 14l1.6-3 1.6 3','#5f9434',1.3)],
 grain:['#f1d15c',[-30,-20,-10,0,10,20,30].map((x,i)=>ln(`M${x} -38q${i%2?6:-6} 38 0 76`,i%2?'#dfb434':'#e6bf44',5)).join('')+covone(-15,-10)+covone(1,-14)+covone(16,-10)+covone(-25,24)+covone(25,24)],
 ore:['#a9adbb',P('M-38 8q20-10 40-2t36-2v34h-76z','#979bab')+monte(-13,-6,14,22)+monte(13,-7,15,24)+monte(0,-3,10,15)+monte(-26,24,9,13)+monte(26,25,9,13)+C(-14,31,2.2,'#6b7083')+C(15,32,1.8,'#6b7083')],
 desert:['#ecd9a2',P('M-38 0q18-13 36-2t40-5v45h-76z','#e0c888')+P('M-38 20q20-12 42 0t34-3v23h-76z','#d3b771')+ln('M4-8v-17M4-14h-6v-6M4-11h6v-7','#4f8b45',4)+ln('M-24 8q6-4 12 0M14 24q6-4 12 0','#bd9f58',1.6)+C(-19,-12,2,'#bd9f58')],
 gold:['#d9b04e',P('M-38-4q18-12 36-3t40-4v50h-76z','#c4943a')+ln('M-22-38q10 22-2 38t6 38','#6db3d6',7)+[[-8,-16],[4,-21],[14,-14],[22,2],[24,24],[8,31]].map(([x,y])=>P(`M${x-5} ${y+3}l3-6 5-1 3 5-3 4z`,'#ffe066','stroke="#8d5f0c" stroke-width="1"')).join('')],
 sea:['#3d8fc4',ln('M-24-14q4-4 8 0t8 0M6-22q4-4 8 0t8 0M-8 6q4-4 8 0t8 0M-28 16q4-4 8 0t8 0M8 24q4-4 8 0t8 0','#8cc8ea88',1.8)],
 fog:['#93a1ae',C(-14,-10,13,'#b3bfc9')+C(4,-14,15,'#c3cdd6')+C(18,-4,12,'#b3bfc9')+C(-18,12,13,'#c3cdd6')+C(4,14,17,'#b3bfc9')+C(20,16,11,'#c3cdd6')]}})();
const cEsa=r=>Array.from({length:6},(_,k)=>{const a=Math.PI/180*(60*k-30);return(Math.cos(a)*r).toFixed(1)+','+(Math.sin(a)*r).toFixed(1)}).join(' ');
const cDefs=l=>`<defs><clipPath id="ct-cl"><polygon points="${cEsa(35.4)}"/></clipPath>${l.map(t=>`<g id="ct-${t}" clip-path="url(#ct-cl)"><polygon points="${cEsa(35.4)}" fill="${CTA[t][0]}"/>${CTA[t][1]}</g>`).join('')}</defs>`;
/* ---- pezzi: lo stesso disegno per quelli posati, per l'ombra al passaggio del mouse e per l'anteprima da confermare ---- */
const cRoadG=(C,e,c)=>{const[a,b]=[C.E[e].a,C.E[e].b].map(cV),q=(p,r,k)=>p[0]+(r[0]-p[0])*k,w=(p,r,k)=>p[1]+(r[1]-p[1])*k,L=`x1="${q(a,b,.17)}" y1="${w(a,b,.17)}" x2="${q(a,b,.83)}" y2="${w(a,b,.83)}"`;return`<line class="crd0" ${L}/><line class="crd" stroke="${c}" ${L}/>`};
const cShipG=(C,e,c)=>{const[a,b]=[C.E[e].a,C.E[e].b].map(cV);let an=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI;if(an>90)an-=180;if(an<=-90)an+=180;
 return`<line class="csl" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/><g transform="translate(${(a[0]+b[0])/2},${(a[1]+b[1])/2}) rotate(${an})"><path class="csh" fill="${c}" d="M-12,1 L12,1 L8,8 L-8,8Z"/><path class="csh" fill="${c}" d="M-1.5,-1 L-1.5,-13 L8,-1Z"/><path class="csh" fill="#fff8" d="M-3.5,-1 L-3.5,-9 L-9,-1Z"/></g>`};
const cCasaG=(x,y,c)=>`<path class="cbd" fill="${c}" d="M${x-9},${y+8} v-10 l9,-9 l9,9 v10Z"/><path class="cbs" d="M${x},${y-11} l9,9 v10 h-9Z"/><path class="cbf" d="M${x-3},${y+8} v-6 h5 v6Z"/>`;
const cCittaG=(x,y,c)=>`<path class="cbd" fill="${c}" d="M${x-14},${y+9} v-13 h11 v-8 l7,-7 l7,7 v21Z"/><path class="cbs" d="M${x+4},${y-19} l7,7 v21 h-7Z"/><path class="cbf" d="M${x-10},${y+1} h4 v4 h-4Z M${x+1},${y-9} h4 v4 h-4Z M${x+1},${y+9} v-6 h5 v6Z"/>`;
const cLadroG=(x,y)=>`<path d="M${x-8},${y+11} Q${x-8},${y-2} ${x},${y-4} Q${x+8},${y-2} ${x+8},${y+11}Z"/><circle cx="${x}" cy="${y-9}" r="6"/><path class="cbs" d="M${x+1},${y-4} Q${x+8},${y-2} ${x+8},${y+11} h-6Z"/>`;
const cPirG=(x,y)=>`<g transform="translate(${x},${y})"><path d="M-14,3 L14,3 L9,11 L-9,11Z"/><path d="M0,3 L0,-14 L12,-1Z"/><circle cx="-1" cy="-15" r="2.4"/></g>`;
const cLadroXY=H=>[H.x*CS-19,H.y*CS-2];
const cPezzo=(C,t,id,c)=>{if(t==='road')return cRoadG(C,id,c);if(t==='ship')return cShipG(C,id,c);
 if(t==='ladro')return`<g class="crob">${cLadroG(...cLadroXY(C.HX[id]))}</g>`;if(t==='pirata')return`<g class="cpir">${cPirG(C.HX[id].x*CS,C.HX[id].y*CS)}</g>`;
 if(t==='kn')return cKnG(...cV(id),c,1,1);if(t==='settle')return cCasaG(...cV(id),c);if(t==='city')return cCittaG(...cV(id),c);return''};
/* porto: un gettone in mare davanti al suo tratto di costa; sulla riga più larga si sposta nell'insenatura, così l'isola può riempire il riquadro */
function cPorto(s,C,pt){const E=C.E[pt.e],a=C.V[E.a],b=C.V[E.b],mx=(a.x+b.x)/2,my=(a.y+b.y)/2;let ox,oy;
 if(E.h.length===1){const H=C.HX[E.h[0]];ox=mx-H.x;oy=my-H.y}else{const sh=E.h.find(i=>!C.landH(s,i)),lh=E.h.find(i=>i!==sh),A=C.HX[sh!=null?sh:E.h[0]],B=C.HX[lh!=null?lh:E.h[1]];ox=A.x-B.x;oy=A.y-B.y}
 const d=Math.hypot(ox,oy)||1;if(!s.lay&&Math.abs(oy)<.01&&C.V.every(v=>Math.abs(v.x)<=Math.abs(mx)+.01))return[(mx-Math.sign(mx)*.14)*CS,(my-1.17)*CS];
 return[(mx+ox/d*.55)*CS,(my+oy/d*.55)*CS]}
/* riquadro dell'isola: terre, nebbia, porti, pezzi e bersagli; il mare intorno resta fuori */
function cBox(C,s,tg){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;const su=(x,y,m)=>{x0=Math.min(x0,x-m);x1=Math.max(x1,x+m);y0=Math.min(y0,y-m);y1=Math.max(y1,y+m)},vv=(v,m)=>su(C.V[v].x*CS,C.V[v].y*CS,m);
 C.HX.forEach((H,i)=>{if(s.hexes[i].t!=='sea'||s.hexes[i].fog||i===s.pirate)H.v.forEach(v=>vv(v,s.lay?CS*.5:3))});s.ports.forEach(p=>su(...cPorto(s,C,p),15.5));
 for(const e in(s.ships||{})){vv(C.E[e].a,12);vv(C.E[e].b,12)}
 if(tg&&s.lay)tg.l.forEach(([k,id])=>{if(k==='e'){vv(C.E[id].a,8);vv(C.E[id].b,8)}});
 return[x0,y0,x1-x0,y1-y0]}
/* elenco dei bersagli in una forma sola: {k,l} (tutti dello stesso genere) oppure {l:[[genere,id]…]} */
const cTgN=tg=>!tg?null:tg.k?Object.assign({},tg,{l:tg.l.map(x=>[tg.k,x]),on:(tg.on||[]).map(x=>tg.k+':'+x)}):Object.assign({on:[]},tg);
/* bersagli toccabili: tg = {k:'v'|'e'|'h', l:[id…], on:[id già scelti]} oppure {l:[[k,id]…], lieve}; o.pezzo(k,id) → che cosa si poserebbe lì (ombra), o.col = colore di chi posa,
   o.pos = 'k:id' scelto e da confermare, o.lampo = {num, ms} esagoni che hanno appena prodotto, o.vista = riquadro ingrandito, o.mini = versione ridotta */
function boardH(s,tg,o){o=o||{};tg=cTgN(tg);const C=Object.assign({},CATAN,CATAN.geo(s));cGeo=C;let g='';const lay=!!s.lay,box=cBox(C,s,tg);
 const sum=s.dice?s.dice[0]+s.dice[1]:0;
 s.hexes.forEach((x,i)=>{const H=C.HX[i],cx=H.x*CS,cy=H.y*CS,at=`transform="translate(${cx.toFixed(1)},${cy.toFixed(1)})"`;
  if(x.fog){g+=`<use href="#ct-fog" ${at}/><text class="cfq" x="${cx}" y="${cy+10}" text-anchor="middle">?</text>`;return}
  if(x.t==='sea'){g+=`<use href="#ct-sea" ${at}/>`;return}
  const blk=i===s.robber&&!s.robOff,hot=x.num&&sum===x.num&&!blk;
  g+=`<polygon class="chx" points="${cHexPts(H)}"/><use href="#ct-${x.t}" ${at}/>`;
  if(hot)g+=`<polygon class="chot${o.lampo?' ora':''}" ${o.lampo?`style="--da:${o.lampo}ms"`:''} points="${cHexPts(H,.93)}"/>`;
  if(x.num){const pp=C.pips(x.num);g+=`<g class="ctok${hot?' hot':''}${blk?' blk':''}" data-m="h${i}"><circle cx="${cx}" cy="${cy+9}" r="14.5"/><text x="${cx}" y="${cy+13}" text-anchor="middle" class="${x.num===6||x.num===8?'red':''}">${x.num}</text>${Array.from({length:pp},(_,k)=>`<circle class="pp${x.num===6||x.num===8?' red':''}" cx="${cx-(pp-1)*2.1+k*4.2}" cy="${cy+18.4}" r="1.35"/>`).join('')}</g>`}});
 s.ports.forEach(pt=>{const E=C.E[pt.e],a=cV(E.a),b=cV(E.b),[px,py]=cPorto(s,C,pt),any=pt.k==='any';
  g+=`<g class="cport"><title>${any?'Porto: 3 carte uguali per 1':'Porto: 2 '+CRN[pt.k]+' per 1'}</title><line x1="${a[0]}" y1="${a[1]}" x2="${px}" y2="${py}"/><line x1="${b[0]}" y1="${b[1]}" x2="${px}" y2="${py}"/><circle cx="${px}" cy="${py}" r="15" ${any?'':`style="stroke:${CKC[pt.k]};stroke-width:3"`}/><g transform="translate(${px-7.2},${py-14}) scale(.6)" fill="none" stroke="${any?'#1d160a':CKC[pt.k]}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">${any?CRG.anchor:CRG[pt.k]}</g><text x="${px}" y="${py+10.5}" text-anchor="middle">${any?'3:1':'2:1'}</text></g>`});
 for(const e in s.roads)g+=`<g data-m="e${e}">${cRoadG(C,e,CPC[s.roads[e]])}</g>`;
 for(const e in(s.ships||{}))g+=`<g data-m="e${e}">${cShipG(C,e,CPC[s.ships[e]])}</g>`;
 for(const v in s.bld){const b=s.bld[v],[x,y]=cV(v);
  if(s.wall&&s.wall[v])g+=`<path class="cwall" data-m="w${v}" d="M${x-18},${y+13} v-9 h5 v3 h5 v-3 h5 v3 h6 v-3 h5 v3 h5 v-3 h5 v9Z"/>`;
  g+=`<g data-m="v${v}">${(b.k===1?cCasaG:cCittaG)(x,y,CPC[b.p])}</g>`}
 CXB.forEach(f=>{g+=f(s,C,o)||''});
 if(s.robber!=null&&!s.robOff)g+=`<g class="crob" data-m="ladro">${cLadroG(...cLadroXY(C.HX[s.robber]))}</g>`;
 if(s.pirate!=null)g+=`<g class="cpir" data-m="pirata">${cPirG(C.HX[s.pirate].x*CS,C.HX[s.pirate].y*CS)}</g>`;
 if(tg)tg.l.forEach(([k,id])=>{const kk=k+':'+id,on=tg.on.includes(kk)||o.pos===kk,tp=o.pezzo?o.pezzo(k,id):'',pz=cPezzo(C,tp,id,o.col),cls=`ctg t-${k}${tp?' p-'+tp:''}${on?' on':''}${o.pos===kk?' dove':''}${tg.lieve&&!on?' lieve':''}`,a=`data-a="ctg" data-v="${kk}" role="button" aria-label="${k==='h'?'Esagono'+(s.hexes[id].num?' '+s.hexes[id].num:''):k==='e'?'Tratto':'Incrocio'}"`;
  if(k==='h'){const H=C.HX[id];g+=`<g class="${cls}" ${a}><polygon class="ctz" points="${cHexPts(H,.93)}"/><g class="cgh">${pz}</g></g>`;return}
  const[x,y]=k==='v'?cV(id):(([p,q])=>[(p[0]+q[0])/2,(p[1]+q[1])/2])([C.E[id].a,C.E[id].b].map(cV));
  let sg;if(k==='v')sg=`<circle class="cts" cx="${x}" cy="${y}" r="10"/>`;else{const[p,q]=[C.E[id].a,C.E[id].b].map(cV),m=.26;sg=`<line class="cts" x1="${p[0]+(q[0]-p[0])*m}" y1="${p[1]+(q[1]-p[1])*m}" x2="${q[0]-(q[0]-p[0])*m}" y2="${q[1]-(q[1]-p[1])*m}"/>`}
  g+=`<g class="${cls}" ${a}><circle class="ctz" cx="${x}" cy="${y}" r="20"/>${sg}<g class="cgh">${pz}</g></g>`});
 const tre=typeof C3D!=='undefined'&&C3D.attivo&&!o.piatta,ky=tre?K3D:1,sy=a=>[a[0],a[1]*ky,a[2],a[3]*ky];
 const tipi=[...new Set(s.hexes.map(x=>x.fog?'fog':x.t))].filter(t=>CTA[t]),b=sy(o.vista?o.vista(box):box);
 return`<svg class="cboard${tre?' tre':''}${o.mini?' mini':''}${lay?' mare':''}" viewBox="${b.map(x=>x.toFixed(1)).join(' ')}" data-box="${sy(box).map(x=>x.toFixed(1)).join(' ')}" role="group" aria-label="Plancia">${cDefs(tipi)}<g class="c3m" transform="scale(1,${ky})">${g}</g></svg>`}
