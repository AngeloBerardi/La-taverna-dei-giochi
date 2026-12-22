/* ================= LA FORGIA DEI DADI =================
   HUD comune (HUD.html, 22ga-hud.js). Tavolo: la Forgia (10 templi) circondata dalle cinque isole con le pile di carte impresa; sotto, la plancia
   del giocatore con i tracciati, i due dadi aperti e le imprese compiute. Sulle carte solo icona, costo e gloria: il testo è nel riquadro dei
   comandi quando si tocca (e nella lente comune). A colori ciò che ci si può permettere, attenuato il resto.
   Flusso: tempio → faccia del dado (o si trascina la faccia sul dado) → «Forgia»; carta impresa → «Compi»; rinforzo posseduto → «Usa».
   Il tiro: FGFX mostra i dadi di tutti (cubi 3D in CSS) sopra il tavolo; finché non si fermano i posti e i tracciati restano ai valori di prima.
   Stato: ui.fgv (plancia guardata), fgp (tempio), fgt (faccia da sostituire), fgf (carta), fgo (impresa posseduta), fgx (chiede conferma per passare). */
const FPC=['#e0573f','#4a90d9','#e5b53a','#9d6be0'];
const FGI={
 o:'<circle cx="10" cy="10" r="8.2" fill="#e3b23c" stroke="#7a560c" stroke-width="1.4"/><circle cx="10" cy="10" r="5" fill="none" stroke="#fbe49a" stroke-width="1.3"/><path d="M6.4 6.4a5 5 0 0 1 4-1.6" fill="none" stroke="#fff6c8" stroke-width="1.2" stroke-linecap="round"/>',
 s:'<circle cx="10" cy="10" r="4.2" fill="#ee6a36" stroke="#7d2210" stroke-width="1.3"/><path d="M10 1.2v3M10 15.8v3M1.2 10h3M15.8 10h3M3.8 3.8l2.1 2.1M14.1 14.1l2.1 2.1M16.2 3.8l-2.1 2.1M5.9 14.1l-2.1 2.1" stroke="#c8381a" stroke-width="1.7" stroke-linecap="round"/>',
 l:'<path d="M14.6 2.4A8 8 0 1 0 17.6 14 6.6 6.6 0 0 1 14.6 2.4z" fill="#5a98e8" stroke="#1d3f7e" stroke-width="1.3" stroke-linejoin="round"/><path d="M7 5.6a6 6 0 0 0-1.6 6" fill="none" stroke="#bfe0ff" stroke-width="1.2" stroke-linecap="round"/>',
 g:'<path d="M10 1.8l2.3 5.2 5.6.5-4.2 3.7 1.3 5.5L10 13.9 5 16.7l1.3-5.5L2.1 7.5l5.6-.5z" fill="#cfb2f4" stroke="#5b3a8a" stroke-width="1.3" stroke-linejoin="round"/>'};
