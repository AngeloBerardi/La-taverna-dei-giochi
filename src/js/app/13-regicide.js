/* pila del castello: lo spessore dice quante carte restano (taglio delle carte in 49d) */
function pileH(id,label,n,face){return`<div class="pile ${n?'':'empty'}" id="${id}"><div class="stk" style="--hp:${Math.min(16,Math.round(n*.45)+1)}px">${n?`<i class="mz3-c"></i>${face?cardH(face,{}):cardH('',{back:1})}`:''}</div>${label}${n?`<b>${n}</b>`:''}</div>`}
/* ---- pezzi comuni ai tre Regicidi (anche 22p-regicide-legacy.js e 22q-regicide-x.js) ---- */
const RGV={
 /* che cosa succede con questa mossa, provandola sul motore: solo ciò che è pubblico (danno, colpo del nemico), mai le carte pescate.
    resta = vita dopo il colpo (null se non si sa ancora), colpo = danno che si subirà (null se non si sa ancora) */
 esito(E,s,a,vita){const r=E.act(s,a);if(r.err)return null;const ev=r.s.ev,k=ev.find(e=>e.t==='kill'),c=ev.find(e=>e.t==='atk');
  if(k)return{cade:true,esatto:!!k.exact,resta:0,colpo:0};
  return{cade:false,resta:ev.some(e=>e.t==='hit')?Math.max(0,vita-r.s.en.dmg):null,colpo:c?c.v:ev.some(e=>e.t==='block'||e.t==='guard')?0:null}},
 /* la conseguenza, in una targhetta accanto alle altre: il nemico cade, oppure quanto colpirà e quanto resta in mano per pararlo */
 poi(e,mano,pesca){if(!e)return'';if(e.cade)return`<span class="chip hl">${e.esatto?'colpo esatto!':'il nemico cade'}</span>`;if(e.colpo==null)return'';
  return e.colpo?`<span class="chip ${mano<e.colpo&&!pesca?'w':'poi'}">poi subisci ${e.colpo}, in mano ${mano}${pesca?'+':''}</span>`:'<span class="chip hl">nessun colpo</span>'},
 /* carte sul campo raccolte per giocatore, col nome sopra: si vede chi ha giocato cosa. g = [[giocatore, carte]…], rend(carta) → html */
 campo(s,g,rend,cls=''){return`<div class="battle rg-campo ${cls}" id="played">${g.map(([p,l])=>`<div class="rg-gr">${s.names[p]!=null?`<small>${esc(s.names[p])}</small>`:''}<div class="rg-ca">${l.map(c=>`<span>${rend(c)}</span>`).join('')}</div></div>`).join('')||'<span class="muted">Il campo di battaglia è vuoto</span>'}</div>`},
 gruppi(s){const m=new Map();s.played.forEach((c,i)=>{const p=(s.chi||[])[i]??-1;m.has(p)?m.get(p).push(c):m.set(p,[c])});return[...m]},
 /* riga di stato con altezza fissa: scegliere le carte non fa saltare il tavolo */
 stato(forte,cosa,mio,colpo){return`<div class="rg-st${colpo?' colpo':''}">${HUD.riga(forte,esc(G.log[G.log.length-1]||''),mio,`<span class="rg-prev">${cosa||''}</span>`)}</div>`},
 tocca:t=>multiLocal()?`${esc(G.names[G.cur])}, ${t}`:t[0].toUpperCase()+t.slice(1),
 metro(n,su){return`<span class="meter ${n>=su?'ok':''}"><i style="width:${Math.min(100,n/su*100)}%"></i><b>${n} / ${su}</b></span>`},
 cedi(a,no,testo){return`<div class="modal"><div class="box col"><h2>Cedere il turno?</h2><p>${testo}</p><button class="b play" data-a="${a}">Sì, cedi</button><button class="b" data-annulla data-a="${no}">No, torna indietro</button></div></div>`}
};
const SEMETXT={H:'Cuori: gli scarti tornano nella Taverna',D:'Quadri: si pescano carte',C:'Fiori: danno doppio',S:'Picche: il nemico colpisce meno'};
function regicideH(){
 if(ui.tv)return regicideTVH();
 const X=G.g==='regix',E=X?RGX:RG; /* Regicidio X: stessa vista, in più classi e tratti (22q-regicide-x.js) */
 if(X&&G.camp&&G.fase!=='fight')return RX.campH(G);
 if(ui.story&&ui.cfg)ui.cfg=false; /* la storia aperta dal menu di gioco prende il posto del menu */
 const s=Mz.s(),en=ui.viewEn||s.en,cur=s.cur,cover=needCover(),mine=myTurn(),cname=esc(s.names[cur]),sel=ui.sel;
 const owner=viewer(),okHand=!cover&&owner>=0;
 const hand=okHand?s.hands[owner].slice().sort((a,b)=>E.cv(a)-E.cv(b)||(a<b?-1:1)):[];
 const ob=s.phase==='discard'&&mine,A=X?RX.ACTS:ACTS;
 /* anteprima della scelta: serve accanto al nemico e nella riga di stato */
 const scelta=mine&&s.phase==='play'&&sel.length,no=scelta?E.checkPlay(s,sel):null,pw=X&&!!ui.pw,pv=scelta&&!no?(X?RGX.preview(s,sel,pw):RG.preview(s,sel)):null;
 let boss='',dopo=null,fatti=[];
 if(en){const rk=P(en.c).r,su=P(en.c).s,hp=X?RGX.hpE(en):RG.hpOf[rk],atk=X?RGX.atkBase(en,s):RG.atOf[rk],eff=Math.max(0,atk-en.sh),left=Math.max(0,hp-en.dmg);
  if(pv&&!pv.jester)dopo=RGV.esito(E,s,{t:'play',cards:sel.slice(),pw},hp);
  const vd=dopo&&dopo.resta!=null?dopo.resta:left,sd=pv&&pv.shield?Math.max(0,eff-pv.shield):eff;
  const tot=s.total||12,n=Math.min(tot,tot-s.castle.length);
  fatti=X&&s.camp?[RX.tappa(s)]:[`${A[rk][0]} · ${A[rk][1]}`,`Nemico <b>${n}</b> di ${tot}`];
  boss=`<div class="rg-mis" data-misura="pezzi:1:1.4:0:330"><div class="boss ${su}${s.caduto?' caduto':''}" id="boss"><div class="frame">${cardH(en.c,{cls:'xl',boss:1,attrs:`aria-label="${RN[rk]} di ${SN[su]}: ${esc(titolo(en.c))}"`})}</div>
   <div class="imm ${en.can?'off':''}">IMMUNE ${X?RX.simboli(en):SYM[su]}</div>${X?RX.sigillo(en):''}
   <div class="gem atk" id="gatk" title="Attacco">${eff}<small>ATT</small></div><div class="gem hp" id="ghp" title="Vita">${left}<small>VITA</small></div>${en.sh?`<div class="gem sh" title="Scudo dalle Picche">−${en.sh}</div>`:''}
   ${sd!==eff&&!(dopo&&dopo.cade)?`<div class="rg-dopo att" aria-label="Attacco dopo la giocata: ${sd}">${ic('freccia',14)}${sd}</div>`:''}${dopo&&dopo.resta!=null?`<div class="rg-dopo vita ${dopo.cade?'ko':''}" aria-label="Vita dopo la giocata: ${vd}">${dopo.cade?ic(dopo.esatto?'corona':'teschio',16):ic('freccia',14)+vd}</div>`:''}</div></div>
  <div class="nameplate"><span class="rib">${RN[rk]} di ${SN[su]}</span><em>${esc(titolo(en.c))} · ${X&&en.tr?`<b class="rxtrn">${RGX.TR[en.tr].n}</b> · `:''}${X?RX.imm(en):en.can?'immunità annullata':IMMTXT[su]}</em><div class="hpbar"><i style="width:${vd/hp*100}%"></i>${vd<left?`<i class="via" style="left:${vd/hp*100}%;width:${(left-vd)/hp*100}%"></i>`:''}</div></div>`}
 const campo=RGV.campo(s,RGV.gruppi(s),c=>cardH(c,{cls:'sm '+(seen.p.has(c)?'':'pop'),attrs:`data-c="${c}" aria-label="${E.fmt(c)}"`}));seen.p=new Set(s.played);
 const scelgo=s.phase==='pick'&&mine;
 const pls=HUD.posti(s,i=>({sotto:(X?RX.mini(s,i):'')+`<i>${carteTxt(s.hands[i].length)}</i>`,ris:s.n===1?[['corona',s.jl,'Jolly rimasti']]:[],tgt:scelgo,tocco:scelgo?['pick',i]:null}));
 const jolly=s.n===1&&s.jl?`<button class="b" data-a="flip">Jolly (${s.jl})</button>`:'';
 let stato,ctl='';
 if(s.over||ui.anim)stato=RGV.stato('&nbsp;','',0);
 else if(cover||!mine)stato=RGV.stato(`Tocca a ${cname}<span class="dots"></span>`,ui.busy?'invio mossa…':s.phase==='discard'?`deve scartare ${s.owed} per il danno`:s.phase==='pick'?'sceglie chi gioca dopo':'sceglie che cosa giocare',0);
 else if(s.phase==='play'){let t='Scegli le carte da giocare';
  if(no)t=`<span class="chip w">${esc(no)}</span>`;
  else if(pv&&pv.jester)t='<span class="chip sh">annulla l’immunità, poi scegli chi gioca</span>';
  else if(pv)t=`<span class="chip atk">danno ${pv.dmg}${pv.x2?' (×2)':''}</span>${pv.pw?`<span class="chip pw">${RGX.CLS[s.cls[cur]].p}</span>`:''}${pv.heal?`<span class="chip hl">♥ ${pv.heal} in Taverna</span>`:''}${pv.drawFull?(pv.draw?`<span class="chip sh">♦ pesca ${pv.draw}</span>`:'<span class="chip off">♦ mano piena</span>'):''}${pv.shield?`<span class="chip sh">♠ attacco −${pv.shield}</span>`:''}${pv.ign?`<span class="chip off" title="Il nemico è immune">${[...pv.ign].map(x=>SYM[x]).join(' ')} immune</span>`:''}`
   +RGV.poi(dopo,E.sum(s.hands[cur].filter(c=>!sel.includes(c))),pv.draw);
  stato=RGV.stato(RGV.tocca('tocca a te')+infoH('Gioca una carta, un Asso con un’altra carta, o carte uguali che sommano al massimo 10. Puoi anche cedere, ma subirai comunque l’attacco.'),t,1);
  ctl=confermaH({si:['play','','Attacca'+(sel.length&&!no?` (${E.sum(sel)})`:'')],no:sel.length?['annulla']:null,spento:!sel.length||!!no})+(sel.length?'':`<button class="b" data-a="yieldask">Cedi…</button>${jolly}`)}
 else if(s.phase==='discard'){const sm=E.sum(sel);
  stato=RGV.stato(`${ic('spada',18)} ${multiLocal()?`Il nemico colpisce ${cname}`:'Il nemico ti colpisce'}: para ${s.owed}`+infoH('Scarta carte per almeno '+s.owed+' punti: il numero rosso è il loro valore.'),RGV.metro(sm,s.owed),1,1);
  ctl=`<button class="b" data-a="auto">Suggerisci</button>`+confermaH({si:['disc','','Para il colpo'],spento:sm<s.owed})+jolly}
 else if(s.phase==='pick'){stato=RGV.stato('Hai giocato il Jolly','scegli chi gioca dopo',1);ctl=s.names.map((n,i)=>`<button class="b" data-a="pick" data-v="${i}">${esc(n)}</button>`).join('')}
 const mano=cover?coverH(cur):okHand?fanH(hand,(c,o)=>cardH(c,{...o,attrs:o.attrs+` aria-label="${E.fmt(c)}${SEMETXT[P(c).s]?' · '+SEMETXT[P(c).s]:' · annulla l’immunità del nemico'}"`})+(X?RX.sig(s,c):''),{mine:mine&&!scelgo,dv:ob?c=>E.cv(c):null}):'';
 return HUD.html({titolo:GN(s.g),fatti,posti:pls,
  tavolo:`<div class="rgt tavolo3"><div class="side cas">${pileH('pcastle','Castello',s.castle.length)}</div>${boss}<div class="side pil">${pileH('ptav','Taverna',s.tav.length)}${pileH('pdisc','Scarti',s.disc.length,s.disc.length?s.disc[s.disc.length-1]:null)}</div>${campo}${oggettoH('calice')}</div>`,
  scheda:X?RX.barra(s,okHand?owner:-1):'',stato,azioni:ctl,mano,
  fine:`${endH()}${ui.yc&&s.phase==='play'&&mine?RGV.cedi('yield','yieldno','Non giochi nessuna carta e subisci comunque l’attacco del nemico'+(X&&en&&en.tr==='spi'?', con 5 danni in più: è Spinoso':'')+'.'):''}${X?RX.info(s):''}${storyH()}`})}
