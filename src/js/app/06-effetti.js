/* ---- effetti: particelle, testi, animazioni ---- */
const PF={c:null,x:null,ps:[],run:false};
function pinit(){if(PF.c)return;const c=document.createElement('canvas');c.id='pfx';document.body.appendChild(c);PF.c=c;PF.x=c.getContext('2d');const rs=()=>{const d=Math.min(2,devicePixelRatio||1);c.width=innerWidth*d;c.height=innerHeight*d;c.style.width=innerWidth+'px';c.style.height=innerHeight+'px';PF.x.setTransform(d,0,0,d,0,0)};rs();addEventListener('resize',rs)}
function burst(x,y,col,n=24,o={}){if(RM||SP<.2)return;pinit();for(let i=0;i<n;i++){const a=o.ang!=null?o.ang+(Math.random()-.5)*(o.spread??1):Math.random()*6.283,v=(o.v||5)*(.4+Math.random());PF.ps.push({x:x+(Math.random()-.5)*(o.jx||0),y:y+(Math.random()-.5)*(o.jy||0),vx:Math.cos(a)*v,vy:Math.sin(a)*v-(o.up||0),g:o.g??.15,life:1,dec:(o.dec||.016)*(.6+Math.random()*.8),r:(o.r||3)*(.5+Math.random()),col:Array.isArray(col)?col[i%col.length]:col,sq:o.sq,tx:o.tx,ty:o.ty})}if(!PF.run){PF.run=true;requestAnimationFrame(ptick)}}
function ptick(){const X=PF.x;X.clearRect(0,0,innerWidth,innerHeight);PF.ps=PF.ps.filter(p=>p.life>0);X.globalCompositeOperation=theme==='carta'?'source-over':'lighter';
 for(const p of PF.ps){if(p.tx!=null){p.vx+=(p.tx-p.x)*.02;p.vy+=(p.ty-p.y)*.02;p.vx*=.88;p.vy*=.88}else{p.vy+=p.g;p.vx*=.98}p.x+=p.vx;p.y+=p.vy;p.life-=p.dec;X.globalAlpha=Math.max(0,p.life);X.fillStyle=p.col;
  if(p.sq){X.save();X.translate(p.x,p.y);X.rotate(p.life*9);X.fillRect(-p.r,-p.r/2,p.r*2,p.r);X.restore()}else{X.beginPath();X.arc(p.x,p.y,p.r,0,7);X.fill()}}
 X.globalAlpha=1;X.globalCompositeOperation='source-over';if(PF.ps.length)requestAnimationFrame(ptick);else{PF.run=false;X.clearRect(0,0,innerWidth,innerHeight)}}
