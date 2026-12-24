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
const deckH=(n,sopra='')=>mazzoH({id:'deck',n,testo:'Mazzo',sopra});
/* ================= BRISCOLA =================
   Il tavolo vero: gli altri siedono ai bordi con le carte coperte in mano, ogni carta giocata sta davanti a chi l'ha giocata (io in basso, gli altri
   in senso antiorario), accanto a ogni posto cresce il suo mazzetto di prese. L'ultima presa si rivede toccando un mazzetto. */
const BR_POSTI={2:['giu','su'],3:['giu','dx','sx'],4:['giu','dx','su','sx']};
/* quante prese ha fatto un giocatore, a parole */
const preseTxt=n=>n+(n===1?' presa':' prese');
/* targa col nome sul bordo del tavolo; sulla TV è il posto vero e proprio */
const targaH=(s,i,o)=>`<div class="targa3 ${o.cls||''}${o.act?' act':''}${o.tv?' tvk-seat':''}"${o.tv?` id="av${i}" style="--pc:${o.c}"`:''}><b>${esc(s.names[i])}</b>${o.sotto?`<small>${o.sotto}</small>`:''}</div>`;
/* il tavolo della Briscola, uguale su telefono, computer e TV. io = chi siede in basso, w = chi ha preso (-1 nessuno) */
function brisTavoloH(s,io,w,tv){const tr=s.trick,coppie=s.n===4,testa=tr.length&&w<0?IT.BRIS.winner(s,tr):-1,palio=IT.BRIS.pts(tr.map(x=>x.c)),visto=s.last&&!tv?'presa':'';
 const posto=p=>{const x=tr.find(y=>y.p===p),dove=BR_POSTI[s.n][(p-io+s.n)%s.n],turno=p===s.cur&&!s.over&&w<0,altro=p!==io||tv;
  return`<div class="br-p p-${dove}${coppie?' t'+p%2:''}${p===w?' win':''}${turno?' act':''}"><div class="br-c" id="pz${p}" style="--rz:${x?Mz.storta(x.c,5):0}deg">${x?icardH(x.c,{attrs:`data-v="${x.c}"`}):turno?`<i class="br-v"></i>`:''}${p===w?`<em>+${palio}</em>`:p===testa?'<em>in testa</em>':''}</div>`
   +`${altro?dorsiH(p,s.hands[p].length):''}${altro?targaH(s,p,{cls:'br-n',act:turno,tv,c:TVT.pc(coppie?p%2:p)}):''}${mazzettoH({id:'pr'+p,n:s.taken[p].length,nome:s.names[p],testo:preseTxt(s.taken[p].length/s.n),t:coppie?p%2:null,v:visto})}</div>`};
 return`<div class="felt brisc tavolo3 n${s.n}"><div class="br-t" id="trick"><div class="br-m">${deckH(s.deck.length,s.deck.length?`<div class="trumpc" title="Briscola" style="--rz:90deg">${icardH(s.trump,{attrs:`data-mc="${s.trump}"`})}</div>`:'')}</div>${s.names.map((_,p)=>posto(p)).join('')}${oggettoH('monete')}${oggettoH('candela')}</div></div>`}
