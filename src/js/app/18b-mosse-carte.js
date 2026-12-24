/* ================= CARTE CHE SI MUOVONO: un solo motore per Briscola, Scopa, Burraco, Machiavelli, Ultima Carta e i Regicidi =================
   Ogni carta sul tavolo ha un'identità (data-mc, data-v o data-c). Prima di ogni disegno si fotografa dove sta (Mz.prima), dopo il disegno si
   guarda dov'è finita (Mz.dopo) e la si fa scivolare, volare o girare fin lì: le viste disegnano soltanto lo stato, i movimenti vengono da sé.
   CARTE3[gioco] = {da(id, e, ev) → da dove arriva una carta che prima non c'era (elemento, selettore o rettangolo; null = compare),
                    a(id, vecchia, ev) → dove va una carta che non c'è più (null = sparisce), passo(ev) → ms fra una carta e la successiva,
                    retro(id, ev) → vero se parte coperta, dorsi(ev) → vero se arrivando si copre, suono}
   Le carte coperte degli altri hanno per identità solo il posto («m2-0»): nella pagina non c'è mai scritto quali sono.
   Le fasi di una mossa (carta in tavola, presa, pesca) sono stati intermedi: ui.view.s è lo stato da disegnare al posto di G, Mz.fase lo mostra e aspetta. */
