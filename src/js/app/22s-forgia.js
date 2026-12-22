/* ================= LA FORGIA DEI DADI =================
   Pensata prima per il computer (layout fisso di 22g-fisso.js, colonna destra .fx-side): a sinistra il tavolo con la Forgia (10 templi con la
   faccia in vendita, il prezzo in cima e la scorta) e le Isole (5 approdi con le pile di carte impresa), sotto la plancia del giocatore con i
   due dadi aperti a croce e le risorse; a destra la barra di stato con le azioni, il pannello dei giocatori (oro, sole, luna, gloria sempre in
   vista) e il registro. Sul telefono il tavolo è a schede (Forgia / Isole) e la plancia sta in basso. Niente è nascosto: tutto è pubblico.
   Flusso: tocca un tempio, poi la faccia del tuo dado da sostituire, poi «Forgia»; oppure tocca una carta impresa e «Compra».
   Grafica tutta in SVG e CSS, nessuna emoji. Stato: ui.fgv (plancia guardata), fgp (tempio scelto), fgt (faccia scelta), fgf (carta scelta), fgtab. */
const FPC=['#e0573f','#4a90d9','#e5b53a','#9d6be0'];
const FGI={
 o:'<circle cx="10" cy="10" r="8.2" fill="#e3b23c" stroke="#7a560c" stroke-width="1.4"/><circle cx="10" cy="10" r="5" fill="none" stroke="#fbe49a" stroke-width="1.3"/><path d="M6.4 6.4a5 5 0 0 1 4-1.6" fill="none" stroke="#fff6c8" stroke-width="1.2" stroke-linecap="round"/>',
 s:'<circle cx="10" cy="10" r="4.2" fill="#ee6a36" stroke="#7d2210" stroke-width="1.3"/><path d="M10 1.2v3M10 15.8v3M1.2 10h3M15.8 10h3M3.8 3.8l2.1 2.1M14.1 14.1l2.1 2.1M16.2 3.8l-2.1 2.1M5.9 14.1l-2.1 2.1" stroke="#c8381a" stroke-width="1.7" stroke-linecap="round"/>',
 l:'<path d="M14.6 2.4A8 8 0 1 0 17.6 14 6.6 6.6 0 0 1 14.6 2.4z" fill="#5a98e8" stroke="#1d3f7e" stroke-width="1.3" stroke-linejoin="round"/><path d="M7 5.6a6 6 0 0 0-1.6 6" fill="none" stroke="#bfe0ff" stroke-width="1.2" stroke-linecap="round"/>',
 g:'<path d="M10 1.8l2.3 5.2 5.6.5-4.2 3.7 1.3 5.5L10 13.9 5 16.7l1.3-5.5L2.1 7.5l5.6-.5z" fill="#cfb2f4" stroke="#5b3a8a" stroke-width="1.3" stroke-linejoin="round"/>'};
const fgIco=k=>`<svg class="fg-i k${k}" viewBox="0 0 20 20" width="1em" height="1em" aria-hidden="true">${FGI[k]}</svg>`;
/* una faccia: icone e numeri; die 0 chiaro, 1 scuro, 2 pietra del tempio */
function fgFace(id,o){o=o||{};const f=FORG.FACES[id],die=o.die==null?2:o.die;
 const body=f.x?`<span class="fg-x">×${f.x}</span>`:FORG.RES.filter(k=>f[k]).map(k=>`<span class="fg-g">${fgIco(k)}<b>${f[k]}</b></span>`).join('');
 return`<span class="fg-face d${die} ${o.big?'big':''} ${o.cls||''}" aria-label="${esc(FORG.faceTxt(id))}">${body}</span>`}