function briscolaH(){const s=Mz.s(),v=viewer(),cover=needCover(),mine=myTurn(),tr=s.trick,w=ui.view?ui.view.w??-1:-1,ts=IT.P(s.trump).s,coppie=s.n===4,io=v>=0?v:local()[0]??0;
 const palio=IT.BRIS.pts(tr.map(x=>x.c)),sel=mine?ui.sel[0]:null,felt=brisTavoloH(s,io,w);
 const seme=`<svg class="isv i${ts}" viewBox="0 0 24 24">${ISU[ts]}</svg>`,fatti=[`Briscola <b>${IT.SN[ts]}</b> ${seme}`,`Mazzo <b>${s.deck.length}</b>`];if(coppie)fatti.push(`In coppia con <b>${esc(s.names[(io+2)%4])}</b>`);
 /* anteprima: con la carta scelta chi sarebbe in testa, e che cosa si prende se sono l'ultimo a giocare */
 let testo='';if(sel){const q=[...s.trick,{p:s.cur,c:sel}],chi=IT.BRIS.winner(s,q),mio=coppie?chi%2===s.cur%2:chi===s.cur,tot=IT.BRIS.pts(q.map(x=>x.c)),fine=q.length===s.n;
  testo=fine?`${chi===s.cur?'Prendi':'Prende '+esc(s.names[chi])}${mio&&chi!==s.cur?' per la coppia':''}: <b>${tot}</b> ${tot===1?'punto':'punti'}`:chi===s.cur?(s.trick.length?'Passi in testa':'Apri la mano'):`Resta in testa ${esc(s.names[chi])}`}
 const cosa=tr.length&&w<0?`In tavola <b>${palio}</b> ${palio===1?'punto':'punti'}`:mine?'Apri la mano':'';
 return HUD.html({titolo:GN('briscola'),fatti,posti:HUD.posti(s,i=>({sotto:carteTxt(s.hands[i].length),ris:[['coppa',preseTxt(s.taken[i].length/s.n).replace(' ','&nbsp;'),'Prese fatte']],c:coppie?SQT[i%2]:null,t:coppie?i%2:null})),tavolo:felt,
  stato:HUD.stato(s,'Tocca una carta e premi Gioca, toccala due volte o trascinala sul tavolo. Tocca un mazzetto per rivedere l’ultima presa.',cosa),
  azioni:mine?confermaH({testo:testo||'&nbsp;',si:['play','',sel?'Gioca '+esc(IT.fmt(sel)):'Scegli una carta'],no:sel?['annulla']:null,spento:!sel}):'',
  mano:cover?coverH(s.cur):v>=0?fanH(s.hands[v],icardH,{mine}):'',fine:(Foglio.v()&&s.last?ultimaPresaH(s):'')+(ui.view&&ui.view.conta?`<div class="modal"><div class="box">${Conta.html(ui.view.conta)}</div></div>`:'')+endH()})}
/* fine partita: le carte che valgono, seme di valore per seme di valore, coi punti che salgono */
function brisContaH(s){const T=s.n===4?2:s.n,g=t=>s.taken.filter((_,p)=>p%T===t).flat(),V=[['1','Assi',11],['3','Tre',10],['R','Re',4],['C','Cavalli',3],['F','Fanti',2]];
 return{chiave:s.gid+':fine',titolo:'Si contano i punti',teste:Array.from({length:T},(_,t)=>esc(IT.teamName(s,t))),righe:V.map(([r,l,p])=>{const q=Array.from({length:T},(_,t)=>g(t).filter(c=>IT.P(c).r===r));return{l:`${l} <i>×${p}</i>`,v:q.map(x=>`<span class="cmini">${x.map(c=>icardH(c)).join('')}</span>`),n:q.map(x=>x.length*p)}})}}
function ultimaPresaH(s){const l=s.last;return Foglio.html('Ultima presa',`<div class="zcarte">${l.trick.map(x=>`<figure class="${x.p===l.w?'win':''}">${icardH(x.c)}<figcaption>${esc(s.names[x.p])}</figcaption></figure>`).join('')}</div><p class="ztxt">Prende <b>${esc(s.names[l.w])}</b>: ${l.pts} ${l.pts===1?'punto':'punti'}</p>`)}
function brisClick(a,v){if(Foglio.click(a,v))return;if(a==='sel'){if(!myTurn())return;if(ui.sel[0]===v){return dispatch({t:'play',c:v})}ui.sel=[v];Snd.play('sel');return render()}
 if(a==='play'&&ui.sel[0])return dispatch({t:'play',c:ui.sel[0]})}
TIRA.briscola={da:'#hand [data-a=sel]',carte:v=>[v],mete:()=>[...document.querySelectorAll('.felt.brisc')],posa:(_,l)=>dispatch({t:'play',c:l[0]})};
CARTE3.briscola={passo:ev=>ev.some(e=>e.t==='draw')?90:55,
 da:(k,e,ev)=>{const pl=ev.find(x=>x.t==='play');if(pl&&pl.c.includes(k))return Mz.uscita||'#av'+pl.p;return ev.some(x=>x.t==='draw')?k===G.trump?'.trumpc':'#deck':null},
 retro:(k,ev)=>k!==G.trump||ev.some(x=>x.t==='play'),dorsi:()=>1,a:(k,o,ev)=>{const t=ev.find(x=>x.t==='trick');return t?'#pr'+t.w:null},
 apri:s=>Mz.lungo(async()=>{await Mz.mescola();await Mz.distribuisci({n:3,mia:viewer(),posti:i=>`#dm${i}`,vela:'.dor3,.trumpc',max:3})})};