function regClick(a,v){const s=G;
 if(s.g==='regix'&&RX.click(a,v))return;
 if(a==='sel'){if(!myTurn()||s.phase==='pick')return;const i=ui.sel.indexOf(v);i<0?ui.sel.push(v):ui.sel.splice(i,1);ui.err='';Snd.play(i<0?'sel':'unsel');return render()}
 if(a==='play'){const pw=s.g==='regix'&&!!ui.pw;ui.pw=false;return dispatch({t:'play',cards:ui.sel.slice(),pw})}
 if(a==='disc')return dispatch({t:'discard',cards:ui.sel.slice()});
 if(a==='auto'){ui.sel=ENG[s.g].bestDiscard(s);return render()}
 if(a==='yieldask'){ui.yc=true;return render()}if(a==='yieldno'){ui.yc=false;return render()}if(a==='yield'){ui.yc=false;return dispatch({t:'yield'})}if(a==='flip')return dispatch({t:'flip'});
 if(a==='pick')return dispatch({t:'pick',to:+v})}
/* la mossa si racconta in fasi: ui.view.s è il tavolo com'era più ciò che è già successo; runFx (06-effetti.js) lo aggiorna evento per evento */
async function regPre(prev,ns,own){const ev=ns.ev,pl=ev.find(e=>e.t==='play'),dc=ev.find(e=>e.t==='disc'),kill=ev.find(e=>e.t==='kill'),x=pl||dc;
 if(kill&&prev&&prev.en)ui.viewEn=prev.en;if(!x||!prev||!prev.en||!x.c)return{};
 Snd.play('whoosh');Mz.uscita=uscita(x.p);const chi=(prev.chi||[]).slice();while(chi.length<prev.played.length)chi.push(-1);
 ui.viewEn=prev.en;ui.view={s:{...prev,log:ns.log,over:null,hands:prev.hands.map((h,i)=>i===x.p?h.filter(c=>!x.c.includes(c)):h),...(pl?{played:[...prev.played,...pl.c],chi:[...chi,...pl.c.map(()=>pl.p)]}:{disc:[...prev.disc,...dc.c]})}};
 Mz.ev=[x];render.ora();Mz.ev=null;
 /* gli scarti degli altri: le carte escono dalla loro mano e si scoprono andando sulla pila */
 if(dc&&dc.p!==viewer()){const da=Mz.uscita,a=Mz.dove('#pdisc .stk');if(da&&a)dc.c.slice(0,8).forEach((c,i)=>Mz.vola({n:cardH(c),da,a,att:i*70,giro:1,rz:+Mz.storta(c,8)}))}
 await Mz.ferme();return{}}
