/* ================= BESTIE ASSETATE DI POTERE =================
   Ogni posto mostra le carte che ha giocato, grandi e sovrapposte (il valore sta in alto a sinistra e resta sempre visibile); un tocco ne apre il testo.
   Il promemoria delle carte, con le copie già uscite, è sempre a lato del tavolo sul computer e nel foglio «Carte» sul telefono. */
const PPI={10:'#f2a0a8',9:'#cfb0e8',8:'#9ad4dc',7:'#ffc08a',6:'#d8bf90',5:'#a4dca0',4:'#a0c8f4',3:'#f4a8c4',2:'#dcd890',1:'#bcb0f4',0:'#c0c8d4'};
const PTX={10:'Se la giochi, sei eliminato.',9:'Chi ha il Re dei Gatti lo scambia con la tua carta.',8:'Scambia la tua carta con quella di un giocatore.',7:'Tutti rimettono la carta nel mazzo e ne ricevono una nuova.',6:'Guardi la carta messa da parte e puoi scambiarla con la tua.',5:'Un giocatore gioca la sua carta, senza effetto, e ne pesca un’altra.',4:'La tua carta è al sicuro fino al tuo prossimo turno.',3:'Confronti in segreto la carta con un giocatore: il più basso è eliminato.',2:'Guardi la prima carta del mazzo e la rimetti dove vuoi.',1:'Nomina un numero (non 1): se il giocatore ce l’ha, è eliminato.',0:'Se a fine round la tieni, batte il Re dei Gatti.'};
const PSH={10:'se lo giochi sei fuori',9:'prende il Re a chi ce l’ha',8:'scambi la carta con uno',7:'tutti cambiano carta',6:'guardi la carta da parte',5:'uno deve giocare la sua',4:'sei protetto per un giro',3:'confronto: il più basso esce',2:'guardi la prima e la sposti',1:'indovina il numero di uno',0:'alla fine batte il Re'};
const pcardH=(v,o={})=>`<div class="pc ${o.txt?'txt ':''}${o.cls||''}" style="--pb:${PPI[v]}" ${o.attrs||''} aria-label="${v}, ${esc(PETS.NAMES[v])}: ${PTX[v]}"><b class="pval">${v}</b><i>${PART.svg(v)}</i><span>${esc(PETS.NAMES[v])}</span>${o.txt?`<p>${PTX[v]}</p>`:''}</div>`;
const pbackH=cls=>`<div class="pc back ${cls||''}"><i>${PART.svg(10)}</i></div>`;
const pgetH=(n,m)=>`<span class="pget" aria-label="${n} gettoni su ${m}">${Array.from({length:Math.max(n,m)},(_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}</span>`;
/* copie già uscite, solo ciò che tutti vedono: giocate, scoperte all'eliminazione, scoperte all'inizio in due */
function pUscite(s){const u={};[...s.played.flat(),...s.out.filter(c=>c!=null),...s.aside.up].forEach(c=>{u[c]=(u[c]||0)+1});return u}
function pLegH(s){const u=pUscite(s);return[10,9,8,7,6,5,4,3,2,1,0].map(v=>{const n=PETS.COUNTS[v],k=Math.min(n,u[v]||0);
 return`<div class="plr${k===n?' via':''}"><b style="--pb:${PPI[v]}">${v}</b><span><em>${esc(PETS.NAMES[v])}</em><small>${PSH[v]}</small></span><u aria-label="${n-k} su ${n} ancora in giro">${Array.from({length:n},(_,i)=>`<i class="${i<n-k?'on':''}"></i>`).join('')}</u></div>`}).join('')}
