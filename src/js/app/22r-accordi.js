/* ================= ARMONIE (disegni) =================
   Plancia in prospettiva: ogni casella è un esagono di cartone, i dischi sono cilindri di legno impilati con il motivo in cima; carte, schemi,
   traccia dei valori e mini-plance. Tutto in SVG, niente immagini. La vista e i comandi stanno in 22r2-accordi-vista.js, la TV in 24z-accordi-tv.js. */
const ACOL={b:['#3b8fd4','#1f5d93','#9fd0f5'],g:['#9aa1aa','#5f666f','#d6dbe0'],m:['#8b5a33','#5a3519','#c08a5c'],v:['#5fae3d','#3a7424','#b7e08e'],y:['#eab73b','#a77812','#fbe39a'],r:['#cf4a3d','#8a2219','#f2a197']};
const APC=['#e8574a','#3a8fe6','#f2c230','#b06be0'];
const ANEED={b:'acqua',y:'campo',g:'monte alto 1',gg:'monte alto 2',ggg:'monte alto 3',v:'albero alto 1',mv:'albero alto 2',mmv:'albero alto 3',H:'casa'};
/* motivo sul disco in cima (coordinate relative al centro, rx = raggio orizzontale) */
function acMotif(c,x,y,rx,ry){const L=ACOL[c][2],f=n=>n.toFixed(1),w=Math.max(1,rx*.09);
 if(c==='b')return`<path d="M${f(x-rx*.55)} ${f(y-ry*.15)}q${f(rx*.18)} ${f(-ry*.35)} ${f(rx*.36)} 0t${f(rx*.36)} 0t${f(rx*.36)} 0M${f(x-rx*.45)} ${f(y+ry*.35)}q${f(rx*.18)} ${f(-ry*.35)} ${f(rx*.36)} 0t${f(rx*.36)} 0" fill="none" stroke="${L}" stroke-width="${f(w)}" stroke-linecap="round"/>`;
 if(c==='y')return[[0,-.3],[-.38,.15],[.38,.15],[0,.45]].map(([a,b])=>`<ellipse cx="${f(x+a*rx)}" cy="${f(y+b*ry)}" rx="${f(rx*.13)}" ry="${f(ry*.16)}" fill="${L}"/>`).join('');
 if(c==='v')return`<path d="M${f(x-rx*.5)} ${f(y+ry*.2)}Q${f(x)} ${f(y-ry*.9)} ${f(x+rx*.5)} ${f(y-ry*.1)}Q${f(x)} ${f(y+ry*.7)} ${f(x-rx*.5)} ${f(y+ry*.2)}Z" fill="${L}" opacity=".85"/><path d="M${f(x-rx*.45)} ${f(y+ry*.2)}L${f(x+rx*.45)} ${f(y-ry*.08)}" stroke="${ACOL.v[1]}" stroke-width="${f(w*.7)}"/>`;
 if(c==='g')return`<path d="M${f(x-rx*.5)} ${f(y+ry*.3)}L${f(x-rx*.1)} ${f(y-ry*.45)}L${f(x+rx*.15)} ${f(y)}L${f(x+rx*.3)} ${f(y-ry*.25)}L${f(x+rx*.55)} ${f(y+ry*.3)}" fill="none" stroke="${L}" stroke-width="${f(w)}" stroke-linejoin="round"/>`;
 if(c==='m')return`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx*.55)}" ry="${f(ry*.55)}" fill="none" stroke="${L}" stroke-width="${f(w*.8)}"/><ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx*.25)}" ry="${f(ry*.25)}" fill="none" stroke="${L}" stroke-width="${f(w*.8)}"/>`;
 return`<path d="M${f(x-rx*.55)} ${f(y+ry*.25)}L${f(x)} ${f(y-ry*.45)}L${f(x+rx*.55)} ${f(y+ry*.25)}" fill="none" stroke="${L}" stroke-width="${f(w*1.2)}" stroke-linejoin="round"/><rect x="${f(x-rx*.12)}" y="${f(y)}" width="${f(rx*.24)}" height="${f(ry*.4)}" fill="${L}"/>`}