function fgLastGot(s,p){const a={};((s.last||[])[p]||[]).forEach(r=>{for(const k in r.got)a[k]=(a[k]||0)+r.got[k]});return a}
/* ---- tavola: templi e isole ---- */
function fgPoolH(s,pl,i,st){const why=st.mine?FORG.canBuy(s,i):'x',can=st.own&&!why,n0=s.n===2?2:4;
 return`<button class="fg-pool ${can?'ok':''} ${ui.fgp===i?'sel':''} ${pl.n<=0?'empty':''}" data-a="fgpool" data-v="${i}" ${st.mine?'':'disabled'} aria-label="${esc(FORG.faceTxt(pl.f))}, ${pl.c} oro, ${pl.n} disponibili">
 <span class="fg-cost">${fgIco('o')}<b>${pl.c}</b></span>${fgFace(pl.f,{big:1})}<small>${esc(FORG.faceTxt(pl.f))}</small>
 <span class="fg-stock" aria-hidden="true">${Array.from({length:n0},(_,k)=>`<i class="${k<pl.n?'on':''}"></i>`).join('')}</span></button>`}
function fgFeatH(s,sk,i,st){const f=FORG.FE[sk.id],why=st.mine?FORG.canFeat(s,i):'x',can=st.own&&!why&&s.acts<s.max;
 const cs=(f.c.s?`<span class="fg-c">${fgIco('s')}<b>${f.c.s}</b></span>`:'')+(f.c.l?`<span class="fg-c">${fgIco('l')}<b>${f.c.l}</b></span>`:'');
 return`<button class="fg-feat k${f.k} ${can?'ok':''} ${ui.fgf===i?'sel':''} ${sk.left<=0?'empty':''}" data-a="fgfeat" data-v="${i}" ${st.mine?'':'disabled'} aria-label="${esc(f.nm)}, ${esc(FORG.costTxt(f.c))}, ${f.pt} punti, ${sk.left} carte">
 <span class="fg-top"><span class="fg-cs">${cs}</span><span class="fg-pt">${fgIco('g')}<b>${f.pt}</b></span></span><b class="fg-nm">${esc(f.nm)}</b><small>${esc(FORG.featTxt(f))}</small><span class="fg-left">×${sk.left}</span></button>`}
function fgIsleH(s,ii,st){const occ=s.pl.findIndex(r=>r.isle===ii);
 return`<div class="fg-isle"><div class="fg-port ${occ>=0?'on':''}" ${occ>=0?`style="--pc:${FPC[occ]}"`:''} aria-label="Approdo ${esc(FORG.ISLES[ii])}${occ>=0?', eroe di '+esc(s.names[occ]):', libero'}"><i>${occ>=0?esc((s.names[occ][0]||'?').toUpperCase()):''}</i><small>${esc(FORG.ISLES[ii])}</small></div>
 <div class="fg-stks">${s.stk.map((sk,i)=>FORG.FE[sk.id].i===ii?fgFeatH(s,sk,i,st):'').join('')}</div></div>`}
function fgTableH(s,st){const tab=ui.fgtab==='isle'?'isle':'forge',tb=(k,l)=>`<button class="fg-tab ${tab===k?'on':''}" data-a="fgtab" data-v="${k}">${l}</button>`;
 return`<div class="fg-table" data-tab="${tab}"><div class="fg-tabs">${tb('forge','La Forgia')}${tb('isle','Le Isole')}</div>
 <section class="fg-forge"><h3 class="fg-h">${ic('incudine',16)} La Forgia <small>templi per prezzo</small></h3><div class="fg-pools">${s.pool.map((pl,i)=>fgPoolH(s,pl,i,st)).join('')}</div></section>
 <section class="fg-isles"><h3 class="fg-h">${ic('globo',16)} Le Isole <small>carte impresa: sole e luna</small></h3>${FORG.ISLES.map((_,ii)=>fgIsleH(s,ii,st)).join('')}</section></div>`}
/* ---- plancia del giocatore: risorse e due dadi aperti a croce ---- */
function fgDieH(s,r,d,view,st){const rec=((s.last||[])[view]||[]),hit=i=>rec.some(x=>x.d[d]===i),tgt=st.own&&ui.fgp!=null&&view===s.cur;
 const cell=i=>{const sel=ui.fgt&&ui.fgt.d===d&&ui.fgt.f===i,c=`fg-cell c${i} ${hit(i)?'rolled':''} ${sel?'sel':''}`,face=fgFace(r.dice[d][i],{die:d});
  return tgt?`<button class="${c} tgt" data-a="fgslot" data-v="${d}:${i}" aria-label="Sostituisci questa faccia">${face}</button>`:`<span class="${c}">${face}</span>`};
 return`<div class="fg-die d${d}"><small>${FORG.DADI[d]}</small><div class="fg-net">${[0,1,2,3,4,5].map(cell).join('')}</div></div>`}
