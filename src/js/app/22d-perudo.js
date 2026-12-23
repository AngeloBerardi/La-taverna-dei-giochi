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
/* ---- il tavolo: telo andino, un bicchiere per giocatore e dadi dello stesso colore, tutti resi in Blender (tools/dudo3d, assets/dudo).
   Il colore non è mai l'unico segno: ogni bicchiere ha una fascia intrecciata diversa, la stessa della targa col nome. ---- */
const PDC=['#c2202b','#1c5fc9','#bd7d00','#1f8a45','#6a35a8','#d95a08'];
/* dado del giocatore p: v = valore in alto, r = riga del foglio (0–2 tre angoli da fermo, 3 ruzzola) */
const pdH=(p,v,o={})=>`<span class="pd pdk k${p%6} ${o.cls||''}" ${o.attrs||''} style="--c:${v-1};--r:${o.r!=null?o.r:(v+p)%3}" ${o.muto?'aria-hidden="true"':`role="img" aria-label="${PERU.FN[v]}"`}></span>`;
/* bicchiere: f = figura del foglio (0 capovolto, 1–4 si solleva davanti, 8 bocca in su, 9 rovesciato su un fianco) */
const pcupH=(p,f=0)=>`<span class="pcup k${p%6}" data-f="${f}" style="background-position:${pFig(f)}" aria-hidden="true"></span>`;
const pFig=f=>`${f%5*25}% ${f>4?100:0}%`;
const peruPrecarica=(()=>{let n=0;return k=>{for(;n<k&&n<6;n++)['bic','dadi'].forEach(x=>{new Image().src=`/assets/dudo/${x}${n}.webp`})}})();
/* la dichiarazione più bassa ammessa per il valore f (0 = nessuna) */
function peruMin(s,f){for(let q=1,t=PERU.total(s);q<=t;q++)if(!PERU.valid(s,q,f))return q;return 0}
function peruDefault(s){const b=s.bid,tot=PERU.total(s);if(!b)return{q:Math.max(1,Math.round(tot/6)),f:2};
 const c=[{q:b.q+1,f:b.f},{q:b.q,f:Math.min(6,b.f+1)}].find(x=>!PERU.valid(s,x.q,x.f));if(c)return c;const o=PERU.options(s);return o[0]||{q:b.q,f:b.f}}
/* posti attorno al telo, in senso orario da chi guarda (in basso): --x/--y in ovale su computer e TV, --a/--b sul telefono; --ny/--nb li tengono dentro il bordo */
const PPT={2:[[50,98],[50,3]],3:[[50,98],[16,12],[84,12]],4:[[50,98],[14,56],[50,2],[86,56]],5:[[50,98],[14,78],[17,4],[83,4],[86,78]],6:[[50,98],[14,80],[14,10],[50,2],[86,10],[86,80]]};
/* alla rivelazione, sul telefono, i dadi stanno in due file (sopra e sotto) e il centro resta libero per la conta */
const PPS={2:[[50,99],[50,1]],3:[[50,99],[24,1],[76,1]],4:[[50,99],[17,1],[50,1],[83,1]],5:[[50,99],[17,99],[28,1],[72,1],[83,99]],6:[[50,99],[17,99],[17,1],[50,1],[83,1],[83,99]]};
const PPC={2:[[50,97],[50,3]],3:[[50,97],[14,20],[86,20]],4:[[50,97],[10.5,48],[50,3],[89.5,48]],5:[[50,97],[10.5,80],[24,4],[76,4],[89.5,80]],6:[[50,97],[13,95],[13,12],[50,2],[87,12],[87,95]]};
/* sulla TV la colonna di mezzo resta libera per la dichiarazione e la conta */
const PTV={2:[[12,50],[88,50]],3:[[50,98],[14,22],[86,22]],4:[[11,97],[17,5],[83,5],[89,97]],5:[[50,98],[10,84],[17,5],[83,5],[90,84]],6:[[9,99],[12.5,50],[17,2],[83,2],[87.5,50],[91,99]]};
const pOvale=(k,n)=>{const t=ui.tv?PTV:PPC;return(t[n]||t[6])[k]};
function peruPosto(k,n,sv){const[x,q]=pOvale(k,n),y=sv&&!ui.tv?Math.max(13,q):q,t=((sv?PPS:PPT)[n]||PPT[6])[k];
 return`--x:${x}%;--y:${y}%;--a:${t[0]}%;--b:${t[1]}%;--ny:${-y}%;--nb:${-t[1]}%;--pr:${(.94+.12*(y/100)).toFixed(3)}`}
