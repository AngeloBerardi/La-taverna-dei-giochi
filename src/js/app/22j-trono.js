/* ================= DIETRO IL TRONO =================
   Al centro la fila in corso con cinque posti e, accanto al mazzo, fin dove si può pescare e quanto si rischia. Attorno i mazzetti degli altri,
   in basso i miei. Scambio e distruzione: si tocca una carta, si vede come cambiano i punti, si conferma. */
const TCI={king:['#a87a10','#fbe9a8'],queen:['#8e2a6b','#f4cbe4'],general:['#a32a2a','#f6c4bc'],jester:['#1f7a4c','#bff0d2'],judge:['#33479a','#cad3f8'],assassin:['#353a48','#c4c9d6'],prophet:['#5a3a9a','#dccbf6'],minstrel:['#a8541a','#f8d8b4'],alchemist:['#17706e','#b8eeea']};
const TTX={king:'Non scambi se in fila hai meno carte dei tuoi Re.',queen:'Non distruggi se in fila non hai più carte delle tue Regine.',general:'Una volta a turno: −3 alla carta.',jester:'Una volta a turno: +1 o −1 alla carta.',judge:'Ripeti un tuo potere già usato.',assassin:'Una volta a turno: −2 alla carta.',prophet:'Una volta a turno guardi la prima carta del mazzo.',minstrel:'Chi scambia con te può prendere solo lui.',alchemist:'Chi ti colpisce può distruggere solo lui.'};
const tcH=(t,o={})=>{const k=TCI[t];return`<div class="tkc ${o.cls||''}" style="--tc:${k[0]};--tl:${k[1]}" data-lente ${o.attrs||''} aria-label="${THRONE.NAMES[t]}, vale ${THRONE.VAL[t]}${o.n!=null?`, ${o.n} carte`:''}. ${TTX[t]}"><b class="tn">${THRONE.VAL[t]}</b><i>${TART.svg(t)}</i><span>${THRONE.NAMES[t]}</span>${o.n!=null?`<em class="${o.n>1?'ok':''}">×${o.n}</em>`:''}</div>`};
const tcBack=cls=>`<div class="tkc back ${cls||''}"><i>${ic('corona',40)}</i></div>`;
/* fin dove si può pescare: valore stampato dell'ultima carta, più ciò che i miei poteri possono togliere. La composizione del mazzo si ricava
   da ciò che è sul tavolo e negli scarti, quindi il rischio non svela nulla; l'ordine resta segreto. */
function tRischio(s){const n=s.row.length,m=s.deck.length?s.deck:s.discard,ult=n?THRONE.VAL[s.row[n-1]]:null,max=ult==null?9:Math.min(9,ult+THRONE.maxReduce(s,s.cur));
 return{ult,max,fine:m.includes('END'),carte:m.length,pc:m.length?Math.round(m.filter(t=>t!=='END'&&THRONE.VAL[t]>max).length/m.length*100):0}}
