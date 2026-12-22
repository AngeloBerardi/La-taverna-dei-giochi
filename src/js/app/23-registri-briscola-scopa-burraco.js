/* ================= CARTE NAPOLETANE ================= */
const ISU={C:'<path d="M4 3h16c0 5.5-3.2 8.6-6.5 9.3V17H17v2.5H7V17h3.5v-4.7C7.2 11.6 4 8.5 4 3z"/><path d="M6.5 5h11" stroke="rgba(255,255,255,.55)" stroke-width="1.2"/>',
 D:'<circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="5.6" fill="none" stroke="rgba(255,255,255,.75)" stroke-width="1.6"/><circle cx="12" cy="12" r="2" fill="rgba(255,255,255,.85)"/>',
 S:'<path d="M12 1l2.6 3.2V15h-5.2V4.2z"/><rect x="6.5" y="15" width="11" height="2.4" rx="1.1"/><rect x="10.9" y="17.3" width="2.2" height="4"/><circle cx="12" cy="22.3" r="1.4"/>',
 B:'<path d="M10 22.5 10.8 7c0-1.8.4-3.3 1.3-4.6.7-1 2.1-1 2.7.1.8 1.4.6 3.1-.2 4.5l-.7 1.1 1 .9-1 1.4.9 1-.9 1.4.8.9-.9 1.3-1.2 10.5z"/><circle cx="12.3" cy="9.5" r=".9" fill="rgba(255,255,255,.6)"/>'};
const IFIG={F:'<svg viewBox="0 0 40 44"><circle cx="20" cy="11" r="7"/><path d="M7 43c0-12 6-19 13-19s13 7 13 19z"/><path d="M12 6 30 2l-3 6z"/><path d="M27 2l6-1-2 4z"/></svg>',
 C:'<svg viewBox="0 0 40 44"><path d="M9 42l4-13-6-5 3-9 9-9 3-4 2 6c7 3 10 10 9 18l-3 16z"/><path d="M22 4l3 8" stroke="var(--faceA)" stroke-width="1.5"/><circle cx="17" cy="16" r="1.8" fill="var(--faceA)"/></svg>',R:ART.K};
function icardH(id,o={}){if(!id||o.back)return cardH('',{back:1,cls:o.cls});const{r,s}=IT.P(id),a=o.attrs||'',st=o.style?`style="${o.style}"`:'',lab=r==='1'?'A':r,sv=pstyle?psv(s):`<svg viewBox="0 0 24 24">${ISU[s]}</svg>`;let inner;
 if('FCR'.includes(r))inner=pstyle?`<div class="pcart"><div class="pa">${pfig(r,s)}</div><div class="pa rv">${pfig(r,s)}</div></div>`:`<div class="art">${IFIG[r]}<em>${sv}</em></div>`;else if(r==='1')inner=`<div class="big1">${pstyle?'<i class="ring"></i>':''}${sv}</div>`;
 else inner=`<div class="pips">${PIPS[r].map(([x,y])=>`<b class="${y>.5?'f':''}" style="left:${x*50}%;top:${y*100}%">${sv}</b>`).join('')}</div>`;
 const dv=o.dv?`<div class="dv">${o.dv}</div>`:'';
 if(!pstyle)return`<div class="card it nap i${s} ${o.cls||''}" ${a} ${st} role="img" aria-label="${lab==='F'?'Fante':lab==='C'?'Cavallo':lab==='R'?'Re':lab==='A'?'Asso':lab} di ${IT.SN[s]}">${NAP.face(r,s)}${dv}</div>`;
 return`<div class="card it ${pstyle?'pc':''} i${s} ${o.cls||''}" ${a} ${st}><div class="ix"><span>${lab}</span><i>${sv}</i></div><div class="ix r"><span>${lab}</span><i>${sv}</i></div>${inner}${dv}</div>`}