/* un disco: fianco scuro + faccia in alto; motivo solo sul disco più alto */
const acMix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
function acDisc(c,x,y,rx,ry,h,top){const[f0,d]=ACOL[c],f=n=>n.toFixed(1),sd=acMix(f0,d,.45);
 return`<path d="M${f(x-rx)} ${f(y)}V${f(y+h)}A${f(rx)} ${f(ry)} 0 0 0 ${f(x+rx)} ${f(y+h)}V${f(y)}Z" fill="${sd}"/><path d="M${f(x-rx)} ${f(y+h)}A${f(rx)} ${f(ry)} 0 0 0 ${f(x+rx)} ${f(y+h)}" fill="none" stroke="#1a0f06" stroke-opacity=".55" stroke-width="1.3"/><ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${f0}" stroke="${d}" stroke-width=".9"/>${top?acMotif(c,x,y,rx,ry):''}`}
function acStack(st,x,y,rx,ry,h){let g='';for(let i=0;i<st.length;i++)g+=acDisc(st[i],x,y-i*h,rx,ry,h,i===st.length-1);return g}
/* cubetto isometrico (animale ambra, folletto lilla, custode bianco) */
function acCube(x,y,s,kind){const C=kind==='w'?['#c7a6f0','#8d63c9','#a982de']:kind==='s'?['#fbf6e8','#c9bfa6','#e4dcc6']:['#ffc35a','#c27a12','#e89a2a'],f=n=>n.toFixed(1);
 return`<g class="ac-cube"><path d="M${f(x)} ${f(y-s)}L${f(x+s)} ${f(y-s/2)}L${f(x)} ${f(y)}L${f(x-s)} ${f(y-s/2)}Z" fill="${C[0]}"/><path d="M${f(x-s)} ${f(y-s/2)}L${f(x)} ${f(y)}V${f(y+s)}L${f(x-s)} ${f(y+s/2)}Z" fill="${C[2]}"/><path d="M${f(x+s)} ${f(y-s/2)}L${f(x)} ${f(y)}V${f(y+s)}L${f(x+s)} ${f(y+s/2)}Z" fill="${C[1]}"/></g>`}
