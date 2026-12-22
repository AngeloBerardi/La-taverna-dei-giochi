/* ---- Regicide Legacy: vista del telefono ----
   Preparazione (storia, mercenari, belva, chi inizia), tavolo (nemico, pile, zona missione, campo, mano), magia del Mago,
   giullare, fine missione con la campagna salvata in localStorage ('rl-camp') su ogni telefono al tavolo. Motore: RLEG. */
const RLV={
 KEY:'rl-camp',
 load(){try{const c=JSON.parse(ST(RLV.KEY)||'null');return c&&Array.isArray(c.party)?c:null}catch(e){return null}},
 save(c){if(!c||!c.party)return;const o=RLV.load();if(o&&o.id===c.id&&(o.v|0)>=(c.v|0))return;ST(RLV.KEY,JSON.stringify(c))},
 // la campagna da portare in una nuova partita: quella salvata, o quella appena conclusa se più nuova
 campFor(){let c=RLV.load();if(G&&G.g==='rlegacy'&&G.over&&G.camp&&(!c||(G.camp.id===c.id&&(G.camp.v|0)>(c.v|0))||!c.id))c=G.camp;
  if(!c){c=RLEG.newCamp();c.id=rid();RLV.save(c)}if(!c.id){c.id=rid();ST(RLV.KEY,JSON.stringify(c))}return c},
 reset(){const c=RLEG.newCamp();c.id=rid();ST(RLV.KEY,JSON.stringify(c));return c},
 card(id,o={}){if(!id)return`<div class="card rlc back ${o.cls||''}" ${o.style?`style="${o.style}"`:''}>${RLA.back()}</div>`;const s=o.s||G,d=RLEG.def(s,id);
  return`<div class="card rlc ${d.k==='e'?'foe':''} ${o.cls||''}" ${o.style?`style="${o.style}"`:''} ${o.attrs||''}>${RLA.svg(d,{id,corr:s.corr&&s.corr.includes(id)})}${o.dv?`<i class="dv">${o.dv}</i>`:''}</div>`},
 foeCard(s,en,cls){return`<div class="card rlc foe ${cls||''}">${RLA.svg({k:'e',f:en.f,v:RLEG.effStr(s),c:en.c,nm:en.nm},{hp:Math.max(0,en.hp-en.dmg)})}</div>`},
 icons(cl,px){return(cl==='W'?['W']:(cl||'').split('')).map(k=>RLA.icon(k,px||18)).join('')},
 /* carta in parole: per la lente (mouse fermo, tocco lungo) e per chi non vede le figure */
 dice(s,id){if(/^XS/.test(id))return'Giullare: classe a scelta, senza immunità';const d=RLEG.def(s,id);if(d.k==='x')return'Giullare: chi lo reclama attacca senza immunità';
  const cl=(d.c==='W'?['W']:(d.c||'').split('')).filter(k=>RLEG.CL[k]).map(k=>RLEG.CL[k].n+': '+RLEG.CL[k].d).join(' · ');return`${d.nm}, forza ${RLEG.val(s,id)}${cl?' · '+cl:' · senza classe'}${s.corr.includes(id)?' · corrotto: ignora le immunità e brucia una carta':''}`},
 /* mano: un ventaglio fino a sei carte, due file sopra (sul telefono; sul computer le file si affiancano). Valore e classe sempre scoperti */
 mano(s,hand,o){const rend=(c,x)=>RLV.card(c,{...x,attrs:(x.attrs||'')+` aria-label="${esc(RLV.dice(s,c))}"`});if(hand.length<=6)return fanH(hand,rend,o);
  const same=seen.h&&seen.h.owner===viewer(),prima=new Set(same?seen.h.ids:[]),nuova=c=>seen.h!==null&&!prima.has(c);
  const h=`<div class="hand rl-file" id="hand">${fanRowsH(hand.map(c=>`<div class="slot ${ui.sel.includes(c)?'sel':''}">${rend(c,{cls:(o.mine?'':'off ')+(nuova(c)?'deal':''),attrs:`data-a="sel" data-v="${c}" tabindex="0" role="button"`,dv:o.dv?o.dv(c):0})}</div>`),6)}</div>`;seen.h={owner:viewer(),ids:hand};return h},
 name(s){return s.modo==='libera'?RLEG.LIB.n:'Missione '+s.mis+' · '+RLEG.MIS[s.mis].n},
 info(s){return s.modo==='libera'?RLEG.LIB:RLEG.MIS[s.mis]},
 rules(s){const f=s.fx,t=[];
  if(f.ricresce)t.push(['Teste che ricrescono','Una testa non finita col danno esatto torna in fondo al mazzo con 10 di vita (una volta). Col danno esatto viene bandita.']);
  if(f.esp)t.push(['Esperimenti','+1 forza al nemico per ogni carta bandita (massimo +5).']);
  if(f.spore)t.push(['Spore','Chi cede brucia la carta in cima alla riserva.']);
  if(f.mem)t.push(['Memoria','Le carte giocate contro il nemico vengono bandite quando cade (gli animali no).']);
  if(f.zona)t.push(['Zona missione','Quando pari un colpo, la carta col prossimo valore della scala (A, 2, 3…) va nella zona: +1 forza al nemico per carta. Al 10 la rinascita riporta gli scarti nella riserva.']);
  if(f.vento)t.push(['Vento','A ogni nuovo nemico ognuno passa una carta a caso a sinistra.']);
  if(f.pile)t.push(['Compagni dispersi','30 carte sono in tre pile: una volta per turno puoi bandire una carta della mano per riportarne una negli scarti. Col danno esatto un disperso torna in cima alla riserva.']);
  if(f.trad)t.push(['Traditori','Forza +8, immuni alla loro classe. Ascia: colpo +5 · Scudo: ogni attacco −3 · Pozione: si rigenerano di 5 · Liuto: strappano una carta dalla riserva.']);
  if(f.boss)t.push(['Lira la Corrotta','80 di vita, immune a liuto e scudo, ogni attacco fa 3 danni in meno, a ogni colpo brucia una carta della riserva.']);
  if(f.corr)t.push(['Corruzione','Dopo il 2º e il 6º nemico caduto un eroe estratto a sorte si corrompe: ignora le immunità, ma a ogni uso brucia una carta.']);
  return t},
 chips(s){return RLV.rules(s).map(([n,d])=>`<span class="rl-rule">${esc(n)} ${infoH(esc(d))}</span>`).join('')}
};
function rlegacyH(){if(ui.tv)return rlegacyTVH();const s=G;if(s.phase==='prep')return rlPrepH(s);
 if(s.over)RLV.save(s.camp);
 const cover=needCover(),mine=myTurn(),owner=viewer(),okHand=!cover&&owner>=0,sel=ui.sel,cname=esc(s.names[s.cur]);
 const hand=okHand?s.hands[owner].slice().sort((a,b)=>RLEG.val(s,a)-RLEG.val(s,b)||(a<b?-1:1)):[];
 const rsel=mine?sel.filter(c=>s.hands[s.cur].includes(c)):[],scelta=mine&&s.phase==='play'&&rsel.length&&ui.rlsac==null,no=scelta?RLEG.checkPlay(s,rsel):null,pv=scelta&&!no?RLEG.preview(s,rsel):null;
 const en=ui.viewEn||s.en;let foe='',dopo=null;
 if(en){const str=RLEG.effStr(s),left=Math.max(0,en.hp-en.dmg),tot=s.castle.length+1+s.kills;
  if(pv&&!pv.jester)dopo=RGV.esito(RLEG,s,{t:'play',cards:rsel.slice(),dev:pv.devour?(ui.rldev??2):0},en.hp);
  const vd=dopo&&dopo.resta!=null?dopo.resta:left,sd=pv&&pv.shield&&dopo&&dopo.colpo!=null&&!dopo.cade?dopo.colpo:str;
  const mods=[];if(en.red)mods.push('scudo −'+en.red);if(s.fx.esp&&s.ban.length)mods.push('banditi +'+Math.min(5,s.ban.length));if(s.fx.zona&&s.mz.length)mods.push('zona +'+s.mz.filter(c=>RLEG.def(s,c).k!=='p').length);
  // tracciati come sulla plancia: forza a sinistra, vita a destra (0-60), con il segnalino d'ottone sul valore
  const trk=(v,lab,cls)=>`<div class="rl-trk ${cls}" aria-label="${lab} ${v}"><small>${lab}</small><div class="rl-rul"><i style="bottom:${Math.min(60,v)/60*100}%"><b>${v}</b></i></div></div>`;
  foe=`<section class="rl-foe" data-misura="pezzi:1:1.4:0:300">${RLA.mappa()}${trk(str,'FORZA','l')}<div class="rl-en" id="boss">${RLV.foeCard(s,en,'xl')}</div><div class="rl-st">
   <div class="rl-enm">${esc(en.nm)}</div>
   <div class="rl-hp"><i style="width:${vd/en.hp*100}%"></i>${vd<left?`<i class="via" style="left:${vd/en.hp*100}%;width:${(left-vd)/en.hp*100}%"></i>`:''}<b>${dopo&&dopo.resta!=null?(dopo.cade?`${left} → cade`:`${left} → ${vd}`):`${left}<small> / ${en.hp}</small>`}</b></div>
   <div class="rl-stats"><span class="rl-str" title="Forza: il colpo che subirai">${ic('spada',16)}<b>${str}${sd!==str?` → ${sd}`:''}</b></span><span class="rl-imm">Immune ${RLV.icons(en.c,20)||'a nulla'}</span></div>
   ${mods.length?`<div class="rl-mods">${mods.join(' · ')}</div>`:''}
   <div class="rl-prog"><span>Nemico ${s.kills+1} di ${tot}</span><div aria-hidden="true">${Array.from({length:tot},(_,i)=>`<i class="${i<s.kills?'ok':i===s.kills?'now':''}"></i>`).join('')}</div></div></div>${trk(left,'VITA','r')}</section>`}
 const pila=(id,nome,n,c,cls)=>`<div class="pile" id="${id}">${c}<span>${nome}</span><b>${n}</b></div>`,vuota='<i class="rl-empty"></i>',cima=(l,cls)=>l.length?RLV.card(l[l.length-1],{cls:'mini '+(cls||''),attrs:`aria-label="${esc(RLV.dice(s,l[l.length-1]))}"`}):vuota;
 const piles=`<div class="rl-piles">${pila('pres','Riserva',s.res.length,s.res.length?RLV.card(null,{cls:'mini'}):vuota)}${pila('pdisc','Scarti',s.disc.length,cima(s.disc))}${pila('pban','Banditi',s.ban.length,cima(s.ban,'ban'))}</div>`;
 const disp=s.stacks?`<div class="rl-stk">${s.stacks.map((x,k)=>`<button class="b ${ui.rlsac!=null?'on':''}" data-a="rlsacr" data-v="${k}" ${ui.rlsac==null||!x.length||!mine?'disabled':''}>Dispersi ${k+1} (${x.length})</button>`).join('')}</div>`:'';
 const note=RLV.chips(s)+(s.rel||[]).map(r=>`<span class="rl-relic">${esc(RLEG.REL[r].n.split(' ')[0])} ${infoH('<b>'+esc(RLEG.REL[r].n)+'</b><br>'+esc(RLEG.REL[r].d))}</span>`).join('');
 const zona=s.fx.zona?`<div class="rl-zona" aria-label="Zona missione">${Array.from({length:10},(_,i)=>`<i class="${s.mz[i]?'on':''}">${i?i+1:'A'}</i>`).join('')}</div>`:'';
 const campo=RGV.campo(s,s.mats.map((m,p)=>[p,m]).filter(x=>x[1].length),c=>RLV.card(c,{cls:'sm '+(seen.p.has(c)?'':'pop'),attrs:`data-c="${c}" aria-label="${esc(RLV.dice(s,c))}"`}),'rl-field');seen.p=new Set(s.played);
 const scelgo=s.phase==='pick'&&mine;
 const pls=HUD.posti(s,i=>({sotto:`<i>${carteTxt(s.hands[i].length)}</i>`,ris:s.n===1?[['corona',s.jl,'Giullari']]:[],tgt:scelgo,tocco:scelgo?['rlpick',i]:null}));
 let stato,ctl='';
 if(s.over||ui.anim)stato=RGV.stato('&nbsp;','',0);
 else if(cover||!mine)stato=RGV.stato(`Tocca a ${cname}<span class="dots"></span>`,ui.busy?'invio mossa…':s.phase==='discard'?'deve parare '+s.owed:s.phase==='pick'?'sceglie chi reclama il giullare':s.phase==='magic'?'sceglie la carta del Mago':'sta formando l’attacco',0);
 else if(s.phase==='play'){let t='Scegli le carte dell’attacco';
  if(ui.rlsac!=null)t=`<span class="chip sh">Sacrifichi ${esc(RLEG.nm(s,ui.rlsac))}: scegli una pila di dispersi</span>`;
  else if(ui.rlsj&&s.n===1&&s.jl)t='Giullare: scegli la sua classe';
  else if(no)t=`<span class="chip w">${esc(no)}</span>`;
  else if(pv&&pv.jester)t='<span class="chip sh">Giullare: chi lo reclama attacca senza immunità</span>';
  else if(pv)t=`<span class="chip atk">danno ${pv.dmg}${pv.mult>1?' (×'+pv.mult+')':''}</span>${pv.heal?`<span class="chip hl2">${RLA.icon('C',14)} ${pv.heal} in riserva</span>`:''}${pv.druid?`<span class="chip hl2">${RLA.icon('D',14)} tornano gli scarti</span>`:''}${pv.draw?`<span class="chip sh">${RLA.icon('B',14)} pesca ${pv.draw}</span>`:''}${pv.chant?`<span class="chip sh">${RLA.icon('T',14)} tutti pescano ${pv.chant}</span>`:''}${pv.shield?`<span class="chip sh">${RLA.icon('P',14)} forza −${pv.shield}</span>`:''}${pv.mage?`<span class="chip sh">${RLA.icon('M',14)} scopre ${Math.min(10,pv.atk)+(s.rel.includes('emblema')?2:0)}</span>`:''}${pv.blk.length?`<span class="chip off">${RLV.icons(pv.blk.join(''),14)} immune</span>`:''}${pv.corr?'<span class="chip w">corrotto: brucia una carta</span>':''}`
    +RGV.poi(dopo,s.hands[s.cur].filter(c=>!rsel.includes(c)).reduce((a,c)=>a+RLEG.val(s,c),0),pv.draw||pv.chant)
    +(pv.devour?`<span class="rl-dev">Divora ${[0,1,2,3].map(k=>`<button class="b ${(ui.rldev??2)===k?'on':''}" data-a="rldev" data-v="${k}">${k}</button>`).join('')}</span>`:'');
  stato=RGV.stato(RGV.tocca('forma l’attacco')+(s.jx?' <em class="rl-jx">senza immunità</em>':'')+infoH('Una carta, un animale con un’altra carta, oppure carte della stessa forza (totale massimo '+(s.rel.includes('flauto')?15:10)+'). Puoi anche cedere: subirai il colpo.'),t,1);
  if(ui.rlsj&&s.n===1&&s.jl)ctl=`<button class="b" data-annulla data-a="rlsj">Annulla</button>${'GPCB'.split('').map(k=>`<button class="b" data-a="rlsolo" data-v="${k}">${RLA.icon(k,18)} ${RLEG.CL[k].n}</button>`).join('')}`;
  else ctl=confermaH({si:['rlplay','','Attacca'+(pv&&!pv.jester?` (${RLEG.atkOf(s,rsel)})`:'')],no:sel.length||ui.rlsac!=null?['rlvia']:null,spento:!pv})
   +(s.stacks&&!s.sac&&rsel.length===1&&ui.rlsac==null?'<button class="b" data-a="rlsac">Sacrifica</button>':'')+(sel.length?'':`<button class="b" data-a="rlyc">Cedi…</button>${s.n===1&&s.jl?`<button class="b" data-a="rlsj">Giullare (${s.jl})</button>`:''}`)}
 else if(s.phase==='discard'){const sm=rsel.reduce((t,c)=>t+RLEG.val(s,c),0);
  stato=RGV.stato(`${ic('spada',18)} ${multiLocal()?`Il nemico colpisce ${cname}`:'Il nemico ti colpisce'}: para ${s.owed}`+infoH('Scarta carte per almeno '+s.owed+' punti. Con la mano piena puoi fingerti morto e scartarla tutta, qualunque sia la somma.'),RGV.metro(sm,s.owed),1,1);
  ctl=`<button class="b" data-a="rlauto">Suggerisci</button>${confermaH({si:['rldisc','','Para il colpo'],spento:sm<s.owed})}${RLEG.canFeign(s)?'<button class="b" data-a="rlfeign">Fingiti morto</button>':''}`}
 else if(s.phase==='pick'){stato=RGV.stato('Giullare in campo: chi lo reclama?','attaccherà senza immunità',1);ctl=s.names.map((n,i)=>`<button class="b" data-a="rlpick" data-v="${i}">${esc(n)}</button>`).join('')}
 else if(s.phase==='magic'){stato=RGV.stato('Scegli una carta del Mago','si aggiunge all’attacco'+infoH('Il mago e la carta scelta vengono banditi quando il nemico cade.'),1);ctl='<button class="b" data-a="rlmago" data-v="">Nessuna</button>'}
 const magic=s.phase==='magic'?`<div class="rl-magic"><h3>${RLA.icon('M',22)} Il Mago scopre ${s.rev.length===1?'una carta':s.rev.length+' carte'}</h3><div class="rl-rev">${s.rev.map((c,i)=>`<button class="rl-revc" data-a="rlmago" data-v="${c}" ${mine?i<9?`data-k="${i+1}"`:'':'disabled'} aria-label="${esc(RLV.dice(s,c))}">${RLV.card(c,{cls:'sm'})}</button>`).join('')}</div></div>`:'';
 const mano=cover?coverH(s.cur):okHand?RLV.mano(s,hand,{mine:mine&&['play','discard'].includes(s.phase),dv:s.phase==='discard'&&mine?c=>RLEG.val(s,c):null}):'';
 return HUD.html({titolo:GN('rlegacy'),fatti:[esc(RLV.name(s)),en?`Nemico <b>${s.kills+1}</b> di ${s.castle.length+1+s.kills}`:''].filter(Boolean),posti:pls,tavolo:`<div class="rl">${foe}${note?`<div class="rl-rules">${note}</div>`:''}${zona}${disp}<div class="rl-giu">${piles}${magic||campo}</div></div>`,stato,azioni:ctl,mano,
  fine:`${rlEndH(s)}${ui.yc&&s.phase==='play'&&mine?RGV.cedi('rlyield','rlyn',`Non attacchi e subisci comunque il colpo${s.fx.spore?'; le spore bruciano una carta della riserva':''}.`):''}`})}