const pbH=(b,o)=>`<span class="pbm">${b.q} × ${pdH(b.p,b.f,o)}</span>`;
/* la fila di dadi al centro: tanti posti quanti ne sono stati dichiarati; alla conta si riempiono */
function peruFila(q,posti){const n=posti.length,c=n<=5?n:n<=10?5:n<=20?Math.ceil(n/2):10;
 return`<div class="ptally" style="--col:${c}" aria-hidden="true">${posti.map((x,i)=>x?pdH(x.p,x.v,{cls:i>=q?'extra':'',muto:1}):'<i class="pvuoto"></i>').join('')}</div>`}
function peruTavoloH(s,v){const sum=s.phase==='summary',res=s.res,sv=sum&&res,bids=s.bids||(s.bid?[s.bid]:[]),da=v>=0?v:0,trovati=[];peruPrecarica(s.n);
 const hit=x=>x===res.bid.f||(x===1&&!res.pal&&res.bid.f!==1);
 const posti=s.names.map((_,k)=>{const i=(da+k)%s.n,h=sv?res.hands[i]:s.hands[i],mia=[...bids].reverse().find(b=>b.p===i),out=!h.length,via=sv&&!out&&!s.hands[i].length,giu=sv&&res.loser===i;
  if(sv)h.forEach(x=>hit(x)&&trovati.push({p:i,v:x}));
  const sotto=out?'<em>fuori</em>':sv?(giu?`<em class="giu">${via?'eliminato':'−1 dado'}</em>`:res.gain&&res.challenger===i?`<em class="su">${s.hands[i].length>h.length?'+1 dado':'esatto!'}</em>`:'')
   :mia?`<em class="${s.bid&&s.bid.p===i?'ora':''}">${pbH(mia)}</em>`:'';
  const dadi=sv&&!out?`<span class="pscop">${h.map((x,j)=>pdH(i,x,{r:(i+j)%3,cls:(hit(x)?'hit':'dim')+(giu&&j===h.length-1?' perso':'')})).join('')}${res.gain&&res.challenger===i&&s.hands[i].length>h.length?pdH(i,3,{r:3,cls:'nuovo',muto:1}):''}</span>`:'';
    return`<div class="pseat k${i%6} ${i===s.cur&&!s.over&&!sum?'act':''} ${out?'out':''} ${via?'via':''} ${pOvale(k,s.n)[0]!==50?'lato':''}${ui.tv?' tvk-seat':''}${i===v&&!sv?' io':''}" data-p="${i}"${ui.tv?` id="av${i}"`:''} style="${peruPosto(k,s.n,sv)};--pc:${PDC[i%6]}"><span class="pspot">${dadi}${pcupH(i,out||via?9:0)}${!sv&&!out?`<b class="pnum">${h.length}</b>`:''}</span><span class="ptarga"><b class="pnome">${esc(s.names[i])}</b></span>${sotto}</div>`}).join('');
 let c;
 if(sv){const giusto=res.loser==null||res.kind==='dudo'&&res.loser===res.bidder,ch=esc(s.names[res.challenger]),bd=esc(s.names[res.bidder]),fila=trovati.slice();while(fila.length<res.bid.q)fila.push(null);
  const verdetto=res.kind==='dudo'?(res.loser===res.challenger?`${ch} sbagliava: perde un dado`:`${bd} bluffava: perde un dado`):res.loser==null?`Esatto! ${ch} ${res.hands[res.challenger].length<5?'guadagna un dado':'ha già cinque dadi'}`:`Non è esatto: ${ch} perde un dado`;
  c=`<div class="ptable reveal"><div class="pby"><b>${ch}</b> dice ${res.kind==='dudo'?'Dudo':'Calza'} a <b>${bd}</b></div><div class="pconta"><span><b id="pcount" class="${res.count>=res.bid.q?'ok':''}">${res.count}</b><small>trovati</small></span><span><b class="pdet">${res.bid.q}<u>×</u>${pdH(res.bidder,res.bid.f,{cls:'lg',r:1})}</b><small>dichiarati</small></span></div>
   ${peruFila(res.bid.q,fila)}<div class="pverdict ${giusto?'su':'giu'}">${verdetto}</div></div>`}
 else{const prima=bids.slice(0,-1).slice(-3);
  c=`${prima.length?`<div class="pstoria" aria-label="Dichiarazioni precedenti">${prima.map(b=>`<span>${pbH(b)}<small>${esc(s.names[b.p])}</small></span>`).join('')}</div>`:''}<div class="ptable">${s.bid?`<div class="pbid k${s.bid.p%6}"><span class="pq">${s.bid.q}</span><span class="px">×</span>${pdH(s.bid.p,s.bid.f,{cls:'lg',r:1})}</div><div class="pby">dichiara <b>${esc(s.names[s.bid.p])}</b></div>${peruFila(s.bid.q,Array.from({length:s.bid.q},()=>({p:s.bid.p,v:s.bid.f})))}`
   :`<div class="pby apre">Nessuna dichiarazione.<br>Apre <b>${esc(s.names[s.cur])}</b></div>`}${s.pal!=null?'<div class="ppal">Palifico: il sole non è jolly</div>':''}</div>`}
 return`<div class="felt pdtav cielo n${s.n}${sv?' sv':''}" onpointerdown="peruPresto()">${posti}<div class="pcentro">${c}</div></div>`}