const BRFX={async pre(prev,ns,own){const pl=ns.ev.find(e=>e.t==='play'),tr=ns.ev.find(e=>e.t==='trick');if(!pl)return{};Snd.play('whoosh');Mz.uscita=uscita(pl.p);
  /* prima la carta arriva in tavola: niente presa, niente pesca */
  ui.view={w:-1,s:tr?{...prev,log:ns.log,trick:ns.last.trick,hands:prev.hands.map((h,i)=>i===pl.p?h.filter(c=>c!==pl.c[0]):h),cur:-1}:ns};Mz.ev=[pl];render.ora();return{}},
 async run(prev,ns){const pl=ns.ev.filter(e=>e.t==='play'),tr=ns.ev.find(e=>e.t==='trick');Mz.ev=null;if(!tr){await Mz.fase(null,pl);return endFx(ns)}
  const s1=ui.view&&ui.view.s||ns;await Mz.ferme();ui.view={w:tr.w,s:s1};render.ora();Snd.play(tr.pts>=10?'impact':'pick');const wc=ctr(primoQ('.br-p.win .card','#trick'));if(tr.pts)burst(wc.x,wc.y,['#ffd34d','#fff'],tr.pts>=10?46:16,{v:tr.pts>=10?7:3,sq:true});if(tr.pts>=10)Snd.play('kill');await Mz.att(420);
  /* la presa si raccoglie, si copre e va nel mazzetto di chi l'ha fatta */
  Snd.play('whoosh');await Mz.fase({w:-1,s:{...s1,trick:[],taken:ns.taken}},[tr]);Mz.batti(`#pr${tr.w} .mzs`);flt('#pr'+tr.w,tr.pts?'+'+tr.pts:'0','gold');
  if(ns.over&&!ui.tv&&Mz.vivo())await Mz.lungo(async()=>{ui.view={s:{...ns,over:null,cur:-1},w:-1,conta:brisContaH(ns)};render.ora();await Mz.att(4200)});
  await Mz.fase(null,ns.ev.filter(e=>e.t==='draw'));endFx(ns)}};
/* ================= SCOPA =================
   Il tavolo prende tutto lo spazio; mazzo e mazzetti delle prese stanno in una striscia (telefono) o ai lati (computer).
   Carta scelta: si illumina che cosa può prendere. Una sola presa: basta un secondo tocco; più prese: una scelta per ognuna, già pronta da toccare. */
const scOpz=(s,c)=>{const vale=o=>(o.length===s.table.length?100:0)+o.length*2+(o.includes('7D')?9:0)+o.filter(x=>IT.P(x).s==='D').length;return IT.SCOPA.options(s.table,c).sort((a,b)=>vale(b)-vale(a))};
const scTxt=n=>n?` · <b>${n}</b>&nbsp;${n>1?'scope':'scopa'}`:'';
/* il tavolo della Scopa. o: {c: carta scelta, canT: carte che può prendere, presa: {c, take} la carta giocata tocca ciò che prende} */
function scopaTavoloH(s,io,o={}){const T=s.teams,coppie=s.n===4,{c,canT=new Set(),presa,tv}=o,mz=t=>mazzettoH({id:'pr'+t,n:s.taken[t].length,nome:IT.teamName(s,t),testo:carteTxt(s.taken[t].length)+scTxt(s.scope[t]),t:coppie?t:null,scope:s.sc?s.sc[t]:[],v:s.last&&!tv&&s.last.p%T===t?'presa':''});
 const altri=Array.from({length:s.n-(tv?0:1)},(_,k)=>(io+k+(tv?0:1))%s.n),tocca=presa?new Set(presa.take):null,N=Math.max(stretto.matches?3:4,s.table.length);
 return`<div class="felt scopa tavolo3"><div class="sc-su"><div class="deckbox">${deckH(s.deck.length)}</div><div class="sc-altri n${altri.length}">${altri.map(p=>`<div class="sc-p${p===s.cur&&!s.over?' act':''}${coppie?' t'+p%2:''}">${dorsiH(p,s.hands[p].length)}${targaH(s,p,{act:p===s.cur&&!s.over,tv,c:TVT.pc(coppie?p%2:p)})}</div>`).join('')}</div><div class="sc-mz">${s.scope.map((_,t)=>t).filter(t=>t!==io%T).map(mz).join('')}</div></div>`
  +`<div class="table" id="table" data-misura="pezzi:${N}:1.42:14:${Math.round(innerHeight*.2)}">${s.table.map(x=>`<div class="tslot ${ui.tsel.includes(x)?'tsel':''} ${canT.has(x)?'can':''} ${c&&!canT.has(x)?'no':''}${tocca&&tocca.has(x)?' presa':''}" style="--rz:${Mz.storta(x,4)}deg">${icardH(x,{attrs:`${tv?'':'data-a="tsel" '}data-v="${x}"${tv?'':' tabindex="0" role="button"'}`})}${presa&&presa.take[0]===x?`<span class="sc-sopra" style="--rz:${Mz.storta(presa.c,9)}deg">${icardH(presa.c,{attrs:`data-v="${presa.c}"`})}</span>`:''}</div>`).join('')||'<span class="muted">Tavolo vuoto</span>'}</div>`
  +`<div class="sc-giu">${oggettoH('boccale')}${oggettoH('ciotola')}${mz(io%T)}</div></div>`}
