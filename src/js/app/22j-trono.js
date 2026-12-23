/* ================= DIETRO IL TRONO =================
   Al centro la fila in corso con cinque posti e, accanto al mazzo, fin dove si può pescare e quanto si rischia. Attorno i mazzetti degli altri,
   in basso i miei. Scambio e distruzione: si tocca una carta, si vede come cambiano i punti, si conferma. */
/* lo scudo ha il colore del personaggio; tondo del valore e targhetta hanno il colore del tipo di potere (limite, da usare, difesa) */
const TCI={king:'#a9dcee',queen:'#f7aec8',alchemist:'#93c2ec',minstrel:'#f8a84e',judge:'#f8d44c',assassin:'#bbaee6',jester:'#c2de68',prophet:'#c99ede',general:'#f3e6bd'};
const TCAT={king:'lim',queen:'lim',general:'pot',jester:'pot',judge:'pot',assassin:'pot',prophet:'pot',minstrel:'dif',alchemist:'dif'};
const TTAG={king:['x','scambi'],queen:['x','colpi'],general:['','−3'],jester:['','±1'],judge:['','sblocca'],assassin:['','−2'],prophet:['','guarda'],minstrel:['scudo','scambi'],alchemist:['scudo','colpi']};
const TGRP={lim:'Limiti: valgono appena ne hai uno',pot:'Poteri: col mazzetto più grosso, una volta a turno',dif:'Difese: col mazzetto più grosso'};
const TTX={king:'Per scambiare servono in fila tante carte quanti Re hai.',queen:'Per distruggere servono in fila più carte delle tue Regine.',general:'Toglie 3 all’ultima carta.',jester:'Aggiunge o toglie 1 all’ultima carta.',judge:'Usa il potere di un tuo personaggio, anche se già speso o senza maggioranza.',assassin:'Toglie 2 all’ultima carta.',prophet:'Guardi la prossima carta del mazzo.',minstrel:'Chi scambia con te può prendere solo lui.',alchemist:'Chi ti colpisce può distruggere solo lui.'};
/* le immagini sono in assets/trono (fatte in Blender, tools/trono3d): p- il personaggio a figura intera senza fondo, dorso e sala */
const TPC=['#a3222e','#2f5fa8','#2f8a4c','#7a3fa0','#b8641f','#17706e'];
const tcImg=t=>`/assets/trono/p-${t}.webp`,tcScudo=t=>`<i class="tsc"><img src="${tcImg(t)}" alt=""></i>`;
const tcH=(t,o={})=>{const forte=/\bforte\b/.test(o.cls||''),g=TTAG[t];return`<div class="tkc tk-${TCAT[t]} ${o.cls||''}${o.n>1?' pila f'+Math.min(5,o.n):''}" style="--tc:${TCI[t]}" data-lente data-grande="${t}" ${o.attrs||''} aria-label="${THRONE.NAMES[t]}, vale ${THRONE.VAL[t]}${o.n!=null?`, ${o.n} ${o.n>1?'carte':'carta'}`:''}. ${TTX[t]}">${tcScudo(t)}<b class="tn">${THRONE.VAL[t]}</b><span>${THRONE.NAMES[t]}</span><small class="tpot">${g[0]?ic(g[0],11):''}${g[1]}</small>${forte?`<u class="tcor">${ic('corona',14)}</u>`:''}${o.n!=null?`<em class="${o.n>1?'ok':''}">×${o.n}</em>`:''}</div>`};
const tcBack=cls=>`<div class="tkc back ${cls||''}"><i></i></div>`;
/* tenendo premuto compare la carta intera, anche da quelle piccole */
Lente.grandi.trono=t=>{const d=document.createElement('div');d.innerHTML=tcH(t);return d.firstElementChild};
/* fin dove si può pescare: valore stampato dell'ultima carta, più ciò che i miei poteri possono togliere. La composizione del mazzo si ricava
   da ciò che è sul tavolo e negli scarti, quindi il rischio non svela nulla; l'ordine resta segreto. */
function tRischio(s){const n=s.row.length,m=s.deck.length?s.deck:s.discard,ult=n?THRONE.VAL[s.row[n-1]]:null,max=ult==null?9:Math.min(9,ult+THRONE.maxReduce(s,s.cur));
 return{ult,max,fine:m.includes('END'),carte:m.length,pc:m.length?Math.round(m.filter(t=>t!=='END'&&THRONE.VAL[t]>max).length/m.length*100):0}}
