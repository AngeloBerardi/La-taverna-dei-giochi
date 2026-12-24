/* ================= DUNGEON IN UNA CARTA: le mosse animate =================
   Gli eventi del motore diventano gesti delle miniature: passo dopo passo di casella in casella, affondo e impatto, colpi a distanza, mostri uno alla
   volta, il conto del danno, i dadi che rotolano, la discesa nella stanza dopo. La vista (22c) disegna ui.dv, che qui avanza insieme alle mosse.
   Un tocco sullo schermo fa correre tutto (DMV.f); con le animazioni ridotte si salta alla fine. */
const DMV={f:1,vive:new Set()},dFermo=()=>RM||SP<.02,dW=ms=>W(ms*DMV.f);
document.addEventListener('pointerdown',()=>{if(!(ui.anim&&ui.dv))return;DMV.f=.22;DMV.vive.forEach(a=>{try{a.updatePlaybackRate(4.5)}catch(e){ERR.n(e)}})},true);
function dAn(el,kf,ms,o={}){if(!el||!el.animate||dFermo())return Promise.resolve();const a=el.animate(kf,{duration:Math.max(1,ms*SP*DMV.f),easing:'ease-in-out',...o});DMV.vive.add(a);return a.finished.catch(()=>{}).then(()=>{DMV.vive.delete(a)})}
const dQ=q=>document.querySelector('#app '+q),dTutti=i=>[...document.querySelectorAll(`#app .dn [data-i="${i}"]`)],dPed=i=>dQ(`.dn-p[data-i="${i}"]`),dLato=()=>{const n=dQ('.dn');return n?n.getBoundingClientRect().width/5.6:60};
/* ridisegna e aspetta che il disegno sia davvero sulla pagina: un disegno in ritardo cancellerebbe le animazioni appena partite */
async function dMostra(){render();for(let i=0;i<30&&render.stat.t;i++)await new Promise(r=>setTimeout(r,12))}
function dDici(t){ui.dtx=t;const b=dQ('.h2-st>b');if(b)b.innerHTML=t}
const dPosa=(i,k)=>{const f=dPed(i)&&dPed(i).querySelector('.dfg');if(f){f.classList.remove('p1','p2');if(k)f.classList.add('p'+k)}};
/* il cammino vero (casella per casella) che costa meno, ricostruito all'indietro dai costi del motore */
function dVia(s,da,a,passa,ign){const P=DISC.paths(s,{x:da[0],y:da[1]},99,passa,ign),via=[a];let[x,y]=a;
 for(let g=0;g<30&&(x!==da[0]||y!==da[1]);g++){let m=null;for(let dx=-1;dx<2;dx++)for(let dy=-1;dy<2;dy++){if(!dx&&!dy)continue;const u=x+dx,v=y+dy,c=P[u+','+v],w=dx&&dy?3:2;if(c==null||P[x+','+y]!==c+w)continue;
   if(dx&&dy&&!ign&&DISC.wall(s,x,v)&&DISC.wall(s,u,y))continue;if(!m||w<m[2])m=[u,v,w]}
  if(!m)return[da,a];x=m[0];y=m[1];via.unshift([x,y])}
 return via}
async function dCammina(i,via,ms=165){for(let k=1;k<via.length;k++){const[x0,y0]=via[k-1],[x,y]=via[k],c=dLato(),p=dPed(i);if(!p)return;Snd.play('deal');
  dTutti(i).forEach(e=>{e.style.setProperty('--x',x);e.style.setProperty('--y',y)});if(x!==x0)p.classList.toggle('gira',x>x0);
  await Promise.all([...dTutti(i).map(e=>dAn(e,[{translate:`${(x0-x)*c}px ${(y0-y)*.84*c}px`},{translate:'0px 0px'}],ms)),dAn(p.querySelector('.dn-c'),[{transform:'none'},{transform:`translateY(-15%) rotate(${k%2?-5:5}deg)`},{transform:'none'}],ms)])}}
