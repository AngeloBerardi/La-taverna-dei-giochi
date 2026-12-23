/* ================= ARMONIE (disegni) =================
   La plancia è un'isola di tessere a esagono vista di sbieco: paesaggio, dischi di legno, vassoio del centro, abitanti e illustrazioni delle carte
   sono immagini rese in Blender (tools/accordi3d/, in assets/accordi/); in SVG restano il terreno sotto, le evidenziazioni, le altezze e gli schemi.
   La vista e i comandi stanno in 22r2-accordi-vista.js, la TV in 24z-accordi-tv.js. */
const ACOL={b:['#3b8fd4','#1f5d93','#9fd0f5'],g:['#9aa1aa','#5f666f','#d6dbe0'],m:['#8b5a33','#5a3519','#c08a5c'],v:['#5fae3d','#3a7424','#b7e08e'],y:['#eab73b','#a77812','#fbe39a'],r:['#cf4a3d','#8a2219','#f2a197']};
const APC=['#e8574a','#3a8fe6','#f2c230','#b06be0'];
const ANEED={b:'acqua',y:'campo',g:'monte alto 1',gg:'monte alto 2',ggg:'monte alto 3',v:'albero alto 1',mv:'albero alto 2',mmv:'albero alto 3',H:'casa'};
const acN=n=>n.toFixed(1),acUrl=n=>'/assets/accordi/'+n+'.webp';
const acImg=(n,x,y,w,h,x2)=>`<image href="${acUrl(n)}" x="${acN(x)}" y="${acN(y)}" width="${acN(w)}" height="${acN(h)}"${x2||''}/>`;
/* un disco di legno (immagine 192x160): (x,y) è il centro della faccia in alto, rx il raggio; nella pila ogni disco sale di un quinto di rx */
function acDisc(c,x,y,rx){const w=rx*2.15;return acImg('d-'+c,x-w/2,y-w*72.3/192,w,w*160/192)}
function acStack(st,x,y,rx){let g='';for(let i=0;i<st.length;i++)g+=acDisc(st[i],x,y-(i+1)*rx*.2,rx);return g}
/* il paesaggio che nasce da ogni pila regolare; le altre (quelle dei rifugi) restano pile di dischi */
const ACF={b:'p-b',y:'p-y',g:'p-g',gg:'p-gg',ggg:'p-ggg',m:'p-m',mm:'p-mm',v:'p-v',mv:'p-mv',mmv:'p-mmv',r:'p-r',gr:'p-gr',mr:'p-mr',rr:'p-rr'};
/* tessere e pezzi (immagini 240x300) con il centro a terra in (X,Y) e raggio dell'esagono z */
const acTile=(n,X,Y,z,x2)=>acImg(n,X-z,Y-z*1.55,z*2,z*2.5,x2);
const acPiece=(st,X,Y,z)=>ACF[st]?acTile(ACF[st],X,Y,z):`<ellipse cx="${acN(X)}" cy="${acN(Y+z*.14)}" rx="${acN(z*.7)}" ry="${acN(z*.44)}" fill="#f7c94855" stroke="#f7c948" stroke-width="1.6"/>`+acStack(st,X,Y+z*.18,z*.56);
/* l'abitante di una carta sul suo dischetto d'ambra: (x,y) è il centro del dischetto, w il lato dell'immagine */
const acAnimal=(id,x,y,w,x2)=>acImg('a-'+id,x-w/2,y-w*.768,w,w,x2);
/* segnalino (cubetto isometrico): animale ambra, folletto lilla, custode bianco; serve per le voci dei punti e per le partite vecchie */
function acCube(x,y,s,kind){const C=kind==='w'?['#c7a6f0','#8d63c9','#a982de']:kind==='s'?['#fbf6e8','#c9bfa6','#e4dcc6']:['#ffc35a','#c27a12','#e89a2a'],f=acN;
 return`<g class="ac-cube"><path d="M${f(x)} ${f(y-s)}L${f(x+s)} ${f(y-s/2)}L${f(x)} ${f(y)}L${f(x-s)} ${f(y-s/2)}Z" fill="${C[0]}"/><path d="M${f(x-s)} ${f(y-s/2)}L${f(x)} ${f(y)}V${f(y+s)}L${f(x-s)} ${f(y+s/2)}Z" fill="${C[2]}"/><path d="M${f(x+s)} ${f(y-s/2)}L${f(x)} ${f(y)}V${f(y+s)}L${f(x+s)} ${f(y+s/2)}Z" fill="${C[1]}"/></g>`}
