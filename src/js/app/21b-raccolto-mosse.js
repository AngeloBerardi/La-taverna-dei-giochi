/* ================= VALLE DEL RACCOLTO: movimenti =================
   HVFX sono le mosse di tutti, su telefono, computer e TV: la carta vola dal mercato alla casella e la coltura cresce a stadi (germogli, metà, piena),
   la fattoria si costruisce, il cinghiale arriva di corsa, il corvo in volo, il trattore entra e spinge la tessera, le erbacce la coprono e la rimandano
   al mercato; poi si accendono le tessere che hanno cambiato i punti e i punteggi contano. Alla fine cinghiali e corvi passano uno per uno, poi si conta
   fattoria per fattoria (ui.hfin; un tocco accelera). Le animazioni legate alle caselle passano da VA (22b3-valle-mosse.js), che le rimette dopo ogni disegno. */
const HVMO={calmo:()=>RM||SP<.02,cella:k=>`#hv [data-m="${k}"]`,
 r(q){const e=[...document.querySelectorAll('#app '+q)].find(x=>x.getBoundingClientRect().width>0);return e?e.getBoundingClientRect():null},
 c(q){const r=HVMO.r(q);return r?{x:r.left+r.width/2,y:r.top+r.height/2,w:r.width}:null},
 alza(v){VA.vai(`.hmarket .mk[data-v="${v}"]`,[{transform:'none'},{transform:'translateY(-14px) scale(1.06)',offset:.55},{transform:'translateY(-7px)'}],{duration:240})},
 prova(k){VA.vai(`#hv [data-c="${k}"] .hc2`,[{transform:'translateY(-22%) scale(1.12)',opacity:.4},{transform:'translateY(2%) scale(.98)',opacity:1,offset:.7},{transform:'none'}],{duration:220})},
 /* zolle che saltano e polvere, in un punto dello schermo; w = lato della casella */
 zolle(x,y,w,n=9,col=['#6b4224','#8f5b34','#4f3521']){if(HVMO.calmo())return;const F=$('#fx');
  for(let i=0;i<3;i++){const d=document.createElement('i');d.className='hvpolv';d.style.cssText=`left:${x+(i-1)*w*.26}px;top:${y+w*.12}px;width:${w*.5}px`;F.appendChild(d);d.animate([{transform:'translate(-50%,-50%) scale(.3)',opacity:.85},{transform:`translate(${-50+(i-1)*40}%,-110%) scale(1.25)`,opacity:0}],{duration:560*SP,easing:'ease-out',fill:'both'}).finished.then(()=>d.remove(),()=>d.remove())}
  for(let i=0;i<n;i++){const d=document.createElement('i'),a=-Math.PI*(.12+.76*Math.random()),v=w*(.35+Math.random()*.55),g=w*.09*(.5+Math.random()),dx=Math.cos(a)*v,dy=Math.sin(a)*v;d.className='hvz';d.style.cssText=`left:${x}px;top:${y+w*.1}px;width:${g}px;height:${g*.8}px;background:${col[i%col.length]}`;F.appendChild(d);
   d.animate([{transform:'none'},{transform:`translate(${dx*.6}px,${dy}px) rotate(200deg)`,offset:.45,easing:'ease-in'},{transform:`translate(${dx}px,${w*.18}px) rotate(420deg)`,opacity:1,offset:.9},{transform:`translate(${dx}px,${w*.18}px) rotate(420deg)`,opacity:0}],{duration:(480+Math.random()*180)*SP,easing:'ease-out',fill:'both'}).finished.then(()=>d.remove(),()=>d.remove())}},
 /* una bestia (o il trattore) attraversa la valle da un punto all'altro; tipo: corsa, volo, r, u, d */
 async passa(tipo,a,b,w,o={}){if(HVMO.calmo())return;const d=document.createElement('i'),K={corsa:[.92,.72,.8],volo:[.95,.95,.82]}[tipo]||[1.02,1.02,.7],L=w*K[0],H=w*K[1],sx=b.x<a.x?-1:1;d.className='hvb '+(K[2]===.7?'marcia':tipo);
  d.style.cssText=`width:${L}px;height:${H}px;left:${-L/2}px;top:${-H*K[2]}px;${K[2]===.7?`background-image:url(${hvUrl('marcia-'+tipo)})`:''}`;$('#fx').appendChild(d);const P=(p,h=0)=>`translate(${p.x}px,${p.y-h}px) scaleX(${sx})`,arco=tipo==='volo'?w*.55:0,n=Math.hypot(b.x-a.x,b.y-a.y),T=o.dur||Math.max(260,Math.min(900,n/w*170));
  const kf=arco?[{transform:P(a,o.su?0:arco)},{transform:P({x:(a.x+b.x)/2,y:(a.y+b.y)/2},arco)},{transform:P(b,o.giu?arco:0)}]:K[2]===.7?[0,1,2,3,4,5,6].map(i=>({transform:P({x:a.x+(b.x-a.x)*i/6,y:a.y+(b.y-a.y)*i/6},i%2?w*.025:0),opacity:i?1:0})):[{transform:P(a)},{transform:P(b)}];
  let vai=!!o.polvere;const scia=async()=>{while(vai){const r=d.getBoundingClientRect();HVMO.zolle(r.left+(sx>0?L*.2:L*.8),r.top+H*.72,w*.55,2);await W(110)}};scia();
  try{await d.animate(kf,{duration:T*SP/(o.vel||1),easing:o.easing||'ease-in-out',fill:'both'}).finished}catch(e){}vai=false;d.remove()},
 /* punto fuori dalla valle, sul lato più vicino alla casella */
 fuori(p){const g=HVMO.r('#hv .hgrid');if(!g)return p;return{x:p.x<g.left+g.width/2?g.left-p.w*1.1:g.right+p.w*1.1,y:p.y}},
 numero(q,t,col,su=0){const p=HVMO.c(q);if(!p||HVMO.calmo())return;const d=add(null,'fl hvfl',p.x,p.y-p.w*.18-su,1500*Math.max(SP,.2));d.textContent=t;d.style.setProperty('--lc',col);d.style.fontSize=Math.max(20,p.w*.34)+'px'},
 luce(k,col,delay=0,ms=900){VA.vai(HVMO.cella(k)+' .hvlu',[{opacity:0,backgroundColor:col+'00',boxShadow:`inset 0 0 0 0 ${col}`},{opacity:1,backgroundColor:col+'88',boxShadow:`inset 0 0 0 4px #fff6c8,0 0 14px 4px ${col}`,offset:.25},{opacity:1,backgroundColor:col+'66',boxShadow:`inset 0 0 0 4px #fff6c8,0 0 10px 2px ${col}`,offset:.65},{opacity:0,backgroundColor:col+'00',boxShadow:`inset 0 0 0 0 ${col}`}],{duration:ms,delay});
  VA.vai(HVMO.cella(k)+' .hc2',[{transform:'none'},{transform:'translateY(-7%) scale(1.06)',offset:.35},{transform:'translateY(1%) scale(.99)',offset:.7},{transform:'none'}],{duration:420,delay})}
};
/* ultima mossa segnata sul prato; i voli li fa HVFX, che serve anche alla TV */
const HVMOSSE={segna:e=>e.t==='tractor'?mS(e.to.join?e.to.join(','):e.to,'#hv '):e.t==='place'||e.t==='weeds'?mS(e.x+','+e.y,'#hv '):null};
/* la coltura cresce: germogli, mezza altezza, piena. t = quando comincia */
function hvCresce(k,c,t){const q=HVMO.cella(k)+' ',S=hvStadi(c).length,D=c.k==='farm'?230:190,pop=[{transform:'scale(1,.72)'},{transform:'scale(1,1.09)',offset:.45},{transform:'none'}];
 if(S){for(let i=0;i<S;i++){VA.vai(q+'.hs'+i,[{opacity:1},{opacity:1}],{duration:D+(i?40:60),delay:t+i*D});VA.vai(q+'.hs'+i,pop,{duration:D,delay:t+i*D})}
  VA.vai(q+'.hvf',[{opacity:0},{opacity:0}],{duration:t+S*D});VA.vai(q+'.hc2>:is(b,em)',[{opacity:0,transform:'scale(0)'},{opacity:0,transform:'scale(0)'}],{duration:t+S*D});VA.vai(q+'.hc2>:is(b,em)',[{transform:'scale(0)'},{transform:'scale(1.3)',offset:.6},{transform:'none'}],{duration:260,delay:t+S*D});VA.vai(q+'.hvf',[{transform:'scale(1,.84)'},{transform:'scale(1,1.07)',offset:.4},{transform:'scale(1,.98)',offset:.7},{transform:'none'}],{duration:340,delay:t+S*D});return S*D+200}
 if(c.k==='pond'){VA.vai(q+'.hvf',[{clipPath:'circle(4% at 50% 60%)'},{clipPath:'circle(80% at 50% 60%)'}],{duration:480,delay:t});VA.vai(q+'.hvf',[{opacity:0},{opacity:0}],{duration:t});return 420}
 VA.vai(q+'.hvf',[{opacity:0},{opacity:0}],{duration:t});VA.vai(q+'.hvf',[{transform:'scale(.7)'},{transform:'scale(1.08)',offset:.5},{transform:'none'}],{duration:320,delay:t});return 260}