const deckH=(n,extra='')=>`<div class="pile ${n?'':'empty'}" id="deck"><div class="stk">${[0,1,2].slice(0,Math.min(3,n)).map(()=>cardH('',{back:1})).join('')}</div>Mazzo${n?`<b>${n}</b>`:''}${extra}</div>`;
/* ================= BRISCOLA =================
   Ogni carta giocata sta davanti al posto di chi l'ha giocata (io in basso, gli altri in senso antiorario), attorno al centro;
   accanto a ogni posto il suo mazzetto di prese. L'ultima presa si rivede toccando un mazzetto. */
const BR_POSTI={2:['giu','su'],3:['giu','dx','sx'],4:['giu','dx','su','sx']};
/* quante prese ha fatto un giocatore, a parole */
const preseTxt=n=>n+(n===1?' presa':' prese');
function briscolaH(){const s=G,v=viewer(),cover=needCover(),mine=myTurn(),tr=(ui.view&&ui.view.trick)||s.trick,w=ui.view?ui.view.w:-1,ts=IT.P(s.trump).s,coppie=s.n===4,io=v>=0?v:local()[0]??0;
 const testa=tr.length&&w<0?IT.BRIS.winner(s,tr):-1,palio=IT.BRIS.pts(tr.map(x=>x.c)),sel=mine?ui.sel[0]:null,visto=s.last?'presa':'';
 const posto=p=>{const x=tr.find(y=>y.p===p),dove=BR_POSTI[s.n][(p-io+s.n)%s.n],turno=p===s.cur&&!s.over&&w<0;
  return`<div class="br-p p-${dove}${coppie?' t'+p%2:''}${p===w?' win':''}${turno?' act':''}"><div class="br-c" id="pz${p}">${x?icardH(x.c,{attrs:`data-v="${x.c}"`}):`<i class="br-v"></i>`}</div>`
   +`<span class="br-n"><b>${esc(s.names[p])}</b>${p===w?`<em>+${palio}</em>`:p===testa?'<em>in testa</em>':''}</span>${mazzettoH({id:'pr'+p,n:s.taken[p].length,nome:s.names[p],testo:preseTxt(s.taken[p].length/s.n),t:coppie?p%2:null,v:visto})}</div>`};
 const felt=`<div class="felt brisc n${s.n}"><div class="br-t" id="trick"><div class="br-m">${s.deck.length?`<div class="trumpc" title="Briscola">${icardH(s.trump)}</div>`:''}${deckH(s.deck.length)}</div>${s.names.map((_,p)=>posto(p)).join('')}</div></div>`;
 const seme=`<svg class="isv i${ts}" viewBox="0 0 24 24">${ISU[ts]}</svg>`,fatti=[`Briscola <b>${IT.SN[ts]}</b> ${seme}`,`Mazzo <b>${s.deck.length}</b>`];if(coppie)fatti.push(`In coppia con <b>${esc(s.names[(io+2)%4])}</b>`);
 /* anteprima: con la carta scelta chi sarebbe in testa, e che cosa si prende se sono l'ultimo a giocare */
 let testo='';if(sel){const q=[...s.trick,{p:s.cur,c:sel}],chi=IT.BRIS.winner(s,q),mio=coppie?chi%2===s.cur%2:chi===s.cur,tot=IT.BRIS.pts(q.map(x=>x.c)),fine=q.length===s.n;
  testo=fine?`${chi===s.cur?'Prendi':'Prende '+esc(s.names[chi])}${mio&&chi!==s.cur?' per la coppia':''}: <b>${tot}</b> ${tot===1?'punto':'punti'}`:chi===s.cur?(s.trick.length?'Passi in testa':'Apri la mano'):`Resta in testa ${esc(s.names[chi])}`}
 const cosa=tr.length&&w<0?`In tavola <b>${palio}</b> ${palio===1?'punto':'punti'}`:mine?'Apri la mano':'';
 return HUD.html({titolo:GN('briscola'),fatti,posti:HUD.posti(s,i=>({sotto:carteTxt(s.hands[i].length),ris:[['coppa',preseTxt(s.taken[i].length/s.n).replace(' ','&nbsp;'),'Prese fatte']],c:coppie?SQT[i%2]:null,t:coppie?i%2:null})),tavolo:felt,
  stato:HUD.stato(s,'Tocca una carta e premi Gioca, toccala due volte o trascinala sul tavolo. Tocca un mazzetto per rivedere l’ultima presa.',cosa),
  azioni:mine?confermaH({testo,si:['play','',sel?'Gioca '+esc(IT.fmt(sel)):'Scegli una carta'],no:sel?['annulla']:null,spento:!sel}):'',
  mano:cover?coverH(s.cur):v>=0?fanH(s.hands[v],icardH,{mine}):'',fine:(Foglio.v()&&s.last?ultimaPresaH(s):'')+endH()})}
