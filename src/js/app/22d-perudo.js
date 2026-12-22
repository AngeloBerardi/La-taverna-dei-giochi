/* ================= PERUDO ================= */
const PDP={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
function dieH(v,o={}){let c='';for(let k=0;k<9;k++)c+=`<i class="${PDP[v].includes(k)?'on':''}"></i>`;
 return`<span class="pd v${v} ${o.cls||''}" ${o.attrs||''} aria-label="${PERU.FN[v]}">${c}</span>`}
/* ---- pezzi in comune con Trivia a Spicchi, Teste Matte e Parole in Codice ---- */
/* scorciatoie proprie di un gioco: f(tasto) → true se il tasto è servito. Passa prima della tastiera comune (22gb), che riceve tutto il resto */
const tastiDi=(g,f)=>document.addEventListener('keydown',e=>{if(e.defaultPrevented||e.repeat&&!/^Arrow/.test(e.key)||e.ctrlKey||e.metaKey||e.altKey||ui.tv||!(ui.screen==='game'&&G&&G.g===g)||Tasti.aperto||Tasti.finestra()
  ||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName||''))return;
 if(f(e.key.length===1?e.key.toLowerCase():e.key,e)){e.preventDefault();e.stopImmediatePropagation();Tasti.segna()}},true);
/* il tasto scritto sul pulsante (solo sul computer) */
const tkH=k=>`<kbd class="gtasto">${k}</kbd>`;
/* dado che rotola al centro di un elemento e si ferma sul valore v */
const CUBO=[0,[0,0],[0,-90],[-90,0],[90,0],[0,90],[0,180]];
async function tiraDado(v,dove){Snd.play('dice');const T=!ui.tv&&!RM&&document.querySelector(dove);if(!T||!T.animate)return W(450);
 const r=T.getBoundingClientRect(),d=document.createElement('div');d.className='cubo';d.setAttribute('aria-hidden','true');d.style.left=r.left+r.width/2+'px';d.style.top=r.top+r.height/2+'px';
 d.innerHTML=`<span class="cu">${[1,2,3,4,5,6].map(f=>`<i class="l${f}">${dieH(f)}</i>`).join('')}</span>`;$('#fx').appendChild(d);
 const[x,y]=CUBO[v],c=d.firstChild,I='rotateX(-12deg) rotateY(14deg) ',f=I+`rotateX(${x}deg) rotateY(${y}deg)`;c.style.transform=f;
 try{await c.animate([{transform:`translate(-90px,-70px) ${I}rotateX(${x+640}deg) rotateY(${y-540}deg)`},{transform:`translate(20px,0) ${I}rotateX(${x+190}deg) rotateY(${y-150}deg)`,offset:.6},
   {transform:`translate(8px,-12px) ${I}rotateX(${x+50}deg) rotateY(${y-40}deg)`,offset:.8},{transform:f}],{duration:820*SP,easing:'cubic-bezier(.2,.6,.4,1)'}).finished.catch(()=>0);await W(420)}finally{d.remove()}}
/* la pedina percorre le caselle: el = selettore della pedina già arrivata, tappe = selettori delle caselle, partenza compresa */
async function camminaPedina(el,tappe){const e=!ui.tv&&!RM&&document.querySelector(el),P=tappe.map(q=>ctr(q)).filter(p=>p.r);if(!e||P.length<2||SP<.02)return W(300);
 const n=clonaPezzo(e),r=e.getBoundingClientRect(),X=P.map(p=>p.x-r.width/2),Y=P.map(p=>p.y-r.height/2);n.style.position='fixed';n.style.left=n.style.top='0';n.style.margin='0';n.style.zIndex=78;$('#fx').appendChild(n);e.style.visibility='hidden';
 const m=(x,y,s=1)=>`translate(${x}px,${y}px) scale(${s})`;n.style.transform=m(X[0],Y[0]);
 try{for(let i=1;i<X.length;i++){Snd.play('deal');await n.animate([{transform:m(X[i-1],Y[i-1])},{transform:m((X[i-1]+X[i])/2,(Y[i-1]+Y[i])/2-14,1.18),offset:.5},{transform:m(X[i],Y[i])}],{duration:210*SP,easing:'ease-in-out',fill:'forwards'}).finished.catch(()=>0)}await W(140)}
 finally{n.remove();e.style.visibility=''}}
