/* ================= HUD COMUNE (scheletro unico delle partite) =================
   Ogni partita ha le stesse fasce, sempre nello stesso posto e senza scorrimento: titolo e icone, una riga di fatti, i posti,
   il tavolo (prende lo spazio che resta), una riga di stato, i comandi, la mano e la barra dei fogli (Giocatori, Registro, Regole).
   Sul computer le stesse fasce stanno su due colonne: tavolo e mano a sinistra; posti, stato, comandi e registro a destra.
   Regole: un solo pulsante in ottone per schermata, legno per i secondari, testo per il resto; cornice solo a chi è di turno.
   I giochi passano qui uno alla volta: basta disegnare la vista con HUD.html (guida in docs/STYLE.md). */
const HUD={
 /* POSTI: l'unico disegno dei giocatori, striscia sul telefono e colonna sul computer. f(i) → {
     punti: numero in evidenza, sotto: testo sotto il nome, ris: [[icona o html, valore, spiegazione]…], ultima: ultima azione (di base dal registro),
     c: colore, t: squadra 0/1, out: eliminato, trn: segnalato (difesa, dichiarazione), tgt: bersaglio valido, tocco: [azione, valore] } */
 posti(s,f,extra){const n=s.names.length,q=n<5?n:n<7?3:n<9?4:5;
  return`<div class="h2-posti q${q}${n>5?' tanti':''}${n>4?' due':''}" id="players" style="--q:${q}">${s.names.map((nome,i)=>{const o=f(i)||{},di=i===s.cur&&!s.over,ult=o.ultima!=null?o.ultima:HUD.ultima(s,i),[a,v]=o.tocco||['fxsheet','players'],tu=/tu/.test(seatTag(i))&&n>1;
   const ris=(o.ris||[]).map(([ic_,x,l])=>`<i${l?` title="${l}"`:''}>${/^[a-z]+$/.test(ic_)?ic(ic_,14):ic_}${x===''?'':`<u>${x}</u>`}</i>`).join('');
   return`<button class="h2-p${di?' act':''}${o.t!=null?' t'+o.t:''}${o.out?' out':''}${o.trn?' trn':''}${o.tgt?' tgt':''}${tu?' io':''}"${o.c?` style="--pc:${o.c}"`:''} data-a="${a}" data-v="${v}" aria-label="${esc(nome)}${di?', di turno':''}${o.punti!=null&&o.punti!==''?', '+String(o.punti).replace(/<[^>]*>/g,''):''}">`
    +`<span class="h2-av" id="av${i}">${o.out?ic('teschio',16):esc((nome[0]||'?').toUpperCase())}</span><span class="h2-n"><b>${esc(nome)}</b><small>${o.sotto||''}${ris}</small>${ult?`<em>${esc(ult)}</em>`:''}</span>${o.punti!=null&&o.punti!==''?`<span class="h2-pt">${o.punti}</span>`:''}</button>`}).join('')}${extra||''}</div>`},
 /* ultima azione di un giocatore: l'ultima riga del registro che comincia con il suo nome */
 ultima(s,i){const L=s.log||[],n=s.names[i],altri=s.names.filter(x=>x!==n&&x.startsWith(n+' '));
  for(let k=L.length-1,m=0;k>=0&&m<s.names.length*4;k--,m++){const l=L[k];if(typeof l!=='string')return'';if(l.startsWith(n+' ')&&!altri.some(x=>l.startsWith(x+' ')))return l.slice(n.length+1)}return''},
 /* riga di stato: una frase forte, che cosa si può fare e, sotto, una riga piccola (di solito l'ultima riga del registro) */
 riga(forte,sotto,mio,cosa){return`<div class="h2-st${mio?' me':''}" aria-live="polite"><b>${forte}</b>${cosa?`<span class="h2-cosa">${cosa}</span>`:''}<span class="h2-nar">${sotto||'&nbsp;'}</span></div>`},
 /* TURNO: di chi è, che cosa posso fare (cosa), che cosa è appena successo */
 stato(s,aiuto,cosa){const ult=esc(s.log[s.log.length-1]||'');if(s.over||ui.anim)return HUD.riga('&nbsp;',ult);
  return myTurn()?HUD.riga((multiLocal()&&!s.sim?esc(s.names[s.cur])+', tocca a te':'Tocca a te')+(aiuto?infoH(aiuto):''),ult,1,cosa):HUD.riga(`Tocca a ${esc(s.names[s.cur])}<span class="dots"></span>`,ui.busy?'invio mossa…':ult,0,cosa)},
 foglio(o){if(!ui.sheet)return'';const log=(G.log||[]).slice().reverse().map(l=>`<div>${esc(l)}</div>`).join('')||'<small>Ancora niente.</small>';
  const corpo=ui.sheet==='players'?`<h3>Giocatori</h3><div class="h2-el">${o.giocatori||(o.posti||'').replace(/ id="[a-z]+\d*"| data-a="fxsheet" data-v="players"/g,'')}</div>`:`<h3>Registro</h3><div class="h2-log">${log}</div>`;
  return`<div class="h2-fg" data-a="fxsheet" data-v=""><div class="h2-fc"><button class="h2-x" data-a="fxsheet" data-v="" aria-label="Chiudi">${ic('x',20)}</button>${corpo}</div></div>`},
 /* o: {titolo, fatti:[…], posti, tavolo, scheda, stato, azioni, mano, schede:[[a,v,icona,testo]…], giocatori, fine, cls} */
 html(o){const tab=([a,v,i,t])=>`<button class="${a==='fxsheet'&&ui.sheet===v?'on':''} s-${v||a}" data-a="${a}" data-v="${v}">${ic(i,20)}<span>${t}</span></button>`;
  const schede=[...(o.schede||[...(G.n>1||G.names.length>1?[['fxsheet','players','amici','Giocatori']]:[]),['fxsheet','log','diario','Registro'],['rules',G.g,'libro','Regole']]),['tasti','','tasti','Tasti']];
  return`<div class="h2 g-${G.g}${o.cls?' '+o.cls:''}"><div class="h2-top">${hudH(o.titolo)}${o.fatti&&o.fatti.length?`<div class="h2-fatti">${o.fatti.map(x=>`<span>${x}</span>`).join('')}</div>`:''}</div><div class="h2-tav">${o.tavolo||''}</div>`
   +`<div class="h2-dx">${o.posti||''}${o.scheda?`<div class="h2-sch">${o.scheda}</div>`:''}${o.stato||''}<div class="err" role="alert">${esc(ui.err)}</div>`
   +`<div class="h2-az">${o.azioni||''}</div>${fxLogH()}<nav class="h2-tab">${schede.map(tab).join('')}</nav></div>${o.mano?`<div class="handbox h2-mano">${o.mano}</div>`:''}</div>`
   +`${HUD.foglio(o)}${o.fine||''}${rulesH()}${cfgH()}`}
};