const AC_SQ=.82; /* schiacciatura della griglia: la stessa inquadratura delle tessere */
function acPix(k,z){const[q,r]=ACC.QR(k);return[z*Math.sqrt(3)*(q+r/2),z*1.5*r*AC_SQ]}
function acHex(x,y,z){let s='';for(let i=0;i<6;i++){const a=Math.PI/180*(60*i-30);s+=(x+z*Math.cos(a)).toFixed(1)+','+(y+z*Math.sin(a)*AC_SQ).toFixed(1)+' '}return s}
const acHash=k=>[...k].reduce((a,c)=>a*31+c.charCodeAt(0)>>>0,7);
/* le pose appena fatte si animano una volta sola: si ricorda quando è arrivata la mossa, così un ridisegno non la fa ripartire */
const AC_ORA={};
function acFresh(s,p){const id=(s.gid||'')+':'+s.evn+':'+s.turn;if(AC_ORA.id!==id){AC_ORA.id=id;AC_ORA.t=Date.now()}
 const eta=Date.now()-AC_ORA.t,m=new Map();if(eta<1100)(s.ev||[]).forEach(e=>{if(e.p===p&&(e.t==='put'||e.t==='cube'))m.set(e.k,e.t)});return{m,eta}}
/* un ritardo negativo preso dall'orologio: le animazioni continue non saltano quando la plancia si ridisegna */
const acGiro=(ms,seme)=>` style="animation-delay:-${(Date.now()+seme%ms)%ms}ms"`;
const acStelle=(X,Y,z)=>Array.from({length:8},(_,i)=>{const a=i*Math.PI/4;return`<circle class="ac-scint" cx="${acN(X)}" cy="${acN(Y-z*.2)}" r="${acN(z*.07)}" style="--dx:${acN(Math.cos(a)*z*.95)}px;--dy:${acN(Math.sin(a)*z*.7)}px"/>`}).join('');
/* plancia intera. o.tgt: caselle toccabili (o.act), o.cub: Map casella→carte che ci possono mettere un cubetto, o.prev: {k,c,d} anteprima del
   disco, o.cubP: {k,t,id} anteprima del cubetto, o.W larghezza, o.fill senza misure fisse */