/* ---- il tavolo ---- */
function peruDefault(s){const b=s.bid,tot=PERU.total(s);if(!b)return{q:Math.max(1,Math.round(tot/6)),f:2};
 const c=[{q:b.q+1,f:b.f},{q:b.q,f:Math.min(6,b.f+1)}].find(x=>!PERU.valid(s,x.q,x.f));if(c)return c;const o=PERU.options(s);return o[0]||{q:b.q,f:b.f}}
/* bicchiere di cuoio rovesciato sul tavolo */
const PCUP=`<svg class="pcup" viewBox="0 0 80 84" aria-hidden="true"><ellipse cx="40" cy="76" rx="36" ry="7" fill="#0007"/><path d="M18 12 8 70q32 12 64 0L62 12z" fill="#7a3f1c" stroke="#26120a" stroke-width="3" stroke-linejoin="round"/><path d="M18 12 8 70q8 3 17 4.6L30 12z" fill="#a35a2b"/><path d="M50 13l4 61q10-1 18-4L62 12z" fill="#532810"/><ellipse cx="40" cy="12" rx="22" ry="6" fill="#8d4c24" stroke="#26120a" stroke-width="3"/><path d="M10.5 58q29 11 59 0l1.6 9q-31 11-62 0z" fill="#d9a441" stroke="#26120a" stroke-width="2"/><path d="M15.5 28q24.5 8 49 0" fill="none" stroke="#e6b779" stroke-width="2" stroke-dasharray="4 4"/></svg>`;
/* posti attorno al tavolo, in senso orario da chi guarda: --x/--y in ovale sul computer, --a/--b in due colonne sul telefono */
function peruPosto(k,n,sv){const a=(90+k*360/n)*Math.PI/180,sx=Math.ceil(n/2),L=k<sx,m=L?sx:n-sx,j=L?sx-1-k:k-sx;
 return`--x:${(50+(sv?35.5:40.5)*Math.cos(a)).toFixed(1)}%;--y:${(50+37*Math.sin(a)).toFixed(1)}%;--a:${L?13:87}%;--b:${((j+.5)/m*100).toFixed(1)}%`}
const pbH=b=>`<span class="pbm">${b.q} × ${dieH(b.f)}</span>`;
function peruTavoloH(s,v){const sum=s.phase==='summary',res=s.res,sv=sum&&res,bids=s.bids||(s.bid?[s.bid]:[]),da=v>=0?v:0;
 const hit=x=>x===res.bid.f||(x===1&&!res.pal&&res.bid.f!==1);
 const posti=s.names.map((_,k)=>{const i=(da+k)%s.n,h=sv?res.hands[i]:s.hands[i],mia=[...bids].reverse().find(b=>b.p===i),out=!h.length;
  const sotto=sv?(res.loser===i?'<em class="giu">−1 dado</em>':res.gain&&res.challenger===i?'<em class="su">+1 dado</em>':''):mia?`<em class="${s.bid&&s.bid.p===i?'ora':''}">${pbH(mia)}</em>`:'';
  return`<div class="pseat ${i===s.cur&&!s.over&&!sum?'act':''} ${out?'out':''}" style="${peruPosto(k,s.n,sv)}">${sv?`<span class="pscop">${h.map(x=>dieH(x,{cls:hit(x)?'hit':'dim'})).join('')}</span>`
   :out?'':`<span class="pcop">${PCUP}<b>${h.length}</b></span>`}<b class="pnome">${esc(s.names[i])}</b>${out?'<em>fuori</em>':sotto}</div>`}).join('');
 let c;
 if(sv){const giusto=res.loser==null||res.kind==='dudo'&&res.loser===res.bidder,ch=esc(s.names[res.challenger]),bd=esc(s.names[res.bidder]);
  const verdetto=res.kind==='dudo'?(res.loser===res.challenger?`${ch} sbagliava: perde un dado`:`${bd} bluffava: perde un dado`):res.loser==null?`Esatto! ${ch} ${res.hands[res.challenger].length<5?'guadagna un dado':'ha già cinque dadi'}`:`Non è esatto: ${ch} perde un dado`;
  c=`<div class="ptable reveal"><div class="pby"><b>${ch}</b> dice ${res.kind==='dudo'?'Dudo':'Calza'} a <b>${bd}</b></div><div class="pconta"><span><b id="pcount">${res.count}</b><small>trovati</small></span><span><b>${res.bid.q}</b><small>dichiarati</small></span>${dieH(res.bid.f,{cls:'lg'})}</div>
   <div class="pverdict ${giusto?'su':'giu'}">${verdetto}</div></div>`}
 else{const prima=bids.slice(0,-1).slice(-3);
  c=`${prima.length?`<div class="pstoria" aria-label="Dichiarazioni precedenti">${prima.map(b=>`<span>${pbH(b)}<small>${esc(s.names[b.p])}</small></span>`).join('')}</div>`:''}<div class="ptable">${s.bid?`<div class="pbid"><span class="pq">${s.bid.q} ×</span>${dieH(s.bid.f,{cls:'lg'})}</div><div class="pby">dichiara <b>${esc(s.names[s.bid.p])}</b></div>`
   :`<div class="pby">Nessuna dichiarazione.<br>Apre <b>${esc(s.names[s.cur])}</b></div>`}</div>`}
 return`<div class="felt pdtav n${s.n}${sv?' sv':''}">${posti}<div class="pcentro">${c}</div></div>`}