function fgBoardH(s,view,st){const r=s.pl[view],got=fgLastGot(s,view),sc=FORG.score(s,view);
 const meter=k=>`<span class="fg-m k${k}" aria-label="${FORG.RN[k]} ${r[k]}${FORG.CAP[k]?' su '+FORG.CAP[k]:''}">${fgIco(k)}<b>${r[k]}</b>${FORG.CAP[k]?`<small>/${FORG.CAP[k]}</small>`:''}</span>`;
 const owned=s.hands[view].map((id,i)=>{const f=FORG.FE[id];if(f.k!=='r'||!st.own||view!==s.cur)return`<span class="fg-own k${f.k}" title="${esc(FORG.featTxt(f))}"><b>${esc(f.nm)}</b><small>${f.pt} pt</small></span>`;
  const used=s.used.includes(i),can=!used&&!s.acts&&(!f.e.pay||FORG.canPay(r,f.e.pay));
  return`<button class="fg-own kr ${can?'ok':''}" data-a="fgrin" data-v="${i}" ${can?'':'disabled'} title="${esc(FORG.featTxt(f))}"><b>${esc(f.nm)}</b><small>${used?'usata':s.acts?'prima dell’azione':esc(FORG.featTxt(f).replace('Rinforzo: ',''))}</small></button>`}).join('');
 return`<div class="fg-board" style="--pc:${FPC[view]}"><div class="fg-bh"><b><span class="fg-lead">${view===s.cur&&!s.over?'Tocca a ':'Plancia di '}</span>${esc(s.names[view])}${seatTag(view)}</b><small>${Object.keys(got).length?'Ultimo tiro: '+esc(FORG.gainTxt(got)):'Nessun tiro ancora'} · gloria ${sc.tot} · facce forgiate ${r.forged}</small></div>
 <div class="fg-ms">${['o','s','l','g'].map(meter).join('')}</div><div class="fg-dice">${fgDieH(s,r,0,view,st)}${fgDieH(s,r,1,view,st)}</div>
 <div class="fg-owns">${owned||'<small class="muted">Nessuna carta impresa ancora.</small>'}</div></div>`}
/* ---- pannello giocatori (colonna destra) ---- */
function fgPlayersH(s,view){const sc=s.names.map((_,i)=>FORG.score(s,i));
 return s.names.map((n,i)=>{const r=s.pl[i];return`<button class="fg-pl ${i===s.cur&&!s.over?'act':''} ${i===view?'see':''}" style="--pc:${FPC[i]}" data-a="fgview" data-v="${i}" aria-label="Guarda la plancia di ${esc(n)}">
 <span class="fg-pn"><i></i><b>${esc(n)}</b>${seatTag(i)}<em>${s.over?s.over.scores[i]:sc[i].tot}</em></span>
 <span class="fg-pr"><span>${fgIco('o')}<b>${r.o}</b></span><span>${fgIco('s')}<b>${r.s}</b></span><span>${fgIco('l')}<b>${r.l}</b></span><span>${fgIco('g')}<b>${r.g}</b></span><small>${r.isle>=0?esc(FORG.ISLES[r.isle]):'a casa'} · ${s.hands[i].length} carte</small></span></button>`}).join('')}