/* il cartello di una fattoria tiene i punti di prima finché non si accendono le tessere che li cambiano */
const hvCartello=(k,n)=>document.querySelectorAll('#app '+HVMO.cella(k)+' .hc2>em u').forEach(e=>{e.textContent=n});
/* le tessere che hanno cambiato i punti si accendono a turno, la fattoria raccoglie e i punteggi contano */
function hvPunti(prev,ns,da){const cambi=hvCambi(hvConti(prev),hvConti(ns)).filter(f=>f.d||f.nuove.length);let t=da,n=0;
 for(const f of cambi){const col=HPC[f.o];for(const v of f.nuove.slice(0,6)){v.c.forEach((k,i)=>HVMO.luce(k,col,t+i*70));t+=130+v.c.length*30;n++}
  HVMO.luce(f.q,col,t);if(f.d){const tt=t;setTimeout(()=>{hvCartello(f.q,f.tot);HVMO.numero(HVMO.cella(f.q),(f.d>0?'+':'−')+Math.abs(f.d),f.d>0?col:'#a02f22')},tt*SP)}t+=170}
 return n?t-da+260:0}
/* mercato: chi resta scivola al suo posto, la carta nuova entra di lato */
function hvMercato(cx,ns,salta){if(HVMO.calmo())return;let n=0;ns.market.forEach(c=>{const q=`.hmarket [data-id="${c.id}"]`,p=cx.mk[c.id],a=HVMO.r(q);if(!a||c.id===salta)return;
  if(p){const dx=p.left-a.left,dy=p.top-a.top;if(Math.abs(dx)+Math.abs(dy)>3)VA.vai(q,[{transform:`translate(${dx}px,${dy}px)`},{transform:'none'}],{duration:320,easing:'cubic-bezier(.3,.8,.3,1)'})}
  else VA.vai(q,[{transform:'translate(70px,-18px) rotate(12deg) scale(.9)',opacity:0},{transform:'translate(-5px,0) rotate(-2deg)',opacity:1,offset:.7},{transform:'none',opacity:1}],{duration:460,delay:180+n++*90})})}