function acBoardSVG(s,p,o){o=o||{};const b=s.pl[p],W=o.W||Math.max(300,Math.min(520,(typeof innerWidth!=='undefined'?innerWidth:390)-12));
 const all=ACC.shape(s.side==='C'?'A':s.side),pts=all.map(k=>acPix(k,1)),x0=Math.min(...pts.map(q=>q[0])),x1=Math.max(...pts.map(q=>q[0])),y0=Math.min(...pts.map(q=>q[1])),y1=Math.max(...pts.map(q=>q[1]));
 const z=Math.min(o.zmax||60,(W-8)/(x1-x0+2.16)),top=z*.95,H=Math.round((y1-y0)*z+z*AC_SQ*2+top+z*.55),ox=W/2-(x0+x1)/2*z,oy=top+z*AC_SQ-y0*z;
 const tgt=o.tgt||new Set(),cub=o.cub||new Map(),rifK=new Map(),ospiti=new Map(),fresco=acFresh(s,p);
 b.rif.forEach(f=>{if(f.site)rifK.set(f.site,0)});b.rifOk.forEach(f=>{rifK.set(f.k,1);if(f.aid)ospiti.set(f.k,f.aid)});
 const arid=s.side==='D'?new Set(ACC.ARID):null,wet=k=>ACC.nbs(k).some(y=>b.cells[y]&&b.cells[y].s==='b');
 const order=all.slice().sort((a,c)=>acPix(a,1)[1]-acPix(c,1)[1]||acPix(a,1)[0]-acPix(c,1)[0]);
 /* l'isola: il bordo di terra e sotto il prato */
 let isola='';order.forEach(k=>{const[x,y]=acPix(k,z);isola+='M'+acHex(ox+x,oy+y,z*1.09).trim().split(' ').join('L')+'Z'});
 let base=`<path d="${isola}" transform="translate(0 ${acN(z*.36)})" fill="#6b4527"/><path d="${isola}" transform="translate(0 ${acN(z*.2)})" fill="#8d5f36"/><path d="${isola}" fill="#9ecb5a"/>`;
 let tessere='',segni='',pezzi='',taps='',marks='';
 for(const k of order){const[x,y]=acPix(k,z),X=ox+x,Y=oy+y,cell=b.cells[k];
  if(!cell){tessere+=acTile('t-cratere',X,Y,z);continue}
  const dry=arid&&arid.has(k)&&!wet(k),pv=o.prev&&o.prev.k===k,st=cell.s+(pv?o.prev.c:''),nuovo=fresco.m.get(k),h=acHash(p+k);
  const piano=cell.s==='b'||cell.s==='y',cade=nuovo==='put'?` class="ac-drop" style="animation-delay:${350-fresco.eta}ms"`:'';
  if(piano)tessere+=`<g data-m="${p}:${k}"><g${cade}>${acTile(ACF[cell.s],X,Y,z)}${cell.s==='b'?`<g class="ac-acqua"${acGiro(3000,h)}><path d="M${acN(X-z*.42)} ${acN(Y-z*.14)}q${acN(z*.1)} ${acN(-z*.07)} ${acN(z*.2)} 0t${acN(z*.2)} 0M${acN(X+z*.02)} ${acN(Y+z*.3)}q${acN(z*.1)} ${acN(-z*.07)} ${acN(z*.2)} 0t${acN(z*.2)} 0"/></g>`:''}</g></g>`;
  else tessere+=acTile(cell.s?(dry?'t-arida':'t-prato'+h%3):dry?'t-arida':'t-vuota',X,Y,z);
  if(rifK.has(k))segni+=`<polygon points="${acHex(X,Y,z*.82)}" fill="none" stroke="${rifK.get(k)?'#ffd23f':'#ffd23fcc'}" stroke-width="3" stroke-dasharray="${rifK.get(k)?'0':'6 4'}"/>`;
  if(tgt.has(k))segni+=`<polygon points="${acHex(X,Y,z*.86)}" fill="${pv?'#ffd23f80':'#ffffff55'}" stroke="${pv?'#ff9d0a':'#fff'}" stroke-width="${pv?4:3}" class="${pv?'':'ac-glow'}"/>`;
  /* quello che cresce sulla casella */
  let q='';
  if(pv)q+=`<g class="ac-ghost">${acPiece(st,X,Y,z)}</g>`;
  else if(cell.s&&!piano){const mosso=/v$/.test(cell.s);q+=`<g data-m="${p}:${k}"><g${cade}><g${mosso?` class="ac-sway"${acGiro(4200,h)}`:''}>${acPiece(cell.s,X,Y,z)}</g></g></g>`}
  if(st.length>=2){const bx=X+z*.64,by=Y+z*.4;q+=`<g class="ac-hgt"><circle cx="${acN(bx)}" cy="${acN(by)}" r="${acN(z*.2)}"/><text x="${acN(bx)}" y="${acN(by+z*.09)}" font-size="${acN(z*.27)}">${st.length}</text></g>`}
  /* gli abitanti: davanti a quello che è cresciuto */
  const ya=Y+z*(cell.s&&!piano?.5:.26),doppio=!!(cell.a&&cell.w),wa=z*(doppio?1.12:1.34),qui=[];
  if(cell.a)qui.push([cell.aid||(cell.a==='s'&&b.spirit&&b.spirit.id),cell.a==='s'?'s':'a',X-(doppio?z*.36:0)]);
  if(cell.w)qui.push([cell.wid,'w',X+(doppio?z*.36:0)]);
  if(ospiti.has(k))qui.push([ospiti.get(k),'a',X]);
  for(const[id,tipo,xa]of qui){const vero=id&&ACC.CARDS[id];
   q+=`<g${nuovo==='cube'?` class="ac-drop" style="animation-delay:${350-fresco.eta}ms"`:''}><g class="ac-an"${acGiro(2600,h+xa|0)}>${vero?acAnimal(id,xa,ya,wa):acCube(xa,ya,z*.22,tipo)}</g></g>`}
  if(nuovo==='cube')q+=`<g class="ac-festa" style="--via:${350-fresco.eta}ms">${acStelle(X,Y,z)}</g>`;
  if(o.cubP&&o.cubP.k===k)q+=`<g class="ac-ghost">${o.cubP.id?acAnimal(o.cubP.id,X,ya,z*1.34):acCube(X,ya,z*.24,o.cubP.t)}</g>`;
  pezzi+=q;
  if(tgt.has(k))taps+=`<polygon data-a="${o.act}" data-v="${k}" role="button" aria-label="Posa qui il disco" class="ac-tap" points="${acHex(X,Y,z*.98)}" fill="transparent"/>`;
  if(cub.has(k)){const L=cub.get(k),mx=X-z*.6,my=Y-z*(cell.s&&!piano?.72:.34),r=z*.38;
   marks+=`<g data-a="accubek" data-v="${k}" role="button" aria-label="Metti un cubetto" class="ac-mark"><circle cx="${acN(mx)}" cy="${acN(my)}" r="${acN(r)}"/>${acAnimal(L[0].id,mx,my+r*.42,r*2.25)}${L.length>1?`<text x="${acN(mx+r*.85)}" y="${acN(my-r*.5)}" font-size="${acN(z*.28)}">${L.length}</text>`:''}</g>`}
  if(pv&&o.prev.d)marks+=`<g class="ac-delta"><rect x="${acN(X-z*.62)}" y="${acN(Y-z*1.34)}" width="${acN(z*1.24)}" height="${acN(z*.46)}" rx="${acN(z*.23)}" fill="${o.prev.d>0?'#2f8a3d':'#7a4a20'}"/><text x="${acN(X)}" y="${acN(Y-z*1.0)}" font-size="${acN(z*.34)}">${o.prev.d>0?'+':''}${o.prev.d}</text></g>`}
 return`<svg class="ac-board" viewBox="0 0 ${W} ${H}" ${o.fill?'':`width="${W}" height="${H}"`} role="img" aria-label="Paesaggio di ${esc(s.names[p])}">${base}${tessere}${segni}${pezzi}${taps}${marks}</svg>`}