function ctr(sel){const e=typeof sel==='string'?document.querySelector(sel):sel;if(!e)return{x:innerWidth/2,y:innerHeight/2,r:null};const r=e.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2,r}}
function add(html,cls,x,y,ms){const d=document.createElement('div');d.className=cls;if(html!=null)d.innerHTML=html;if(x!=null){d.style.left=x+'px';d.style.top=y+'px'}$('#fx').appendChild(d);setTimeout(()=>d.remove(),ms);return d}
function say(t,ms=2200){const el=document.createElement('div');el.textContent=t;const T=$('#toast');T.replaceChildren(el);clearTimeout(say.t);say.t=setTimeout(()=>{if(T.firstChild===el)el.remove()},ms)}
function flt(sel,text,cls,dx=0,dy=0){const c=ctr(sel);const d=add(null,'fl '+cls,Math.min(innerWidth-50,Math.max(50,c.x+dx)),c.y+dy,1600);d.textContent=text}
function speech(text){const c=ctr('#boss');if(!c.r)return;const d=add(null,'speech',Math.min(innerWidth-120,Math.max(120,c.x)),c.r.top-6,2300);d.textContent=text}
function bump(sel,cls,ms=600){const e=typeof sel==='string'?document.querySelector(sel):sel;if(!e||RM)return;e.classList.remove(cls);void e.offsetWidth;e.classList.add(cls);setTimeout(()=>e.classList.remove(cls),ms)}
/* sulla TV trema la pagina del gioco: la trasformazione su #app sposterebbe ciò che è fisso */
function shake(power=10){const a=ui.tv&&document.querySelector('.tv3')||$('#app');if(!a||RM||!a.animate)return;a.animate([{transform:'none'},{transform:`translate(${-power}px,${power/3}px)`},{transform:`translate(${power}px,${-power/3}px)`},{transform:`translate(${-power/2}px,0)`},{transform:'none'}],{duration:420})}
function banner(t,sub,cls=''){add(`<b>${esc(t)}</b>${sub?`<small>${esc(sub)}</small>`:''}`,'banner '+cls,null,null,1700)}
function confetti(){const cs=['#f7c948','#e84a3d','#2f8be6','#35b866','#fff'];for(let i=0;i<80;i++){const d=add(null,'conf',null,null,4800);d.style.left=Math.random()*100+'vw';d.style.background=cs[i%5];d.style.animationDuration=1.8+Math.random()*2+'s';d.style.animationDelay=Math.random()*.9+'s'}}
const SUITC={H:['#ff4a5a','#ff9aa4','#fff'],D:['#ffc93c','#fff1a0','#ff9a1e'],C:['#5be08a','#c8ffd8','#1fa04a'],S:['#8a9bff','#d6dcff','#5a3bd6'],X:['#ffd34d','#ff6ad5','#5cf0ff']};
/* copia di un pezzo del tavolo, con lo stile che ha adesso: si può mettere ovunque (volo, lente) senza perdere i colori del suo gioco */
function clonaPezzo(e){if(e instanceof SVGElement&&e.tagName!=='svg'){const b=e.getBoundingClientRect(),q=e.getBBox?e.getBBox():{x:0,y:0,width:10,height:10},s=document.createElementNS('http://www.w3.org/2000/svg','svg'),c=e.cloneNode(true);c.removeAttribute('id');
  const giu=(x,y)=>{const S=getComputedStyle(x);['fill','stroke','strokeWidth','opacity','font','textAnchor','strokeDasharray','strokeLinecap'].forEach(k=>{y.style[k]=S[k]});[...x.children].forEach((z,i)=>giu(z,y.children[i]))};giu(e,c);
  s.setAttribute('viewBox',`${q.x-3} ${q.y-3} ${q.width+6} ${q.height+6}`);s.style.width=b.width+'px';s.style.height=b.height+'px';s.style.display='block';s.appendChild(c);return s}
 const c=e.cloneNode(true),giu=(x,y)=>{const S=getComputedStyle(x);for(const k of S)y.style.setProperty(k,S.getPropertyValue(k));y.style.animation='none';y.style.transition='none';y.removeAttribute('id');if(x.tagName.toLowerCase()!=='svg')[...x.children].forEach((z,i)=>giu(z,y.children[i]))};
 giu(e,c);c.style.visibility='visible';c.classList.remove('sel','can','ultima');delete c.dataset.k;delete c.dataset.a;return c}
/* VOLO DEI PEZZI: carte, dadi, tessere, dischi, segnalini. nodi = [{n: elemento già pronto, r: rettangolo di partenza}], T = centro d'arrivo {x,y} */
async function volaNodi(nodi,T,{dur=480,rot=0,scale=1,fade=false,arco=46,passo=60,zoom=1.12}={}){if(RM||!nodi.length||SP<.02)return;
 await Promise.all(nodi.map((it,i)=>{const c=it.n,r=it.r;c.style.position='fixed';c.style.left=r.left+'px';c.style.top=r.top+'px';c.style.margin='0';c.style.zIndex=78;c.style.transform='none';$('#fx').appendChild(c);
  const dx=T.x-(r.left+r.width/2)+(i-(nodi.length-1)/2)*(it.sp||0),dy=T.y-(r.top+r.height/2);
  if(!c.animate){c.remove();return}
  return c.animate([{transform:'none'},{transform:`translate(${dx*.4}px,${dy*.4-arco}px) scale(${zoom})`,offset:.4},{transform:`translate(${dx}px,${dy}px) rotate(${rot}deg) scale(${scale})`,opacity:fade?.2:1}],{duration:dur*SP,delay:i*passo*SP,easing:'cubic-bezier(.45,0,.4,1)',fill:'both'}).finished.then(()=>c.remove(),()=>c.remove())}))}