/* ---- barra di stato e azioni ---- */
function fgStatus(s,mine,own){const F=FORG,r=s.pl[s.cur];let msg,acts='';
 if(s.over)return{msg:'La gara è finita.',acts:''};
 if(!mine)return{msg:'Tocca a <b>'+esc(s.names[s.cur])+'</b><span class="dots"></span>',acts:''};
 if(ui.fgp!=null&&ui.fgt){const pl=s.pool[ui.fgp],old=r.dice[ui.fgt.d][ui.fgt.f];
  msg='Forgi <b>'+esc(F.faceTxt(pl.f))+'</b> al posto di «'+esc(F.faceTxt(old))+'» sul '+F.DADI[ui.fgt.d].toLowerCase()+' per <b>'+pl.c+' oro</b>.';
  acts=`<button class="b gold" data-a="fgok">${ic('incudine',18)} Forgia</button><button class="b disc" data-a="fgno">Annulla</button>`}
 else if(ui.fgp!=null){msg='Scegli sulla tua plancia la faccia da sostituire con <b>'+esc(F.faceTxt(s.pool[ui.fgp].f))+'</b>.';acts=`<button class="b disc" data-a="fgno">Annulla</button>`}
 else if(ui.fgf!=null){const sk=s.stk[ui.fgf],f=F.FE[sk.id];msg='<b>'+esc(f.nm)+'</b>: costa '+esc(F.costTxt(f.c))+', vale '+f.pt+' punti. '+esc(F.featTxt(f))+'. Il tuo eroe scaccia chi è sull’approdo.';
  acts=`<button class="b gold" data-a="fgbuy">${ic('star',18)} Compi l’impresa</button><button class="b disc" data-a="fgno">Annulla</button>`}
 else{
  if(s.mode==='off')msg='Hai forgiato '+s.off.length+(s.off.length>1?' facce':' faccia')+'. Puoi forgiarne un’altra, ma <b>diversa</b>, oppure chiudere.';
  else if(s.acts>=s.max)msg='Azioni finite: chiudi il turno.';
  else if(!s.acts)msg='Hai tirato i dadi. Usa un rinforzo, <b>forgia</b> una faccia (tocca un tempio) o compi un’<b>impresa</b> (tocca una carta).';
  else msg='Prima azione fatta. Con 2 sole ne fai una seconda, oppure chiudi il turno.';
  if(s.acts===1&&s.max===1)acts+=`<button class="b sm" data-a="fgextra" ${r.s>=2?'':'disabled'}>${fgIco('s')} Azione extra · 2 sole</button>`;
  acts+=`<button class="b ${s.acts>=s.max||s.acts>0?'play':'disc'}" data-a="fgend">Fine turno</button>`}
 return{msg,acts}}
function fgEndH(s){const o=s.over,w=o.win,rows=[['g','Gloria'],['c','Carte impresa'],['f','Bonus finali']];
 return`<div class="modal late" style="--late:${(.6*SP).toFixed(2)}s"><div class="box endbox win"><div class="crown">${ic(w==null?'stretta':'corona',48)}</div><h2>${w==null?'Pareggio!':'Vince '+esc(s.names[w])+'!'}</h2>
 <table class="vscore"><tr><th></th>${s.names.map(n=>`<th>${esc(n)}</th>`).join('')}</tr>${rows.map(([k,l])=>`<tr><th>${l}</th>${o.det.map(d=>`<td>${d[k]}</td>`).join('')}</tr>`).join('')}<tr class="tot"><th>Totale</th>${o.scores.map((v,i)=>`<td class="${o.winners.includes(i)?'w':''}">${v}</td>`).join('')}</tr></table>
 <div class="col"><button class="b play" data-a="rematch">Rivincita</button><button class="b disc" data-a="tolobby">Torna alla stanza</button></div></div></div>`}