function peruH(){const s=G,v=viewer(),cover=needCover(),mine=myTurn()&&!cover&&!s.over,sum=s.phase==='summary',res=s.res,tot=PERU.total(s),bids=s.bids||(s.bid?[s.bid]:[]);
 const key=s.gid+':'+s.evn;if(ui.pk!==key){ui.pk=key;const d=peruDefault(s);ui.pq=d.q;ui.pf=d.f}
 if(s.pal!=null&&s.bid)ui.pf=s.bid.f;
 let mano='',scheda='',azioni='',cosa='';
 if(cover)mano=coverH(s.cur);
 else if(!sum&&v>=0)mano=`<div class="pmine"><span class="hlabel">I tuoi dadi</span><div class="pdice">${s.hands[v].map(x=>dieH(x)).join('')||'<span class="muted">Sei fuori dal gioco</span>'}</div></div>`;
 if(mine&&sum){cosa='Guarda i dadi, poi si riparte.';azioni='<button class="b play" data-a="pnext">Prossimo round</button>'}
 else if(mine){const err=PERU.valid(s,ui.pq,ui.pf);cosa=err?`<span class="pno">${esc(err)}</span>`:s.bid?'Alza la dichiarazione oppure sfidala.':'Quanti dadi di un valore ci sono in tutto?';
  scheda=`<div class="pbidbox"><div class="pstep"><button class="b" data-a="pq" data-v="-1" aria-label="Un dado in meno" ${ui.pq<=1?'disabled':''}>−</button><b class="pqn">${ui.pq}</b><button class="b" data-a="pq" data-v="1" aria-label="Un dado in più" ${ui.pq>=tot?'disabled':''}>+</button></div>
   <div class="pfaces">${[1,2,3,4,5,6].map(f=>`<button class="pfb ${ui.pf===f?'sel':''}" data-a="pf" data-v="${f}" data-k="${f}" aria-pressed="${ui.pf===f}" ${s.pal!=null&&s.bid&&s.bid.f!==f?'disabled':''} aria-label="${PERU.FN[f]}">${dieH(f)}</button>`).join('')}</div></div>`;
  azioni=`${s.bid?`<button class="b pdud" data-a="pdudo">Dudo!${tkH('D')}</button><button class="b" data-a="pcalza" ${PERU.canCalza(s)?'':'disabled'}>Calza${tkH('C')}</button>`:''}
   <button class="b play" data-a="pbid" data-conferma aria-label="Dichiara ${ui.pq} × ${PERU.FN[ui.pf]}" ${err?'disabled':''}>Dichiara ${ui.pq} × ${dieH(ui.pf)}</button>`}
 const fine=s.over&&!ui.anim?`<div class="modal late" style="--late:${(1.6*SP).toFixed(2)}s"><div class="box endbox win"><div class="crown">${ic('corona',48)}</div><h2>Vince ${esc(s.names[s.over.win])}!</h2><div class="scores">${s.names.map((n,i)=>`<div class="${i===s.over.win?'w':''}"><span>${esc(n)}</span><b>${s.over.scores[i]}</b><small>dadi</small></div>`).join('')}</div><div class="col"><button class="b play" data-a="rematch">Rivincita</button><button class="b disc" data-a="tolobby">Torna alla stanza</button></div></div></div>`:'';
 const posti=HUD.posti(s,i=>{const mia=[...bids].reverse().find(b=>b.p===i),d=s.hands[i].length;return{punti:d||'',sotto:d?(d===1?'dado':'dadi'):'fuori',out:!d,trn:!!(s.bid&&s.bid.p===i&&!sum),ultima:sum&&res&&res.challenger===i?`dice ${res.kind==='dudo'?'Dudo':'Calza'}`:mia?`dichiara ${mia.q} × ${PERU.FN[mia.f]}`:''}});
 return HUD.html({titolo:GN('perudo'),fatti:[`Round <b>${s.round}</b>`,`<b>${tot}</b> dadi in tavola`,...(s.pal!=null?[`<b class="h2-mod">Palifico di ${esc(s.names[s.pal])}: assi non jolly, valore fisso</b>`]:[])],posti,tavolo:peruTavoloH(s,v),scheda,
  stato:HUD.stato(s,mine&&!sum?'<b>Dudo</b>: scopri i dadi, chi ha torto ne perde uno. <b>Calza</b>: se la dichiarazione è esatta guadagni un dado. Gli assi valgono come jolly.':'',cosa),azioni,mano,fine})}