/* da: elemento, selettore o lista di elementi (se ne vola una copia) oppure {html, da} per un pezzo disegnato apposta; a: selettore o elemento d'arrivo */
async function volaPezzi(da,a,o){const l=da&&da.html!=null?[da]:typeof da==='string'?[...document.querySelectorAll(da)]:Array.isArray(da)?da:da?[da]:[];const nodi=l.map(x=>{
  if(x.html!=null){const d=document.createElement('div');d.innerHTML=x.html;const n=d.firstElementChild,q=ctr(x.da).r;if(!n||!q)return null;$('#fx').appendChild(n);const w=n.offsetWidth||q.width,h=n.offsetHeight||q.height;n.remove();return{n,r:{left:q.left+q.width/2-w/2,top:q.top+q.height/2-h/2,width:w,height:h}}}
  return{n:clonaPezzo(x),r:x.getBoundingClientRect()}}).filter(Boolean);const T=ctr(a);if(!T.r||!nodi.length)return;return volaNodi(nodi,T,o)}
/* ULTIMA MOSSA: gli elementi cambiati restano segnati (classe .ultima) finché qualcuno non fa un'altra mossa. Quali sono lo dicono gli eventi
   del motore attraverso MOSSE (22gd-mosse.js); il disegno rifà la pagina, quindi si rimettono dopo ogni render. */
const Ultima={sel:[],gid:null,nuova:false,
 aggiorna(s){if(!s||!s.ev)return;if(Ultima.gid!==s.gid){Ultima.gid=s.gid;Ultima.sel=[]}const m=MOSSE[s.g];if(!m||!m.segna)return;const l=[];
  for(const e of s.ev){try{l.push(...[].concat(m.segna(e,s)||[]))}catch(x){ERR.n(x)}}if(l.length){Ultima.sel=[...new Set(l)];Ultima.nuova=true}},
 applica(){document.querySelectorAll('.ultima').forEach(e=>e.classList.remove('ultima'));if(!(ui.screen==='game'&&G)||ui.tv||G.over||Ultima.gid!==G.gid)return;
  Ultima.sel.forEach(q=>document.querySelectorAll(q).forEach(e=>{if(!e.closest('#app'))return;e.classList.add('ultima');if(Ultima.nuova&&!RM&&e.animate)e.animate([{filter:'brightness(1.7) drop-shadow(0 0 10px #ffe27a)'},{filter:'none'}],{duration:900*SP})}));Ultima.nuova=false}
};
/* le carte giocate volano dalla mano (o dall'avatar di chi gioca) fino al nemico */
let cap=null;
function captureSel(){cap=[...document.querySelectorAll('.slot.sel .card')].map(c=>({id:c.dataset.v,r:c.getBoundingClientRect()}))}
async function flyCards(items,target,{dur=520,rot=0,scale=.55,fade=true}={},rend=cardH){
 if(RM||!items.length){return}const T=ctr(target);
 await Promise.all(items.map((it,i)=>{const d=document.createElement('div');d.innerHTML=rend(it.id);const c=d.firstElementChild;const r=it.r;
  c.style.cssText=`position:fixed;left:${r.left}px;top:${r.top}px;--cw:${r.width}px;z-index:78;margin:0`;$('#fx').appendChild(c);
  const dx=T.x-(r.left+r.width/2)+(i-(items.length-1)/2)*22,dy=T.y-(r.top+r.height/2);
  const a=c.animate([{transform:'translate(0,0) rotate(0) scale(1)'},{transform:`translate(${dx*.35}px,${dy*.35-50}px) rotate(${-12+i*8}deg) scale(1.25)`,offset:.4},{transform:`translate(${dx}px,${dy}px) rotate(${rot+i*10}deg) scale(${scale})`,opacity:fade?.2:1}],{duration:dur*SP,delay:i*70*SP,easing:'cubic-bezier(.55,0,.75,.4)',fill:'forwards'});
  return a.finished.then(()=>c.remove(),()=>c.remove())}))}