function ultimaPresaH(s){const l=s.last;return Foglio.html('Ultima presa',`<div class="zcarte">${l.trick.map(x=>`<figure class="${x.p===l.w?'win':''}">${icardH(x.c)}<figcaption>${esc(s.names[x.p])}</figcaption></figure>`).join('')}</div><p class="ztxt">Prende <b>${esc(s.names[l.w])}</b>: ${l.pts} ${l.pts===1?'punto':'punti'}</p>`)}
function brisClick(a,v){if(Foglio.click(a,v))return;if(a==='sel'){if(!myTurn())return;if(ui.sel[0]===v){return dispatch({t:'play',c:v})}ui.sel=[v];Snd.play('sel');return render()}
 if(a==='play'&&ui.sel[0])return dispatch({t:'play',c:ui.sel[0]})}
TIRA.briscola={da:'#hand [data-a=sel]',carte:v=>[v],mete:()=>[...document.querySelectorAll('.felt.brisc')],posa:(_,l)=>dispatch({t:'play',c:l[0]})};
const BRFX={async pre(prev,ns,own){const pl=ns.ev.find(e=>e.t==='play'),tr=ns.ev.find(e=>e.t==='trick');
  if(pl){Snd.play('whoosh');if(!(own&&Tira.appena()))await flyCards(own&&cap&&cap.length?cap:avatarItems(pl.p,pl.c),primoQ('#pz'+pl.p,'#trick'),{fade:false,scale:1},icardH)}
  if(tr)ui.view={trick:ns.last.trick,w:ns.last.w};return{}},
 async run(prev,ns){const tr=ns.ev.find(e=>e.t==='trick');
  if(tr){Snd.play('impact');await W(650);const wc=ctr(primoQ('.br-p.win .card','#trick .tc.win')),dove=primoQ('#pr'+tr.w,'#av'+tr.w);burst(wc.x,wc.y,['#ffd34d','#fff'],tr.pts>=10?60:24,{v:tr.pts>=10?8:4,sq:true});flt(dove,tr.pts?'+'+tr.pts:'0','gold');if(tr.pts>=10)Snd.play('kill');await W(650);
   const items=[...document.querySelectorAll('.br-c .card,#trick .tc .card')].map(c=>({id:c.dataset.v,r:c.getBoundingClientRect()}));ui.view=null;render();Snd.play('whoosh');await flyCards(items,primoQ('#pr'+tr.w,'#av'+tr.w),{scale:.35},icardH);bump(primoQ('#pr'+tr.w,'#av'+tr.w),'bump')}
  endFx(ns)}};
/* ================= SCOPA =================
   Il tavolo prende tutto lo spazio; mazzo e mazzetti delle prese stanno in una striscia (telefono) o ai lati (computer).
   Carta scelta: si illumina che cosa può prendere. Una sola presa: basta un secondo tocco; più prese: una scelta per ognuna, già pronta da toccare. */