const fgIco=k=>`<svg class="fg-i k${k}" viewBox="0 0 20 20" width="1em" height="1em" aria-hidden="true">${FGI[k]}</svg>`;
const fgVal=(k,n)=>`<span class="fg-g">${fgIco(k)}<b>${n}</b></span>`;
/* illustrazioni delle quindici imprese: piatte, contorno scuro, disegnate per questo gioco */
const FGA={
 corno:'<path d="M7 15c1 15 13 24 31 20l3-7c-13 1-20-4-22-15z" fill="#e8d3a2"/><ellipse cx="13" cy="14" rx="6.4" ry="3.4" fill="#7a4a24"/><path d="M22 31l4-6M30 34l2-6" fill="none"/><path d="M4 7c4-3 6 1 10-2s6 1 9-1" stroke="#dff2f4" stroke-width="2.6" fill="none"/>',
 sirena:'<path d="M24 42c-9-7-9-18 0-26 9 8 9 19 0 26z" fill="#3fae9c"/><path d="M24 17C18 12 12 11 6 13c4 7 10 9 18 6 8 3 14 1 18-6-6-2-12-1-18 4z" fill="#6fd6c2"/><path d="M19 27q5 4 10 0M19 33q5 4 10 0" fill="none"/><path d="M4 42q5-5 10 0t10 0 10 0 10 0" stroke="#bfe6f7" stroke-width="2.6" fill="none"/>',
 abisso:'<path d="M3 24C12 9 36 9 45 24 36 39 12 39 3 24z" fill="#e6f0ea"/><circle cx="24" cy="24" r="10" fill="#2f6ea8"/><ellipse cx="24" cy="24" rx="3" ry="8" fill="#0d1626"/><circle cx="28" cy="19" r="2" fill="#fff" stroke="none"/><path d="M8 11l4 4M24 6v5M40 11l-4 4" fill="none"/>',
 conchiglia:'<path d="M24 41 6 22C8 11 16 6 24 6s16 5 18 16z" fill="#e2604a"/><path d="M24 40 13 11M24 40V7M24 40l11-29" fill="none"/><path d="M18 38h12l-2 5h-8z" fill="#f0a48c"/>',
 fiamma:'<path d="M17 44l3-20h8l3 20z" fill="#e9dcc0"/><path d="M18.6 34h10.8M17.7 39h12.6" stroke="#c8402c" stroke-width="3" fill="none"/><path d="M17 24h14v-3H17z" fill="#7a4a24"/><path d="M24 3c6 6 7 9 5 13-1 3-9 3-10 0-2-4 4-6 5-13z" fill="#ffb02e"/><path d="M24 11c2 3 2 5 0 7-2-2-2-4 0-7z" fill="#fff2b0" stroke="none"/><path d="M12 10 5 7M12 16l-8 2M36 10l7-3M36 16l8 2" stroke="#ffe27a" fill="none"/>',
 raggi:'<path d="M24 3v7M10 8l4 6M38 8l-4 6M3 19l7 3M45 19l-7 3" stroke="#ff9d2e" stroke-width="3" fill="none"/><path d="M8 38 6 20l10 8 8-13 8 13 10-8-2 18z" fill="#f2c23c"/><path d="M8 38h32v5H8z" fill="#d1922a"/><circle cx="24" cy="32" r="3" fill="#e2503a"/>',
 gigante:'<path d="M3 42 10 24l7-5 5-9 9 2 5 10 6 5 3 15z" fill="#8e9a86"/><path d="M14 28q4 3 8 0M27 28q4 3 8 0" fill="none"/><path d="M22 29l-1 6h6" fill="none"/><path d="M19 39q6 2 11 0" fill="none"/><path d="M10 24l7-5 5-9 9 2 5 10-8-3-7 3z" fill="#5f9a4c"/><path d="M37 5h6l-6 6h6" fill="none" stroke="#fff6dc" stroke-width="2.4"/>',
 colosso:'<path d="M11 42V22C11 11 17 7 24 7s13 4 13 15v20h-9V29l3-5h-5l-2 4-2-4h-5l3 5v13z" fill="#c98a3c"/><path d="M8 13C12 1 36 1 40 13L36 14C32 7 16 7 12 14z" fill="#c23a2c"/><path d="M14 38h4M30 38h4" fill="none"/>',
 serpente:'<path d="M14 44c-4-10 14-11 10-20" stroke-width="9" fill="none"/><path d="M34 44c4-9-12-11-9-20" stroke-width="9" fill="none"/><path d="M24 44V20" stroke-width="9" fill="none"/><path d="M14 44c-4-10 14-11 10-20M34 44c4-9-12-11-9-20M24 44V20" stroke="#4f9a4a" stroke-width="5.6" fill="none"/><path d="M24 21c-7-1-7-11 0-16 7 5 7 15 0 16zM12 26C4 25 3 17 8 12c7 3 9 11 4 14zM36 26c8-1 9-9 4-14-7 3-9 11-4 14z" fill="#6cc05c"/><g fill="#ffe27a" stroke="none"><circle cx="22" cy="13" r="1.6"/><circle cx="26.4" cy="13" r="1.6"/><circle cx="9.6" cy="19" r="1.6"/><circle cx="38.4" cy="19" r="1.6"/></g>',
 banco:'<path d="M8 20h4v22H8zM36 20h4v22h-4z" fill="#8a5a2c"/><path d="M6 30h36v7H6z" fill="#b07a3e"/><path d="M4 20 9 7h30l5 13z" fill="#f3e6c4"/><path d="M9 7h6l-3 13H4zM21 7h6l1 13h-8zM33 7h6l5 13h-8z" fill="#d1503a"/><circle cx="16" cy="27" r="3.4" fill="#e3b23c"/><circle cx="24" cy="27" r="3.4" fill="#7fb24a"/><circle cx="32" cy="27" r="3.4" fill="#9d6be0"/>',
 oracolo:'<path d="M7 28h34c0 8-7 12-17 12S7 36 7 28z" fill="#c9c2b0"/><ellipse cx="24" cy="28" rx="17" ry="5" fill="#4a9ad4"/><path d="M24 28c-1-9-9-12-12-6M24 28c1-9 9-12 12-6M24 27V14" stroke="#bfe6f7" stroke-width="2.8" fill="none"/><path d="M18 40h12v4H18z" fill="#9a927e"/><circle cx="24" cy="9" r="4.5" fill="#ffe27a"/>',
 festa:'<path d="M9 9h16c1 12-3 17-8 17S8 21 9 9z" fill="#d9a23a"/><path d="M10 14h14c0 6-2 9-7 9s-7-3-7-9z" fill="#8a2a4a" stroke="none"/><path d="M15 26h4v9h-4zM10 35h14v5H10z" fill="#b57e26"/><path d="M36 43C36 30 35 22 33 12" fill="none"/><path d="M33 12c-5-1-5-6-2-9 4 2 5 6 2 9zM34 21c-5 0-6-4-5-8 5 1 7 4 5 8zM35 21c5-1 6-5 4-9-4 2-6 5-4 9zM35 30c-5 0-6-4-5-8 5 1 7 4 5 8zM36 30c5-1 6-5 4-9-4 2-6 5-4 9z" fill="#f2c84a"/>',
 maglio:'<path d="m17 23 6-6 21 21-6 6z" fill="#9a6432"/><path d="M4 18 19 3l12 12-15 15z" fill="#9aa3ad"/><path d="m4 18 4-4 12 12-4 4z" fill="#6c7580"/><path d="M36 5l1 5M44 9l-5 3M43 18l-5-1" stroke="#ffb02e" stroke-width="2.6" fill="none"/>',
 incudine:'<path d="M3 17h10v-3h31v6c-9 0-13 4-13 9h5v9H14v-9h5c0-6-9-5-16-12z" fill="#69727d"/><path d="M13 14h31v4H13z" fill="#a8b2bd"/><path d="M11 38h28v5H11z" fill="#7a4a24"/><path d="M24 10V4M16 9l-3-4M32 9l3-4" stroke="#ffb02e" stroke-width="2.6" fill="none"/>',
 forziere:'<path d="M5 23C5 12 11 8 17 8h14c6 0 12 4 12 15z" fill="#a4682e"/><path d="M5 23h38v18H5z" fill="#86511f"/><path d="M8 23c2-6 7-6 9-2 2-5 7-5 9-1 3-4 8-3 9 0 2-1 4 0 5 3z" fill="#f2c23c"/><path d="M13 24v17M35 24v17" stroke="#d9b04a" stroke-width="3.4" fill="none"/><path d="M20 24h8v8h-8z" fill="#f0d27a"/><circle cx="24" cy="28" r="1.5" fill="#2b1c0e"/>'};