/* schizzi, numero che sale, scossa */
const DCOL={rosso:['#ff5a3c','#ffd34d','#fff'],luce:['#fff6c0','#ffd34d','#fff'],osso:['#e8dcc0','#a89a84','#fff'],lava:['#ff7a1a','#ffd34d','#ff3a1a'],verde:['#8ff0a8','#fff','#4fd684']};
function dBotto(x,y,col,n=20){const c=ctr(`#app .dn [data-m="${x},${y}"]`);if(c.r)burst(c.x,c.y-c.r.height*.35,DCOL[col],n,{v:4.5,g:.16,dec:.03,sq:col==='osso'})}
const dNumero=(x,y,t,cls='dmg')=>flt(`#app .dn [data-m="${x},${y}"]`,t,'dnum '+cls,0,-dLato()*.5);
async function dColpito(i,forte){const p=dPed(i);if(!p)return;dPosa(i,2);await Promise.all([dAn(p.querySelector('.dfg'),[{filter:'brightness(2.6) saturate(.3)'},{filter:'none'}],240),dAn(p.querySelector('.dn-c'),[{transform:'none'},{transform:`translateX(${forte?9:6}%) rotate(5deg)`},{transform:`translateX(-${forte?6:4}%)`},{transform:'none'}],260)]);dPosa(i,0)}
/* arcieri e balestrieri tirano frecce, gli altri da lontano lanciano una scintilla */
const DARC=/^(ranger|arcieri|balestrieri)/;
async function dSpara(da,a,nome){const n=dQ('.dn');if(!n)return;const c=dLato(),dx=(a[0]-da[0])*c,dy=(a[1]-da[1])*.84*c,e=document.createElement('i'),fr=DARC.test(nome);e.className='dn-tiro'+(fr?' freccia':'');e.style.cssText=dPos(...da);n.appendChild(e);const g=fr?Math.atan2(dy,dx)*57.3:0;Snd.play('whoosh');
 await dAn(e,[{transform:`rotate(${g}deg)`,translate:'0px 0px'},{transform:`rotate(${g}deg)`,translate:`${dx}px ${dy}px`}],110+Math.hypot(dx,dy)/c*45,{easing:'linear'});e.remove()}
/* un affondo da una casella verso un'altra; al momento dell'impatto chiama tocca() */
async function dAffondo(i,da,a,nome,tocca){const p=dPed(i);if(!p)return tocca();const c=p.querySelector('.dn-c'),dx=a[0]-da[0],dy=a[1]-da[1],l=Math.hypot(dx,dy)||1,lontano=l>1.5,q=lontano?.1:.42,u=dLato(),X=dx/l*u*q,Y=dy/l*u*q*.84;if(dx)p.classList.toggle('gira',dx>0);
 await dAn(c,[{transform:'none'},{transform:`translate(${-X*.45}px,${-Y*.45}px) scale(1.04,.96)`}],110);dPosa(i,1);
 await dAn(c,[{transform:`translate(${-X*.45}px,${-Y*.45}px)`},{transform:`translate(${X}px,${Y}px) scale(1.06)`}],95,{easing:'ease-in',fill:'forwards'});
 if(lontano)await dSpara(da,a,nome);const fine=tocca();
 await dAn(c,[{transform:`translate(${X}px,${Y}px) scale(1.06)`},{transform:`translate(${X}px,${Y}px)`,offset:.45},{transform:'none'}],230);c.getAnimations&&c.getAnimations().forEach(z=>z.cancel());dPosa(i,0);await fine}
/* i dadi: rotolano dentro da sinistra, cambiando faccia, e si fermano uno dopo l'altro */
async function dRotola(){const D=[...document.querySelectorAll('#app .ddice .ddie')];Snd.play('dice');if(dFermo())return;
 await Promise.all(D.map(async(e,i)=>{const d=e.querySelector('.dd'),vera=d.className,n=6+i*2;const giro=(async()=>{for(let k=0;k<n;k++){d.className='dd d'+(7+(k+i)%4);await dW(48)}d.className=vera})();
  await Promise.all([giro,dAn(e,[{transform:`translate(-${110+i*40}px,-60px) rotate(-300deg) scale(1.25)`,opacity:0},{transform:'translate(-20px,10px) rotate(-60deg) scale(1.1)',opacity:1,offset:.6},{transform:'translate(4px,-9px) rotate(8deg)',offset:.8},{transform:'none'}],(n+1)*50,{easing:'ease-out'})])}));Snd.play('chip')}