const CARTE3={};
const Mz={STOP:'interrotto',P:null,voli:new Map(),ev:null,rapido:0,misura:'',
 SEL:'#app :is(.card,.uc):is([data-mc],[data-v],[data-c])',
 gioco:()=>ui.screen==='game'&&G?CARTE3[G.g]:null,
 vivo:()=>!!Mz.gioco()&&!RM&&SP>=.02,
 id:e=>e.dataset.mc||e.dataset.v||e.dataset.c,
 /* lo stato che la vista disegna */
 s:()=>ui.view&&ui.view.s||G,
 /* angolo sempre uguale per la stessa carta, per posarla un po' storta come a mano */
 storta(id,g=4){let h=7;for(const c of String(id))h=(h*31+c.charCodeAt(0))%997;return((h/498-1)*g).toFixed(1)},
 rett(e,q){const r=q||e.getBoundingClientRect(),w=e.offsetWidth?e.offsetWidth*(e.currentCSSZoom||1):r.width;return{x:r.left+r.width/2,y:r.top+r.height/2,w}},
 dove(t){if(!t)return null;if(t.w!=null&&t.x!=null)return t;const e=typeof t==='string'?[...document.querySelectorAll(t)].find(x=>x.getBoundingClientRect().width>0):t;if(!e||!e.getBoundingClientRect)return null;const r=e.getBoundingClientRect();if(!r.width)return null;
  const c=e.matches('.card,.uc')?e:e.querySelector('.card,.uc');if(c&&c.getBoundingClientRect().width)return Mz.rett(c);return{x:r.left+r.width/2,y:r.top+r.height/2,w:Math.min(r.width,r.height*.7,60)}},
 giro(e){const s=e.closest('[style*="--rz"],.slot');if(!s)return 0;return parseFloat(s.style.getPropertyValue('--rz')||(s.classList.contains('sel')?0:s.style.getPropertyValue('--rot')))||0},
 zona:e=>{const z=e.closest('.h2-mano,.bmelds,.h2-tav,.tvk');return z?z.className:''},
 vere(){const v=new Map();document.querySelectorAll(Mz.SEL).forEach(e=>{if(e.closest('.modal,.h2-fg,.sc-op,.conta'))return;let k=Mz.id(e);if(v.has(k)){let i=2;while(v.has(k+'·'+i))i++;k+='·'+i}v.set(k,e)});return v},
 /* prima di riscrivere la pagina */
 prima(){Mz.P=null;if(!Mz.vivo())return;const P=new Map();Mz.vere().forEach((e,k)=>{const v=Mz.voli.get(k),r=v?v.n.getBoundingClientRect():e.getBoundingClientRect();if(!r.width)return;P.set(k,{...(v?{x:r.left+r.width/2,y:r.top+r.height/2,w:v.larga()}:Mz.rett(e,r)),e,z:Mz.zona(e),gid:G.gid,rz:Mz.giro(e),dorso:e.classList.contains('back')})});
  /* la carta trascinata parte da dove l'ho lasciata */
  if(Tira.appena()&&Tira.r)Tira.r.l.forEach((c,i)=>{const p=P.get(c);if(p&&!p.tirata){p.x=Tira.r.x+i*p.w*.42;p.y=Tira.r.y;p.tirata=1}});Tira.r=null;
  P.gid=Mz.gid;Mz.P=P},
 /* dopo averla riscritta */
 dopo(){const P=Mz.P,C=Mz.gioco();Mz.P=null;/* la partita di ciò che è disegnato adesso: una partita nuova non eredita le carte della vecchia */Mz.gid=G?G.gid:null;if(!Mz.vivo()){Mz.voli.forEach(v=>v.via());return}const mis=innerWidth+'x'+innerHeight,salta=mis!==Mz.misura;Mz.misura=mis;
  const N=P?Mz.vere():null;if(!P||P.gid!==G.gid||salta){if(salta||(P&&P.gid!==G.gid))Mz.voli.forEach(v=>v.via());return}
  const ev=Mz.ev||[],passo=ev.length&&C.passo?C.passo(ev):45;let i=0,fermi=[];
  N.forEach((e,k)=>{const q=e.getBoundingClientRect();if(!q.width)return;const r=Mz.rett(e,q),o=P.get(k),v=Mz.voli.get(k);
   if(o){if(v&&Math.hypot(v.a.x-r.x,v.a.y-r.y)<4&&Math.abs(v.a.w-r.w)<3){v.e=e;e.style.opacity='0';return}
    if(v)v.via();const d=Math.hypot(o.x-r.x,o.y-r.y);if(d<2.5&&Math.abs(o.w-r.w)<2)return;
    if(o.z===Mz.zona(e)&&!v&&!o.tirata&&!(C.vola&&C.vola(k,ev)))fermi.push([e,o,r]);else Mz.vola({n:e,da:o,a:r,e,k,rz0:o.rz,rz:Mz.giro(e),att:(C.insieme&&C.insieme(k,ev)?0:i++)*passo,giro:o.dorso&&!e.classList.contains('back')?1:0});return}
   if(!ev.length)return;const da=Mz.dove(C.da&&C.da(k,e,ev));if(!da)return;Mz.vola({n:e,da,a:r,e,k,rz:Mz.giro(e),att:i++*passo,giro:C.retro&&C.retro(k,ev)&&!e.classList.contains('back')?1:0})});
  if(ev.length&&C.a)P.forEach((o,k)=>{if(N.has(k)||o.dorso)return;const v=Mz.voli.get(k);if(v)v.via();const a=Mz.dove(C.a(k,o,ev));if(!a)return;const cop=C.dorsi&&C.dorsi(k,ev);Mz.vola({n:o.e,da:o,a,k:'via'+k,rz0:o.rz,rz:cop?+Mz.storta(k,14):0,att:(i++)*(passo*.6),giro:cop?2:0,arco:cop?18:30})});
  fermi.forEach(([e,o,r])=>{if(e.animate)e.animate([{transform:`translate(${(o.x-r.x).toFixed(1)}px,${(o.y-r.y).toFixed(1)}px) scale(${(o.w/r.w).toFixed(3)})`},{transform:'none'}],{duration:240*SP,easing:'cubic-bezier(.2,.8,.3,1)',composite:'add'})})},
 /* UN VOLO. o: {n: carta da copiare (o html), da, a: {x,y,w}, e: carta vera nascosta fino all'arrivo, rz0→rz angoli, att: attesa, giro: 1 si scopre, 2 si copre, dur, arco, tiene: la copia resta} */
 vola(o){if(!Mz.vivo()||!o.da||!o.a)return Promise.resolve();const FX=$('#fx'),W=Math.max(o.da.w,o.a.w,8),box=document.createElement('div');box.className='vc';
  let c;if(typeof o.n==='string'){box.innerHTML=o.n;c=box.firstElementChild}else{c=o.n.cloneNode(true);box.appendChild(c)}
  if(!c)return Promise.resolve();c.removeAttribute('id');['a','k','ka','v','mc','c'].forEach(x=>delete c.dataset[x]);c.removeAttribute('tabindex');c.classList.remove('deal','pop','fl8','sel','msel','land','can','dim','ultima','off');c.style.cssText=c.style.cssText.replace(/opacity[^;]*;?/,'')+`;--cw:${W}px;--uw:${W}px;--t:0deg;transform:none;margin:0;opacity:1`;
  const g=document.createElement('div');g.className='vc-g';g.appendChild(c);if(o.giro){const d=document.createElement('div');d.className='vc-d';d.innerHTML=c.classList.contains('uc')?ubackH():cardH('',{back:1});d.firstElementChild.style.cssText=`--cw:${W}px;--uw:${W}px;margin:0`;g.appendChild(d)}box.replaceChildren(g);
  const H=W*(c.classList.contains('uc')?1.46:1.4),dx=o.da.x-o.a.x,dy=o.da.y-o.a.y,s0=o.da.w/W,s1=o.a.w/W,L=Math.hypot(dx,dy),arco=o.arco!=null?o.arco:Math.min(46,14+L*.07),dur=(o.dur||Math.min(430,250+L*.22))*SP,r0=o.rz0||0,r1=o.rz||0;
  box.style.cssText=`left:${o.a.x-W/2}px;top:${o.a.y-H/2}px;width:${W}px;height:${H}px`;FX.appendChild(box);if(!box.animate){box.remove();return Promise.resolve()}
  const T=(x,y,s,r)=>`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${s.toFixed(3)}) rotate(${r}deg)`,sm=(s0+s1)/2*1.1,op={duration:dur,delay:(o.att||0)*SP,fill:'both'};
  const an=[box.animate([{transform:T(dx,dy,s0,r0),easing:'cubic-bezier(.35,0,.6,.6)'},{transform:T(dx*.45,dy*.45-arco,sm,r0+(r1-r0)*.5+(L>60?dx>0?4:-4:0)),offset:.45,easing:'cubic-bezier(.3,.3,.4,1)'},{transform:T(0,0,s1*1.035,r1),offset:.84,easing:'ease-out'},{transform:T(0,0,s1*.985,r1),offset:.92},{transform:T(0,0,s1,r1)}],op)];
  if(o.giro)an.push(g.animate([{transform:`rotateY(${o.giro===1?180:0}deg)`},{transform:`rotateY(${o.giro===1?180:0}deg)`,offset:.15},{transform:`rotateY(${o.giro===1?0:180}deg)`,offset:.75},{transform:`rotateY(${o.giro===1?0:180}deg)`}],op));
  if(Mz.rapido)an.forEach(x=>{x.playbackRate=Mz.rapido});
  let fine;const v={n:box,a:o.a,e:o.e,an,larga:()=>{const m=new DOMMatrix(getComputedStyle(box).transform);return W*Math.hypot(m.a,m.b)},
   via(){if(v.andato)return;v.andato=1;if(v.e)v.e.style.opacity='';if(Mz.voli.get(o.k)===v)Mz.voli.delete(o.k);an.forEach(x=>x.cancel());box.remove();fine()}};
  v.p=new Promise(r=>{fine=r});const k=o.k||'x'+(Mz.n=(Mz.n||0)+1);o.k=k;Mz.voli.set(k,v);/* trasparente, non nascosta: si può già scegliere mentre arriva */if(o.e)o.e.style.opacity='0';
  const suona=o.suono===undefined?'deal':o.suono;if(suona&&Mz.voli.size<9)setTimeout(()=>{if(!v.andato)Snd.play(suona)},(o.att||0)*SP+dur*.75);
  an[0].finished.then(v.via,v.via);/* se la scheda è in secondo piano le animazioni non finiscono: non si resta mai appesi */setTimeout(v.via,(o.att||0)*SP+dur+900);return v.p},
 /* arriva una mossa mentre si distribuisce: tutto va subito al suo posto */
 finisci(){Mz.giro_=(Mz.giro_||0)+1;Mz.stili.forEach(e=>e.remove());Mz.stili.clear();Mz.voli.forEach(v=>v.via())},stili:new Set(),
 ferme:()=>Promise.all([...Mz.voli.values()].map(v=>v.p)),
 att:ms=>{const t0=performance.now();return new Promise(r=>{const q=()=>{if((performance.now()-t0)*(Mz.rapido||1)>=ms*SP)r();else setTimeout(q,Math.min(30,Math.max(1,ms*SP)))};q()})},
 /* mostra uno stato intermedio (null = quello vero) e aspetta che le carte siano ferme. ev: gli eventi che spiegano da dove vengono e dove vanno */
 async fase(view,ev){Mz.ev=ev||null;ui.view=view;render.ora();Mz.ev=null;await Mz.ferme()},
 /* mosse in una fase sola: pre prepara il disegno che verrà, segui lo mostra e aspetta che le carte siano ferme */
 pre(ns,p,v){Mz.uscita=uscita(p);Mz.ev=ns.ev;if(v)ui.view=v;return{}},async segui(ns){render.ora();Mz.ev=null;
  /* chi pesca senza un ventaglio sul tavolo (telefono): il dorso vola al suo riquadro */
  const e=ns&&ns.ev.find(x=>x.t==='drawdeck'||x.t==='draw');if(e&&e.p!==viewer()&&!document.getElementById('dm'+e.p)){const D=Mz.dove(primoQ('#deck','.h2-fatti')),A=Mz.dove('#av'+e.p);if(D&&A)Mz.vola({n:cardH('',{back:1}),da:{...D,w:Math.min(D.w,40)},a:{...A,w:24}})}
  await Mz.ferme()},
 /* dove stanno le carte coperte di p: il ventaglio sul tavolo, altrimenti il suo riquadro */
 mano:p=>primoQ('#dm'+p,'#av'+p),
 /* gli spettacoli lunghi si accorciano con un tocco */
 async lungo(f){let detto=0;const giu=()=>{Mz.rapido=6;Mz.voli.forEach(v=>v.an.forEach(a=>{a.playbackRate=6}))},t=setTimeout(()=>{if(!detto&&!ui.tv&&SP>.3){detto=1;add('Tocca per andare più svelto','vc-dai',null,null,1500)}},900);document.addEventListener('pointerdown',giu);document.addEventListener('keydown',giu);
  try{return await f()}catch(e){if(e!==Mz.STOP)throw e}finally{clearTimeout(t);Mz.rapido=0;document.removeEventListener('pointerdown',giu);document.removeEventListener('keydown',giu)}},
 /* MESCOLA: il mazzo si divide in due e si intreccia */
 async mescola(q='#deck'){const D=Mz.dove(q),g0=Mz.giro_;if(!D||!Mz.vivo())return;Snd.play('shuffle');const b=cardH('',{back:1}),n=5,l=D.w*.62,p=[];
  for(let k=0;k<n*2;k++){const sg=k%2?1:-1,box=document.createElement('div');box.className='vc';box.innerHTML=G.g==='uno'?ubackH():b;box.firstElementChild.style.cssText=`--cw:${D.w}px;--uw:${D.w}px;margin:0`;const H=D.w*1.4;box.style.cssText=`left:${D.x-D.w/2}px;top:${D.y-H/2}px;width:${D.w}px;height:${H}px`;$('#fx').appendChild(box);
   const y=-k*1.5,a=box.animate([{transform:`translate(0,${y}px)`},{transform:`translate(${sg*l}px,${y-8}px) rotate(${sg*9}deg)`,offset:.32},{transform:`translate(${sg*l*.86}px,${y-10}px) rotate(${sg*7}deg)`,offset:.42+k*.02},{transform:`translate(0,${y}px)`,offset:.66+k*.03},{transform:`translate(0,${y}px)`}],{duration:620*SP,easing:'ease-in-out',fill:'both'});
   if(Mz.rapido)a.playbackRate=Mz.rapido;p.push(a.finished.then(()=>box.remove(),()=>box.remove()));setTimeout(()=>box.remove(),620*SP+800)}
  await Promise.race([Promise.all(p),Mz.att(1100)]);if(Mz.giro_!==g0)throw Mz.STOP},
 /* DISTRIBUISCE: dorsi dal mazzo ai posti, uno alla volta e a giro; i miei si raccolgono in un mazzetto che poi si apre a ventaglio.
    o: {n: carte a testa, mia: indice del mio posto (-1 se non si vede), posti: i → elemento o selettore del posto, da: selettore del mazzo, vela: selettore di ciò che resta nascosto finché arriva} */
 async distribuisci(o){if(!Mz.vivo())return;const g0=Mz.giro_;const D=Mz.dove(o.da||'#deck'),io=o.mia,mano=[...document.querySelectorAll('#hand .card,.uhand .uc')],st=document.createElement('style');if(!D)return;const b=G.g==='uno'?ubackH():cardH('',{back:1});
  const slot=mano.map(e=>({e,r:Mz.rett(e),rz:Mz.giro(e)})),M=slot.length?{x:slot.reduce((a,z)=>a+z.r.x,0)/slot.length,y:slot[0].r.y,w:slot[0].r.w}:null;
  st.textContent=`#app :is(#hand .card,.uhand .uc${o.vela?','+o.vela:''}){visibility:hidden!important}`;document.head.appendChild(st);Mz.stili.add(st);
  try{const giri=Math.min(o.n,o.max||4),N=o.gente||G.n,p=[];let t=0;for(let g=0;g<giri;g++)for(let k=1;k<=N;k++){const i=((o.primo||0)+k)%N,A=i===io&&M?M:Mz.dove(o.posti(i));if(!A)continue;p.push(Mz.vola({n:b,da:D,a:{...A,x:A.x+(i===io?g*3:0),w:i===io&&M?M.w:Math.min(A.w,D.w)},att:t,rz:+Mz.storta(i+'-'+g,7),dur:240,arco:16,suono:t%2?null:'deal'}));t+=Math.max(26,Math.min(70,760/(giri*N)))}
   if(o.altro)p.push(...o.altro(t).map(x=>Mz.vola({da:D,dur:300,arco:20,...x})));await Promise.all(p);if(!Mz.vivo()||Mz.giro_!==g0)return;st.remove();
   if(M){Snd.play('draw');await Promise.all(slot.filter(z=>z.e.isConnected).map((z,i)=>Mz.vola({n:z.e,da:{...M,x:M.x+i*.6},a:z.r,e:z.e,k:Mz.id(z.e)+'ap',rz:z.rz,giro:1,dur:300,att:i*Math.min(28,260/slot.length),arco:6,suono:null})))}}
  finally{st.remove();Mz.stili.delete(st);Tasti.dopo()}},
 /* il pezzo di mazzo o di prese sussulta quando riceve */
 batti(q){const e=document.querySelector(q);if(e&&e.animate&&!RM)e.animate([{transform:'none'},{transform:'scale(1.12) rotate(-2deg)',offset:.4},{transform:'none'}],{duration:260*SP,easing:'ease-out',composite:'add'})},
 /* numero che sale (o scende) fino al nuovo valore */
 sale(e,da,a,ms=420){if(!e)return;if(!Mz.vivo()||da===a){e.textContent=a;return}const t0=performance.now(),f=t=>{const k=Math.min(1,(t-t0)/(ms*SP));e.textContent=Math.round(da+(a-da)*(1-(1-k)*(1-k)));if(k<1&&e.isConnected)requestAnimationFrame(f);else e.textContent=a};requestAnimationFrame(f)}
};
/* MAZZO con lo spessore vero: si assottiglia a ogni carta pescata. o: {id, n, testo, cls, a: attributi, mostra: 0 per non scrivere quante} */
function mazzoH({id,n,testo='',cls='',a='',conta=1,sopra=''}){const h=Math.min(.42,n*.0042+(n?.02:0));
 return`<div class="mz3 ${n?'':'vuoto'} ${cls}"${id?` id="${id}"`:''} ${a}><div class="stk" style="--h:${h.toFixed(3)}">${n?`<i class="mz3-c"></i>${cardH('',{back:1})}`:''}${sopra}</div>${testo?`<span class="mz3-t">${testo}</span>`:''}${n&&conta?`<b class="mz3-n">${n}</b>`:''}</div>`}