function avatarItems(p,cards){const a=document.getElementById('av'+p);const r=a?a.getBoundingClientRect():{left:innerWidth/2-20,top:innerHeight-120,width:40,height:56};return cards.map(id=>({id,r:{left:r.left,top:r.top,width:40,height:56}}))}
/* splash del nemico in arrivo, stile duello */
function splash(c,first){const X=G&&G.g==='regix',rk=P(c).r,s=P(c).s,[a1,a2]=(X?RX.ACTS:ACTS)[rk],tr=X&&G.en&&G.en.c===c&&G.en.tr?G.en:null,act=first||'JQK'.indexOf(rk)>0&&prevRank!==rk;prevRank=rk;
 add(`${act?`<div class="act">${a1}<b>${a2}</b></div>`:''}<div class="vs" style="--glow:${SUITC[s][0]}">${cardH(c,{boss:1,cls:'holo'})}</div><h2>${RN[rk]} di ${SN[s]}</h2><em>${esc(titolo(c))}</em>${tr?`<p class="rxspl">${RX.sigillo(tr)}${RGX.TR[tr.tr].n}</p>`:''}<q>${esc(motto(c))}</q>`,'splash',null,null,2800*Math.max(SP,.05));
 Snd.play('enemy');setTimeout(()=>{const c2=ctr('.splash .vs');burst(c2.x,c2.y,SUITC[s],40,{v:7,g:.05,dec:.02})},250*SP)}