/* percorso della campagna: ogni tappa si tocca e dice che missione è */
function rlPercorsoH(s){const c=s.camp,q=ui.rlm>=1&&ui.rlm<=12?ui.rlm:s.mis,st=i=>c.done.includes(i)?'ok':i===s.mis?'now':'';
 return`<div class="rl-box"><h3>La campagna <small>${c.done.length} missioni compiute su 12</small></h3><div class="rl-path">${Array.from({length:12},(_,k)=>k+1).map(i=>`<button class="${st(i)} ${i===q?'on':''}" data-a="rlmis" data-v="${i}" aria-pressed="${i===q}" aria-label="Missione ${i}: ${esc(RLEG.MIS[i].n)}">${i}</button>`).join('')}</div>
  <p class="rl-qui"><b>${q} · ${esc(RLEG.MIS[q].n)}</b> ${st(q)==='ok'?'compiuta':st(q)==='now'?'da giocare adesso':'ancora da raggiungere'}${c.fails[q]?`, tentativi falliti: ${c.fails[q]}`:''}</p><div class="rl-leg"><span><i class="ok"></i>compiuta</span><span><i class="now"></i>adesso</span><span><i></i>da raggiungere</span></div></div>`}
function rlPrepH(s){const mi=RLV.info(s),c=s.camp,mine=myTurn(),cname=esc(s.names[s.cur]);
 const spent=s.prep.merc.reduce((t,x)=>t+RLEG.CAT[x].cost,0);
 const camp=s.modo==='libera'?`<div class="rl-box"><p class="muted">Spedizioni libere vinte: ${(c.lib||{}).w||0} · perse: ${(c.lib||{}).l||0}</p><p>Ostacolo: <b>${esc(RLEG.BANE[s.bane])}</b> · Aiuto: <b>${s.boon==='oro'?'3 monete per i mercenari':esc(RLEG.REL[s.boon].n)}</b></p></div>`:rlPercorsoH(s);
 const party=c.party.filter(x=>!c.torn.includes(x)),corr=s.corr.length,carta=id=>RLV.card(id,{cls:'sm',attrs:`aria-label="${esc(RLV.dice(s,id))}"`});
 const merc=s.coins?`<div class="rl-box"><h3>Mercenari <small>${s.coins-spent} ${s.coins-spent===1?'moneta':'monete'} su ${s.coins}</small> ${infoH('Dopo una sconfitta la Compagnia riceve oro: 1 moneta, poi 2, poi 3… I mercenari valgono solo per questo tentativo.')}</h3><div class="rl-merc">${RLEG.MERC.filter((id,i,a)=>a.findIndex(x=>RLEG.CAT[x].nm===RLEG.CAT[id].nm&&RLEG.CAT[x].c===RLEG.CAT[id].c)===i||s.prep.merc.includes(id)).map(id=>{const on=s.prep.merc.includes(id);
   return`<button class="rl-mc ${on?'on':''}" data-a="rlmerc" data-v="${id}" ${mine?'':'disabled'} aria-pressed="${on}">${carta(id)}<small>${esc(RLEG.CAT[id].nm)}</small></button>`}).join('')}</div></div>`:'';
 const beast=c.beasts?`<div class="rl-box"><h3>Belva della missione ${infoH('Una sola belva per missione: si abbina a un’altra carta e ne copia la forza, aggiungendo la sua classe.')}</h3><div class="rl-merc">${['bG','bP','bC','bB'].map(id=>`<button class="rl-mc ${s.prep.beast===id?'on':''}" data-a="rlbeast" data-v="${id}" ${mine?'':'disabled'} aria-pressed="${s.prep.beast===id}">${carta(id)}<small>${esc(RLEG.CAT[id].nm)}</small></button>`).join('')}</div></div>`:'';
 const solo=s.n===1,stato=mine?RGV.stato(solo?'Tutto pronto?':'Chi inizia?'+infoH('Nella campagna inizia chi vuole: decidetelo insieme.'),solo?'Parti quando vuoi':'scegliete insieme il primo eroe',1):RGV.stato(`${cname} prepara la missione<span class="dots"></span>`,'',0);
 const start=!mine?'':solo?'<button class="b play" data-conferma data-a="rlstart" data-v="0">Inizia la missione</button>':s.names.map((n,i)=>`<button class="b" data-a="rlstart" data-v="${i}">${esc(n)}</button>`).join('');
 return HUD.html({titolo:GN('rlegacy'),cls:'prep',fatti:[s.modo==='libera'?'Dopo la campagna':'Missione <b>'+s.mis+'</b> di 12'],posti:HUD.posti(s,()=>({})),stato,azioni:start,tavolo:`<div class="rl rl-prep" data-sc><div class="rl-scroll"><h2>${esc(mi.n)}</h2><em>${esc(mi.luogo)}</em><p>${esc(mi.intro)}</p>${s.modo==='camp'?`<p class="muted">In palio: ${esc(mi.premio)}</p>`:''}
  <div class="rl-rules">${RLV.chips(s)}</div></div>${camp}
  <div class="rl-box rl-party"><span>Compagnia <b>${party.length}</b> carte</span>${corr?`<span>Corrotti <b>${corr}</b></span>`:''}${c.torn.length?`<span>Perduti <b>${c.torn.length}</b></span>`:''}<span class="rl-rel">${(s.rel||[]).map(r=>`<span class="rl-relic">${esc(RLEG.REL[r].n)} ${infoH(esc(RLEG.REL[r].d))}</span>`).join('')}</span>${mine&&s.modo==='camp'&&(c.done.length||Object.keys(c.fails).length)?'<button class="h2-txt rl-reset" data-a="rlreset">Ricomincia la campagna…</button>':''}</div>
  ${merc}${beast}</div>`,fine:`${ui.rlrc?`<div class="modal"><div class="box col"><h2>Ricominciare la campagna?</h2><p>Si torna alla missione 1 con la Compagnia di partenza. Su questo telefono i progressi vanno persi.</p><button class="b play" data-annulla data-a="rlrcno">No, continua così</button><button class="b" data-a="rlrcok">Sì, ricomincia</button></div></div>`:''}`})}