/* dadi di ognuno: finché la conta è in corso valgono quelli di prima, per non anticipare chi perde */
const peruQuanti=s=>(s.phase==='summary'&&s.res&&ui.anim?s.res.hands:s.hands).map(h=>h.length);
function peruH(){const s=G,v=viewer(),cover=needCover(),mine=myTurn()&&!cover&&!s.over,sum=s.phase==='summary',res=s.res,svela=!!(sum&&res&&ui.anim),quanti=peruQuanti(s),tot=quanti.reduce((a,b)=>a+b,0),bids=s.bids||(s.bid?[s.bid]:[]);
 const key=s.gid+':'+s.evn;if(ui.pk!==key){ui.pk=key;const d=peruDefault(s);ui.pq=d.q;ui.pf=d.f}
 if(s.pal!=null&&s.bid)ui.pf=s.bid.f;peruPrimo(s);
 let mano='',scheda='',azioni='',cosa='';
 if(cover)mano=coverH(s.cur);
 else if(!sum&&v>=0)mano=s.hands[v].length?`<div class="pmine k${v%6}${ui.pcov?' coperto':''}"><button class="pcoppa" data-a="pcov" data-v="" aria-label="${ui.pcov?'Sbircia sotto il bicchiere':'Copri i tuoi dadi'}">${pcupH(v,ui.pcov?0:4)}</button>${ui.pcov?'<span class="psbircia">Tocca il bicchiere<br>per sbirciare</span>':`<div class="pdice" role="group" aria-label="I tuoi dadi">${s.hands[v].map((x,j)=>pdH(v,x,{r:j%3})).join('')}</div>`}</div>`
  :'<div class="pmine"><span class="psbircia">Sei fuori dal gioco</span></div>';
 if(mine&&sum){cosa='Guarda i dadi, poi si riparte.';azioni='<button class="b play" data-a="pnext">Prossimo round</button>'}
 else if(mine){const err=PERU.valid(s,ui.pq,ui.pf),mq=peruMin(s,ui.pf);cosa=err?`<span class="pno">${esc(err)}</span>`:s.bid?'Alza la dichiarazione oppure sfidala.':'Quanti dadi di un valore ci sono in tutto?';
  scheda=`<div class="pbidbox k${s.cur%6}"><div class="pstep"><button class="b" data-a="pq" data-v="-1" aria-label="Un dado in meno" ${ui.pq<=(mq||1)?'disabled':''}>−</button><span class="pqn" aria-live="polite"><b>${ui.pq}</b><u>×</u>${pdH(s.cur,ui.pf,{r:1})}</span><button class="b" data-a="pq" data-v="1" aria-label="Un dado in più" ${ui.pq>=tot?'disabled':''}>+</button></div>
   <div class="pfaces">${[1,2,3,4,5,6].map(f=>{const m=peruMin(s,f);return`<button class="pfb ${ui.pf===f?'sel':''}" data-a="pf" data-v="${f}" data-k="${f}" aria-pressed="${ui.pf===f}" ${m?'':'disabled'} aria-label="${PERU.FN[f]}${m?', almeno '+m:''}">${pdH(s.cur,f,{r:1,muto:1})}<small>${m?'da '+m:'no'}</small></button>`}).join('')}</div></div>`;
  azioni=`${s.bid?`<button class="b pdud" data-a="pdudo">Dudo!${tkH('D')}</button><button class="b" data-a="pcalza" ${PERU.canCalza(s)?'':'disabled'}>Calza${tkH('C')}</button>`:''}
   <button class="b play" data-a="pbid" data-conferma aria-label="Dichiara ${ui.pq} × ${PERU.FN[ui.pf]}" ${err?'disabled':''}>Dichiara ${ui.pq} × ${pdH(s.cur,ui.pf,{r:1,muto:1})}</button>`}
 const fine=s.over&&!ui.anim?`<div class="modal late" style="--late:${(1.6*SP).toFixed(2)}s"><div class="box endbox win pfine"><div class="crown">${ic('corona',40)}${pcupH(s.over.win)}</div><h2>Vince ${esc(s.names[s.over.win])}!</h2><div class="scores">${s.names.map((n,i)=>`<div class="${i===s.over.win?'w':''}"><span>${esc(n)}</span><b>${s.over.scores[i]}</b><small>dadi</small></div>`).join('')}</div><div class="col"><button class="b play" data-a="rematch">Rivincita</button><button class="b disc" data-a="tolobby">Torna alla stanza</button></div></div></div>`:'';
 const posti=HUD.posti(s,i=>{const mia=[...bids].reverse().find(b=>b.p===i),d=quanti[i];return{punti:d||'',c:PDC[i%6],sotto:d?(d===1?'dado':'dadi'):'fuori',out:!d,trn:!!(s.bid&&s.bid.p===i&&!sum),ultima:sum&&res&&res.challenger===i?`dice ${res.kind==='dudo'?'Dudo':'Calza'}`:mia?`dichiara ${mia.q} × ${PERU.FN[mia.f]}`:''}});
 return HUD.html({titolo:GN('perudo'),fatti:[`Round <b>${s.round}</b>`,`<b>${tot}</b> dadi in tavola`,...(s.pal!=null?[`<b class="h2-mod">Palifico di ${esc(s.names[s.pal])}: assi non jolly, valore fisso</b>`]:[])],posti,tavolo:peruTavoloH(s,v),scheda,
  stato:svela?HUD.riga('Si scoprono i dadi','','',`Tocca il tavolo per fare più in fretta`):ui.anim&&s.bid&&!s.over?HUD.riga(`${esc(s.names[s.bid.p])} dichiara ${s.bid.q} × ${PERU.FN[s.bid.f]}`,''):ui.anim&&!s.over?HUD.riga('Si scuotono i bicchieri',''):HUD.stato(s,mine&&!sum?'<b>Dudo</b>: scopri i dadi, chi ha torto ne perde uno. <b>Calza</b>: se la dichiarazione è esatta guadagni un dado. Gli assi (il sole) valgono come jolly.':'',cosa),azioni,mano,fine})}