let prevRank=null;
async function runFx(ev,own){return ev.some(e=>e.t==='kill')?Mz.lungo(()=>runFx0(ev,own)):runFx0(ev,own)}
async function runFx0(ev,own){const nm=i=>G.names[i]??'',B='#boss',mano=p=>primoQ('#hand','#av'+(p??(ui.view&&ui.view.s||G).cur));let killed=null;
 for(const e of ev){const T=e.t;
  if(T==='play'){if(e.c[0][0]==='X'){}else say(nm(e.p)+' gioca '+e.c.map(RG.fmt).join(' + '),2200)}
  else if(T==='power'){const k=RGX.CLS[e.k];banner(k.p.toUpperCase(),nm(e.p)+' · '+k.n);Snd.play('redeem');await Mz.att(700)}
  else if(T==='regen'){flt(B,'+'+e.v+' vita','red',0,-30);Snd.play('heal');await Mz.att(400)}
  else if(T==='curse'){flt('#ptav','−'+e.v+' carte','gry');Snd.play('immune');await Mz.att(400)}
  else if(T==='imm'){const c=ctr(B);flt(B,'IMMUNE '+SYM[e.s],'gry',0,-30);burst(c.x,c.y,['#999','#ccc'],14,{v:3});Snd.play('immune');await Mz.att(380)}
  else if(T==='heal'){const v=ui.view&&ui.view.s;if(v){const p=regDorsi('#pdisc .stk','#ptav .stk',e.v);await regPasso(e,{disc:v.disc.slice(0,Math.max(0,v.disc.length-e.v)),tav:[...Array(e.v).fill(''),...v.tav]});await Promise.all(p)}const a=ctr('#pdisc'),b=ctr('#ptav');burst(a.x,a.y,SUITC.H,26,{v:3,tx:b.x,ty:b.y,dec:.012});flt('#ptav','+'+e.v+' ♥','grn');Snd.play('heal');await Mz.att(450)}
  else if(T==='draw'){Snd.play('draw');const v=ui.view&&ui.view.s;if(v){const io=viewer(),p=G.hands.flatMap((h,i)=>i===io||document.getElementById('dm'+i)?[]:regDorsi('#ptav .stk','#av'+i,h.length-v.hands[i].length,i*50));await regPasso(e,{hands:G.hands,tav:v.tav.slice(0,Math.max(0,v.tav.length-e.v))});await Promise.all([Mz.ferme(),...p])}flt(mano(e.p),'+'+e.v+' carte','gold',0,-40);await Mz.att(420)}
  else if(T==='hit'){const v=ui.view&&ui.view.s;
   /* le carte appena giocate si avventano sul nemico */
   if(v&&Mz.vivo()){const q=ctr(B);document.querySelectorAll('#played .rg-gr:last-child .card').forEach((k,i)=>{const r=ctr(k);k.animate([{transform:'none'},{transform:'translateY(8px) scale(.96)',offset:.25},{transform:`translate(${(q.x-r.x)*.45}px,${(q.y-r.y)*.45}px) scale(1.12)`,offset:.6},{transform:'none'}],{duration:380*SP,delay:i*40*SP,easing:'cubic-bezier(.5,0,.6,1)'})});await Mz.att(220)}
   if(v)await regPasso(e,{en:{...v.en,dmg:v.en.dmg+e.v}});const c=ctr(B);bump(B,'hitfx');shake(e.v>15?14:8);Snd.play('impact');burst(c.x,c.y,['#fff','#ffd34d','#ff6a3d'],30+Math.min(40,e.v*2),{v:6+e.v/6,g:.12,sq:true});add(null,'flash w',null,null,600);
   if(e.x2){const d=add('×2','x2',c.x+50,c.y-40,900);Snd.play('slash')}
   flt(B,'−'+e.v,'red',0,-10);bump('#ghp','bump');if(Math.random()<.5)speech(pick(HURT));await Mz.att(560)}
  else if(T==='shield'){const v=ui.view&&ui.view.s;if(v)await regPasso(e,{en:{...v.en,sh:v.en.sh+e.v}});const c=ctr(B);add(null,'ring',c.x,c.y,900);Snd.play('shield');flt('#gatk','−'+e.v,'blu',0,-30);bump('#gatk','bump');await Mz.att(450)}
  else if(T==='kill'){killed=e;const c=ctr(B);Snd.play(e.exact?'redeem':'kill');burst(c.x,c.y,e.exact?['#fff','#ffe9a0','#a0e8ff']:SUITC[P(e.c).s].concat(['#fff']),90,{v:9,g:.18,sq:true,dec:.012});add(null,'flash w',null,null,600);shake(16);
   banner(e.exact?'REDENTO!':'SCONFITTO!',e.exact?RN[P(e.c).r]+' di '+SN[P(e.c).s]+' si unisce alla Taverna':titolo(e.c)+' è caduto');await regCade(e.exact);await Mz.att(450);ui.viewEn=null;Mz.ev=ev;ui.view=null;render.ora();Mz.ev=null;await Mz.ferme()}
  else if(T==='next'){await Mz.att(150);splash(e.c);await Mz.att(1900);if(Mz.rapido)document.querySelectorAll('#fx .splash').forEach(x=>x.remove())}
  else if(T==='atk'){const b=$(B);if(b&&b.animate&&!RM)b.animate([{transform:'none'},{transform:'translateY(-14px) scale(1.05)',offset:.3},{transform:'translateY(70px) scale(1.12)',offset:.55},{transform:'none'}],{duration:620*SP,easing:'ease-in-out'});
   speech(pick(TAUNT));await Mz.att(330);Snd.play('atk');add('<i></i><i></i><i></i>','claw',null,null,700);add(null,'flash',null,null,600);shake(14);const h=ctr(mano(e.p));burst(h.x,h.y-20,['#ff3b2f','#ff9a6a','#fff'],40,{v:7,ang:-1.57,spread:2.4});flt(mano(e.p),'⚔ −'+e.v,'red',0,-50);await Mz.att(500)}
  else if(T==='block'){const c=ctr(B);add(null,'ring',c.x,c.y,900);flt(B,'BLOCCATO','blu');Snd.play('shield');await Mz.att(400)}
  else if(T==='disc'){Snd.play('deal');await Mz.att(150)}
  else if(T==='jester'){const c=ctr(B);burst(c.x,c.y,SUITC.X,60,{v:8,g:.05});banner('JOLLY!','L’immunità del nemico è annullata');Snd.play('redeem');await Mz.att(900)}
  else if(T==='flip'){Mz.ev=[e];render.ora();Mz.ev=null;const h=ctr(mano(e.p));burst(h.x,h.y,SUITC.X,50,{v:7,g:.1});banner('NUOVA MANO','Il Jolly rimescola la sorte');Snd.play('draw');await Mz.att(700)}
  else if(T==='yield'){flt('#av'+e.p,'cede','gry');await Mz.att(250)}
  else if(T==='turn'){if(!G.over&&G.n>1){if(isMine(e.p)&&!multiLocal()&&R.on){banner('IL TUO TURNO','');Snd.play('turn')}else if(!isMine(e.p))say('Tocca a '+nm(e.p),1600)}}
  else if(T==='win'){Snd.play('win');confetti();const c=ctr(B);burst(c.x,c.y,['#ffe9a0','#fff','#ffd34d'],120,{v:10,g:.1,sq:true})}
  else if(T==='lose'){Snd.play('lose');shake(18)}}
 if(ui.view){ui.view=null;ui.viewEn=null;render.ora();await Mz.ferme()}}
/* coda degli stati: prima le carte volano, poi lo stato cambia, poi gli effetti */