/* mini-plancia vista dall'alto (striscia dei giocatori) */
function acMiniSVG(s,p){const b=s.pl[p],z=4.2,ks=ACC.shape(s.side==='C'?'A':s.side);let g='';
 ks.forEach(k=>{const[q,r]=ACC.QR(k),x=z*Math.sqrt(3)*(q+r/2)+z+1,y=z*1.5*r+z+1,c=b.cells[k],st=c?c.s:'',col=!c?'#4a3424':st?ACOL[st[st.length-1]][0]:'#efe0b4';
  let pt='';for(let i=0;i<6;i++){const a=Math.PI/180*(60*i-30);pt+=(x+z*.95*Math.cos(a)).toFixed(1)+','+(y+z*.95*Math.sin(a)).toFixed(1)+' '}g+=`<polygon points="${pt}" fill="${col}"${c&&c.a?' stroke="#c2660a" stroke-width="1.2"':''}/>`});
 return`<svg class="ac-mini" viewBox="0 0 ${(z*Math.sqrt(3)*5+2*z+2).toFixed(0)} ${(z*1.5*4+2*z+2).toFixed(0)}" aria-hidden="true">${g}</svg>`}
/* schema di una carta in miniatura (vista dall'alto): esagoni col colore in cima e l'altezza, il segnalino sulla prima casella */
function acPatSVG(id,px){const c=ACC.CARDS[id],z=9,cs=c.pat.map(([q,r,n])=>[z*Math.sqrt(3)*(q+r/2),z*1.5*r,n]);
 const xs=cs.map(v=>v[0]),ys=cs.map(v=>v[1]),x0=Math.min(...xs)-z,x1=Math.max(...xs)+z,y0=Math.min(...ys)-z-2,y1=Math.max(...ys)+z;
 const hx=(x,y)=>{let s='';for(let i=0;i<6;i++){const a=Math.PI/180*(60*i-30);s+=(x+z*.95*Math.cos(a)).toFixed(1)+','+(y+z*.95*Math.sin(a)).toFixed(1)+' '}return s};
 let g='';cs.forEach(([x,y,n],i)=>{const t=ACC.topC(n),H=n==='H'?2:n.length,C=ACOL[t];g+=`<polygon points="${hx(x,y)}" fill="${C[0]}" stroke="${C[1]}" stroke-width="1.4"/>`;
  if(n==='H')g+=`<path d="M${x-4} ${y+1}L${x} ${y-3}L${x+4} ${y+1}" fill="none" stroke="#fff" stroke-width="1.6"/>`;
  else if(H>1||'gv'.includes(t))g+=`<text x="${x}" y="${y+4}" font-size="11" font-weight="800" text-anchor="middle" fill="#fff">${H}</text>`;
  if(i===0)g+=`<circle cx="${x}" cy="${y-z*.95+1}" r="3.6" fill="${c.k==='w'?'#c7a6f0':c.k==='s'?'#fbf6e8':'#ffb22e'}" stroke="#3a2510" stroke-width=".9"/>`});
 const w=x1-x0,h=y1-y0,k=(px||54)/Math.max(w,h);
 return`<svg class="ac-pat" viewBox="${x0.toFixed(1)} ${y0.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}" width="${(w*k).toFixed(0)}" height="${(h*k).toFixed(0)}" aria-hidden="true">${g}</svg>`}