const scOpz=(s,c)=>{const vale=o=>(o.length===s.table.length?100:0)+o.length*2+(o.includes('7D')?9:0)+o.filter(x=>IT.P(x).s==='D').length;return IT.SCOPA.options(s.table,c).sort((a,b)=>vale(b)-vale(a))};
function scopaH(){const s=G,v=viewer(),cover=needCover(),mine=myTurn()&&s.phase==='play',c=mine?ui.sel[0]:null,opts=c?scOpz(s,c):[],canT=new Set(opts.flat()),coppie=s.n===4,io=v>=0?v:local()[0]??0,T=s.teams;
 const scTxt=n=>n?` · <b>${n}</b>&nbsp;${n>1?'scope':'scopa'}`:'';
 const mazzi=s.scope.map((_,t)=>t).sort((a,b)=>(a===io%T)-(b===io%T)).map(t=>mazzettoH({id:'pr'+t,n:s.taken[t].length,nome:IT.teamName(s,t),testo:carteTxt(s.taken[t].length)+scTxt(s.scope[t]),t:coppie?t:null,scope:s.sc?s.sc[t]:[],v:s.last&&s.last.p%T===t?'presa':''})).join('');
 const table=`<div class="felt scopa"><div class="sc-lati"><div class="deckbox">${deckH(s.deck.length)}</div>${mazzi}</div><div class="table" id="table" data-misura="pezzi:${Math.max(3,s.table.length)}:1.42:12:220">${s.table.map(x=>`<div class="tslot ${ui.tsel.includes(x)?'tsel':''} ${canT.has(x)?'can':''} ${c&&!canT.has(x)?'no':''}">${icardH(x,{attrs:`data-a="tsel" data-v="${x}" tabindex="0" role="button"`,cls:seen.p.has(x)?'':'pop'})}</div>`).join('')||'<span class="muted">Tavolo vuoto</span>'}</div></div>`;seen.p=new Set(s.table);
 let cosa='',azioni='';const tutto=o=>o.length===s.table.length&&!(!s.deck.length&&s.hands.reduce((a,h)=>a+h.length,0)===1);
 if(mine){if(!c){cosa='Scegli una carta dalla mano';azioni=confermaH({si:['play','','Scegli una carta'],spento:true})}
  else if(!opts.length){cosa='Nessuna presa: la carta resta in tavola';azioni=confermaH({si:['play','','Cala '+esc(IT.fmt(c))],no:['annulla']})}
  else if(opts.length===1){const o=opts[0];cosa=`Prendi ${o.map(x=>esc(IT.fmt(x))).join(' + ')}`;azioni=confermaH({si:['prendi','0',tutto(o)?'Scopa!':'Prendi'],no:['annulla']})}
  else{cosa='Che cosa prendi?';azioni=`<div class="sc-op">${opts.map((o,i)=>`<button class="b${i?'':' play'}" ${i?'':'data-conferma'} data-a="prendi" data-v="${i}" aria-label="Prendi ${esc(o.map(IT.fmt).join(' e '))}">${o.map(x=>icardH(x)).join('')}${tutto(o)?'<small>Scopa!</small>':''}</button>`).join('')}<button class="h2-txt" data-annulla data-a="annulla">Annulla</button></div>`}}
 const sum=s.phase==='summary'&&!s.over&&!ui.anim?summaryScopa(s):'';
 return HUD.html({titolo:GN('scopa'),fatti:[`Si gioca a <b>${s.target}</b>`,`Mano <b>${s.round}</b>`,`Mazzo <b>${s.deck.length}</b>`],
  posti:HUD.posti(s,i=>({punti:s.scores[i%T],sotto:'prese '+s.taken[i%T].length,ris:s.scope[i%T]?[['star',s.scope[i%T],'Scope in questa mano']]:[],t:coppie?i%2:null,c:coppie?SQT[i%2]:null})),tavolo:table,
  stato:HUD.stato(s,'Scegli una carta: si illumina che cosa può prendere. Se la presa è una sola, tocca la carta una seconda volta. Tocca il mazzetto di chi ha preso per ultimo per rivedere la presa.',cosa),azioni,
  mano:cover?coverH(s.cur):v>=0?fanH(s.hands[v],icardH,{mine}):'',fine:(Foglio.v()&&s.last?presaScopaH(s):'')+sum+endH()})}