function scopaH(){const s=Mz.s(),v=viewer(),cover=needCover(),mine=myTurn()&&s.phase==='play',c=mine?ui.sel[0]:null,opts=c?scOpz(s,c):[],canT=new Set(opts.flat()),coppie=s.n===4,io=v>=0?v:local()[0]??0,T=s.teams;
 const table=scopaTavoloH(s,io,{c,canT,presa:ui.view&&ui.view.presa});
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
/* le voci della mano, una alla volta; il totale sale sotto */
const scContaO=s=>{const r=s.res;return{chiave:s.gid+':'+s.round,titolo:'Fine della mano '+s.round,teste:s.scores.map((_,t)=>esc(IT.teamName(s,t))),righe:r.rows.map(x=>({l:x.label,v:x.vals.map((v,t)=>`${v}${x.w===t?ic('spunta',14):''}`),n:x.vals.map((v,t)=>x.label==='Scope'?v:x.w===t?1:0),w:x.w})),dopo:s.scores}};
function summaryScopa(s){return`<div class="modal"><div class="box">${Conta.html(scContaO(s))}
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
CARTE3.scopa={passo:ev=>ev.some(e=>e.t==='deal')?60:50,retro:()=>1,dorsi:(k,ev)=>1,
 da:(k,e,ev)=>{const pl=ev.find(x=>x.t==='play');if(pl&&pl.c.includes(k))return Mz.uscita||'#av'+pl.p;return ev.some(x=>x.t==='deal')?'#deck':null},
 a:(k,o,ev)=>{const t=ev.find(x=>x.t==='prende'||x.t==='sweep');return t?'#pr'+t.w:null},
 apri:s=>Mz.lungo(()=>scDai(s))};
/* nuova mano: si mescola, tre carte a testa, poi quattro scoperte in tavola */
async function scDai(s){await Mz.mescola();const tav=[...document.querySelectorAll('#table .tslot>.card')],D=Mz.dove('#deck');
 await Mz.distribuisci({n:3,mia:viewer(),posti:i=>`#dm${i}`,vela:'.dor3,#table .card',altro:t=>tav.map((e,i)=>({n:e,a:Mz.rett(e),giro:1,rz:Mz.giro(e),att:t+60+i*90}))})}
const SCFX={async pre(prev,ns,own){const pl=ns.ev.find(e=>e.t==='play');if(!pl){return{}}Snd.play('whoosh');Mz.uscita=uscita(pl.p);const T=ns.teams,hands=prev.hands.map((h,i)=>i===pl.p?h.filter(c=>c!==pl.c[0]):h),base={...prev,log:ns.log,hands,cur:-1};
  ui.view=pl.take.length?{s:base,presa:{c:pl.c[0],take:pl.take}}:{s:{...base,table:[...prev.table,...pl.c]}};Mz.ev=[pl];render.ora();return{base,pl}},
 async run(prev,ns,own,cx){Mz.ev=null;const pl=cx.pl,E=t=>ns.ev.find(e=>e.t===t);
  if(!pl){if(E('deal')){ui.view=null;render.ora();await Mz.lungo(()=>scDai(ns))}return endFx(ns)}
  await Mz.ferme();const T=ns.teams,w=pl.p%T,sco=E('scopa'),sw=E('sweep'),fine=E('round');let s1=ui.view&&ui.view.s||ns;
  if(pl.take.length){Snd.play('impact');await Mz.att(340);/* la carta giocata e quelle prese vanno insieme nel mazzetto; quella della scopa resta di traverso */
   const tolte=new Set(pl.take),dopo=prev.taken.map((x,t)=>t===w?[...x,...pl.take,...pl.c]:x);s1={...cx.base,table:prev.table.filter(c=>!tolte.has(c)),taken:dopo,sc:ns.sc,scope:ns.scope,last:ns.last};Snd.play('whoosh');await Mz.fase({s:s1},[{t:'prende',w}]);Mz.batti(`#pr${w} .mzs`);flt('#pr'+w,'+'+(pl.take.length+1),'gold')}
  if(sco){const c=ctr('#table');banner('SCOPA!',ns.names[sco.p]);burst(c.x,c.y,['#fff','#ffd34d','#5be08a'],70,{v:8,sq:true});Snd.play('kill');await Mz.att(800)}
  if(sw){say('Le carte rimaste vanno a '+IT.teamName(ns,sw.w),1800);await Mz.att(300);await Mz.fase({s:{...s1,table:[],taken:ns.taken}},[sw]);Mz.batti(`#pr${sw.w} .mzs`)}
  if(E('deal')&&s1!==ns){Snd.play('shuffle');await Mz.fase(null,[E('deal')])}else await Mz.fase(null,null);
  if(fine){Snd.play('redeem');Conta.k=null}endFx(ns)}};
function endFx(ns){if(ns.over){if(ns.over.win!=null){Snd.play('win');confetti()}else Snd.play('turn')}}
/* ================= REGISTRI ================= */
const VIEW={rlegacy:rlegacyH,fantasma:fantasmaH,zucca:zuccaH,quiz:quizH,spie:spieH,trono:thH,uno:unoH,pets:petsH,catan:catanH,coloniduello:cduH,kittens:kittH,perudo:peruH,regicide:()=>regicideH(),regix:()=>regicideH(),briscola:briscolaH,scopa:scopaH,burraco:burracoH,gang:gangH,saboteur:sabotH,azul:azulH,island:islandH,machiavelli:machH,mind:mindH,mindx:mindH,harvest:harvH,scoundrel:scoundH,valle:valleH,accordi:accordiH,forgia:forgiaH,discesa:discesaH};
const FX={rlegacy:RLFX,fantasma:FAFX,zucca:ZUFX,quiz:QZFX,spie:SPFX,trono:THFX,uno:UNFX,pets:PTFX,catan:CAFX,coloniduello:CDFX,kittens:KIFX,perudo:PEFX,regicide:{pre:regPre,run:(p,n,o)=>runFx(n.ev,o)},regix:{pre:regPre,run:(p,n,o)=>runFx(n.ev,o)},briscola:BRFX,scopa:SCFX,burraco:BUFX,gang:GAFX,saboteur:SBFX,azul:AZFX,island:ISFX,machiavelli:MAFX,mind:MIFX,mindx:MIFX,harvest:HVFX,scoundrel:SCFXX,valle:VLFX,accordi:ACFX,forgia:FGFX,discesa:DIFX};
function gameClick(a,v){({rlegacy:rlClick,fantasma:fantasmaClick,zucca:zuccaClick,quiz:quizClick,spie:spieClick,perudo:peruClick,kittens:kittClick,catan:catanClick,coloniduello:cduClick,pets:petsClick,uno:unoClick,trono:thClick,regicide:regClick,regix:regClick,briscola:brisClick,scopa:scopaClick,burraco:burClick,gang:gangClick,saboteur:sabClick,azul:azClick,island:islClick,machiavelli:machClick,mind:mindClick,mindx:mindClick,harvest:harvClick,scoundrel:sclClick,valle:valClick,accordi:accordiClick,forgia:forgiaClick,discesa:discClick})[G.g]?.(a,v)}