/* una tessera vola: la figura parte grande come nel mercato e arriva grande come la casella */
function hvVola(c,da,k,o={}){const a=HVMO.r(o.arrivo||HVMO.cella(k));if(!da||!a)return Promise.resolve();const l=Math.min(da.width,da.height,a.width*1.5)*.82,x=da.left+da.width/2,y=da.top+da.height/2,n=vNodo(`<div class="hvolo" style="--cs:${l}px"><div class="hcell">${hcardH(c)}</div></div>`);
 return vVolo(n.outerHTML,{left:x-l/2,top:y-l/2,width:l,height:l},{left:a.left,top:a.top,width:o.arrivo?l:a.width,height:a.height},{dur:o.dur||480,arco:a.width*.6,zoom:1.12})}
const hvAspetta=async ms=>{for(let t=0;t<ms;){const v=ui.hfin?ui.hfin.vel:1;await W(30);t+=30*v}};
/* pannello del conteggio, al posto del mercato */
function hvFinH(s,f){return`<div class="hvfin" data-a="hfast"><div class="hvfa" style="--pc:${f.o==null?'#8a6a3c':HPC[f.o]}">${f.o==null?`<img src="${hvUrl('i-'+(f.by||'boar'))}" alt="">`:hvImg('casa'+f.o)}</div><div class="hvft"><b>${f.tit}</b><p>${f.voci&&f.voci.length?f.voci.map(v=>`<span>${hvIco(v.k)}${v.pt}</span>`).join('')+`<strong>= ${f.voci.reduce((n,v)=>n+v.pt,0)}</strong>`:f.txt||'&nbsp;'}</p></div>${ui.tv?'':'<small class="hvfr">Tocca per accelerare</small>'}</div>`}
/* FINE: prima cinghiali e corvi, uno per uno; poi le fattorie, tessera per tessera */
async function hvFinale(ns){const o=ns.over,E=o.eaten,chi=new Map();
 E.forEach(e=>{const N=e.by==='crow'?[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]:[[1,0],[-1,0],[0,1],[0,-1]],d=N.map(([a,b])=>(e.x+a)+','+(e.y+b)).find(k=>(ns.grid[k]||{}).k===e.by);if(d)chi.set(d,[...(chi.get(d)||[]),e.x+','+e.y])});
 const F=ui.hfin={vel:1,salve:new Set(E.map(e=>e.x+','+e.y)),par:ns.names.map(()=>0),pf:{},luci:[],o:null,by:E.length?E[0].by:'farm',tit:E.length?'Attenti alle bestie!':'Nessun danno',txt:E.length?`${E.length} ${E.length===1?'tessera è':'tessere sono'} in pericolo`:'Corvi e cinghiali restano a bocca asciutta'};render();await hvAspetta(E.length?700:900);
 for(const[da,vit]of chi){const by=ns.grid[da].k,cor=by==='crow',nome=cor?'Il corvo vola sui frutteti':'Il cinghiale carica gli ortaggi';F.by=by;F.tit=nome;F.txt=`${vit.length} ${vit.length===1?'tessera':'tessere'} a tiro`;render();
  let p=HVMO.c(HVMO.cella(da));if(!p)continue;const casa=p;if(!HVMO.calmo()){Snd.play(cor?'whoosh':'rock');VA.vai(HVMO.cella(da)+' .hvf',[{opacity:1},{opacity:.35,offset:.1},{opacity:.35,offset:.9},{opacity:1}],{duration:(vit.length*900+500)/F.vel})}
  for(const k of vit){const a=HVMO.c(HVMO.cella(k));if(!a)continue;await HVMO.passa(cor?'volo':'corsa',p,a,a.w,{vel:F.vel,polvere:!cor,easing:cor?'ease-in-out':'ease-in',dur:cor?560:420});
   F.salve.delete(k);const g=ns.grid[k];F.txt=`${cor?'Spolpato un frutteto':'Rovinato un orto'} da ${g.v}`;render();Snd.play('impact');HVMO.zolle(a.x,a.y,a.w,cor?7:14,cor?['#2b2a38','#4a4a63','#d8c08a']:undefined);
   VA.vai(HVMO.cella(k)+' .hc2',[{transform:'translate(-5%,0) rotate(-3deg)'},{transform:'translate(5%,0) rotate(3deg)',offset:.3},{transform:'translate(-3%,0) rotate(-1deg)',offset:.6},{transform:'none'}],{duration:320});p=a;await hvAspetta(420)}
  await HVMO.passa(cor?'volo':'corsa',p,casa,casa.w,{vel:F.vel,dur:380});await hvAspetta(160)}
 F.salve.clear();
 for(const f of hvConti(ns)){Object.assign(F,{o:f.o,by:null,tit:'Fattoria di '+esc(ns.names[f.o]),txt:f.voci.length?'':'Nessun raccolto vicino',voci:[],luci:[f.q],dado:null});F.pf[f.q]=0;render();VA.vai('.hvfin',[{transform:'translateY(10px)',opacity:.4},{transform:'none',opacity:1}],{duration:200});HVMO.luce(f.q,HPC[f.o],0,500);await hvAspetta(f.voci.length?300:520);
  for(const v of f.voci){const da=F.par.slice();F.voci.push(v);F.luci=[f.q,...v.c];F.dado={k:v.c[0],pt:v.pt};F.pf[f.q]+=v.pt;F.par=F.par.slice();F.par[f.o]+=v.pt;render();vConta(da,F.par,260/F.vel);Snd.play('chip');VA.vai('#hv .hpiu',[{transform:'translate(-50%,-50%) scale(0)'},{transform:'translate(-50%,-62%) scale(1.3)',offset:.5},{transform:'translate(-50%,-50%) scale(1)'}],{duration:260/F.vel});
   v.c.forEach((k,i)=>VA.vai(HVMO.cella(k)+' .hc2',[{transform:'none'},{transform:'translateY(-8%) scale(1.07)',offset:.4},{transform:'none'}],{duration:300/F.vel,delay:i*50/F.vel}));await hvAspetta(430+v.c.length*45)}
  F.dado=null;await hvAspetta(200)}
 ui.hfin=null}