function presaScopaH(s){const l=s.last;return Foglio.html('Ultima presa',`<div class="zcarte"><figure class="win">${icardH(l.c)}<figcaption>${esc(s.names[l.p])}</figcaption></figure><b class="zfr">prende</b>${l.take.map(x=>`<figure>${icardH(x)}</figure>`).join('')}</div>`)}
function summaryScopa(s){const tn=t=>esc(IT.teamName(s,t)),r=s.res;
 return`<div class="modal"><div class="box"><h2>Fine della mano ${s.round}</h2><table class="sumt"><tr><th></th>${s.scores.map((_,t)=>`<th>${tn(t)}</th>`).join('')}</tr>${r.rows.map(x=>`<tr><td>${x.label}</td>${x.vals.map((v,t)=>`<td class="${x.w===t?'w':''}">${v}${x.w===t?' ✓':''}</td>`).join('')}</tr>`).join('')}<tr class="tot"><td>Punti mano</td>${r.pts.map(v=>`<td>+${v}</td>`).join('')}</tr><tr class="tot"><td>Totale</td>${s.scores.map(v=>`<td>${v}</td>`).join('')}</tr></table>
 ${myTurn()?'<button class="b play" data-a="next">Prossima mano</button>':`<p class="muted">${esc(s.names[s.cur])} distribuisce la prossima mano…</p>`}</div></div>`}
function scopaClick(a,v){const s=G;if(Foglio.click(a,v))return;if(!myTurn()||s.phase!=='play')return;const prendi=(c,take)=>dispatch({t:'play',c,take});
 if(a==='sel'){const o=scOpz(s,v);if(ui.sel[0]===v&&o.length<2)return prendi(v,o[0]||[]);
  if(ui.sel[0]===v){ui.sel=[];ui.tsel=[];Snd.play('unsel');return render()}
  ui.sel=[v];ui.tsel=o.length===1?o[0].slice():[];ui.err='';Snd.play('sel');return render()}
 if(a==='tsel'){const c=ui.sel[0];if(!c){ui.err='Prima scegli una carta dalla mano';return render()}/* la carta toccata basta se appartiene a una sola presa */
  const o=scOpz(s,c).filter(k=>k.includes(v));if(!o.length){ui.err=IT.fmt(c)+' non può prendere questa carta';return render()}if(o.length===1)return prendi(c,o[0]);
  const i=ui.tsel.indexOf(v);i<0?ui.tsel.push(v):ui.tsel.splice(i,1);const k=o.find(x=>x.length===ui.tsel.length&&x.every(y=>ui.tsel.includes(y)));if(k)return prendi(c,k);Snd.play(i<0?'sel':'unsel');return render()}
 if(a==='prendi'&&ui.sel[0]){const o=scOpz(s,ui.sel[0])[+v];if(o)return prendi(ui.sel[0],o)}
 if(a==='play'&&ui.sel[0])return prendi(ui.sel[0],[])}
TIRA.scopa={da:'#hand [data-a=sel]',carte:v=>G.phase==='play'?[v]:null,mete:l=>{const o=scOpz(G,l[0]),q=new Set(o.flat());document.querySelectorAll('#table .tslot').forEach(e=>e.classList.toggle('prende',q.has(e.firstElementChild.dataset.v)));return[...document.querySelectorAll('.felt.scopa')]},
 posa:(_,l)=>{const o=scOpz(G,l[0]);if(o.length<2)return dispatch({t:'play',c:l[0],take:o[0]||[]});ui.sel=[l[0]];ui.tsel=[];render()}};
/* mouse fermo su una carta della mano: si illumina che cosa prenderebbe (lo stesso che si vede scegliendola) */
document.addEventListener('pointerover',e=>{if(!(G&&G.g==='scopa'&&ui.screen==='game')||e.pointerType!=='mouse'||e.buttons||ui.tv||ui.sel.length)return;const h=e.target.closest&&e.target.closest('#hand [data-a=sel]'),q=new Set(h&&myTurn()&&G.phase==='play'?scOpz(G,h.dataset.v).flat():[]);
 document.querySelectorAll('#table .tslot').forEach(x=>x.classList.toggle('prende',q.has(x.firstElementChild.dataset.v)))});