function petsH(){const s=G,v=viewer(),cover=needCover(),mine=myTurn()&&!cover&&!s.over,ph=s.phase,res=s.res,fineR=ph==='round'&&res;
 const key=s.gid+':'+s.evn;if(ui.pk2!==key){ui.pk2=key;ui.pw=null;ui.pt=null;ui.pn=null;ui.pins=null;ui.pinf=null}
 const fatti=[`round <b>${s.round}</b>`,`vince chi arriva a <b>${s.target}</b> gettoni`,`mazzo <b>${s.deck.length}</b>`];
 /* scelta: carta, poi bersaglio, poi numero */
 const due=mine&&ph==='play'&&s.drawn!=null,card=!due?null:ui.pw==='d'?s.drawn:ui.pw==='h'?s.hands[v]:null,serve=card!=null&&[1,3,5,8].includes(card),tg=serve?PETS.targets(s,v,card===5):[];
 if(serve&&tg.length===1&&ui.pt==null)ui.pt=tg[0];
 let scheda='',cosa='',az='';const P=GIRO.passa(s);
 if(mine){
  if(due&&card==null)cosa=GIRO.pc()?'Scegli la carta da giocare: l’altra resta in mano':'Gioca una carta, tieni l’altra';
  else if(due){const nome=PETS.NAMES[card],num=card===1&&ui.pt!=null,ok=!serve||!tg.length||(ui.pt!=null&&(card!==1||ui.pn!=null));
   cosa=serve&&!tg.length?'Sono tutti protetti: non succederà nulla':!serve?PTX[card]:ui.pt==null?'Su chi?':card===1?`Che numero ha ${esc(s.names[ui.pt])}?`:PTX[card];
   if(serve&&tg.length>1&&!num)scheda=`<div class="gsc"><div>${tg.map((i,k)=>`<button class="b${ui.pt===i?' on':''}" data-a="pt" data-v="${i}" data-k="${k+1}">${esc(s.names[i])}${i===v?' (tu)':''}</button>`).join('')}</div></div>`;
   if(num){const u=pUscite(s);scheda=`<div class="gsc pnum"><div>${[0,2,3,4,5,6,7,8,9,10].map(n=>{const r=PETS.COUNTS[n]-(u[n]||0)-(s.hands[v]===n&&ui.pw!=='h'?1:0)-(s.drawn===n&&ui.pw!=='d'?1:0);return`<button class="b${ui.pn===n?' on':''}${r>0?'':' via'}" data-a="pn" data-v="${n}" ${n<10?`data-k="${n}"`:''} aria-label="${n}: ne restano ${Math.max(0,r)}"><b>${n}</b><small>${r>0?'×'+r:'uscito'}</small></button>`}).join('')}</div></div>`}
   az=confermaH({testo:serve&&ui.pt!=null&&tg.length?`${nome} su ${esc(s.names[ui.pt])}${ui.pn!=null&&card===1?', numero '+ui.pn:''}`:'',si:['pplay','','Gioca '+nome],no:['pvia'],spento:!ok})}
  else if(ph==='dig'){cosa='La carta messa da parte, solo per te: la scambi con la tua?';scheda=`<div class="pguarda">${pcardH(s.peek.card)}<p>${PTX[s.peek.card]}</p></div>`;az='<button class="b" data-a="pdig" data-v="0" data-annulla>Lasciala lì</button><button class="b play" data-a="pdig" data-v="1">Scambia con la mia</button>'}
  else if(ph==='trap'){const n=s.deck.length,opz=[[0,'In cima'],[1,'Seconda'],[2,'Terza'],[Math.floor(n/2),'A metà'],[n,'In fondo']].filter(([i])=>i<=n).filter(([i],k,a)=>a.findIndex(x=>x[0]===i)===k);
   cosa='Era la prima del mazzo: dove la rimetti?';scheda=`<div class="pguarda">${pcardH(s.peek.card)}<div class="gsc"><div>${opz.map(([i,l],k)=>`<button class="b${ui.pins===i?' on':''}" data-a="pins" data-v="${i}" data-k="${k+1}">${l}</button>`).join('')}<button class="b" data-a="pins" data-v="r" data-k="6">${ic('dado',16)} A caso</button></div></div></div>`;
   az=confermaH({si:['ptrap','','Rimetti la carta'],spento:ui.pins==null})}
  else if(ph==='round'){cosa='Il vincitore prende un gettone e comincia';az='<button class="b play" data-a="pnext">Prossimo round</button>'}}
 else if(!s.over&&!cover)cosa=ph==='dig'?'guarda la carta messa da parte':ph==='trap'?'rimette una carta nel mazzo':ph==='round'?'fa partire il prossimo round':'';
 const bers=i=>serve&&tg.length>1&&tg.includes(i)&&!(card===1&&ui.pt!=null)?['pt',i]:null,stato=i=>s.hands[i]==null&&!fineR?'eliminato':s.shield[i]&&s.hands[i]!=null?'protetto':'';
 /* un posto: carte giocate; a fine round la carta che aveva in mano */
 const posto=i=>{const c=fineR?(res.reveal&&res.reveal[i]!=null?res.reveal[i]:res.hands[i]!=null?res.hands[i]:res.out[i]):null,vince=fineR&&res.win.includes(i),t=bers(i),tocca=t?'':'data-a="pinfo" role="button" tabindex="0"';
  const l=s.played[i].map(x=>pcardH(x,{attrs:`${tocca} data-v="${x}"`}));if(!fineR&&s.out[i]!=null)l.push(pcardH(s.out[i],{cls:'x',attrs:`${tocca} data-v="${s.out[i]}"`}));
  return GIRO.posto(s,i,{act:i===s.cur&&!s.over&&!fineR,out:s.hands[i]==null&&!fineR,tgt:t,cls:(vince?'vince ':'')+(ui.pt===i&&serve?'mirato ':'')+(i===v?'io':''),
   nota:vince?'vince il round':stato(i)?`<span class="pst ${s.hands[i]==null?'ko':'ok'}">${ic(s.hands[i]==null?'teschio':'scudo',13)}${stato(i)}</span>`:'',
   corpo:fineR?`<div class="pfin">${c!=null?pcardH(c):''}</div>`:l.length?GIRO.fila(l):'<small class="pvuoto">nessuna carta giocata</small>'})};
 const centro=`<div class="pmezzo"><div class="pmazzo">${pbackH()}<span>${s.deck.length} nel mazzo</span></div>${s.aside.down!=null?`<div class="pdap">${pbackH()}<span>da parte</span></div>`:''}${s.aside.up.map(c=>`<div class="pdap">${pcardH(c,{attrs:`data-a="pinfo" data-v="${c}" role="button" tabindex="0"`})}<span>scoperta</span></div>`).join('')}</div>`;
 const tavolo=`<div class="quadro gtavolo ppan"><aside class="gleg pleg">${pLegH(s)}</aside>${GIRO.html(s,{io:v,posto,centro,mio:v>=0?posto(v):''})}</div>`;
 const posti=HUD.posti(s,i=>({punti:pgetH(s.tok[i],s.target),ris:s.shield[i]&&s.hands[i]!=null?[['scudo','','protetto']]:[],out:s.hands[i]==null&&!fineR,trn:!!s.shield[i],tgt:!!bers(i),tocco:bers(i)}));
 let mano='';
 if(v>=0&&!cover&&!fineR&&!s.over){const cs=s.hands[v]==null?[]:due?[['h',s.hands[v]],['d',s.drawn]]:[['h',s.hands[v]]];
  mano=cs.length?`<div class="phand">${cs.map(([w,c],k)=>pcardH(c,{txt:1,cls:(ui.pw===w?'sel ':'')+(due?'can':''),attrs:due?`data-a="pw" data-v="${w}" role="button" tabindex="0"${card==null?` data-k="${k+1}"`:''}`:''})).join('')}</div>`:'<p class="kfuori">Sei fuori dal round: guarda come va a finire.</p>'}
 const wn=s.over?s.over.wins:[];
 let fine=GIRO.fine(s,s.over?`Vince ${wn.map(i=>esc(s.names[i])).join(' e ')}!`:'','',s.over?s.names.map((n,i)=>[n,s.tok[i],s.tok[i]===1?'gettone':'gettoni',wn.includes(i)]):null);
 if(ui.pinf!=null)fine+=GIRO.foglio('pinfo',ui.pinf==='carte'?'Le carte del mazzo':esc(PETS.NAMES[ui.pinf]),ui.pinf==='carte'?`<p class="pspi">I pallini pieni sono le copie ancora in giro.</p><div class="pleg">${pLegH(s)}</div>`:`<div class="pinf">${pcardH(ui.pinf)}<p>${PTX[ui.pinf]}</p></div>`);
 return HUD.html({titolo:GN('pets'),fatti,posti,tavolo,scheda:cover?'':scheda,stato:cover?P.stato:fineR&&!s.over?HUD.riga(res.win.map(i=>esc(s.names[i])).join(' e ')+(res.win.length>1?' vincono il round':' vince il round'),esc(s.log[s.log.length-1]||''),mine,cosa):HUD.stato(s,'',cosa),azioni:cover?P.azioni:az,mano,fine,schede:GIRO.schede(['pinfo','carte','diario','Carte'])})}