const AC_SQ=.82,AC_DS=.58; /* AC_SQ schiaccia la griglia, AC_DS i dischi */
function acPix(k,z){const[q,r]=ACC.QR(k);return[z*Math.sqrt(3)*(q+r/2),z*1.5*r*AC_SQ]}
function acHex(x,y,z){let s='';for(let i=0;i<6;i++){const a=Math.PI/180*(60*i-30);s+=(x+z*Math.cos(a)).toFixed(1)+','+(y+z*Math.sin(a)*AC_SQ).toFixed(1)+' '}return s}
/* plancia intera: o.tgt = Set di caselle toccabili, o.act = azione dei bersagli, o.W larghezza */
/* plancia intera. o.tgt: caselle toccabili (o.act), o.cub: Map casella→carte che ci possono mettere un cubetto, o.prev: {k,c,d} anteprima */
function acBoardSVG(s,p,o){o=o||{};const b=s.pl[p],ks=Object.keys(b.cells),W=o.W||Math.max(300,Math.min(520,(typeof innerWidth!=='undefined'?innerWidth:390)-12));
 const all=ACC.shape(s.side==='C'?'A':s.side),pts=all.map(k=>acPix(k,1)),x0=Math.min(...pts.map(q=>q[0])),x1=Math.max(...pts.map(q=>q[0])),y0=Math.min(...pts.map(q=>q[1])),y1=Math.max(...pts.map(q=>q[1]));
 const z=Math.min(o.zmax||60,(W-10)/(x1-x0+Math.sqrt(3))),top=z*1.15,H=Math.round((y1-y0)*z+z*AC_SQ*2+top+8),ox=W/2-(x0+x1)/2*z,oy=top+z*AC_SQ-y0*z;
 const rx=z*.6,ry=rx*AC_DS,h=z*.3,tgt=o.tgt||new Set(),cub=o.cub||new Map(),rifK=new Map();b.rif.forEach(f=>{if(f.site)rifK.set(f.site,0)});b.rifOk.forEach(f=>rifK.set(f.k,1));
 const arid=s.side==='D'?new Set(ACC.ARID):null,wet=k=>ACC.nbs(k).some(y=>b.cells[y]&&b.cells[y].s==='b'),f1=n=>n.toFixed(1);
 let base=`<path d="${(()=>{let d='';all.forEach(k=>{const[x,y]=acPix(k,z);d+='M'+acHex(ox+x,oy+y,z*1.06).trim().split(' ').join('L')+'Z'});return d})()}" fill="#c9ad7c" stroke="#8c6a3c" stroke-width="5" stroke-linejoin="round"/>`;
 if(s.side==='C'){const[x,y]=acPix(ACC.K(1,2),z);base+=`<polygon points="${acHex(ox+x,oy+y,z*.98)}" fill="#3a2a1c" stroke="#6b4a26" stroke-width="2"/><ellipse cx="${ox+x}" cy="${oy+y}" rx="${z*.5}" ry="${z*.3}" fill="#22180f"/>`}
 let cellsG='',piles='',taps='',marks='';
 const order=ks.slice().sort((a,c)=>acPix(a,1)[1]-acPix(c,1)[1]||acPix(a,1)[0]-acPix(c,1)[0]);
 for(const k of order){const[x,y]=acPix(k,z),X=ox+x,Y=oy+y,cell=b.cells[k],ar=arid&&arid.has(k),dry=ar&&!wet(k),pv=o.prev&&o.prev.k===k;
  cellsG+=`<polygon points="${acHex(X,Y,z*.93)}" fill="${dry?'#d8b874':ar?'#b9c98a':'#e8d6ac'}" stroke="#a88758" stroke-width="1.2"/>`;
  if(dry)cellsG+=`<path d="M${f1(X-z*.4)} ${f1(Y-z*.05)}l${f1(z*.2)} ${f1(z*.12)}l${f1(z*.15)} ${f1(-z*.14)}l${f1(z*.2)} ${f1(z*.1)}" fill="none" stroke="#9b7a3c" stroke-width="1.4"/>`;
  if(rifK.has(k))cellsG+=`<polygon points="${acHex(X,Y,z*.8)}" fill="none" stroke="${rifK.get(k)?'#f7c948':'#f7c94888'}" stroke-width="2.4" stroke-dasharray="${rifK.get(k)?'0':'5 3'}"/>`;
  if(tgt.has(k))cellsG+=`<polygon points="${acHex(X,Y,z*.86)}" fill="${pv?'#ffd36b88':'#ffd36b44'}" stroke="#e8860f" stroke-width="${pv?4:2.6}" class="${pv?'':'ac-glow'}"/>`;
  const st=cell.s+(pv?o.prev.c:''),sh=st.length*h;
  if(st||cell.a||cell.w)piles+=`<g data-m="${p}:${k}">`;if(st)piles+=`<ellipse cx="${f1(X+z*.05)}" cy="${f1(Y+h+ry*.15)}" rx="${f1(rx*1.08)}" ry="${f1(ry*1.05)}" fill="#00000040"/>`+acStack(cell.s,X,Y,rx,ry,h)+(pv?`<g class="ac-ghost">${acDisc(o.prev.c,X,Y-cell.s.length*h,rx,ry,h,1)}</g>`:'');
  if(st.length>=2)piles+=`<g class="ac-hgt"><circle cx="${f1(X+rx*.98)}" cy="${f1(Y-sh+h*.5)}" r="${f1(z*.19)}" fill="#2a1b0f" stroke="#f6ecd2" stroke-width="1.4"/><text x="${f1(X+rx*.98)}" y="${f1(Y-sh+h*.5+z*.085)}" font-size="${f1(z*.25)}" font-weight="800" text-anchor="middle" fill="#f6ecd2">${st.length}</text></g>`;
  if(o.cubP&&o.cubP.k===k)piles+=`<g class="ac-ghost">${acCube(X,Y-sh+z*.02,z*.24,o.cubP.t)}</g>`;
  if(cell.a)piles+=acCube(X-(cell.w?z*.2:0),Y-sh+z*.02,z*.2,cell.a==='s'?'s':'a');
  if(cell.w)piles+=acCube(X+(cell.a?z*.2:0),Y-sh+z*.02,z*.18,'w');
  if(st||cell.a||cell.w)piles+='</g>';
  if(tgt.has(k))taps+=`<polygon data-a="${o.act}" data-v="${k}" role="button" aria-label="Posa qui il disco" class="ac-tap" points="${acHex(X,Y-sh*.5,z*.95)}" fill="transparent"/>`;
  if(cub.has(k)){const mx=X-rx*.85,my=Y-sh-ry*.2;marks+=`<g data-a="accubek" data-v="${k}" role="button" aria-label="Metti un cubetto" class="ac-mark"><circle cx="${f1(mx)}" cy="${f1(my)}" r="${f1(z*.3)}" fill="#2a1b0fcc" stroke="#ffc35a" stroke-width="2"/>${acCube(mx,my+z*.02,z*.15,cub.get(k).some(x=>x.k==='w')&&!cub.get(k).some(x=>x.k!=='w')?'w':'a')}</g>`}
  if(pv&&o.prev.d)marks+=`<g class="ac-delta"><rect x="${f1(X-z*.62)}" y="${f1(Y-sh-h-z*.62)}" width="${f1(z*1.24)}" height="${f1(z*.42)}" rx="${f1(z*.2)}" fill="${o.prev.d>0?'#2f7d3a':'#5a3a20'}" stroke="#f6ecd2" stroke-width="1.2"/><text x="${f1(X)}" y="${f1(Y-sh-h-z*.31)}" font-size="${f1(z*.3)}" font-weight="800" text-anchor="middle" fill="#fff">${o.prev.d>0?'+':''}${o.prev.d}</text></g>`}
 return`<svg class="ac-board" viewBox="0 0 ${W} ${H}" ${o.fill?'':`width="${W}" height="${H}"`} role="img" aria-label="Paesaggio di ${esc(s.names[p])}">${base}${cellsG}${piles}${taps}${marks}</svg>`}