function rlEndH(s){if(!s.over||ui.anim)return'';const w=s.over.win,mi=RLV.info(s),c=s.camp,next=s.modo==='camp'&&w&&!c.fin;
 return`<div class="modal late" style="--late:${(.6*SP).toFixed(2)}s"><div class="box endbox ${w?'win':'lose'}"><div class="crown">${ic(w?'corona':'teschio',44)}</div><h2>${w?(s.modo==='camp'&&c.fin&&s.mis===12?'Il regno è salvo!':'Missione compiuta!'):'Missione fallita'}</h2>
  <p>${esc(w?mi.win:mi.lose)}</p>${w&&s.modo==='camp'?`<p class="rl-prize">${esc(mi.premio)}</p>`:''}${!w?`<p class="muted">${esc(s.over.reason||'')}</p>${s.modo==='camp'?`<p class="muted">La Compagnia riceve oro per i mercenari: ${RLEG.tri(c.fails[s.mis]||0)} monete al prossimo tentativo.</p>`:''}`:''}
  <p class="muted">Nemici sconfitti: ${s.kills}${s.corr.length>(s.camp.corr||[]).length?'':''}</p>
  <div class="col"><button class="b play" data-a="rematch">${next?'Prossima missione':w?'Nuova spedizione':'Riprova'}</button><button class="b disc" data-a="tolobby">Torna alla stanza</button></div></div></div>`}