function peruClick(a,v){const s=G;if(!myTurn())return;
 if(a==='pq'){ui.pq=Math.max(1,Math.min(PERU.total(s),ui.pq+(+v)));ui.err='';return render()}
 if(a==='pf'){ui.pf=+v;ui.err='';return render()}
 if(a==='pbid')return dispatch({t:'bid',q:ui.pq,f:ui.pf});
 if(a==='pdudo')return dispatch({t:'dudo'});
 if(a==='pcalza')return dispatch({t:'calza'});
 if(a==='pnext')return dispatch({t:'next'})}
/* frecce = quantità, 1–6 = faccia (data-k), Invio dichiara, D dudo, C calza */
tastiDi('perudo',k=>{if(!myTurn()||needCover()||G.phase!=='bid')return false;const d={ArrowUp:1,ArrowRight:1,ArrowDown:-1,ArrowLeft:-1}[k];
 if(d){peruClick('pq',d);return true}if(k==='d'&&G.bid){peruClick('pdudo');return true}if(k==='c'&&G.bid&&PERU.canCalza(G)){peruClick('pcalza');return true}return false});
/* la conta: i dadi buoni si accendono uno alla volta e il numero sale; il verdetto arriva alla fine */
async function peruConta(n){const T=document.querySelector('#app .pdtav'),N=document.getElementById('pcount');if(ui.tv||!T||!N)return W(500);
 const l=[...T.querySelectorAll('.pd.hit')];T.classList.add('conta');l.forEach(e=>e.classList.replace('hit','dim'));N.textContent='0';
 if(!RM)T.querySelectorAll('.pscop .pd').forEach((e,i)=>e.animate&&e.animate([{transform:'translateY(-26px) scale(.6)',opacity:0},{transform:'none',opacity:1}],{duration:260*SP,delay:i%5*30*SP,fill:'backwards'}));
 await W(700);const p=Math.max(110,Math.min(320,2600/Math.max(1,n)));
 for(let i=0;i<l.length;i++){l[i].classList.replace('dim','hit');N.textContent=i+1;Snd.play('sel');if(!RM&&N.animate)N.animate([{transform:'scale(1.45)'},{transform:'none'}],{duration:200*SP});await W(p)}
 N.textContent=n;await W(350);T.classList.remove('conta')}
const PEFX={async pre(){return{}},async run(prev,ns){for(const e of ns.ev){
  if(e.t==='roll'){Snd.play('dice');if(!RM&&!ui.tv){const g=[{transform:'none'},{transform:'translate(-5px,-9px) rotate(-9deg)'},{transform:'translate(5px,-6px) rotate(9deg)'},{transform:'translate(-4px,-9px) rotate(-7deg)'},{transform:'none'}];
    document.querySelectorAll('#app .pcup').forEach(c=>c.animate&&c.animate(g,{duration:520*SP}));document.querySelectorAll('#app .pdice .pd').forEach((c,i)=>c.animate&&c.animate([{transform:'translateY(-30px) rotate(-200deg)',opacity:0},{transform:'none',opacity:1}],{duration:(380+i*60)*SP,easing:'cubic-bezier(.2,.7,.3,1)'}))}await W(520)}
  else if(e.t==='bid'){Snd.play('sel');await W(120)}
  else if(e.t==='reveal'){Snd.play('impact');await peruConta(e.count)}
  else if(e.t==='lose'){Snd.play('err');await W(250)}
  else if(e.t==='gain'){Snd.play('redeem');await W(250)}
  else if(e.t==='out'){Snd.play('lose');await W(300)}}
  endFx(ns)}};
