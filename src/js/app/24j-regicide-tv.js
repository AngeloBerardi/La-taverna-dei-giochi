/* ---- Regicidio e Regicidio X sullo schermo comune (?tv=CODICE): il tavolo del castello del telefono (cornice, panno, dorsi: 49d-tavolo-vero.css), visto dritto ----
   Castello, Taverna e Scarti a sinistra, nemico dipinto al centro, a destra le carte giocate da ognuno; i giocatori siedono attorno con le sole carte coperte.
   Solo informazioni pubbliche: niente mani, solo quante carte ha ciascuno; del Castello solo il grado dei nemici futuri, mai il seme (il mazzo è coperto).
   Gli id (#boss, #gatk, #ghp, #played, #ptav, #pdisc, #dm<i>, #av<i>) sono quelli del telefono: il racconto della mossa (regPre, runFx) è lo stesso. */
const RTV={
 // percorso dei 12 nemici: 4 Fanti, 4 Regine, 4 Re. Sconfitti = segnati, attuale = acceso (con seme), futuri = solo grado
 percorsoH(s){const fatti=s.en?12-s.castle.length-1:12,cur=s.en?P(s.en.c):null;
  return'<div class="rtv-path" aria-label="Percorso nel castello">'+Array.from({length:12},(_,i)=>{const r='JQK'[Math.floor(i/4)],stato=i<fatti?'done':i===fatti&&s.en?'now':'next';
   return`<span class="${stato} r${r}">${stato==='now'?r+SYM[cur.s]:r}</span>`}).join('')+'</div>'},
 stato(s){const n=esc(s.names[s.cur]);
  if(s.over)return s.over.win?'Il castello è liberato':'Il regno è perduto';
  if(s.phase==='discard')return`<b>${n}</b> deve scartare carte per <b>${s.owed}</b> punti`;
  if(s.phase==='pick')return`<b>${n}</b> ha giocato il Jolly: sceglie chi gioca dopo`;
  return`Tocca a <b>${n}</b>: attacca o cede`},
 finaleH(s){if(!s.over)return'';const w=s.over.win,fatti=s.en?12-s.castle.length-1:12;
  return`<div class="tv3-end rtv-end ${w?'win':'lose'}"><div class="tv3-endbox"><div class="tv3-crown">${ic(w?'corona':'teschio',72)}</div><h2>${w?'Regicidio compiuto!':'Il regno è perduto'}</h2>
   <p>${w?'Tutti e 12 i sovrani corrotti sono caduti.':esc(s.over.reason||'')}</p><p>Nemici sconfitti: ${fatti} su 12</p></div></div>`},
 /* i poteri dei semi; quello a cui il nemico è immune è spento e lo dice */
 poteriH(en,X){const imm=en&&!en.can?(X?RX.simboli(en):SYM[P(en.c).s]):'';
  return`<ul class="rtv-leg">${[['H','Cuori','gli scarti tornano nella Taverna'],['D','Quadri','si pescano carte'],['C','Fiori','danno doppio'],['S','Picche','il nemico colpisce meno']].map(([k,n,t])=>{const no=imm.includes(SYM[k]);
   return`<li class="${k}${no?' no':''}"><i>${SYM[k]}</i><span><b>${n}</b>${no?'immune: nessun effetto':t}</span></li>`}).join('')}</ul>`},
 bossH(s,en,X){const rk=P(en.c).r,su=P(en.c).s,hp=X?RGX.hpE(en):RG.hpOf[rk],atk=X?RGX.atkBase(en,s):RG.atOf[rk],eff=Math.max(0,atk-en.sh),left=Math.max(0,hp-en.dmg);
  return`<div class="rtv-boss"><div class="boss ${su}${s.caduto?' caduto':''}" id="boss"><div class="frame">${cardH(en.c,{cls:'xl',boss:1})}</div>
   <div class="imm ${en.can?'off':''}">IMMUNE ${X?RX.simboli(en):SYM[su]}</div>${X?RX.sigillo(en):''}
   <div class="gem atk" id="gatk">${eff}<small>ATTACCO</small></div><div class="gem hp" id="ghp">${left}<small>VITA</small></div>${en.sh?`<div class="gem sh">−${en.sh}</div>`:''}</div>
   <div class="nameplate"><span class="rib">${RN[rk]} di ${SN[su]}</span><em>${esc(titolo(en.c))} · ${en.can?'immunità annullata':X?RX.imm(en):IMMTXT[su]}</em>${X&&en.tr?`<em class="rtv-tr"><b>${RGX.TR[en.tr].n}</b>: ${esc(RGX.TR[en.tr].d)}</em>`:''}
    <div class="hpbar"><i style="width:${left/hp*100}%"></i><b>${left} / ${hp}</b></div></div></div>`},
 /* i posti attorno: uno in basso al centro, due in basso, tre e quattro anche negli angoli in alto */
 POSTI:{1:['b'],2:['bl','br'],3:['al','ar','b'],4:['al','ar','br','bl']},
 tavoloH(s,en,X){const pila=(id,t,n,face)=>pileH(id,t,n,face);
  return`<div class="rtv-tav tavolo3 n${s.n}">
   <div class="rtv-cas">${pila('pcastle','Castello',s.castle.length)}${RTV.percorsoH(s)}</div>
   <div class="rtv-pil">${pila('ptav','Taverna',s.tav.length)}${pila('pdisc','Scarti',s.disc.length,s.disc.length?s.disc[s.disc.length-1]:null)}</div>
   ${en?RTV.bossH(s,en,X):''}
   ${RGV.campo(s,RGV.gruppi(s),c=>cardH(c,{cls:'sm',attrs:`data-c="${c}"`}),'rtv-field')}
   ${s.names.map((_,i)=>`<div class="rtv-p p-${RTV.POSTI[s.n][i]}">${dorsiH(i,s.hands[i].length)}${targaH(s,i,{act:i===s.cur&&!s.over,tv:1,c:TVT.pc(i),sotto:carteTxt(s.hands[i].length)})}</div>`).join('')}</div>`}
};
function regicideTVH(){
 if(G.g==='regix'&&G.camp&&G.fase!=='fight'){document.documentElement.dataset.tv3='';return`<div class="rxtvwrap">${RX.campH(G)}</div>`}
 const s=Mz.s(),X=s.g==='regix',en=ui.viewEn||s.en,A=X?RX.ACTS:ACTS,rk=en?P(en.c).r:'K';
 const righe=s.names.map((n,i)=>`<li class="${i===s.cur&&!s.over?'act':''}" style="--pc:${TVT.pc(i)}"><i class="tv3-dot"></i><span class="tv3-n">${esc(n)}</span><b class="tv3-vp">${s.hands[i].length}<small>${s.hands[i].length===1?'carta':'carte'}</small></b>${X?`<span class="tv3-st"><span><b>${RGX.CLS[s.cls[i]].n}</b> · ${RGX.CLS[s.cls[i]].p}${s.pw[i]?' (usato)':''}</span></span>`:''}</li>`).join('')
  +(s.n===1?`<li style="--pc:#a463e0"><i class="tv3-dot"></i><span class="tv3-n">Jolly</span><b class="tv3-vp">${s.jl}</b></li>`:'');
 return TVT.page(s,{cls:'rtv',sub:X&&s.camp?RX.tappa(s):`${A[rk][0]} · ${A[rk][1]} · nemico ${Math.min(12,12-s.castle.length)} di 12`,state:RTV.stato(s),vero:RTV.tavoloH(s,en,X),
  right:`<div class="tv3-lt">Carte in mano</div><ul class="tv3-pl rtv-pl">${righe}</ul>`,foot:RTV.poteriH(en,X),end:RTV.finaleH(s)})}