function rlClick(a,v){const s=G;
 if(a==='sel'){if(!myTurn()||!['play','discard'].includes(s.phase))return;const i=ui.sel.indexOf(v);i<0?ui.sel.push(v):ui.sel.splice(i,1);ui.err='';ui.rlsac=null;Snd.play(i<0?'sel':'unsel');return render()}
 if(a==='rlplay'){const c=ui.sel.filter(x=>s.hands[s.cur].includes(x)),pv=RLEG.preview(s,c);return dispatch({t:'play',cards:c,dev:pv&&pv.devour?(ui.rldev??2):0})}
 if(a==='rlvia'){ui.sel=[];ui.rlsac=null;ui.err='';Snd.play('unsel');return render()}
 if(a==='rlmis'){ui.rlm=+v;return render()}
 if(a==='rldev'){ui.rldev=+v;return render()}
 if(a==='rldisc')return dispatch({t:'discard',cards:ui.sel.filter(x=>s.hands[s.cur].includes(x))});
 if(a==='rlauto'){ui.sel=RLEG.bestDiscard(s);return render()}
 if(a==='rlfeign')return dispatch({t:'feign'});
 if(a==='rlyc'){ui.yc=true;return render()}if(a==='rlyn'){ui.yc=false;return render()}if(a==='rlyield'){ui.yc=false;return dispatch({t:'yield'})}
 if(a==='rlpick')return dispatch({t:'pick',to:+v});
 if(a==='rlmago')return dispatch({t:'mago',c:v||null});
 if(a==='rlsj'){ui.rlsj=!ui.rlsj;return render()}if(a==='rlsolo'){ui.rlsj=false;return dispatch({t:'solo',k:v})}
 if(a==='rlsac'){ui.rlsac=ui.sel[0];return render()}
 if(a==='rlsacr'){const c=ui.rlsac;ui.rlsac=null;return dispatch({t:'sacr',c,k:+v})}
 if(a==='rlmerc')return dispatch({t:'merc',id:v});if(a==='rlbeast')return dispatch({t:'beast',id:v});
 if(a==='rlstart')return dispatch({t:'start',first:+v});
 if(a==='rlreset'){ui.rlrc=true;return render()}if(a==='rlrcno'){ui.rlrc=false;return render()}
 if(a==='rlrcok'){ui.rlrc=false;RLV.reset();const S=seatsNow().slice();return startGame('rlegacy',S,{modo:s.modo,camp:RLV.load()})}}