const tMie=(s,i)=>THRONE.TYPES.filter(t=>THRONE.cnt(s,i,t));
const tLegH=s=>THRONE.TYPES.map((t,k)=>`${!k||TCAT[t]!==TCAT[THRONE.TYPES[k-1]]?`<h4>${TGRP[TCAT[t]]}</h4>`:''}<div class="tlr tk-${TCAT[t]}" style="--tc:${TCI[t]}">${tcScudo(t)}<b>${THRONE.VAL[t]}</b><span><em>${THRONE.NAMES[t]}</em><small>${TTX[t]}</small></span></div>`).join('');
function thH(){const s=G,v=viewer(),cover=needCover(),mine=myTurn()&&!cover&&!s.over,ph=s.phase,p=s.cur;
 const key=s.gid+':'+s.evn,arriva=ui.tk2!==key&&(s.ev||[]).some(e=>e.t==='reveal');if(ui.tk2!==key){ui.tk2=key;ui.tm=null;ui.tj=null}
 if(!ui.tpre){ui.tpre=1;THRONE.TYPES.forEach(t=>{new Image().src=tcImg(t)})}
 const st=THRONE.status(s),prova=a=>{const r=THRONE.act(s,a);return r.err?null:r.s},can=a=>!!prova(a),r=tRischio(s),last=s.row.length-1,eff=THRONE.curVal(s);
 /* carta toccabile per scambio o distruzione */
 const mossa=(m,i,t)=>m==='swap'?{t:'swap',to:i,take:t}:{t:'destroy',p:i,type:t},puo=(i,t)=>mine&&ui.tm&&can(mossa(ui.tm,i,t));
 const mazzetti=(i,punti)=>tMie(s,i).map(t=>{const big=THRONE.largest(s,i,t),ok=puo(i,t),n=THRONE.cnt(s,i,t),c=tcH(t,{cls:(big?'forte ':TCAT[t]!=='lim'?'fiacco ':'')+(s.used[i][t]&&big?'usato ':'')+(ui.tm&&mine?(ok?'tgt ':'no ')+(ui.tj===i+':'+t?'sel':''):''),n,attrs:ok?`data-a="ttg" data-v="${i}:${t}" role="button" tabindex="0"`:''});
  return punti?`<div class="tmz">${c}<small class="${n>1?'ok':''}">${n>1?'+'+THRONE.VAL[t]:0} punti</small></div>`:c}).join('');
 const posto=i=>GIRO.posto(s,i,{cls:'tpc'+i%6,nota:`<b class="tpt">${THRONE.score(s,i)}</b> punti`,corpo:`<div class="tst">${mazzetti(i)||'<small class="tnes">nessun mazzetto</small>'}</div>`});
 const fila=`<div class="trow${st==='bust'?' bust':st==='eq'?' pari':''}">${Array.from({length:5},(_,k)=>k<=last?`<div class="tslot${k===last?' ora':''}">${tcH(s.row[k],k===last&&arriva?{cls:'gira'}:{})}${k===last&&s.mod?`<strong>${THRONE.VAL[s.row[k]]} → ${eff}</strong>`:''}</div>`:`<div class="tslot vuoto"><span>${k===last+1&&!s.over?(r.ult==null?'?':'≤ '+r.ult):''}</span></div>`).join('')}</div>`;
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
   if(THRONE.avail(s,p,'judge'))['general','assassin','jester','prophet'].filter(k=>THRONE.cnt(s,p,k)&&!THRONE.avail(s,p,k)&&(k==='prophet'?!s.peek:s.row.length)).forEach(k=>k==='jester'?pw.push(B('judge|jester|-1','Giudice','−1'),B('judge|jester|1','Giudice','+1')):pw.push(B('judge|'+k,'Giudice',k==='prophet'?'guarda':k==='general'?'−3':'−2')));
   if(pw.length)scheda=`<div class="tpw">${pw.join('')}</div>`;
   const rac=s.row.length&&st!=='bust'?prova({t:'collect'}):null,piu=rac?THRONE.score(rac,p)-THRONE.score(s,p):0,pesca=can({t:'reveal'}),scambi=s.row.length&&st!=='bust'&&s.names.some((_,i)=>i!==p&&tMie(s,i).some(t=>can(mossa('swap',i,t)))),distr=st==='eq'&&!s.destroyed&&s.names.some((_,i)=>tMie(s,i).some(t=>can(mossa('destroy',i,t))));
   cosa=st==='bust'?'La carta è troppo alta':st==='eq'&&distr?'Pari! Puoi distruggere una carta sul tavolo':!s.row.length?'Pesca per cominciare la fila':pesca?'Pesca ancora o fermati':'Raccogli la fila o scambiala';
   if(st==='bust')az.push('<button class="b play" data-a="tgive">Rinuncia alla fila</button>');
   else{az.push(`<button class="b${pesca?' play':''}" data-a="treveal" data-tasto="spazio" ${pesca?'':'disabled'}>Pesca${GIRO.tasto('Spazio')}</button>`,`<button class="b${pesca?'':' play'}" data-a="tcollect" ${rac?'data-conferma':'disabled'}>Raccogli${piu>0?` +${piu}`:''}${GIRO.tasto('Invio')}</button>`,`<button class="b" data-a="tmode" data-v="swap" ${scambi?'':'disabled'}>Scambia</button>`);
    if(distr)az.push('<button class="b" data-a="tmode" data-v="destroy">Distruggi</button>')}}}
 else if(mine&&ph==='overflow'){const q=s.pend.need[0];cosa=`Hai già 5 mazzetti: ${q.count>1?q.count+' carte':'una carta'} di ${THRONE.NAMES[q.type]} non ci ${q.count>1?'stanno':'sta'}`;
  scheda=`<div class="gsc"><span>Scarta un mazzetto per fare posto</span></div><div class="tpw">${tMie(s,p).map((t,k)=>`<button class="b" data-a="tdrop" data-v="${t}" data-k="${k+1}">${THRONE.NAMES[t]}<b>×${s.stacks[p][t]}</b></button>`).join('')}</div>`;az.push(`<button class="b play" data-a="tdrop" data-v="${q.type}">Scarta ${THRONE.NAMES[q.type]}</button>`)}
 else if(!s.over&&!cover&&ph==='overflow')cosa='sceglie che cosa scartare';
 const posti=HUD.posti(s,i=>({punti:THRONE.score(s,i),sotto:'punti',c:TPC[i%6]}));
 const tavolo=`<div class="quadro gtavolo tpan cielo reggia"><aside class="gleg tleg">${tLegH(s)}</aside>${GIRO.html(s,{io:v,posto,centro,sopra:1})}</div>`;
 const mano=v>=0&&!cover?`<div class="thand" data-m="gp${v}">${tMie(s,v).length?mazzetti(v,1):'<p class="kfuori">I tuoi mazzetti staranno qui: valgono da due carte in su.</p>'}</div>`:'';
 const win=s.over?s.over.wins:[];
 let fine=GIRO.fine(s,s.over?`Vince ${win.map(i=>esc(s.names[i])).join(' e ')}!`:'','È uscita la Fine del regno.',s.over?s.names.map((n,i)=>[n,s.over.scores[i],'punti',win.includes(i)]):null);
 if(ui.tinf)fine+=GIRO.foglio('tinfo','I personaggi',`<div class="tleg">${tLegH(s)}</div><p class="pspi">I poteri valgono per chi ha il mazzetto più grosso di quel personaggio (bordo dorato).</p>`);
 return HUD.html({titolo:GN('trono'),fatti:[...(v>=0&&!cover?[`tu <b>${THRONE.score(s,v)}</b> punti`]:[]),`mazzo <b>${s.deck.length}</b>`,`scarti <b>${s.discard.length}</b>`,...(mine&&ph==='turn'&&s.row.length&&!ui.tm&&st!=='bust'?['<button class="h2-txt" data-a="tgive">Rinuncia alla fila</button>']:[])],posti,tavolo,scheda:cover?'':scheda,stato:cover?P.stato:HUD.stato(s,'',cosa),azioni:cover?P.azioni:az.join(''),mano,fine,schede:GIRO.schede(['tinfo','apri','diario','Personaggi'])})}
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
/* comparsate: il personaggio salta fuori dove succede la cosa (potere, raccolta, carta distrutta, fila saltata) */
function tcComparsa(t,dove,testo,modo='entra'){if(RM||SP<.02)return;const e=[...document.querySelectorAll(dove)].find(x=>x.getBoundingClientRect().width>0),r=e&&e.getBoundingClientRect(),
 x=r?r.left+r.width/2:innerWidth/2,y=r?r.top+r.height/2:innerHeight/2,d=document.createElement('div'),w=Math.min(170,innerWidth*.36);
 d.className='tc-cameo '+modo;d.style.cssText=`width:${w}px;left:${Math.min(innerWidth-w/2,Math.max(w/2,x))}px;top:${Math.min(innerHeight-20,Math.max(w*1.3,y+w*.55))}px;--dur:${(1.25*SP).toFixed(2)}s`;
 d.innerHTML=`<img src="${tcImg(t)}" alt="">${testo?`<b>${testo}</b>`:''}`;$('#fx').appendChild(d);setTimeout(()=>d.remove(),1400*SP+200)}