function peruClick(a,v){const s=G;
 if(a==='pcov'){if(ui.anim)return;ui.pcov=!ui.pcov;Snd.play(ui.pcov?'chip':'whoosh');render();peruSbircia(!ui.pcov);return}
 if(!myTurn())return;
 if(a==='pq'){ui.pq=Math.max(peruMin(s,ui.pf)||1,Math.min(PERU.total(s),ui.pq+(+v)));ui.err='';return render()}
 /* cambiando valore la quantità sale da sola al minimo ammesso */
 if(a==='pf'){ui.pf=+v;ui.pq=Math.max(peruMin(s,ui.pf)||1,ui.pq);ui.err='';return render()}
 if(a==='pbid')return dispatch({t:'bid',q:ui.pq,f:ui.pf});
 if(a==='pdudo')return dispatch({t:'dudo'});
 if(a==='pcalza')return dispatch({t:'calza'});
 if(a==='pnext')return dispatch({t:'next'})}
/* frecce = quantità, 1–6 = faccia (data-k), Invio dichiara, D dudo, C calza */
tastiDi('perudo',k=>{if(!myTurn()||needCover()||G.phase!=='bid')return false;const d={ArrowUp:1,ArrowRight:1,ArrowDown:-1,ArrowLeft:-1}[k];
 if(d){peruClick('pq',d);return true}if(k==='d'&&G.bid){peruClick('pdudo');return true}if(k==='c'&&G.bid&&PERU.canCalza(G)){peruClick('pcalza');return true}return false});