const fgArt=id=>`<svg class="fg-art" viewBox="0 0 48 48" aria-hidden="true"><g stroke="#2b1c0e" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">${FGA[id]}</g></svg>`;
/* le cinque isole: [prato, bordo del prato, roccia, roccia in ombra] */
const FGT=[['#8fb7b0','#5f8f8c','#6d7f8c','#4a5a68'],['#f0d48a','#d3a95a','#c98d5a','#97603a'],['#a9c46a','#7a9a45','#a59880','#756a56'],['#6fb35a','#468a3e','#8a6a48','#5f4630'],['#c9805a','#96502f','#6a4a4a','#432c33']];
const fgRoccia=i=>{const[a,b,c,d]=FGT[i];return`<svg class="fg-rocca" viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true"><path d="M6 24 194 24 182 50 164 58 150 82 128 74 104 98 84 78 58 88 44 60 20 52z" fill="${c}"/><path d="M104 98 128 74 150 82 164 58 182 50 194 24 120 24 112 60z" fill="${d}"/><path d="M58 88 70 54 84 78M20 52 40 38 44 60" fill="${d}" opacity=".55"/><path d="M2 22C10 8 60 3 100 3s90 5 98 19c-6 12-20 6-30 12s-18-3-30 1-20 7-34 1-22 5-36 0-20 4-32-2S8 34 2 22z" fill="${b}"/><path d="M2 20C10 7 60 2 100 2s90 5 98 18c-20 9-60 10-98 10S22 29 2 20z" fill="${a}"/></svg>`};
const fgEroe=(p,x='')=>`<svg class="fg-eroe" viewBox="0 0 24 28" aria-hidden="true" ${x}><path d="M12 2a5 5 0 0 1 3.6 8.4c4 1.6 6.4 5 6.4 9.6H2c0-4.6 2.4-8 6.4-9.6A5 5 0 0 1 12 2zM3 21h18v5H3z" fill="${FPC[p]}" stroke="#1a120a" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
/* una faccia: icone e numeri; die 0 chiaro, 1 scuro, 2 pietra del tempio */
function fgFace(id,o){o=o||{};const f=FORG.FACES[id],die=o.die==null?2:o.die,l=FORG.RES.filter(k=>f[k]);
 return`<span class="fg-face d${die}${l.length>1?' duo':''} ${o.cls||''}">${f.x?`<span class="fg-x">×${f.x}</span>`:l.map(k=>fgVal(k,f[k])).join('')}</span>`}
function fgLastGot(s,p){const a={};((s.last||[])[p]||[]).forEach(r=>{for(const k in r.got)a[k]=(a[k]||0)+r.got[k]});return a}
const fgGuad=g=>FORG.RES.filter(k=>g&&g[k]).map(k=>fgVal(k,'+'+g[k])).join('')||'<span class="fg-zero">niente</span>';
const fgCosto=c=>(c.s?fgVal('s',c.s):'')+(c.l?fgVal('l',c.l):'');
/* le risorse da mostrare: finché i dadi rotolano, quelle di prima del tiro (FGFX.pre) */
const fgMasc=(s,i)=>ui.anim&&ui.fgmos&&ui.fgmos.evn===s.evn?ui.fgmos.p[i]:null;
const fgRis=(s,i)=>fgMasc(s,i)||s.pl[i];
const fgTot=(s,i)=>s.over?s.over.scores[i]:FORG.score(s,i).tot-s.pl[i].g+fgRis(s,i).g;
/* ---- tavolo: templi e isole ---- */
function fgPoolH(s,pl,i,st){const ok=st.own&&!FORG.canBuy(s,i),col=st.own?ok:pl.n>0&&st.r.o>=pl.c,n0=s.n===2?2:4;
 return`<button class="fg-pool ${ok?'ok':'off'} ${col?'':'spento'} ${ui.fgp===i?'sel':''} ${pl.n<=0?'empty':''}" data-a="fgpool" data-v="${i}" ${ok&&ui.fgp==null&&ui.fgf==null&&i<10?`data-k="${(i+1)%10}"`:''} aria-label="${esc(FORG.faceTxt(pl.f))} · costa ${pl.c} oro · ${pl.n?'ne restano '+pl.n:'finita'}">
 <span class="fg-cost">${fgVal('o',pl.c)}</span>${fgFace(pl.f)}<span class="fg-stock" aria-hidden="true">${Array.from({length:n0},(_,k)=>`<i class="${k<pl.n?'on':''}"></i>`).join('')}</span></button>`}
function fgFeatH(s,sk,i,st){const f=FORG.FE[sk.id],libero=!st.own||s.acts<s.max,paga=sk.left>0&&FORG.canPay(st.r,{s:f.c.s,l:f.c.l}),ok=st.own&&libero&&paga;
 return`<button class="fg-feat k${f.k} p${Math.min(4,sk.left)} ${ok?'ok':'off'} ${libero&&paga?'':'spento'} ${ui.fgf===i?'sel':''} ${sk.left<=0?'empty':''}" data-a="fgfeat" data-v="${i}" aria-label="${esc(f.nm)} · costa ${esc(FORG.costTxt(f.c))} · vale ${f.pt} punti · ${esc(FORG.featTxt(f))} · ${sk.left?'ne restano '+sk.left:'pila finita'}">
 <span class="fg-pt">${fgIco('g')}<b>${f.pt}</b></span>${fgArt(sk.id)}<span class="fg-cs">${fgCosto(f.c)}</span></button>`}
function fgIsleH(s,ii,st){const occ=s.pl.findIndex(r=>r.isle===ii);
 return`<div class="fg-isle i${ii}">${fgRoccia(ii)}<div class="fg-port ${occ>=0?'on':''}" data-m="ap${ii}" aria-label="${esc(FORG.ISLES[ii])}: ${occ>=0?'c’è l’eroe di '+esc(s.names[occ]):'approdo libero'}"><i>${occ>=0?fgEroe(occ):''}</i><small>${esc(FORG.ISLES[ii]).replace(/ (.*)/,'<span> $1</span>')}</small></div>
 <div class="fg-stks">${s.stk.map((sk,i)=>FORG.FE[sk.id].i===ii?fgFeatH(s,sk,i,st):'').join('')}</div></div>`}
function fgTableH(s,st){const tab=ui.fgtab==='isle'?'isle':'forge',tb=(k,l)=>`<button class="fg-tab ${tab===k?'on':''}" data-a="fgtab" data-v="${k}">${l}</button>`;
 return`<div class="fg-table"><div class="fg-mondo" data-tab="${tab}"><div class="fg-tabs">${tb('forge','La Forgia')}${tb('isle','Le Isole')}</div>
 <section class="fg-forge" aria-label="La Forgia"><div class="fg-pools">${s.pool.map((pl,i)=>fgPoolH(s,pl,i,st)).join('')}</div></section>${FORG.ISLES.map((_,ii)=>fgIsleH(s,ii,st)).join('')}</div></div>`}
/* ---- plancia: tracciati, due dadi aperti, imprese compiute ---- */
function fgDieH(s,r,d,view,st){const rec=fgMasc(s,view)?[]:((s.last||[])[view]||[]),hit=i=>rec.some(x=>x.d[d]===i&&x.f[d]===r.dice[d][i]),tgt=st.own&&ui.fgp!=null&&!FORG.canBuy(s,ui.fgp)&&view===s.cur;
 const cell=i=>{const sel=ui.fgt&&ui.fgt.d===d&&ui.fgt.f===i,nuova=(s.ev||[]).some(e=>e.t==='forge'&&e.p===view&&e.d===d&&e.f===i),c=`fg-cell c${i} ${hit(i)?'rolled':''} ${nuova?'nuova':''} ${sel?'sel':''}`,
   face=fgFace(sel&&tgt?s.pool[ui.fgp].f:r.dice[d][i],{die:d}),nome=esc(FORG.faceTxt(r.dice[d][i]));
  if(view!==s.cur)return`<span class="${c}" aria-label="${nome}">${face}</span>`;
  const k=tgt&&!ui.fgt?st.tasti():0;
  return`<button class="${c} ${tgt?'tgt':'off'}" data-a="fgslot" data-v="${d}:${i}" ${k&&k<=10?`data-k="${k%10}"`:''} aria-label="${tgt?'Sostituisci ':''}${nome}">${face}</button>`};
 return`<div class="fg-die d${d}" aria-label="${FORG.DADI[d]}">${[0,1,2,3,4,5].map(cell).join('')}</div>`}
/* le imprese di un giocatore, una casella per tipo; idx = le copie ancora da usare in questo turno */
function fgMie(s,p){const m=new Map();s.hands[p].forEach((id,i)=>{const x=m.get(id)||{id,n:0,idx:[]};x.n++;if(p===s.cur&&!s.used.includes(i))x.idx.push(i);m.set(id,x)});return[...m.values()]}
function fgRinNo(s,x){const f=FORG.FE[x.id];return s.acts?'Si usa prima dell’azione':!x.idx.length?'Già usata in questo turno':f.e.pay&&!FORG.canPay(s.pl[s.cur],f.e.pay)?'Servono '+FORG.payTxt(f.e.pay):''}
function fgBoardH(s,view,st,casa){const r=s.pl[view],v=fgRis(s,view),got=fgLastGot(s,view),mie=fgMie(s,view);
 const meter=k=>{const m=FORG.CAP[k];return`<span class="fg-m k${k}" aria-label="${FORG.RN[k]} ${v[k]}${m?' su '+m:''}">${fgIco(k)}<b>${v[k]}</b>${m?`<small>/${m}</small><span class="fg-trk" aria-hidden="true">${Array.from({length:m},(_,i)=>`<i class="${i<v[k]?'on':''}"></i>`).join('')}</span>`:''}</span>`};
 const own=mie.map(x=>{const f=FORG.FE[x.id],ok=st.own&&view===s.cur&&f.k==='r'&&!fgRinNo(s,x);
  return`<button class="fg-own k${f.k} ${ok?'ok':'off'} ${ui.fgo===x.id?'sel':''}" data-a="fgown" data-v="${x.id}" data-lente aria-label="${esc(f.nm)} · ${f.pt} punti · ${esc(FORG.featTxt(f))}">${fgArt(x.id)}${x.n>1?`<b>×${x.n}</b>`:''}</button>`}).join('');
 return`<div class="fg-board" data-p="${view}" style="--pc:${FPC[view]}"><div class="fg-bh"><b>${view===casa&&local().length===1?'I tuoi dadi':'Dadi di '+esc(s.names[view])}</b><span class="fg-got">${fgMasc(s,view)?'':`Ultimo tiro ${fgGuad(got)}`}</span>${view!==casa?`<button class="fg-casa" data-a="fgview" data-v="${casa}">Torna ai tuoi</button>`:''}</div>
 <div class="fg-ms">${['o','s','l','g'].map(meter).join('')}</div><div class="fg-dice">${fgDieH(s,r,0,view,st)}${fgDieH(s,r,1,view,st)}</div>
 <div class="fg-owns${mie.length?'':' vuote'}">${own||'<small>Nessuna impresa ancora.</small>'}</div></div>`}
/* ---- stato e comandi: a riposo che cosa si può fare; con una scelta aperta, che cosa fa e il pulsante per farla ---- */
const fgInfo=t=>`<div class="cfb"><div class="cfb-t">${t}</div><div class="cfb-b"><button class="b cfb-no" data-annulla data-a="fgno">Chiudi</button></div></div>`;
function fgComandi(s,mine,own,view){const F=FORG,r=s.pl[s.cur],no=t=>t?`<b class="fg-no">${esc(t)}</b>`:'';
 if(s.over||ui.anim)return{stato:HUD.stato(s),azioni:''};
 if(ui.fgx&&own)return{azioni:confermaH({testo:'Passi il turno senza forgiare né compiere imprese?',si:['fgend','1','Passa il turno'],no:['fgno']})};
 if(ui.fgp!=null){const pl=s.pool[ui.fgp],t=`<b>${esc(F.faceTxt(pl.f))}</b> <span class="fg-pr">${fgVal('o',pl.c)}</span>`,why=own?F.canBuy(s,ui.fgp):'';
  if(!own||why)return{azioni:fgInfo(t+no(why))};
  if(ui.fgt)return{azioni:confermaH({testo:`${t} al posto di <b>${esc(F.faceTxt(r.dice[ui.fgt.d][ui.fgt.f]))}</b> sul ${F.DADI[ui.fgt.d].toLowerCase()}`,si:['fgok','','Forgia'],no:['fgno']})};
  return{azioni:confermaH({testo:t+' · tocca la faccia da sostituire',si:['fgok','','Scegli la faccia'],no:['fgno'],spento:true})}}
 if(ui.fgf!=null){const sk=s.stk[ui.fgf],f=F.FE[sk.id],why=own?(s.acts>=s.max?'Hai già fatto le azioni del turno':F.canFeat(s,ui.fgf)):sk.left?'':'La pila è finita',occ=s.pl.findIndex((x,i)=>x.isle===f.i&&i!==s.cur);
  const t=`<b>${esc(f.nm)}</b> <span class="fg-pr">${fgCosto(f.c)} → ${fgVal('g',f.pt)}</span> <span>${esc(F.featTxt(f))}.</span>`;
  if(!own||why)return{azioni:fgInfo(t+no(why))};
  const q=F.act(s,{t:'feat',i:ui.fgf}),d=q.err?null:F.score(q.s,s.cur).tot-F.score(s,s.cur).tot;
  return{azioni:confermaH({testo:t+(occ>=0?` <span>Scacci ${esc(s.names[occ])}, che tira i suoi dadi.</span>`:''),punti:d,si:['fgbuy','','Compi l’impresa'],no:['fgno']})}}
 if(ui.fgo){const x=fgMie(s,view).find(y=>y.id===ui.fgo);if(x){const f=F.FE[x.id],t=`<b>${esc(f.nm)}</b> <span class="fg-pr">${fgVal('g',f.pt)}</span> <span>${esc(F.featTxt(f))}.</span>`,mia=own&&view===s.cur&&f.k==='r',why=mia?fgRinNo(s,x):'';
  return{azioni:mia&&!why?confermaH({testo:t,si:['fgrin',x.idx[0],'Usa il rinforzo'],no:['fgno']}):fgInfo(t+no(why))}}}
 if(!mine||!own)return{stato:HUD.stato(s),azioni:''};
 const extra=s.acts===1&&s.max===1&&r.s>=2,rin=fgMie(s,s.cur).some(x=>F.FE[x.id].k==='r'&&!fgRinNo(s,x)),
  cosa=s.mode==='off'?'Forgia un’altra faccia, <b>diversa</b>, o chiudi.':s.acts>=s.max?(extra?'Con 2 sole fai un’altra azione.':'Azioni finite: chiudi il turno.'):rin?'Usa i rinforzi, poi forgia o compi un’impresa.':'Forgia una faccia o compi un’impresa.';
 return{stato:HUD.stato(s,'Tocca un tempio e poi la faccia del dado da sostituire, oppure trascina la faccia sul dado. Oppure tocca una carta delle isole. A colori ciò che puoi pagare.',cosa),
  azioni:(extra?`<button class="b" data-a="fgextra">Altra azione ${fgVal('s',2)}</button>`:'')+`<button class="b ${s.acts?'play':''}" data-a="fgend">Fine turno <kbd>F</kbd></button>`}}
function fgEndH(s){const o=s.over,w=o.win,rows=[['g','Gloria'],['c','Carte impresa'],['f','Bonus finali']];
 return`<div class="modal late" style="--late:${(.6*SP).toFixed(2)}s"><div class="box endbox win"><div class="crown">${ic(w==null?'stretta':'corona',48)}</div><h2>${w==null?'Pareggio!':'Vince '+esc(s.names[w])+'!'}</h2>
 <table class="vscore"><tr><th></th>${s.names.map(n=>`<th>${esc(n)}</th>`).join('')}</tr>${rows.map(([k,l])=>`<tr><th>${l}</th>${o.det.map(d=>`<td>${d[k]}</td>`).join('')}</tr>`).join('')}<tr class="tot"><th>Totale</th>${o.scores.map((v,i)=>`<td class="${o.winners.includes(i)?'w':''}">${v}</td>`).join('')}</tr></table>
 <div class="col"><button class="b play" data-a="rematch">Rivincita</button><button class="b disc" data-a="tolobby">Torna alla stanza</button></div></div></div>`}
const fgLascia=()=>{ui.fgp=null;ui.fgt=null;ui.fgf=null;ui.fgo=null;ui.fgx=false};
/* la mia plancia: quella di chi è di turno se gioca su questo schermo, altrimenti la prima delle mie (sulla TV, quella di turno) */
const fgCasa=s=>{const L=local();return isMine(s.cur)||!L.length?s.cur:L[0]};
function forgiaH(){const s=G,mine=myTurn(),casa=fgCasa(s);
 const key=s.gid+':'+s.rd+':'+s.cur;if(ui.fgk!==key){ui.fgk=key;fgLascia();ui.fgv=null}
 const view=ui.fgv!=null&&ui.fgv<s.n?ui.fgv:casa,own=mine&&view===s.cur,visti={};let k=0;
 const st={mine,own,r:fgRis(s,casa),tasti:()=>++k};
 /* tasti 1–9, 0 sulle facce del dado: le facce uguali dello stesso dado contano una volta sola */
 const conta=st.tasti;st.tasti=()=>{const d=conta()-1,id=(d<6?0:1)+s.pl[s.cur].dice[d<6?0:1][d%6];return visti[id]?0:visti[id]=Object.keys(visti).length+1};
 const c=fgComandi(s,mine,own,view);fgPrimo(s);
 return HUD.html({titolo:GN('forgia'),fatti:[`Giro <b>${Math.min(s.rd,s.R)}</b> di ${s.R}`],
  posti:HUD.posti(s,i=>{const r=fgRis(s,i);return{punti:fgTot(s,i),c:FPC[i],tocco:['fgview',i],trn:i===view&&view!==casa,ris:['o','s','l','g'].map(q=>[fgIco(q),r[q],FORG.RN[q]])}}),
  tavolo:fgTableH(s,st),stato:c.stato||'',azioni:c.azioni,mano:fgBoardH(s,view,st,casa),fine:s.over&&!ui.anim?fgEndH(s):''})}
function forgiaClick(a,v){const s=G;
 if(a==='fgview'){fgLascia();ui.fgtab='forge';ui.fgv=+v===fgCasa(s)?null:+v;ui.sheet=null;return render()}
 if(a==='fgtab'){fgLascia();ui.fgtab=v;return render()}
 if(ui.anim||s.over)return;ui.err='';
 const mia=myTurn(),torna=()=>{if(mia)ui.fgv=null},era={p:ui.fgp,f:ui.fgf,o:ui.fgo};
 if(a==='fgno'){if(ui.fgt)ui.fgt=null;else fgLascia();return render()}
 /* leggere una carta si può sempre, anche se non è il mio turno o non posso pagarla */
 if(a==='fgpool'){if(Date.now()<FgTira.zitto)return;torna();fgLascia();ui.fgp=era.p===+v?null:+v;Snd.play('sel');return render()}
 if(a==='fgfeat'){torna();fgLascia();ui.fgf=era.f===+v?null:+v;Snd.play('sel');return render()}
 if(a==='fgown'){fgLascia();ui.fgo=era.o===v?null:v;Snd.play('sel');return render()}
 if(!mia)return;
 if(a==='fgslot'){if(ui.fgp==null||FORG.canBuy(s,ui.fgp)){ui.err='Prima scegli una faccia della Forgia';return render()}const[d,f]=v.split(':').map(Number);ui.fgt={d,f};Snd.play('sel');return render()}
 if(a==='fgok'){if(ui.fgp==null||!ui.fgt)return;const x={t:'forge',p:ui.fgp,d:ui.fgt.d,f:ui.fgt.f};fgLascia();return dispatch(x)}
 if(a==='fgbuy'){if(ui.fgf==null)return;const x={t:'feat',i:ui.fgf};fgLascia();return dispatch(x)}
 if(a==='fgrin'){fgLascia();return dispatch({t:'rin',i:+v})}
 if(a==='fgextra'){fgLascia();return dispatch({t:'extra'})}
 if(a==='fgend'){/* passare senza aver fatto nulla, potendo fare qualcosa, chiede conferma */
  if(!s.acts&&v!=='1'&&(s.pool.some((_,i)=>!FORG.canBuy(s,i))||s.stk.some((_,i)=>!FORG.canFeat(s,i)))){fgLascia();ui.fgv=null;ui.fgx=true;return render()}
  fgLascia();return dispatch({t:'end'})}}
/* ---- trascinare la faccia di un tempio su una faccia del dado (mouse e dito); tasto F = fine turno ---- */
const FgTira={i:null,n:null,x:0,y:0,zitto:0,
 sotto(e){const c=document.elementFromPoint(e.clientX,e.clientY);return c&&c.closest('.fg-cell.tgt')},
 giu(e){if(!(G&&G.g==='forgia'&&ui.screen==='game')||ui.tv||e.button>0)return;const b=e.target.closest&&e.target.closest('#app .fg-pool.ok');if(b){FgTira.i=+b.dataset.v;FgTira.x=e.clientX;FgTira.y=e.clientY}},
 muovi(e){const T=FgTira;if(T.i==null)return;
  if(!T.n){if(Math.hypot(e.clientX-T.x,e.clientY-T.y)<10)return;const f=document.querySelector(`#app .fg-pool[data-v="${T.i}"] .fg-face`);if(!f||!myTurn()){T.i=null;return}
   Lente.chiudi();const n=T.n=clonaPezzo(f),r=f.getBoundingClientRect();n.classList.add('fg-tira');n.style.position='fixed';n.style.margin='0';[n,...n.querySelectorAll('*')].forEach(x=>{x.style.pointerEvents='none'});n.style.zIndex=79;T.w=r.width/2;T.h=r.height/2;$('#fx').appendChild(n);
   fgLascia();ui.err='';ui.fgp=T.i;render()}
  T.n.style.left=e.clientX-T.w+'px';T.n.style.top=e.clientY-T.h+'px';const c=T.sotto(e);document.querySelectorAll('.fg-cell.sopra').forEach(x=>x!==c&&x.classList.remove('sopra'));if(c)c.classList.add('sopra')},
 su(e){const T=FgTira;if(T.i==null)return;T.i=null;if(!T.n)return;T.n.remove();T.n=null;T.zitto=Date.now()+80;const c=e.type==='pointerup'&&T.sotto(e);
  if(c&&ui.fgp!=null&&myTurn()){const[d,f]=c.dataset.v.split(':').map(Number);ui.fgt={d,f};Snd.play('sel')}render()}};