/* un dado messo sulla sua casella ci vola da dove stava */
function dVoloDadi(){const prima={},a0={...dSt().asg};document.querySelectorAll('#app .ddice .ddie').forEach((e,i)=>{prima[i]=e.getBoundingClientRect()});
 return async()=>{if(dFermo())return;await new Promise(r=>setTimeout(r,render.stat.t?34:0));const a=dSt().asg;for(const k in a){if(a0[k]===a[k]||!prima[a[k]])continue;const e=dQ(`.dst[data-v="${k}"] .ddie.in`);if(!e||!e.animate)continue;const r=e.getBoundingClientRect(),p=prima[a[k]];
   e.animate([{transform:`translate(${p.left+p.width/2-r.left-r.width/2}px,${p.top+p.height/2-r.top-r.height/2}px) scale(${Math.min(2.4,p.width/r.width)})`},{transform:'translate(0,-14px) scale(1.25)',offset:.7},{transform:'none'}],{duration:300*SP,easing:'ease-out'});
   const b=e.closest('.dst').querySelector(':scope>b');if(b)b.animate([{transform:'none'},{transform:'scale(1.45)'},{transform:'none'}],{duration:260*SP,delay:230*SP})}}}
const dSalta=(q,ms=320)=>dAn(dQ(q),[{transform:'none'},{transform:'scale(1.4)'},{transform:'none'}],ms);
/* il conto dell'attacco dei mostri, sopra l'eroe */
function dConto(h){const n=dQ('.dn');if(!n)return null;const e=document.createElement('div');e.className='dn-conto';e.style.cssText=`--x:${Math.max(.9,Math.min(3.1,h.x))};--y:${h.y<2?h.y+2.1:h.y}`;n.appendChild(e);dAn(e,[{transform:'translate(-50%,-50%) scale(.5)',opacity:0},{transform:'translate(-50%,-50%)',opacity:1}],160);return e}
async function dAttaccoMostri(e,ns){const v=ui.dv,h=v.hero;if(!e.tot){dDici(e.who.length?'Parato':'Nessun mostro ti raggiunge');return dW(260)}
 dDici('I mostri attaccano');const C=dConto(h);let tot=0;
 for(const[x,y]of e.who){const m=DISC.monAt(v,x,y);if(!m)continue;const atk=DISC.mStat(v,m,'atk');await dAffondo(v.mon.indexOf(m),[x,y],[h.x,h.y],dNome(v,m),async()=>{tot+=atk;Snd.play('slash');dBotto(h.x,h.y,'rosso',10);if(C){C.innerHTML=`${dIc('A',22)}<b>${tot}</b>`;dAn(C,[{transform:'translate(-50%,-50%) scale(1.3)'},{transform:'translate(-50%,-50%)'}],160)}})}
 if(C){C.innerHTML=`${dIc('A',22)}<b>${e.tot}</b><i>:</i>${dIc('D',22)}<b>${e.def}</b>`;await dW(240);C.classList.add(e.dmg?'male':'bene');C.innerHTML+=`<i>=</i><strong>${e.dmg?'−'+e.dmg:'0'}</strong>${dIc('H',22,e.dmg?'on':'')}`}
 if(e.dmg){Snd.play('impact');h.hp=Math.max(0,h.hp-e.dmg);dBotto(h.x,h.y,'rosso',26);if(!RM)shake(7);const V=dQ('.dvitar');if(V)V.outerHTML=dVitaH(v);dSalta('.dvitar');await dColpito('h',1)}
 else{Snd.play('shield');dBotto(h.x,h.y,'luce',18);await dAn(dPed('h')&&dPed('h').querySelector('.dn-c'),[{transform:'none'},{transform:'scale(1.08,.94)'},{transform:'none'}],240)}
 await dW(300);if(C)dAn(C,[{opacity:1},{opacity:0}],160).then(()=>C.remove())}
async function dCade(i,x,y){const p=dPed(i);Snd.play('kill');dBotto(x,y,'osso',26);if(p){dPosa(i,2);dTutti(i).filter(e=>e!==p).forEach(e=>e.remove());p.classList.add('morto');await dAn(p.querySelector('.dn-c'),[{transform:'none',opacity:1},{transform:'translateY(-8%) rotate(24deg)',opacity:1,offset:.35},{transform:'translateY(8%) rotate(88deg) scale(.86)',opacity:0,filter:'grayscale(1)'}],430,{easing:'ease-in'});p.remove()}}
async function dColpoEroe(e){const v=ui.dv,h=v.hero,m=DISC.monAt(v,e.x,e.y);if(!m)return;const i=v.mon.indexOf(m),segna=async()=>{m.hp-=e.n;Snd.play('impact');dNumero(e.x,e.y,'−'+e.n);dBotto(e.x,e.y,e.why==='atk'?'rosso':'luce',18);const b=dQ(`.dn-b[data-i="${i}"] b`);if(b){b.textContent=Math.max(0,m.hp);dAn(b,[{transform:'scale(1.7)'},{transform:'none'}],260)}await dColpito(i)};
 dDici(e.why==='atk'?'Colpisci: '+esc(m.n):esc(m.n)+' perde '+e.n+' salute');if(e.why==='atk'||e.why==='eso')await dAffondo('h',[h.x,h.y],[e.x,e.y],v.cls,segna);else await segna();dUltimo=i}