/* ================= ANIMAZIONI (telefono, computer e TV: stesso tavolo) ================= */
let pfretta=1;/* un tocco sul tavolo durante la conta la fa correre */
function peruPresto(){pfretta=.3}
const pW=ms=>W(ms*pfretta),pMs=ms=>ms*SP*pfretta,pFermo=()=>RM||SP<.02;
const pAn=(e,k,ms,o={})=>e&&e.animate&&!pFermo()?e.animate(k,{duration:pMs(ms),easing:'ease-out',...o,delay:pMs(o.delay||0)}).finished.catch(()=>0):Promise.resolve();
/* dove sta il bicchiere di p: sul telo, oppure il mio, grande, sotto il tavolo */
const pBic=(T,p)=>{const q=T.querySelector(`.pseat[data-p="${p}"] .pcup`),r=q&&q.getBoundingClientRect();return r&&r.width?q:document.querySelector('#app .pmine .pcup')};
const pTav=()=>document.querySelector('#app .pdtav');
/* il bicchiere passa da una figura all'altra */
async function pGira(e,l,ms){for(const f of l){e.style.backgroundPosition=pFig(f);await pW(ms)}}
function pTonfo(dove){if(!dove||pFermo())return;const t=document.createElement('i');t.className='ptonfo';dove.appendChild(t);pAn(t,[{transform:'scale(.5)',opacity:.9},{transform:'scale(1.5)',opacity:0}],420).then(()=>t.remove())}
/* spostamento dal centro di a al centro di b */
const pDa=(a,b)=>{const p=a.getBoundingClientRect(),q=b.getBoundingClientRect();return[p.left+p.width/2-q.left-q.width/2,p.top+p.height/2-q.top-q.height/2]};
/* un bicchiere: bocca in su, si scuote coi dadi dentro, si gira e sbatte sul tavolo */
async function pSbatti(e,att){if(!e)return;e.style.backgroundPosition=pFig(8);await pW(att);
 await pAn(e,[0,1,2,3,4,5,6].map(i=>i===0||i===6?{transform:'none'}:{transform:`translate(${i%2?-7:7}%,${-9-i%3*4}%) rotate(${i%2?-13:13}deg)`}),520,{easing:'linear'});
 const giro=pGira(e,[7,6,5,4,2,0],42);await pAn(e,[{transform:'none'},{transform:'translateY(-34%)',offset:.6},{transform:'none'}],250,{easing:'ease-in'});await giro;e.style.backgroundPosition=pFig(0);
 pTonfo(e.parentNode);pAn(e,[{transform:'scale(1.12,.86)'},{transform:'scale(.97,1.05)',offset:.5},{transform:'none'}],240)}
/* si sbircia: il bicchiere si solleva davanti e i dadi spuntano (o rientrano) */
async function peruSbircia(apri,att=0){const M=document.querySelector('#app .pmine'),c=M&&M.querySelector('.pcup');if(!c||pFermo())return;
 if(!apri){pGira(c,[4,3,2,1,0],40).then(()=>pTonfo(c.parentNode));return}
 const d=[...M.querySelectorAll('.pdice .pd')];c.style.backgroundPosition=pFig(0);d.forEach(x=>{x.style.visibility='hidden'});await pW(att);pGira(c,[1,2,3,4],50);
 d.forEach((x,i)=>{const r=x.getBoundingClientRect(),q=c.getBoundingClientRect(),dx=q.left+q.width/2-r.left-r.width/2;x.style.visibility='';pAn(x,[{transform:`translate(${dx}px,0) scale(.5) rotate(-160deg)`,opacity:0},{transform:'translate(6px,-8px) scale(1.06) rotate(14deg)',opacity:1,offset:.75},{transform:'none'}],420,{delay:60+i*55,fill:'backwards'})});await pW(420)}