document.addEventListener('pointerdown',FgTira.giu);document.addEventListener('pointermove',FgTira.muovi);['pointerup','pointercancel'].forEach(n=>document.addEventListener(n,FgTira.su));
document.addEventListener('keydown',e=>{if((e.key!=='f'&&e.key!=='F')||e.repeat||e.ctrlKey||e.metaKey||e.altKey||ui.tv||!(ui.screen==='game'&&G&&G.g==='forgia')||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName||'')||Tasti.finestra()||Tasti.aperto||!myTurn())return;
 e.preventDefault();Tasti.segna();forgiaClick('fgend')});
/* ---- IL TIRO: i dadi di tutti rotolano sopra il tavolo, si fermano e restano in vista; poi le risorse volano al tracciato di ognuno ---- */
const FGR=[[0,0],[0,-90],[0,180],[0,90],[-90,0],[90,0]];
const fgCubo=(dado,d,q)=>`<span class="fg-cubo"><span class="fg-cu" data-q="${q}">${dado.map((id,i)=>`<i class="l${i} ${i===q?'esce':''}">${fgFace(id,{die:d})}</i>`).join('')}</span></span>`;
/* tiri: gli eventi roll; poi() si chiama a dadi fermi, quando i valori nuovi si possono mostrare */
async function fgTiro(s,tiri,poi){document.querySelectorAll('.fg-tiro').forEach(e=>e.remove());const T=document.querySelector('#app .h2-tav');if(!T||!tiri.length){if(poi)poi();return}
 const q=T.getBoundingClientRect(),per=new Map();tiri.forEach(e=>{if(!per.has(e.p))per.set(e.p,[]);per.get(e.p).push(e)});
 const n=per.size,largo=q.width>620&&n>2,righe=Math.ceil(n/(largo?2:1)),dadi=Math.max(...[...per.values()].map(l=>l.length))*2;
 const w=document.createElement('div');w.className='fg-tiro'+(largo?' due':'');w.setAttribute('aria-hidden','true');
 w.style.cssText=`left:${q.left}px;top:${q.top}px;width:${q.width}px;height:${q.height}px;--cu:${Math.floor(Math.max(34,Math.min(84,((q.height-30)/righe-52)/1.4,(q.width/(largo?2:1)-40)/dadi-20)))}px`;
 w.innerHTML=[...per].map(([p,l])=>`<div class="fg-tr" data-p="${p}" style="--pc:${FPC[p]}"><b>${esc(s.names[p])}${l[0].why==='scacciato'?' · scacciato, tira':''}</b><div class="fg-td">${l.map(e=>`<span class="fg-cop">${[0,1].map(d=>fgCubo(s.pl[p].dice[d],d,e.d[d])).join('')}</span>`).join('')}</div><div class="fg-te">${l.map(e=>`<span>${fgGuad(e.got)}${Object.keys(e.lost||{}).length?`<em>oltre il massimo: ${esc(FORG.payTxt(e.lost))}</em>`:''}</span>`).join('')}</div></div>`).join('');
 $('#fx').appendChild(w);const fine=()=>w.remove();
 try{Snd.play('dice');
  await Promise.all([...w.querySelectorAll('.fg-cu')].map((c,i)=>{const[x,y]=FGR[+c.dataset.q],I='rotateX(-15deg) rotateY(17deg) ',f=I+`rotateX(${x}deg) rotateY(${y}deg)`;c.style.transform=f;if(RM||!c.animate)return 0;const g=i%2?-1:1;
   return c.animate([{transform:`translateY(-34px) ${I}rotateX(${x+g*600}deg) rotateY(${y-g*500}deg)`},{transform:`translateY(0) ${I}rotateX(${x+g*170}deg) rotateY(${y-g*130}deg)`,offset:.6},{transform:`translateY(-7px) ${I}rotateX(${x+g*50}deg) rotateY(${y-g*30}deg)`,offset:.78},{transform:'translateY(0) '+f}],{duration:(760+i%4*70)*SP,easing:'cubic-bezier(.2,.6,.4,1)'}).finished.catch(()=>0)}));
  w.classList.add('fermi');w.dataset.da=Math.round(performance.now());const resta=W(1700);await W(450);if(!w.isConnected){if(poi)poi();return}
  if(tiri.some(e=>e.got&&e.got.g))Snd.play('gold');else Snd.play('coin');
  await Promise.all([...per].map(([p,l])=>{const g={};l.forEach(e=>{for(const k in e.got)g[k]=(g[k]||0)+e.got[k]});return fgVolaRis(g,p,w.querySelector(`.fg-tr[data-p="${p}"] .fg-te`))}));
  if(poi)poi();await resta;w.classList.add('via');await W(180)}finally{fine()}}