/* un passo del racconto: cambia il tavolo mostrato e aspetta le carte */
async function regPasso(e,cambia){const v=ui.view&&ui.view.s;if(!v)return;Object.assign(v,cambia);if(cambia.en)ui.viewEn=cambia.en;Mz.ev=[e];render.ora();Mz.ev=null}
/* n dorsi da una pila all'altra (o al posto di chi pesca) */
const regDorsi=(da,a,n,att=0)=>Array.from({length:Math.min(5,n)},(_,i)=>{const D=Mz.dove(da),A=Mz.dove(a);return D&&A?Mz.vola({n:cardH('',{back:1}),da:D,a:{...A,w:Math.min(A.w,D.w)},att:att+i*65,rz:i*4-8,dur:300}):0});
/* il nemico cade: si inclina, si spegne e la sua carta va negli scarti, o coperta in cima alla Taverna se il colpo era esatto */
async function regCade(esatto){const b=document.querySelector('#boss'),c=b&&b.querySelector('.card');if(!c||!Mz.vivo())return Mz.att(500);
 await Promise.race([b.animate([{transform:'none',filter:'none'},{transform:'translateY(-10px) rotate(-3deg)',filter:'brightness(1.7)',offset:.25},{transform:'translateY(16px) rotate(9deg) scale(.94)',filter:'brightness(.55) saturate(.4)'}],{duration:520*SP,easing:'ease-in',fill:'forwards'}).finished.catch(()=>0),Mz.att(620)]);
 const D=Mz.rett(c);if(ui.view&&ui.view.s){ui.view.s.caduto=1;render.ora()}await Mz.vola({n:c,da:D,a:Mz.dove(esatto?'#ptav .stk':'#pdisc .stk'),rz0:9,rz:esatto?0:12,giro:esatto?2:0,dur:480})}