function forgiaH(){const s=G,mine=myTurn(),L=local(),me=s.cur;
 const key=s.gid+':'+s.rd+':'+s.cur;if(ui.fgk!==key){ui.fgk=key;ui.fgp=null;ui.fgt=null;ui.fgf=null;ui.fgv=null}
 const view=ui.fgv!=null&&ui.fgv<s.n?ui.fgv:(mine?me:(L.length?L[0]:me)),own=mine&&view===me,st={mine,own};
 if(!own){ui.fgp=null;ui.fgt=null;ui.fgf=null}
 const sc=s.names.map((_,i)=>FORG.score(s,i)),stt=fgStatus(s,mine,own);
 const chips=`<span class="chip">Giro ${Math.min(s.rd,s.R)} di ${s.R}</span><span class="chip">${s.over?'Gara finita':'Tocca a '+esc(s.names[s.cur])}</span>`;
 const strip=stripH(s,i=>({b:s.over?s.over.scores[i]:sc[i].tot,c:FPC[i],tocco:['fgview',i],trn:i===view&&s.n>1,ris:[['<i class="fgr">'+fgIco('o')+'</i>',s.pl[i].o,'oro'],['<i class="fgr">'+fgIco('s')+'</i>',s.pl[i].s,'sole'],['<i class="fgr">'+fgIco('l')+'</i>',s.pl[i].l,'luna'],['<i class="fgr">'+fgIco('g')+'</i>',s.pl[i].g,'gloria']]}));
 const bot=`<div class="bubble ${mine&&!s.over?'me':''} fg-say"><span class="nar">${esc(s.log[s.log.length-1]||'')}</span><span aria-live="polite">${stt.msg}</span></div>`;
 return fixH({title:GN('forgia'),chips,strip,mid:fgTableH(s,st),bot,act:stt.acts?`<div class="fg-acts">${stt.acts}</div>`:'',hand:fgBoardH(s,view,st),players:fgPlayersH(s,view),
  end:s.over&&!ui.anim?fgEndH(s):''})}
function forgiaClick(a,v){const s=G;
 if(a==='fgview'){ui.fgv=+v;ui.fgp=null;ui.fgt=null;ui.fgf=null;ui.sheet=null;return render()}
 if(a==='fgtab'){ui.fgtab=v;return render()}
 if(!myTurn())return;ui.err='';
 const back=()=>{if(ui.fgv!=null&&ui.fgv!==s.cur)ui.fgv=null};
 if(a==='fgpool'){back();const i=+v,why=FORG.canBuy(s,i);if(why){ui.err=why;return render()}ui.fgf=null;ui.fgt=null;ui.fgp=ui.fgp===i?null:i;Snd.play('sel');return render()}
 if(a==='fgslot'){if(ui.fgp==null)return;const[d,f]=v.split(':').map(Number);ui.fgt={d,f};Snd.play('sel');return render()}
 if(a==='fgfeat'){back();const i=+v,why=FORG.canFeat(s,i)||(s.acts>=s.max?'Hai già fatto le azioni del turno':'');if(why){ui.err=why;return render()}ui.fgp=null;ui.fgt=null;ui.fgf=ui.fgf===i?null:i;Snd.play('sel');return render()}
 if(a==='fgno'){ui.fgp=null;ui.fgt=null;ui.fgf=null;return render()}
 if(a==='fgok'){if(ui.fgp==null||!ui.fgt)return;const x={t:'forge',p:ui.fgp,d:ui.fgt.d,f:ui.fgt.f};ui.fgp=null;ui.fgt=null;return dispatch(x)}
 if(a==='fgbuy'){if(ui.fgf==null)return;const x={t:'feat',i:ui.fgf};ui.fgf=null;return dispatch(x)}
 if(a==='fgrin'){ui.fgp=null;ui.fgt=null;ui.fgf=null;return dispatch({t:'rin',i:+v})}
 if(a==='fgextra'){ui.fgp=null;ui.fgt=null;ui.fgf=null;return dispatch({t:'extra'})}
 if(a==='fgend'){ui.fgp=null;ui.fgt=null;ui.fgf=null;return dispatch({t:'end'})}}
const FGFX={async pre(){return{}},async run(prev,ns){let dadi=false;for(const e of ns.ev){
  if(e.t==='roll'){if(!dadi){Snd.play('dice');dadi=true;await W(420)}else await W(60);if(e.got&&e.got.g)Snd.play('gold')}
  else if(e.t==='forge'){Snd.play('forgia');await W(320)}
  else if(e.t==='feat'){Snd.play('build');banner(FORG.FE[e.id].nm,'Impresa compiuta');await W(520)}
  else if(e.t==='rin'){Snd.play('coin');await W(160)}
  else if(e.t==='extra'){Snd.play('turn');await W(160)}
  else if(e.t==='end'){banner('LA GARA È FINITA','Si contano gloria e carte');Snd.play('win');await W(900)}}
  endFx(ns)}};