/* inizio del round: tutti scuotono e sbattono il bicchiere, poi guardo i miei dadi */
async function peruLancio(){pfretta=1;const T=pTav();if(!T)return;Snd.play('dice');if(pFermo())return W(300);
 const l=[...T.querySelectorAll('.pseat:not(.out) .pcup')],n=[...T.querySelectorAll('.pnum')],M=document.querySelector('#app .pmine'),mio=M&&!ui.pcov&&M.querySelector('.pdice');n.forEach(x=>{x.style.visibility='hidden'});if(mio){mio.style.visibility='hidden';M.querySelector('.pcup').style.backgroundPosition=pFig(8)}
 setTimeout(()=>Snd.play('dice'),pMs(330));setTimeout(()=>Snd.play('impact'),pMs(800));
 if(M&&M.querySelector('.pcup'))pSbatti(M.querySelector('.pcup'),20);
 await Promise.all(l.map((e,i)=>pSbatti(e,i*45)));pAn(T,[{transform:'translateY(3px)'},{transform:'translateY(-2px)'},{transform:'none'}],160);n.forEach(x=>{x.style.visibility='';pAn(x,[{transform:'translate(-50%,0) scale(0)'},{transform:'translate(-50%,0) scale(1)'}],160)});
 if(mio){mio.style.visibility='';await peruSbircia(true,60)}else await pW(120)}
/* il primo lancio non arriva come mossa: lo mostra la vista, una volta, dopo il cartello d'inizio */
function peruPrimo(s){if(s.evn||ui.pini===s.gid)return;ui.pini=s.gid;if(!pFermo())setTimeout(()=>{if(G&&G.gid===s.gid&&!G.evn&&ui.screen==='game'&&!ui.anim)peruLancio()},1300*SP)}
/* la dichiarazione parte dal bicchiere di chi parla e si posa al centro; quella di prima scivola sopra, fra le precedenti */
async function peruPosa(e,own,ns){pfretta=1;const T=pTav();Snd.play('whoosh');if(!T||pFermo())return W(120);
 const b=T.querySelector('.pbid'),p=pBic(T,e.p),l=T.querySelector('.pstoria>span:last-child'),u=(ns.bids||[]).slice(-2,-1)[0],v=l&&l.offsetWidth?l:u&&T.querySelector(`.pseat[data-p="${u.p}"]:not(.io) em`);if(!b||!p)return W(120);
 const[x,y]=pDa(p,b);pAn(p,[{transform:'none'},{transform:'translateY(-10%) rotate(-5deg)'},{transform:'none'}],280);
 if(v){const[dx,dy]=pDa(b,v);pAn(v,[{transform:`translate(${dx}px,${dy}px) scale(1.9)`,opacity:.9},{transform:'none',opacity:1}],320)}
 T.querySelectorAll('.ptally .pd').forEach((d,i,l)=>pAn(d,[{transform:'translateY(-26px) rotate(-90deg) scale(.4)',opacity:0},{transform:'none',opacity:1}],240,{delay:330+i*Math.min(45,300/l.length),fill:'backwards'}));
 pAn(T.querySelector('.ptable>.pby'),[{opacity:0},{opacity:0,offset:.7},{opacity:1}],480);
 await pAn(b,[{transform:`translate(${x}px,${y}px) scale(.3) rotate(-24deg)`,opacity:.3},{transform:`translate(${x*.4}px,${y*.4-40}px) scale(1.15) rotate(7deg)`,opacity:1,offset:.55},{transform:'none',offset:.86},{transform:'scale(1.07,.93)',offset:.93},{transform:'none'}],own?400:480);
 Snd.play('chip');await pW(own?60:300)}