let dUltimo=null;
/* da una stanza all'altra: la porta si accende, l'eroe ci entra, buio, e la stanza nuova si riempie */
async function dScendi(ns){const v=ui.dv,h=v.hero,porta=dQ('.dn-porta');dDici('Si scende…');if(porta)porta.classList.add('aperta');Snd.play('build');
 if(!dFermo()){if(DISC.wall(v,2,0)||h.x===2&&h.y===0)await dW(120);else await dCammina('h',dVia(v,[h.x,h.y],[2,0],()=>true),95);
  const p=dPed('h'),c=dLato();if(p)await dAn(p,[{translate:'0px 0px',scale:1,opacity:1},{translate:`0px ${-c*.62}px`,scale:.72,opacity:0}],320,{fill:'forwards'});
  await dAn(dQ('.dn'),[{opacity:1,transform:'none'},{opacity:0,transform:'scale(1.12) translateY(5%)'}],220,{fill:'forwards'})}}
async function dEntra(ns){const v=clonaStato(ns);v.over=null;v.phase='arrivo';ui.dv=v;ui.dtx=`Livello ${v.level}`;await dMostra();if(dFermo())return;
 const n=dQ('.dn'),P=[...document.querySelectorAll('#app .dn .dmo')],B=[...document.querySelectorAll('#app .dn-b')],H=dPed('h'),nomi=[...new Set(DISC.alive(v).map(m=>m.n))].join(' e ');[...P,...B,H].forEach(e=>{if(e)e.style.visibility='hidden'});
 add(`<small>Livello ${v.level} di 12</small><b>${esc(nomi)}</b>`,'dn-titolo',null,null,1700*Math.max(.3,DMV.f)*SP);Snd.play('enemy');
 await dAn(n,[{opacity:0,transform:'scale(.93) translateY(-4%)'},{opacity:1,transform:'none'}],330,{easing:'ease-out'});
 const giu=(e,ms)=>{if(!e)return;e.style.visibility='';return dAn(e.querySelector('.dn-c')||e,[{transform:'translateY(-70%) scale(.9,1.1)',opacity:0},{transform:'none',opacity:1,offset:.6},{transform:'scale(1.1,.9)',offset:.75},{transform:'none'}],ms,{easing:'ease-in'})};
 await giu(H,300);for(let i=0;i<P.length;i++){Snd.play('rock');giu(B[i],280);await giu(P[i],280)}await dW(160)}