/* carta animale come quella vera: illustrazione in alto, schema in basso, traccia verticale a destra con i cubetti che coprono i numeri
   (ogni cubetto messo sulla plancia scopre il valore sotto) */
function acTrack(c,n){const vals=c.k==='w'?['2·5','2·5']:c.pts;
 return`<div class="ac-trk">${vals.map((v,i)=>`<span class="${i<n?'on':'cv'} ${c.k==='w'?'w':''}">${v}</span>`).join('')}</div>`}
const AC_SET={base:'',tre:'Battito',fol:'Folletto',spi:'Custode',rif:'Rifugio'};
function acCardH(id,n,o){o=o||{};const c=ACC.CARDS[id],at=o.a?`data-a="${o.a}" data-v="${o.v}"`:'disabled';
 if(c.k==='f')return`<button class="ac-card ac-rif ${o.sel?'sel':''} ${o.go?'go':''}" ${at} aria-label="Rifugio ${esc(c.nm)}"><b>${esc(c.nm)}</b><svg class="ac-rst" viewBox="0 -6 48 52" aria-hidden="true">${acStack(c.st,24,28,20)}</svg><small>${o.done?'completo':'pila di 4'}</small></button>`;
 const side=c.k==='s'?`<div class="ac-txt">${esc(c.txt)}</div>`:acTrack(c,n||0);
 return`<button class="ac-card k${c.k} s-${c.set} ${o.sel?'sel':''} ${o.ok?'ok':''} ${o.go?'go':''}" ${at} aria-label="${esc(c.nm)}${c.k==='a'?', valori '+c.pts.join(' '):''}"><span class="ac-art"><img src="${acUrl('k-'+id)}" alt="" draggable="false"></span>${AC_SET[c.set]?`<em>${AC_SET[c.set]}</em>`:''}${c.k==='s'?'':side}<b>${esc(c.nm)}</b><span class="ac-foot">${acPatSVG(id,40)}</span>${c.k==='s'?side:''}</button>`}
/* le immagini della plancia si chiedono appena si apre il gioco, così la prima posa non arriva vuota */
let acPronte=0;
function acPrecarica(){if(acPronte||typeof Image==='undefined')return;acPronte=1;
 ['t-vuota','t-prato0','t-prato1','t-prato2','t-arida','t-cratere','vassoio',...Object.values(ACF),...'bgmvyr'.split('').map(c=>'d-'+c)].forEach(n=>{new Image().src=acUrl(n)})}