const RLFX={async pre(prev,ns,own){const ev=ns.ev,pl=ev.find(e=>e.t==='play'),dc=ev.find(e=>e.t==='disc'||e.t==='feign');
  const rend=(c,o)=>RLV.card(c,Object.assign({s:ns},o));
  if(pl){Snd.play('whoosh');const items=own&&cap&&cap.length?cap:avatarItems(pl.p,pl.c);await flyCards(items,'#boss',{fade:false,scale:.6},rend)}
  else if(dc&&own&&cap&&cap.length){Snd.play('whoosh');await flyCards(cap,'#pdisc',{scale:.3,rot:30},rend)}
  const kill=ev.find(e=>e.t==='kill');if(kill&&prev&&prev.en){const hit=ev.find(e=>e.t==='hit');ui.viewEn=Object.assign({},prev.en,{dmg:prev.en.dmg+(hit?hit.v:0)})}return{}},
 async run(prev,ns){for(const e of ns.ev){
  if(e.t==='imm'){Snd.play('immune');flt('#boss','immune','w',0,-40);await W(260)}
  else if(e.t==='heal'){Snd.play('heal');flt('#pres','+'+e.v,'hl');await W(260)}
  else if(e.t==='draw'){Snd.play('draw');flt('#pres','pesca '+e.v,'sh');await W(240)}
  else if(e.t==='shield'){Snd.play('shield');flt('#boss','−'+e.v,'sh',40,0);await W(240)}
  else if(e.t==='devour'){Snd.play('impact');flt('#pban','+'+e.v,'atk');await W(240)}
  else if(e.t==='hit'){Snd.play('impact');shake(e.v>15?10:5);const c=ctr('#boss');burst(c.x,c.y,['#c9a0ff','#fff'],18);flt('#boss','−'+e.v,'atk',0,-20);await W(320)}
  else if(e.t==='guard'){Snd.play('rock');flt('#boss','bloccato','sh');await W(260)}
  else if(e.t==='kill'){Snd.play('kill');const c=ctr('#boss');burst(c.x,c.y,['#e3b53a','#c9a0ff','#fff'],40,{v:7});if(e.exact)flt('#boss','danno esatto!','hl',0,-40);await W(600);ui.viewEn=null;render()}
  else if(e.t==='next'){Snd.play('enemy');await W(200)}
  else if(e.t==='atk'){Snd.play('atk');await W(200)}
  else if(e.t==='corr'){Snd.play('nope');say(e.c?'Corruzione! '+RLEG.nm(ns,e.c)+' è corrotto':'La corruzione non trova nessuno');await W(500)}
  else if(e.t==='zona'){Snd.play('chip');await W(120)}else if(e.t==='rinascita'){Snd.play('redeem');say('Rinascita! Gli scarti tornano nella riserva');await W(500)}
  else if(e.t==='vento'){Snd.play('whoosh');say('Il vento strappa una carta a ognuno');await W(400)}
  else if(e.t==='burn'){Snd.play('boom');await W(200)}
  else if(e.t==='magic'){Snd.play('redeem');await W(200)}
  else if(e.t==='jester'){Snd.play('pick');await W(200)}
  else if(e.t==='win'){Snd.play('win');confetti()}else if(e.t==='lose')Snd.play('lose')}}};
/* ultima mossa: solo le carte appena giocate */
MOSSE.rlegacy={segna:e=>e.t==='play'?[].concat(e.c||[]).map(c=>`#played [data-c="${c}"]`):e.t==='disc'?'#pdisc .card':null};