/* mini-plancia vista dall'alto (striscia dei giocatori) */
function acMiniSVG(s,p){const b=s.pl[p],z=4.2,ks=ACC.shape(s.side==='C'?'A':s.side);let g='';
 ks.forEach(k=>{const[q,r]=ACC.QR(k),x=z*Math.sqrt(3)*(q+r/2)+z+1,y=z*1.5*r+z+1,c=b.cells[k],st=c?c.s:'',col=!c?'#22180f':st?ACOL[st[st.length-1]][0]:'#e8d6ac';
  let pt='';for(let i=0;i<6;i++){const a=Math.PI/180*(60*i-30);pt+=(x+z*.95*Math.cos(a)).toFixed(1)+','+(y+z*.95*Math.sin(a)).toFixed(1)+' '}g+=`<polygon points="${pt}" fill="${col}"${c&&c.a?' stroke="#ffc35a" stroke-width="1"':''}/>`});
 return`<svg class="ac-mini" viewBox="0 0 ${(z*Math.sqrt(3)*5+2*z+2).toFixed(0)} ${(z*1.5*4+2*z+2).toFixed(0)}" aria-hidden="true">${g}</svg>`}
/* schema di una carta in miniatura (vista dall'alto): esagoni col colore in cima e l'altezza, il cubetto sulla prima casella */
function acPatSVG(id,px){const c=ACC.CARDS[id],z=9,cs=c.pat.map(([q,r,n])=>[z*Math.sqrt(3)*(q+r/2),z*1.5*r,n]);
 const xs=cs.map(v=>v[0]),ys=cs.map(v=>v[1]),x0=Math.min(...xs)-z,x1=Math.max(...xs)+z,y0=Math.min(...ys)-z,y1=Math.max(...ys)+z;
 const hx=(x,y)=>{let s='';for(let i=0;i<6;i++){const a=Math.PI/180*(60*i-30);s+=(x+z*.95*Math.cos(a)).toFixed(1)+','+(y+z*.95*Math.sin(a)).toFixed(1)+' '}return s};
 let g='';cs.forEach(([x,y,n],i)=>{const t=ACC.topC(n),H=n==='H'?2:n.length,C=ACOL[t];g+=`<polygon points="${hx(x,y)}" fill="${C[0]}" stroke="${C[1]}" stroke-width="1.4"/>`;
  if(n==='H')g+=`<path d="M${x-4} ${y+1}L${x} ${y-3}L${x+4} ${y+1}" fill="none" stroke="#fff" stroke-width="1.6"/>`;
  else if(H>1||'gv'.includes(t))g+=`<text x="${x}" y="${y+4}" font-size="11" font-weight="800" text-anchor="middle" fill="#fff">${H}</text>`;
  if(i===0)g+=`<rect x="${x-3}" y="${y-z*.95-1}" width="6" height="6" rx="1" fill="${c.k==='w'?'#c7a6f0':c.k==='s'?'#fbf6e8':'#ffc35a'}" stroke="#3a2510" stroke-width=".8"/>`});
 const w=x1-x0,h=y1-y0,k=(px||54)/Math.max(w,h);
 return`<svg class="ac-pat" viewBox="${x0.toFixed(1)} ${y0.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}" width="${(w*k).toFixed(0)}" height="${(h*k).toFixed(0)}" aria-hidden="true">${g}</svg>`}
/* carta animale come quella vera: illustrazione a campiture piatte in alto, schema in basso, traccia verticale a destra con i cubetti
   che coprono i numeri (ogni cubetto messo sulla plancia scopre il valore sotto). Il paesaggio dipinto nasce dai bisogni della carta. */