const SCFX={async pre(prev,ns,own){const pl=ns.ev.find(e=>e.t==='play');if(!pl)return{};Snd.play('whoosh');const q=c=>`#table [data-v="${c}"]`;
  if(!(own&&Tira.appena()))await flyCards(own&&cap&&cap.length?cap:avatarItems(pl.p,pl.c),pl.take.length?primoQ(q(pl.take[0]),'#table'):'#table',{fade:false,scale:1},icardH);
  if(!pl.take.length){Snd.play('deal');return{}}
  pl.take.forEach(c=>{const el=document.querySelector(q(c));if(el)el.parentElement.classList.add('taking')});Snd.play('impact');await W(480);
  const taken=[...pl.take,...pl.c].map(c=>{const el=document.querySelector(q(pl.take.includes(c)?c:pl.take[0]));return el?{id:c,r:el.getBoundingClientRect()}:null}).filter(Boolean);return{taken,p:pl.p}},
 async run(prev,ns,own,cx){if(cx.taken&&cx.taken.length){Snd.play('whoosh');flyCards(cx.taken,primoQ('#pr'+cx.p%ns.teams,'#av'+cx.p),{scale:.35},icardH)}
  for(const e of ns.ev){if(e.t==='scopa'){await W(250);const c=ctr('#table');banner('SCOPA!',ns.names[e.p]);burst(c.x,c.y,['#fff','#ffd34d','#5be08a'],90,{v:9,sq:true});Snd.play('kill');shake(10);await W(1000)}
   else if(e.t==='deal'){await W(200);say('Nuove carte!',1200);Snd.play('deal')}
   else if(e.t==='sweep'){say('Le carte rimaste vanno a '+IT.teamName(ns,e.w),1800);await W(400)}
   else if(e.t==='round'){Snd.play('redeem');await W(300)}}
  await W(300);endFx(ns)}};
function endFx(ns){if(ns.over){if(ns.over.win!=null){Snd.play('win');confetti()}else Snd.play('turn')}}
/* ================= REGISTRI ================= */
const VIEW={rlegacy:rlegacyH,fantasma:fantasmaH,zucca:zuccaH,quiz:quizH,spie:spieH,trono:thH,uno:unoH,pets:petsH,catan:catanH,coloniduello:cduH,kittens:kittH,perudo:peruH,regicide:()=>regicideH(),regix:()=>regicideH(),briscola:briscolaH,scopa:scopaH,burraco:burracoH,gang:gangH,saboteur:sabotH,azul:azulH,island:islandH,machiavelli:machH,mind:mindH,mindx:mindH,harvest:harvH,scoundrel:scoundH,valle:valleH,accordi:accordiH,forgia:forgiaH,discesa:discesaH};
const FX={rlegacy:RLFX,fantasma:FAFX,zucca:ZUFX,quiz:QZFX,spie:SPFX,trono:THFX,uno:UNFX,pets:PTFX,catan:CAFX,coloniduello:CDFX,kittens:KIFX,perudo:PEFX,regicide:{pre:regPre,run:(p,n,o)=>runFx(n.ev,o)},regix:{pre:regPre,run:(p,n,o)=>runFx(n.ev,o)},briscola:BRFX,scopa:SCFX,burraco:BUFX,gang:GAFX,saboteur:SBFX,azul:AZFX,island:ISFX,machiavelli:MAFX,mind:MIFX,mindx:MIFX,harvest:HVFX,scoundrel:SCFXX,valle:VLFX,accordi:ACFX,forgia:FGFX,discesa:DIFX};
function gameClick(a,v){({rlegacy:rlClick,fantasma:fantasmaClick,zucca:zuccaClick,quiz:quizClick,spie:spieClick,perudo:peruClick,kittens:kittClick,catan:catanClick,coloniduello:cduClick,pets:petsClick,uno:unoClick,trono:thClick,regicide:regClick,regix:regClick,briscola:brisClick,scopa:scopaClick,burraco:burClick,gang:gangClick,saboteur:sabClick,azul:azClick,island:islClick,machiavelli:machClick,mind:mindClick,mindx:mindClick,harvest:harvClick,scoundrel:sclClick,valle:valClick,accordi:accordiClick,forgia:forgiaClick,discesa:discClick})[G.g]?.(a,v)}