/* la sfida: grido, i bicchieri si alzano uno dopo l'altro, i dadi buoni saltano al centro uno alla volta e il numero sale, poi il verdetto e il dado perso o guadagnato */
async function peruConta(ns,cx){pfretta=1;const T=pTav(),N=document.getElementById('pcount'),r=ns.res;if(!T||!N||!r)return W(500);
 const n=r.count,chi=p=>T.querySelector(`.pseat[data-p="${p}"]`),buoni=[...T.querySelectorAll('.pscop .pd.hit')],fila=[...T.querySelectorAll('.ptally .pd')],corre=!pFermo();
 T.classList.add('conta');buoni.forEach(e=>e.classList.replace('hit','dim'));fila.forEach(e=>e.classList.add('vuota'));N.textContent='0';
 const posti=[...T.querySelectorAll('.pseat:not(.out)')];posti.forEach(q=>{q.querySelector('.pcup').style.backgroundPosition=pFig(0);q.querySelector('.pscop').style.opacity=0});
 if(corre&&cx&&cx.r)T.querySelectorAll('.pseat').forEach(q=>{const da=cx.r[q.dataset.p],e=q.querySelector('.pcup');if(!da||!e)return;const b=e.getBoundingClientRect();if(b.width)pAn(e,[{transform:`translate(${da.x-b.left-b.width/2}px,${da.y-b.top-b.height/2}px) scale(${da.w/b.width})`},{transform:'none'}],420,{easing:'cubic-bezier(.3,.7,.3,1)'})});
 try{
  Snd.play('boom');if(corre){const g=document.createElement('div');g.className='pgrido';g.textContent=r.kind==='dudo'?'Dudo!':'Calza!';g.style.setProperty('--pc',PDC[r.challenger%6]);T.appendChild(g);const[x,y]=pDa(chi(r.challenger),g);
   pAn(T,[{transform:'none'},{transform:'translate(-4px,3px)'},{transform:'translate(4px,-3px)'},{transform:'none'}],260,{delay:180});
   await pAn(g,[{transform:`translate(-50%,-50%) translate(${x}px,${y}px) scale(.2)`,opacity:0},{transform:'translate(-50%,-50%) scale(1.25) rotate(-6deg)',opacity:1,offset:.25},{transform:'translate(-50%,-50%) scale(1) rotate(-4deg)',offset:.36},{transform:'translate(-50%,-50%) scale(1.03) rotate(-4deg)',opacity:1,offset:.86},{transform:'translate(-50%,-50%) scale(1.5) rotate(-4deg)',opacity:0}],880);g.remove()}else await pW(300);
  /* prima lo sfidante, poi in giro; chi ha dichiarato scopre per ultimo */
  const k=posti.findIndex(q=>+q.dataset.p===r.challenger),giro=[...posti.slice(Math.max(0,k)),...posti.slice(0,Math.max(0,k))],bd=giro.findIndex(q=>+q.dataset.p===r.bidder);if(bd>=0)giro.push(giro.splice(bd,1)[0]);
  const passo=Math.min(240,900/giro.length);
  for(const q of giro){const c=q.querySelector('.pcup'),d=q.querySelector('.pscop');Snd.play('whoosh');d.style.opacity='';
   if(corre){pGira(c,[1,2,3],55);pAn(c,[{transform:'none',opacity:1},{transform:'translateY(-12%)',opacity:1,offset:.45},{transform:'translateY(-85%)',opacity:0}],430,{fill:'forwards'});
    d.querySelectorAll('.pd').forEach((e,i)=>pAn(e,[{transform:'scale(.6) translateY(6px)'},{transform:'translateY(-7px) scale(1.05)',offset:.5},{transform:'none'}],280,{delay:90+i*25,fill:'backwards'}))}
   await pW(passo)}
  T.classList.add('scoperti');await pW(260);
  const p=Math.max(80,Math.min(240,1700/Math.max(1,n))),voli=[];let arrivati=0;/* gli arrivi si contano uno per volta anche se il telefono è lento */
  for(let i=0;i<buoni.length;i++){const e=buoni[i],a=fila[i];e.classList.replace('dim','hit');
   const prima=voli[i-1];voli.push((async()=>{if(corre&&a){const da=e.getBoundingClientRect(),al=a.getBoundingClientRect(),w=e.cloneNode(true),sc=al.width/da.width,dx=al.left+al.width/2-da.left-da.width/2,dy=al.top+al.height/2-da.top-da.height/2;w.classList.add('pvolo');
      w.style.cssText+=`;position:fixed;left:${da.left}px;top:${da.top}px;--s:${da.width}px;margin:0;z-index:78`;$('#fx').appendChild(w);pAn(e,[{transform:'scale(1.35)'},{transform:'none'}],220);
      await pAn(w,[{transform:'none'},{transform:`translate(${dx*.5}px,${dy*.5-50}px) scale(${(1+sc)/2*1.2}) rotate(180deg)`,offset:.55},{transform:`translate(${dx}px,${dy}px) scale(${sc}) rotate(360deg)`}],360,{easing:'ease-in-out'});w.remove()}
     await prima;if(a)a.classList.remove('vuota');N.textContent=++arrivati;Snd.play(arrivati===r.bid.q?'coin':'chip');
     pAn(N,[{transform:'scale(1.5)'},{transform:'none'}],200);if(arrivati===r.bid.q)T.classList.add('raggiunta');await pW(60)})());
   await pW(p)}
  await Promise.all(voli);N.textContent=n;await pW(300)}
 finally{posti.forEach(q=>{q.querySelector('.pscop').style.opacity=''});buoni.forEach(e=>e.classList.replace('dim','hit'));fila.forEach(e=>e.classList.remove('vuota'));N.textContent=n;if(T.querySelector('.pseat.via'))T.classList.add('coda');T.classList.remove('conta')}
 const V=T.querySelector('.pverdict');pAn(V,[{transform:'scale(.4)',opacity:0},{transform:'scale(1.12)',opacity:1,offset:.6},{transform:'none'}],320);
 if(r.loser!=null){Snd.play('err');await pW(200);await peruPerde(T,chi(r.loser),ns)}
 else if(r.gain){Snd.play('redeem');const d=T.querySelector('.pd.nuovo');if(d)await pRuzzola(d,T,true);await pW(300)}
 T.classList.remove('coda','scoperti')}