/* carte coperte in mano a un altro: quante, mai quali. L'identità è solo il posto */
const dorsiH=(i,n,max=12)=>{const k=Math.min(n,max);return`<div class="dor3" id="dm${i}" style="--n:${Math.max(1,k-1)}" role="img" aria-label="${carteTxt(n)} in mano">${Array.from({length:k},(_,j)=>`<span style="--rz:${((j-(k-1)/2)*Math.min(8,44/k)).toFixed(1)}deg;--j:${Math.abs(j-(k-1)/2).toFixed(1)}">${cardH('',{back:1,attrs:''}).replace('<div ',`<div data-mc="m${i}-${j}" `)}</span>`).join('')}</div>`};
/* chi gioca al posto degli altri: la carta esce dal ventaglio coperto e si scopre in volo */
const uscita=p=>{const l=document.querySelectorAll(`#dm${p} .card`);return Mz.dove(l[l.length>>1]||'#av'+p)};
const oggettoH=(k,cls='')=>`<i class="ogg ${k} ${cls}" aria-hidden="true"></i>`;
/* CONTA: la tabella di fine mano si riempie una voce alla volta, coi totali che salgono. o: {chiave, titolo, teste: [html], righe: [{l, v: [html], n: [numeri], w}], prima: [punteggi di prima], dopo: [punteggi nuovi], giu}
   Il tempo passato si conserva fra un disegno e l'altro; un tocco la completa. */