let AC_N=0;
function acScene(id){const gi='acs'+id+'_'+(++AC_N),c=ACC.CARDS[id],ns=(c.pat||[]).map(x=>x[2]),has=t=>ns.some(n=>t(n)),h=[...id].reduce((a,ch)=>a*31+ch.charCodeAt(0)>>>0,7),r=k=>((h>>k)%100)/100;
 const sky=c.k==='w'?['#e9dcf7','#c9b2ec']:c.k==='s'?['#fff6d8','#f0d48a']:['#cfe6f2','#f4e6c4'];let g=`<defs><linearGradient id="${gi}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs><rect width="60" height="56" fill="url(#${gi})"/>`;
 g+=`<circle cx="${12+r(3)*36}" cy="${9+r(5)*6}" r="5" fill="#fff6c8" opacity=".9"/>`;
 if(has(n=>n[0]==='g'))g+=`<path d="M-2 40L${14+r(2)*6} ${12+r(4)*6}L26 30L${36+r(6)*6} ${10+r(7)*6}L62 38V56H-2Z" fill="#8d939b"/><path d="M${14+r(2)*6} ${12+r(4)*6}l-4 7h8ZM${36+r(6)*6} ${10+r(7)*6}l-4 7h8Z" fill="#eef2f6"/>`;
 g+=`<path d="M-2 42Q15 ${30+r(8)*6} 30 38T62 36V56H-2Z" fill="${has(n=>n==='y')?'#d9b34a':'#7fae55'}"/>`;
 if(has(n=>n==='b'))g+=`<path d="M-2 48Q20 42 34 47T62 45V56H-2Z" fill="#3b8fd4"/><path d="M8 50h10M30 51h12" stroke="#9fd0f5" stroke-width="1.2" stroke-linecap="round"/>`;
 else g+=`<path d="M-2 49Q25 44 62 48V56H-2Z" fill="#5f8f3a"/>`;
 if(has(n=>/v$/.test(n)))[[8+r(9)*8,1],[46+r(11)*8,.85]].forEach(([x,k])=>{g+=`<path d="M${x} ${44-22*k}l${7*k} ${14*k}h${-3*k}l${5*k} ${9*k}h${-18*k}l${5*k} ${-9*k}h${-3*k}Z" fill="#2f6b34"/><rect x="${x-1}" y="${45-(.5-k)*2}" width="2" height="4" fill="#5a3519"/>`});
 if(has(n=>n==='H'))g+=`<path d="M${30+r(12)*8} 38l8-7 8 7v8h-16Z" fill="#efe2c4"/><path d="M${28+r(12)*8} 39l10-9 10 9" fill="none" stroke="#cf4a3d" stroke-width="3" stroke-linejoin="round"/>`;
 return`<svg class="ac-scn" viewBox="0 0 60 56" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${g}</svg>`}
function acTrack(c,n){const tot=c.k==='w'?2:c.pts.length,vals=c.k==='w'?['2·5','2·5']:c.pts;
 return`<div class="ac-trk">${vals.map((v,i)=>`<span class="${i<n?'on':'cv'} ${c.k==='w'?'w':''}">${v}</span>`).join('')}</div>`}
const AC_SET={base:'',tre:'Battito',fol:'Folletto',spi:'Custode',rif:'Rifugio'};
function acCardH(id,n,o){o=o||{};const c=ACC.CARDS[id],at=o.a?`data-a="${o.a}" data-v="${o.v}"`:'disabled';
 if(c.k==='f')return`<button class="ac-card ac-rif ${o.sel?'sel':''} ${o.go?'go':''}" ${at} aria-label="Rifugio ${esc(c.nm)}"><b>${esc(c.nm)}</b><span class="ac-rst">${c.st.split('').map(x=>`<i style="background:${ACOL[x][0]}"></i>`).join('')}</span><small>${o.done?'completo':'pila di 4'}</small></button>`;
 const side=c.k==='s'?`<div class="ac-txt">${esc(c.txt)}</div>`:acTrack(c,n||0);
 return`<button class="ac-card k${c.k} s-${c.set} ${o.sel?'sel':''} ${o.ok?'ok':''} ${o.go?'go':''}" ${at} aria-label="${esc(c.nm)}${c.k==='a'?', valori '+c.pts.join(' '):''}">${acScene(id)}${AC_SET[c.set]?`<em>${AC_SET[c.set]}</em>`:''}${c.k==='s'?'':side}<b>${esc(c.nm)}</b><span class="ac-foot">${acPatSVG(id,40)}</span>${c.k==='s'?side:''}</button>`}