/* un dado ruzzola via dal tavolo (o arriva da fuori): figure della quarta riga del foglio */
async function pRuzzola(d,T,arriva){if(pFermo())return;const q=T.getBoundingClientRect(),r=d.getBoundingClientRect(),w=d.cloneNode(true),sx=r.left+r.width/2<q.left+q.width/2?-1:1,X=sx*(r.width*2.6+40),Y=r.width*1.5;w.classList.remove('dim','hit','perso','nuovo');
 w.style.cssText+=`;position:fixed;left:${r.left}px;top:${r.top}px;--s:${r.width}px;margin:0;z-index:78;--r:3`;$('#fx').appendChild(w);d.style.visibility='hidden';Snd.play('dice');
 let k=0;const t=setInterval(()=>{w.style.setProperty('--c',k++%6)},Math.max(16,pMs(70))),via=[{transform:'none',opacity:1},{transform:`translate(${X*.35}px,-22px) rotate(${sx*120}deg)`,offset:.3},{transform:`translate(${X*.6}px,${Y*.5}px) rotate(${sx*230}deg)`,opacity:1,offset:.62},{transform:`translate(${X}px,${Y}px) rotate(${sx*420}deg) scale(.8)`,opacity:0}];
 try{await pAn(w,arriva?via.reverse().map((f,i)=>({transform:f.transform,opacity:f.opacity,offset:[0,.38,.7,1][i]})):via,620,{easing:'linear'})}finally{clearInterval(t);w.remove();d.style.visibility=''}}
async function peruPerde(T,q,ns){if(!q)return;const d=q.querySelector('.pd.perso');if(d&&!pFermo()){d.classList.remove('perso');await pRuzzola(d,T,false);d.classList.add('perso')}
 if(!ns.ev.some(e=>e.t==='out'))return pW(80);
 /* ultimo dado perso: il bicchiere cade su un fianco e resta lì */
 T.classList.remove('coda');const c=q.querySelector('.pcup');c.style.backgroundPosition=pFig(9);Snd.play('lose');pTonfo(c.parentNode);
 await pAn(c,[{transform:'translateY(-70%) rotate(-80deg)',opacity:0},{transform:'translateY(0) rotate(10deg)',opacity:1,offset:.5},{transform:'translateY(-9%) rotate(-5deg)',offset:.72},{transform:'none'}],620);await pW(300)}
const PEFX={async pre(prev,ns){const T=pTav();if(!T||!ns.res)return{};const r={};T.querySelectorAll('.pseat').forEach(q=>{const c=pBic(T,q.dataset.p);if(c){const b=c.getBoundingClientRect();r[q.dataset.p]={x:b.left+b.width/2,y:b.top+b.height/2,w:b.width}}});return{r}},
 async run(prev,ns,own,cx){for(const e of ns.ev){
  if(e.t==='roll')await peruLancio();
  else if(e.t==='bid')await peruPosa(e,own,ns);
  else if(e.t==='reveal')await peruConta(ns,cx);
  else if(e.t==='end'){const T=pTav();if(T)T.querySelectorAll(`.pseat[data-p="${e.win}"] .pscop .pd`).forEach((d,i)=>pAn(d,[{transform:'none'},{transform:'translateY(-90%) rotate(180deg)',easing:'ease-in'},{transform:'none'}],520,{delay:i*80,iterations:2}));await pW(500)}}
  pfretta=1;endFx(ns)}};