const tMie=(s,i)=>THRONE.TYPES.filter(t=>THRONE.cnt(s,i,t));
const tLegH=s=>THRONE.TYPES.map(t=>`<div class="tlr"><i style="--tc:${TCI[t][0]};--tl:${TCI[t][1]}">${TART.svg(t)}</i><b>${THRONE.VAL[t]}</b><span><em>${THRONE.NAMES[t]}</em><small>${TTX[t]}</small></span></div>`).join('');
function thH(){const s=G,v=viewer(),cover=needCover(),mine=myTurn()&&!cover&&!s.over,ph=s.phase,p=s.cur;
 const key=s.gid+':'+s.evn;if(ui.tk2!==key){ui.tk2=key;ui.tm=null;ui.tj=null}
 const st=THRONE.status(s),prova=a=>{const r=THRONE.act(s,a);return r.err?null:r.s},can=a=>!!prova(a),r=tRischio(s),last=s.row.length-1,eff=THRONE.curVal(s);
 /* carta toccabile per scambio o distruzione */
 const mossa=(m,i,t)=>m==='swap'?{t:'swap',to:i,take:t}:{t:'destroy',p:i,type:t},puo=(i,t)=>mine&&ui.tm&&can(mossa(ui.tm,i,t));
 const mazzetti=i=>tMie(s,i).map(t=>{const big=THRONE.largest(s,i,t),ok=puo(i,t);
  return tcH(t,{cls:(big?'forte ':'')+(s.used[i][t]&&big?'usato ':'')+(ui.tm&&mine?(ok?'tgt ':'no ')+(ui.tj===i+':'+t?'sel':''):''),n:THRONE.cnt(s,i,t),attrs:ok?`data-a="ttg" data-v="${i}:${t}" role="button" tabindex="0"`:''})}).join('');
 const posto=i=>GIRO.posto(s,i,{nota:`<b class="tpt">${THRONE.score(s,i)}</b> punti`,corpo:`<div class="tst">${mazzetti(i)||'<small class="tnes">nessun mazzetto</small>'}</div>`});
 const fila=`<div class="trow${st==='bust'?' bust':st==='eq'?' pari':''}">${Array.from({length:5},(_,k)=>k<=last?`<div class="tslot${k===last?' ora':''}">${tcH(s.row[k])}${k===last&&s.mod?`<strong>${THRONE.VAL[s.row[k]]} → ${eff}</strong>`:''}</div>`:`<div class="tslot vuoto"><span>${k===last+1&&!s.over?(r.ult==null?'?':'≤ '+r.ult):''}</span></div>`).join('')}</div>`;
 const vede=s.peek&&s.peek.p===v&&s.peek.card&&s.peek.card!=='END';
 const dice=st==='bust'?`<b class="ko">Troppo alta: ${eff} su ${THRONE.prevVal(s)}</b><small>abbassala con un potere o rinuncia</small>`:last>=4?'<b>Fila completa</b><small>raccogli o scambia</small>'
  :last<0?`<b>La prima carta va sempre bene</b><small>poi ognuna deve essere più bassa o pari</small>`:`<b>Puoi pescare fino a <u>${r.ult}</u></b><small>${r.max>r.ult?`fino a ${r.max} con i poteri · `:''}<span class="tris${r.pc>=40?' alto':''}">rischio ${r.pc}%</span></small>`;
 const centro=`<div class="tmid">${fila}<div class="tpes"><div class="tmazzo">${vede?tcH(s.peek.card):tcBack()}<span>${s.deck.length}</span></div><div class="tdice">${vede?`<b>In cima: ${THRONE.NAMES[s.peek.card]} (${THRONE.VAL[s.peek.card]})</b>`:s.peek&&s.peek.p===v?'<b class="ko">In cima: Fine del regno</b>':dice}${r.fine?`<small class="tfin">Fine del regno nel mazzo: 1 su ${r.carte}</small>`:''}</div></div></div>`;
 let scheda='',cosa='';const az=[],P=GIRO.passa(s);
 if(mine&&ph==='turn'){
  if(ui.tm){const no=['tmode',''],n=ui.tm==='swap';cosa=n?'Dai la fila a un altro e prendi una sua carta: quale?':'Pari! Tocca la carta da distruggere';
   if(ui.tj){const[q,t]=ui.tj.split(':'),x=prova(mossa(ui.tm,+q,t)),d=i=>THRONE.score(x,i)-THRONE.score(s,i),l=[...new Set([p,+q])];
    if(x)az.push(confermaH({testo:n?`${THRONE.NAMES[t]} per ${s.row.length===1?'una carta':s.row.length+' carte'}`:`${THRONE.NAMES[t]} di ${esc(s.names[q])}`,punti:l.map(i=>[s.names[i],d(i)]),si:['tok','',n?'Scambia':'Distruggi'],no}))}
   else az.push(confermaH({si:['tok','',n?'Scambia':'Distruggi'],no,spento:true}))}
  else{const pw=[],B=(d,t,x)=>`<button class="b" data-a="tpow" data-v="${d}">${t}<b>${x}</b></button>`,nome=THRONE.NAMES;
   if(s.row.length){['general','assassin'].forEach(k=>{if(THRONE.avail(s,p,k))pw.push(B(k,nome[k],k==='general'?'−3':'−2'))});if(THRONE.avail(s,p,'jester'))pw.push(B('jester||-1','Giullare','−1'),B('jester||1','Giullare','+1'))}
   if(THRONE.avail(s,p,'prophet')&&!s.peek)pw.push(B('prophet','Profeta','guarda'));
   if(THRONE.avail(s,p,'judge')&&s.row.length)['general','assassin','jester','prophet'].filter(k=>THRONE.largest(s,p,k)&&s.used[p][k]&&!(k==='prophet'&&s.peek)).forEach(k=>k==='jester'?pw.push(B('judge|jester|-1','Giudice','−1'),B('judge|jester|1','Giudice','+1')):pw.push(B('judge|'+k,'Giudice',k==='prophet'?'guarda':k==='general'?'−3':'−2')));
   if(pw.length)scheda=`<div class="tpw">${pw.join('')}</div>`;
   const rac=s.row.length&&st!=='bust'?prova({t:'collect'}):null,piu=rac?THRONE.score(rac,p)-THRONE.score(s,p):0,pesca=can({t:'reveal'}),scambi=s.row.length&&st!=='bust'&&s.names.some((_,i)=>i!==p&&tMie(s,i).some(t=>can(mossa('swap',i,t)))),distr=st==='eq'&&!s.destroyed&&s.names.some((_,i)=>tMie(s,i).some(t=>can(mossa('destroy',i,t))));
   cosa=st==='bust'?'La carta è troppo alta':st==='eq'&&distr?'Pari! Puoi distruggere una carta sul tavolo':!s.row.length?'Pesca per cominciare la fila':pesca?'Pesca ancora o fermati':'Raccogli la fila o scambiala';
   if(st==='bust')az.push('<button class="b play" data-a="tgive">Rinuncia alla fila</button>');
   else{az.push(`<button class="b${pesca?' play':''}" data-a="treveal" data-tasto="spazio" ${pesca?'':'disabled'}>Pesca${GIRO.tasto('Spazio')}</button>`,`<button class="b${pesca?'':' play'}" data-a="tcollect" ${rac?'data-conferma':'disabled'}>Raccogli${piu>0?` +${piu}`:''}${GIRO.tasto('Invio')}</button>`,`<button class="b" data-a="tmode" data-v="swap" ${scambi?'':'disabled'}>Scambia</button>`);
    if(distr)az.push('<button class="b" data-a="tmode" data-v="destroy">Distruggi</button>')}}}
 else if(mine&&ph==='overflow'){const q=s.pend.need[0];cosa=`Hai già 5 mazzetti: ${q.count>1?q.count+' carte':'una carta'} di ${THRONE.NAMES[q.type]} non ci ${q.count>1?'stanno':'sta'}`;
  scheda=`<div class="gsc"><span>Scarta un mazzetto per fare posto</span></div><div class="tpw">${tMie(s,p).map((t,k)=>`<button class="b" data-a="tdrop" data-v="${t}" data-k="${k+1}">${THRONE.NAMES[t]}<b>×${s.stacks[p][t]}</b></button>`).join('')}</div>`;az.push(`<button class="b play" data-a="tdrop" data-v="${q.type}">Scarta ${THRONE.NAMES[q.type]}</button>`)}
 else if(!s.over&&!cover&&ph==='overflow')cosa='sceglie che cosa scartare';
 const posti=HUD.posti(s,i=>({punti:THRONE.score(s,i),sotto:'punti'}));
 const tavolo=`<div class="quadro gtavolo tpan"><aside class="gleg tleg">${tLegH(s)}</aside>${GIRO.html(s,{io:v,posto,centro,sopra:1})}</div>`;
 const mano=v>=0&&!cover?`<div class="thand" data-m="gp${v}">${tMie(s,v).length?mazzetti(v):'<p class="kfuori">I tuoi mazzetti staranno qui: valgono da due carte in su.</p>'}</div>`:'';
 const win=s.over?s.over.wins:[];
 let fine=GIRO.fine(s,s.over?`Vince ${win.map(i=>esc(s.names[i])).join(' e ')}!`:'','È uscita la Fine del regno.',s.over?s.names.map((n,i)=>[n,s.over.scores[i],'punti',win.includes(i)]):null);
 if(ui.tinf)fine+=GIRO.foglio('tinfo','I personaggi',`<div class="tleg">${tLegH(s)}</div><p class="pspi">I poteri valgono per chi ha il mazzetto più grosso di quel personaggio (bordo dorato).</p>`);
 return HUD.html({titolo:GN('trono'),fatti:[`mazzo <b>${s.deck.length}</b>`,`scarti <b>${s.discard.length}</b>`,`fila <b>${s.row.length}</b>/5`,...(mine&&ph==='turn'&&s.row.length&&!ui.tm&&st!=='bust'?['<button class="h2-txt" data-a="tgive">Rinuncia alla fila</button>']:[])],posti,tavolo,scheda:cover?'':scheda,stato:cover?P.stato:HUD.stato(s,'',cosa),azioni:cover?P.azioni:az.join(''),mano,fine,schede:GIRO.schede(['tinfo','apri','diario','Personaggi'])})}