const clonaStato=s=>JSON.parse(JSON.stringify(s));
const DIFX={async pre(prev,ns){DMV.f=1;ui.dtx='';ui.dv=clonaStato(prev);await dMostra();return{}},async run(prev,ns){try{await dMostra();for(const e of ns.ev){const v=ui.dv;if(!v)break;const h=v.hero;
  if(e.t==='assign'){v.die=ns.die;v.phase='hero';dDici('Dadi al loro posto');await dMostra();Snd.play('ok');await Promise.all(['S','A','D'].map((k,i)=>dW(i*60).then(()=>dSalta(`.dst[data-v="${k}"]>b`,240))))}
  else if(e.t==='move'){dDici('In marcia');const ign=!!(ns.once.she&&!prev.once.she),balzo=!!(ns.once.cor&&!prev.once.cor);if(balzo){const c=dPed('h');Snd.play('whoosh');dBotto(h.x,h.y,'luce',20);await dAn(c,[{opacity:1,scale:1},{opacity:0,scale:.2}],180);dTutti('h').forEach(x=>{x.style.setProperty('--x',e.to[0]);x.style.setProperty('--y',e.to[1])});dBotto(...e.to,'luce',20);await dAn(c,[{opacity:0,scale:.2},{opacity:1,scale:1}],180)}
   else await dCammina('h',dVia(v,e.from,e.to,(x,y)=>!DISC.monAt(v,x,y),ign));h.x=e.to[0];h.y=e.to[1];v.spent=ns.spent}
  else if(e.t==='hit')await dColpoEroe(e);
  else if(e.t==='kill')await dCade(dUltimo,e.x,e.y);
  else if(e.t==='rise'){const m=v.mon[dUltimo];if(m){m.hp=m.max;m.lives--;m.atk++}banner('SI RIALZA!',m?m.n+' è ancora più furioso':'');Snd.play('enemy');dBotto(e.x,e.y,'lava',30);await dMostra();await dAn(dPed(dUltimo)&&dPed(dUltimo).querySelector('.dn-c'),[{transform:'translateY(6%) rotate(60deg) scale(.8)'},{transform:'translateY(-12%) scale(1.2)'},{transform:'none'}],600)}
  else if(e.t==='mmove'){dDici('I mostri si muovono');const m=DISC.monAt(v,...e.from);if(m){await dCammina(v.mon.indexOf(m),dVia(v,e.from,e.to,(x,y)=>!(x===h.x&&y===h.y)),135);m.x=e.to[0];m.y=e.to[1]}}
  else if(e.t==='matk')await dAttaccoMostri(e,ns);
  else if(e.t==='chest'){h.hp=ns.hero.hp;dDici('Un forziere!');const f=dQ('.dn-f');if(f)f.classList.add('aperto');Snd.play('vault');dBotto(h.x,h.y,'luce',34);banner('Forziere',e.txt);await dAn(f,[{transform:'none'},{transform:'scale(1.25)'},{transform:'none'}],320);await dW(780);v.chest=null}
  else if(e.t==='item'){const k=DISC.ITEMS[e.id];Snd.play('redeem');dBotto(h.x,h.y,'verde',20);dNumero(h.x,h.y,k?k.n:'','grn');if(['bussola','specchio'].includes(e.id)){v.dice=ns.dice;v.items=ns.items;await dMostra();await dRotola()}else{h.hp=Math.max(h.hp,ns.hero.hp);await dW(420)}}
  else if(e.t==='lava'){dDici('La lava ti brucia');Snd.play('impact');h.hp--;dBotto(h.x,h.y,'lava',34);dNumero(h.x,h.y,'−1');const V=dQ('.dvitar');if(V)V.outerHTML=dVitaH(v);await dColpito('h')}
  else if(e.t==='clear'){const P=dQ('.dn');if(P)P.classList.add('fatto');dDici('Livello '+e.lv+' ripulito');banner('LIVELLO '+e.lv+' RIPULITO',e.lv<12?'La via per scendere è aperta':'');Snd.play('win');dBotto(2,0,'luce',40);dAn(dPed('h')&&dPed('h').querySelector('.dn-c'),[{transform:'none'},{transform:'translateY(-22%)'},{transform:'none'},{transform:'translateY(-14%)'},{transform:'none'}],620);await dW(620)}
  else if(e.t==='level'){const k=['S','A','D','R'].find(q=>ns.hero[q]>prev.hero[q]);if(e.lv>1){if(k){h[k]++;await dMostra();dDici('+1 '+DSN[k]);Snd.play('gold');dBotto(h.x,h.y,'luce',26);await dSalta(`.dst[data-v="${k}"]`,360)}else{h.hp=6;await dMostra();dDici('Salute piena');Snd.play('heal');dBotto(h.x,h.y,'verde',26);await dSalta('.dvitar',360)}await dScendi(ns)}await dEntra(ns)}
  else if(e.t==='roll'){const n=clonaStato(ns);n.over=null;ui.dv=n;ui.dtx='I dadi dell’energia';await dMostra();await dRotola()}
  else if(e.t==='lose'){Snd.play('kill');const p=dPed('h');dDici('Cadi…');if(p){dPosa('h',2);await dAn(p.querySelector('.dn-c'),[{transform:'none'},{transform:'rotate(12deg)',offset:.4},{transform:'translateY(10%) rotate(-86deg)',filter:'grayscale(.8)'}],700,{fill:'forwards',easing:'ease-in'})}await dW(260)}
  else if(e.t==='win'){dBotto(h.x,h.y,'luce',60);await dW(500)}}
 }finally{ui.dv=null;ui.dtx='';DMV.f=1}endFx(ns)}};