const TPOT={general:'−3',assassin:'−2',jester:'±1',prophet:'vede il futuro',judge:'di nuovo!'};
const THFX={async pre(){return{}},async run(prev,ns){const qui='.trow .tslot.ora,.tvk-trow .tslot.ora,.tmazzo,.tvk-mz';for(const e of ns.ev){
  if(e.t==='reveal'){Snd.play('deal');await W(260)}
  else if(e.t==='bust'){Snd.play('err');tcComparsa('jester',qui,'la fila salta!');await W(750)}
  else if(e.t==='power'){Snd.play('sel');tcComparsa(e.k,qui,`${THRONE.NAMES[e.k]} ${TPOT[e.k]||''}`);await W(520)}
  else if(e.t==='destroy'){Snd.play('boom');tcComparsa(e.c,GIRO.sel(e.q),'−1 '+THRONE.NAMES[e.c],'cade');await W(750)}
  else if(e.t==='swap'){Snd.play('whoosh');if(prev.row.length)tcComparsa(prev.row[0],GIRO.sel(e.q),'scambio!');await W(560)}
  else if(e.t==='collect'){Snd.play('draw');if(prev.row.length)tcComparsa(prev.row[0],GIRO.sel(e.p),'+'+e.n+(e.n>1?' carte':' carta'));await W(520)}
  else if(e.t==='reshuffle'){Snd.play('draw');tcComparsa('king','.tmazzo,.tvk-mz','Fine del regno!');say('Si rimescolano gli scarti: ora c’è anche la Fine del regno');await W(600)}}
  endFx(ns)}};