const HVFX={async pre(prev,ns,own){hvPrecarica();const c={mk:{}};document.querySelectorAll('#app .hmarket .mk[data-id]').forEach(e=>{const r=e.getBoundingClientRect();if(r.width)c.mk[e.dataset.id]=r});ui.hcr=null;
  for(const e of ns.ev){if(e.t==='place'){c.da=c.mk[e.card.k==='farm'?'mia':e.card.id]||HVMO.r(ui.tv?`[data-av="${e.p}"]`:mAv(e.p));ui.hcr=hvStadi(e.card).length?e.card.id:null}else if(e.t==='weeds')ui.hcr=ns.grid[e.x+','+e.y].id}return c},
 async run(prev,ns,own,cx={}){const calmo=HVMO.calmo(),fine=ns.over,prova=fine?{...ns,over:null,grid:Object.fromEntries(Object.entries(ns.grid).map(([k,c])=>[k,{...c,gone:0}]))}:ns;
  /* i punti che lampeggiano a fine partita li racconta hvFinale: qui la valle è ancora intera */
  if(fine)ui.hfin={vel:1,salve:new Set(fine.eaten.map(e=>e.x+','+e.y)),par:HARV.punti(prev),pf:Object.fromEntries(hvConti(prev).map(f=>[f.q,f.tot])),o:null,by:'farm',luci:[],tit:'La valle è completa',txt:'Si raccoglie!'},render();
  const conta=()=>{if(!fine)vConta(HARV.punti(prev),HARV.punti(ns))};
  if(!calmo&&!fine)hvCambi(hvConti(prev),hvConti(ns)).forEach(f=>f.d&&hvCartello(f.q,f.tot-f.d));
  for(const e of ns.ev){const k=e.x+','+e.y,q=HVMO.cella(k),p=HVMO.c(q);
   if(e.t==='place'){const c=e.card,volo=own?340:520;let att=0;
    if(!calmo&&p){VA.vai(q+' .hc2',[{opacity:0},{opacity:0}],{duration:c.k==='boar'?640:volo});hvMercato(cx,ns);Snd.play('whoosh');
     if(c.k==='boar'||c.k==='crow')VA.vai('#hv .hrk',[{opacity:0},{opacity:0}],{duration:volo+260});
     if(c.k==='boar'){await HVMO.passa('corsa',HVMO.fuori(p),p,p.w,{dur:640,polvere:1,easing:'ease-out'})}
     else if(c.k==='crow')await HVMO.passa('volo',cx.da?{x:cx.da.left+cx.da.width/2,y:cx.da.top+cx.da.height/2}:HVMO.fuori(p),p,p.w,{dur:Math.max(volo,460),su:1});
     else await hvVola(c.k==='farm'?{...c}:c,cx.da,k,{dur:volo});
     Snd.play(c.k==='farm'?'build':c.k==='boar'?'rock':'deal');HVMO.zolle(p.x,p.y,p.w,c.k==='boar'?12:7);
     const g=hvCresce(k,c,0),t=hvPunti(prev,prova,g+40);setTimeout(conta,(g+120)*SP);
     if(c.k==='boar'||c.k==='crow'){const di=c.k==='boar'?'veg':'fruit',N=c.k==='boar'?1:2;for(const[kk,z]of Object.entries(prova.grid)){const[a,b]=kk.split(',').map(Number),dx=Math.abs(a-e.x),dy=Math.abs(b-e.y);if(z.k===di&&(N===1?dx+dy===1:Math.max(dx,dy)===1))VA.vai(HVMO.cella(kk)+' .hc2',[{transform:'none'},{transform:'rotate(-4deg)',offset:.2},{transform:'rotate(4deg)',offset:.4},{transform:'rotate(-3deg)',offset:.6},{transform:'none'}],{duration:460,delay:g})}}
     att=g+t}else conta();
    await W(own&&!fine?Math.min(att,160):att)}
   else if(e.t==='weeds'){hvMercato(cx,ns,e.old.id);if(!calmo&&p){const qm=`.hmarket [data-id="${e.old.id}"]`,erb=ns.grid[k];VA.vai(q+' .hc2',[{opacity:0},{opacity:0}],{duration:360});VA.vai(qm,[{opacity:0},{opacity:0}],{duration:900});Snd.play('whoosh');await hvVola(erb,cx.da||cx.mk[erb.id],k,{dur:360});
     Snd.play('impact');HVMO.zolle(p.x,p.y,p.w,8,['#4a7a2e','#6fae3f','#8a4a9c']);const g=hvCresce(k,erb,0);const v=hvVola({...e.old},{left:p.x-p.w/2,top:p.y-p.w/2,width:p.w,height:p.w},k,{arrivo:qm,dur:540}),t=hvPunti(prev,prova,g);conta();if(!own||fine){await v;await W(Math.max(0,g+t-540))}}else conta()}
   else if(e.t==='tractor'){const d=e.to.join?e.to:String(e.to).split(',').map(Number),kt=d.join(','),qt=HVMO.cella(kt),a=HVMO.c(qt);hvMercato(cx,ns);
     if(!calmo&&p&&a){const dx=a.x-p.x,dy=a.y-p.y,dir=Math.abs(dx)>Math.abs(dy)?'r':dy<0?'u':'d',T=760,via={x:p.x-dx*2.6,y:p.y-dy*2.6},urto=.58;
      VA.vai(q+' .hc2',[{opacity:0},{opacity:0}],{duration:T});VA.vai(qt+' .hc2',[{transform:`translate(${-dx}px,${-dy}px)`,easing:'linear'},{transform:`translate(${-dx}px,${-dy}px)`,offset:urto,easing:'ease-out'},{transform:`translate(${dx*.05}px,${dy*.05}px)`,offset:.94},{transform:'none'}],{duration:T});VA.vai(qt,[{zIndex:4},{zIndex:4}],{duration:T});
      Snd.play('rock');setTimeout(()=>{Snd.play('impact');HVMO.zolle(p.x+dx*.4,p.y+dy*.4,p.w,8)},T*urto*SP);await HVMO.passa(dir,via,p,p.w,{dur:T,polvere:1,easing:'ease-out'});HVMO.zolle(a.x,a.y,a.w,6);const t=hvPunti(prev,prova,80);setTimeout(conta,120*SP);await W(own&&!fine?140:t+200)}else conta()}
   else if(e.t==='end'&&fine){if(SP>=.02){banner('LA VALLE È COMPLETA',fine.eaten.length?'Arrivano corvi e cinghiali':'Si contano i punti');Snd.play('turn');await W(1300);await hvFinale(ns)}ui.hfin=null}}
  ui.hfin=null;endFx(ns)}};