/* le risorse volano: sul tracciato della plancia in vista, oppure al posto del giocatore */
function fgVolaRis(got,p,da){if(!da||!da.getBoundingClientRect().width)return;const l=FORG.RES.filter(k=>got&&got[k]>0);
 return Promise.all(l.map((k,j)=>{const m=document.querySelector(`#app .fg-board[data-p="${p}"] .fg-m.k${k}`)||document.getElementById('av'+p);
  return m&&Promise.all(Array.from({length:Math.min(4,got[k])},(_,i)=>volaPezzi({html:`<span class="fg-vr">${fgIco(k)}</span>`,da},m,{dur:520+i*70+j*50,scale:.7,arco:30+i*8})))}))}
/* il primo tiro della partita non arriva come mossa: lo mostra la vista, una volta, dopo il cartello d'inizio */
function fgPrimo(s){if(s.evn||ui.fgini===s.gid||!s.ev||!s.ev.length)return;ui.fgini=s.gid;setTimeout(()=>{if(G&&G.gid===s.gid&&!G.evn&&ui.screen==='game'&&!ui.anim)fgTiro(G,G.ev.filter(e=>e.t==='roll'))},1500*SP)}
const FGFX={async pre(prev,ns){const f=ns.ev.find(e=>e.t==='feat'),chi=new Set(ns.ev.filter(e=>e.t==='roll').map(e=>e.p));
  ui.fgmos=chi.size?{evn:ns.evn,p:ns.pl.map((_,i)=>chi.has(i)&&!(f&&f.p===i)?{o:prev.pl[i].o,s:prev.pl[i].s,l:prev.pl[i].l,g:prev.pl[i].g}:null)}:null;
  return{isola:f?prev.pl[f.p].isle:-1}},
 async run(prev,ns,own,cx){const tiri=ns.ev.filter(e=>e.t==='roll'),svela=()=>{if(ui.fgmos){ui.fgmos=null;render()}};
 try{for(const e of ns.ev){
  if(e.t==='forge'){Snd.play('forgia');await W(320)}
  else if(e.t==='feat'){const F=FORG.FE[e.id],i=ns.stk.findIndex(x=>x.id===e.id);Snd.play('build');banner(F.nm,ns.names[e.p]+' compie l’impresa');
   await Promise.all([volaPezzi({html:`<span class="fg-ve">${fgEroe(e.p)}</span>`,da:cx.isola>=0?`#app [data-m="ap${cx.isola}"] i`:'#av'+e.p},`#app [data-m="ap${e.isle}"] i`,{dur:600}),
    F.k==='i'?fgVolaRis(F.e.gain,e.p,document.querySelector(`#app .fg-feat[data-v="${i}"]`)):0,W(620)])}
  else if(e.t==='rin'){Snd.play('coin');await Promise.all([fgVolaRis(e.got,e.p,document.querySelector(`#app .fg-board[data-p="${e.p}"] .fg-own[data-v="${e.id}"]`)||document.getElementById('av'+e.p)),W(200)])}
  else if(e.t==='extra'){Snd.play('turn');await W(160)}
  else if(e.t==='roll'&&e===tiri[0])await fgTiro(ns,tiri,svela);
  else if(e.t==='end'){banner('LA GARA È FINITA','Si contano gloria e carte');Snd.play('win');await W(900)}}}
 finally{ui.fgmos=null}
 endFx(ns)}};