const Conta={k:null,t0:0,
 html(o){if(Conta.k!==o.chiave){Conta.k=o.chiave;Conta.t0=performance.now()}const P=520*SP,gone=RM||SP<.02?1e6:performance.now()-Conta.t0,n=o.righe.length,rit=i=>`--rit:${Math.round(i*P+250*SP-gone)}ms`;setTimeout(Conta.numeri,0);Conta.o=o;Conta.P=P;
  return`<div class="conta"><h2>${o.titolo}</h2><div class="conta-g" style="--col:${o.teste.length}"><i></i>${o.teste.map((t,k)=>`<b class="ct${k}">${t}</b>`).join('')}${o.righe.map((r,i)=>`<span class="cr" style="${rit(i)}">${r.l}</span>${r.v.map((v,k)=>`<span class="cr cv${r.w===k?' w':''}" style="${rit(i)}">${v}</span>`).join('')}`).join('')}<span class="cs">${o.dopo?'Mano':'Punti'}</span>${o.teste.map((_,k)=>`<strong class="cs" data-somma="${k}">0</strong>`).join('')}${o.dopo?`<span class="cz" style="${rit(n)}">Totale</span>${o.dopo.map((v,k)=>`<strong class="cz" style="${rit(n)}">${v}</strong>`).join('')}`:''}</div></div>`},
 numeri(){const o=Conta.o,l=[...document.querySelectorAll('[data-somma]')];if(!o||!l.length)return;const g=RM||SP<.02?1e6:performance.now()-Conta.t0,q=Math.max(0,Math.min(o.righe.length,Math.floor((g-250*SP)/Conta.P)+1));l.forEach(e=>{const k=+e.dataset.somma,v=o.righe.slice(0,q).reduce((a,r)=>a+(r.n[k]||0),0);if(e.textContent!==String(v)){Mz.sale(e,+e.textContent||0,v,260)}});if(q<o.righe.length){clearTimeout(Conta.t);Conta.t=setTimeout(Conta.numeri,60)}},
 su(){Conta.t0=-1e7;document.querySelectorAll('.conta .cr,.conta .cz').forEach(e=>e.style.setProperty('--rit','-9999ms'));Conta.numeri()}
};
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('.conta'))Conta.su()});
/* Regicidio (vista in 13-regicide.js, che si carica prima di questo file) */
/* le carte vanno dalla mano al campo o agli scarti, dalla Taverna alle mani; quando il nemico cade, il campo si raccoglie negli scarti */
CARTE3.regicide=CARTE3.regix={passo:()=>70,retro:()=>1,dorsi:()=>0,
 da:(k,e,ev)=>{if(e.closest('#played'))return Mz.uscita;return e.closest('#hand,.dor3')&&ev.some(x=>x.t==='draw'||x.t==='flip')?'#ptav .card':null},
 a:(k,o,ev)=>ev.some(x=>x.t==='kill'||x.t==='disc'||x.t==='flip')?'#pdisc .stk':null};