function thClick(a,v){
 if(a==='tinfo'){ui.tinf=!!v&&!ui.tinf;return render()}
 if(!myTurn())return;
 if(a==='treveal')return dispatch({t:'reveal'});
 if(a==='tcollect')return dispatch({t:'collect'});
 if(a==='tgive')return dispatch({t:'giveup'});
 if(a==='tmode'){if(!v&&ui.tj)ui.tj=null;else{ui.tm=v||null;ui.tj=null}Snd.play('sel');return render()}
 if(a==='ttg'){ui.tj=ui.tj===v?null:v;Snd.play('sel');return render()}
 if(a==='tok'){if(!ui.tj)return;const[q,t]=ui.tj.split(':');return dispatch(ui.tm==='swap'?{t:'swap',to:+q,take:t}:{t:'destroy',p:+q,type:t})}
 if(a==='tdrop')return dispatch({t:'drop',type:v});
 if(a==='tpow'){const[k,via,d]=v.split('|');if(k==='judge'){const x={t:'use',k:'judge',via};if(d)x.d=+d;return dispatch(x)}
  const x={t:'use',k};if(d)x.d=+d;return dispatch(x)}}
const THFX={async pre(){return{}},async run(prev,ns){for(const e of ns.ev){
  if(e.t==='reveal'){Snd.play('deal');await W(260)}
  else if(e.t==='bust'){Snd.play('err');GIRO.scritta(prev.cur,'la fila salta');await W(600)}
  else if(e.t==='power'){Snd.play('sel');GIRO.scritta(e.p,THRONE.NAMES[e.k],'gold');await W(240)}
  else if(e.t==='destroy'){Snd.play('boom');GIRO.scritta(e.q,'−1 '+THRONE.NAMES[e.c]);await W(500)}
  else if(e.t==='swap'){Snd.play('whoosh');await W(360)}
  else if(e.t==='collect'){Snd.play('draw');GIRO.scritta(e.p,'+'+e.n+(e.n>1?' carte':' carta'),'gold');await W(300)}
  else if(e.t==='reshuffle'){Snd.play('draw');say('Si rimescolano gli scarti: ora c’è anche la Fine del regno');await W(300)}}
  endFx(ns)}};