function petsClick(a,v){const s=G;
 if(a==='pinfo'){ui.pinf=v===''||v==null?null:v==='carte'?(ui.pinf==='carte'?null:v):+v;return render()}
 if(!myTurn())return;
 if(a==='pw'){ui.pw=ui.pw===v?null:v;ui.pt=null;ui.pn=null;Snd.play('sel');return render()}
 if(a==='pvia'){if(ui.pn!=null)ui.pn=null;else if(ui.pt!=null&&PETS.targets(s,s.cur,false).length>1)ui.pt=null;else{ui.pw=null;ui.pt=null}return render()}
 if(a==='pt'){ui.pt=+v;return render()}
 if(a==='pn'){ui.pn=+v;return render()}
 if(a==='pplay'){const x={t:'play',which:ui.pw};if(ui.pt!=null)x.to=ui.pt;if(ui.pn!=null)x.num=ui.pn;return dispatch(x)}
 if(a==='pdig')return dispatch({t:'dig',swap:v==='1'});
 if(a==='pins'){ui.pins=v==='r'?Math.floor(Math.random()*(s.deck.length+1)):+v;return render()}
 if(a==='ptrap'&&ui.pins!=null)return dispatch({t:'trap',i:ui.pins});
 if(a==='pnext')return dispatch({t:'next'})}
const PTFX={async pre(){return{}},async run(prev,ns){for(const e of ns.ev){
  if(e.t==='draw'){Snd.play('deal');await W(120)}
  else if(e.t==='play'||e.t==='forced'){Snd.play('whoosh');if(e.t==='forced')GIRO.scritta(e.p,'gioca '+e.c,'gold');await W(300)}
  else if(e.t==='out'){Snd.play('boom');GIRO.scritta(e.p,'eliminato');await W(700)}
  else if(e.t==='swap'||e.t==='shuffle'||e.t==='dig'||e.t==='trap'){Snd.play('draw');await W(280)}
  else if(e.t==='duel'){Snd.play('atk');GIRO.scritta(e.q,'confronto','gold');await W(400)}
  else if(e.t==='guess'){Snd.play(e.ok?'redeem':'err');if(!e.ok)GIRO.scritta(e.q,'sbagliato','gry');await W(360)}
  else if(e.t==='round'){Snd.play('redeem');e.win.forEach(i=>GIRO.scritta(i,'+1 gettone','gold'));await W(400)}}
  endFx(ns)}};
