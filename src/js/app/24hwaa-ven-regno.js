/* ---- Compagnia di ventura, vista: trattative, diplomazia, regno, vittoria, torneo e assedio. ----
   Parte di `Ven` (24hw-ventura.js): legge stato e aiutanti da `Ven._`. Nomi e HTML come prima (VenLuoghi li riespone). CSS: css/39j*-ven-*.css. */
const VenRegno=(()=>{
  const {D,TIPO,V,bt,faz,n0,pannello,riga,tu}=Ven._;
 // la parola presso il re (V3): per ogni regno la proposta possibile, con i fattori a favore e contro e il totale che decide (serve ≥ 0)
 // il conto di una trattativa (re o signore): fattori a favore e contro, totale e verdetto
 const num=v=>(v>0?'+':'−')+Math.abs(v).toFixed(1).replace('.',',');
 function contoH(p,chi){const pro=p.f.filter(x=>x.v>0),con=p.f.filter(x=>x.v<0),el=l=>l.map(x=>esc(x.n)+' '+num(x.v)).join(', ')||'nessuno';
  return`<small class="vn-bene">A favore: ${el(pro)}</small><small class="vn-male">Contro: ${el(con)}</small><small>Totale ${num(p.tot)}: ${chi||'il re'} accetta da 0 in su${p.ok?'. Accetterebbe.':'. Rifiuterebbe.'}</small>`}
 function diploH(f,srv){const s=V.s,g=VEN.giorno(s),vas=srv.tipo==='vas';
  const att=s.parola&&s.parola[f]>g;   // ha appena deciso su tua parola: si vedono le alleanze, ma niente proposte fino al giorno indicato
  const h=[],conto=contoH;
  const riga1=(titolo,nota,tipo,k,lab,cls)=>{const p=VEN.proposta(s,tipo,f,k);return p.err?'':riga(`<b>${titolo}</b><small>${nota}</small>${tipo==='rompi'?'':conto(p)}`,bt(lab,'fai:proponi:'+tipo+':'+k,cls?{cls}:null))};
  for(const k of VEN.regni(s)){if(k===f||s.cadute[k])continue;const nome=esc(VEN.rg(s,k).breve);
   if(VEN.inGuerra(s,f,k))h.push(riga1('Proponi pace con '+nome,'In guerra con '+nome+'. '+(vas?'Parli da vassallo.':'Da mercenario puoi chiedere solo la pace.'),'pace',k,'Proponi','gold'));
   else if(VEN.alleate(s,f,k)){const al=s.alleanza[[f,k].sort().join('|')];h.push(vas?riga(`<b>Alleati di ${nome}</b><small>${al.rompe?'Rottura annunciata: finisce il giorno '+al.rompe+'.':'Dal giorno '+al.da+'; dura almeno '+D.DIPL.MIN+' giorni e si rompe con '+D.DIPL.PREAVVISO+' di preavviso.'}</small>`,al.rompe||att?'':bt('Rompi','fai:proponi:rompi:'+k)):riga(`<b>Alleati di ${nome}</b><small>Dal giorno ${al.da}.</small>`))}
   else if(vas){h.push(riga1('Proponi alleanza con '+nome,'Si combatte insieme e ci si soccorre negli assedi. Un solo alleato per regno.','alleanza',k,'Proponi','gold'));h.push(riga1('Chiedi guerra a '+nome,'Il re muoverà le sue bandiere; '+nome+' non lo dimenticherà.','guerra',k,'Chiedi'))}}
  return`<div class="sh2">Diplomazia</div>`+(att?`<p class="vn-p">${esc(VEN.rg(s,f).re)} ha appena deciso su tua parola: ti riceverà di nuovo il giorno ${s.parola[f]}.</p>`:'')+(h.join('')||(att?'':'<p class="vn-p">Nessuna trattativa possibile, per ora.</p>'))}
 function fondaH(l){const s=V.s,R=D.REGNO,t=tu();if(l.tipo!=='citta'&&l.tipo!=='castello')return'';
  return riga(`<b>Fonda un regno</b><small>Serve fama ${R.FAMA} (hai ${s.fama}) e ${n0(R.ORO)} monete (hai ${n0(t.oro)}). Qui sarà la sede; i regni vicini reagiranno entro ${R.GUERRA_ENTRO} giorni.</small><input id="vn-regno-nome" class="vn-in" maxlength="24" placeholder="Nome del regno" value="${esc(V.nomeRegno||'')}"><div class="vn-stend">${R.STENDARDI.map((x,i)=>`<button class="vn-sd${(V.stend|0)===i?' on':''}" style="--a:${x.col};--b:${x.col2}" data-a="ven" data-v="stend:${i}" aria-label="${esc(x.nome)}"></button>`).join('')}</div>`,bt('Fonda','fai:fonda',{cls:'gold',no:s.fama<R.FAMA||t.oro<R.ORO}))}
 // nella capitale di un re, da sovrano: pace e alleanza passano dal conto, la guerra la dichiari tu
 function sovranoH(f){const s=V.s,g=VEN.giorno(s),att=s.parola&&s.parola[f]>g,nome=esc(VEN.nomeF(s,f)),guerra=VEN.inGuerra(s,'tu',f),al=VEN.alleate(s,'tu',f),h=[];
  const prop=(tit,nota,tipo,lab)=>{const p=VEN.proposta(s,tipo,f,'tu');return p.err?'':riga(`<b>${tit}</b><small>${nota}</small>${contoH(p)}`,bt(lab,'fai:proponi:'+tipo+':tu',{cls:'gold'}))};
  if(guerra)h.push(prop('Proponi pace a '+nome,'Siete in guerra. Parli da sovrano.','pace','Proponi'));
  else if(al){const a=s.alleanza[['tu',f].sort().join('|')];h.push(riga(`<b>Alleati di ${nome}</b><small>${a.rompe?'Rottura annunciata: finisce il giorno '+a.rompe+'.':'Dal giorno '+a.da+'; dura almeno '+D.DIPL.MIN+' giorni e si rompe con '+D.DIPL.PREAVVISO+' di preavviso.'}</small>`,a.rompe?'':bt('Rompi','fai:rompi:'+f)))}
  else{h.push(prop('Proponi alleanza a '+nome,'Si combatte insieme e ci si soccorre negli assedi. Un solo alleato per regno.','alleanza','Proponi'));h.push(riga(`<b>Dichiara guerra a ${nome}</b><small>Le tue bandiere si muoveranno contro di lui.</small>`,bt('Dichiara','fai:dichiara:'+f)))}
  return`<div class="sh2">Diplomazia del regno</div>`+(att?`<p class="vn-p">${esc(VEN.rg(s,f).re)} ha appena deciso su tua parola: ti riceverà di nuovo il giorno ${s.parola[f]}.</p>`:'')+h.join('')}
 // un signore di un altro regno, o senza patria, può giurarti fedeltà in cambio di un feudo: il conto è in chiaro per ogni luogo che puoi offrire
 function passaH(sg){const s=V.s;if(!s.corona||!sg||sg.faz==='tu'||sg.re)return'';
  const ten=s.l.filter(l=>l.faz==='tu'&&l.sig<0&&l.id!==s.corona.sede&&!(l.capo>=0&&!VEN.MURA[l.tipo]&&s.l[l.capo].faz==='tu')).sort((a,b)=>VEN.renditaL(b)-VEN.renditaL(a)).slice(0,4);
  if(!ten.length)return`<div class="sh2">Giuramento</div><p class="vn-p">Non hai un luogo da dargli in feudo.</p>`;
  return`<div class="sh2">Giuramento</div>${sg.faz==='neu'?'<p class="vn-p">Senza terra né bandiera: ascolterebbe.</p>':''}`+ten.map(l=>{const p=VEN.lealta(s,sg.id,l.id);return p.err?'':riga(`<b>${esc(l.nome)} in feudo</b><small>${TIPO[l.tipo]} · rende ${VEN.renditaL(l)}</small>${contoH(p,'Il signore')}`,bt('Offri','scegli:passa:'+l.id,p.ok?{cls:'gold'}:null))}).join('')}
 function coronaH(){const s=V.s,c=s.corona;
  if(!c)return pannello('Il regno',`<p class="vn-p">Non hai un regno. Dalla sala di una tua città o di un tuo castello puoi fonderlo, con fama ${D.REGNO.FAMA} e ${n0(D.REGNO.ORO)} monete.</p>`);
  const R=D.REGNO,t=tu(),col=VEN.colFaz(s,'tu'),ten=s.l.filter(l=>l.faz==='tu'&&l.sig<0),sigs=s.sig.filter(x=>x.faz==='tu'),radice=l=>!(l.capo>=0&&!VEN.MURA[l.tipo]&&s.l[l.capo].faz==='tu'),nf=x=>s.l.filter(m=>m.faz==='tu'&&m.sig===x.id).length;
  if(V.sub.startsWith('feudo:')){const l=s.l[+V.sub.slice(6)];if(!l)return'';
   return pannello('Feudo: '+esc(l.nome),`<p class="vn-p">${TIPO[l.tipo]} · rende ${VEN.renditaL(l)} ogni sette giorni; al signore va un settimo al giorno.</p>`+(l.sig>=0?riga('<b>Tienilo tu</b><small>Torna a te. Un signore senza più feudi va in esilio.</small>',bt('Riprendi','fai:feudo:'+l.id+':-2')):'')+(sigs.filter(x=>x.id!==l.sig).map(x=>riga(`<b>${esc(x.nome)}</b><small>${esc((D.TRATTI[x.tratto]||{}).nome||'')} · ${nf(x)} feudi</small>`,bt('Daglielo','fai:feudo:'+l.id+':'+x.id,{cls:'gold'}))).join('')||'<p class="vn-p">Non hai signori a cui darlo: convincine qualcuno quando li incontri.</p>'),{chiudi:'sub:home'})}
  if(V.sub.startsWith('inv:')){const id=V.sub.slice(4),T=D.TR[id];if(!T)return'';
   return pannello('Investi '+esc(T.nome),`<p class="vn-p">Diventa signore di un tuo luogo con settanta punti di truppe sue. Non sarà più nella compagnia.</p>`+(ten.filter(l=>l.id!==c.sede&&radice(l)).map(l=>riga(`<b>${esc(l.nome)}</b><small>${TIPO[l.tipo]} · rende ${VEN.renditaL(l)}</small>`,bt('Investi','fai:investi:'+id+':'+l.id,{cls:'gold'}))).join('')||'<p class="vn-p">Nessun luogo tenuto da dargli.</p>'),{chiudi:'sub:home'})}
  const rap=VEN.regni(s).filter(f=>!s.cadute[f]).map(f=>{const gu=VEN.inGuerra(s,'tu',f),al=VEN.alleate(s,'tu',f),m=c.minacce[f],a=al&&s.alleanza[['tu',f].sort().join('|')];
   return riga(`${faz(f)}<small class="${gu?'vn-male':al?'vn-bene':''}">${gu?'In guerra':al?(a.rompe?'Alleati · rottura il giorno '+a.rompe:'Alleati dal giorno '+a.da):'In pace'}${m&&!gu&&!al?' · guerra attesa entro il giorno '+m:''} · amicizia ${s.rel[f]}</small>`,gu?'':al?(a.rompe?'':bt('Rompi','fai:rompi:'+f)):bt('Dichiara guerra','fai:dichiara:'+f))}).join('');
  const feudi=s.l.filter(l=>l.faz==='tu'&&l.id!==c.sede&&radice(l)).map(l=>riga(`<b>${esc(l.nome)}</b><small>${TIPO[l.tipo]} · rende ${VEN.renditaL(l)} · ${l.sig>=0?'feudo di '+esc(s.sig[l.sig].nome):'tenuto da te'}</small>`,bt('Assegna','sub:feudo:'+l.id,{no:!sigs.length&&l.sig<0}))).join('');
  const comp=t.tr.filter(e=>D.TR[e.t].compagno&&e.n>0).map(e=>riga(`<b>${esc(D.TR[e.t].nome)}</b><small>Compagno: può governare un tuo luogo.</small>`,bt('Investi','sub:inv:'+e.t,{no:ten.length<2}))).join('');
  return pannello(esc(c.nome),`<div class="vn-stdr" style="--a:${col.col};--b:${col.col2}"></div><p class="vn-p">Sede: ${esc(s.l[c.sede].nome)} · fondato il giorno ${c.da} · ${ten.length} luoghi tenuti (oltre ${R.TENUTI} cresce il malcontento) · rendite ${VEN.rendite(s)} ogni sette giorni.</p>
<p class="vn-p">Malcontento ${c.malc}/100${c.malc>=60?' <span class="vn-male">il morale ne soffre</span>':''}<i class="vn-malc"><b style="width:${c.malc}%"></b></i></p>
<div class="sh2">Rapporti coi regni</div>${rap}<div class="sh2">Signori</div>${sigs.map(x=>{const p=VEN.part(s,x.pid);return riga(`<b>${esc(x.nome)}</b><small>${esc((D.TRATTI[x.tratto]||{}).nome||'')} · ${p?VEN.uomini(p)+' uomini':'senza truppe'} · ${nf(x)} feudi${x.comp?' · compagno':''}</small>`,'')}).join('')||'<p class="vn-p">Nessun signore. Incontrali in campo e offri un feudo a chi non ha più terra o patria.</p>'}${sigs.length?riga('<b>Chiama a raccolta</b><small>I tuoi signori ti raggiungono e restano con te '+R.ADUNATA+' giorni.</small>',bt('Aduna','fai:aduna')):''}
<div class="sh2">Feudi</div>${feudi||'<p class="vn-p">Hai solo la sede.</p>'}${comp?'<div class="sh2">Compagni</div>'+comp:''}`)}
 function vittoriaH(){const s=V.s,v=s.vinta,c=s.corona,mie=s.l.filter(l=>l.faz==='tu'||l.sig===-2).length,tr=VEN.traguardi(s).filter(x=>x[1]).length;
  return pannello(v.come==='re'?'Le terre sono unite':'Il tuo re ha vinto',`<p class="vn-p">${v.come==='re'?'Tutte le capitali sono tue: <b>'+esc(c?c.nome:s.nome)+'</b> regna sull\'intero mondo dal giorno '+v.g+'.':'Il tuo sovrano tiene tutte le capitali dal giorno '+v.g+': le terre sono unite sotto di lui.'}</p>
<p class="vn-p">Giorno ${VEN.giorno(s)} · ${mie} luoghi tuoi · ${VEN.uomini(tu())} uomini · fama ${s.fama} · ${s.stat.vinte} battaglie vinte · ${Object.keys(s.cadute).length} regni caduti · ${tr} traguardi su ${VEN.traguardi(s).length}.</p>
<ul class="vn-tr">${VEN.traguardi(s).map(x=>`<li class="${x[1]?'ok':''}">${ic(x[1]?'spunta':'bersaglio',14)} ${esc(x[0])}</li>`).join('')}</ul>${riga('<small>La partita continua: il mondo non finisce qui.</small>',bt('Continua','chiudi',{cls:'gold'}))}`,{fisso:1,cls:'vn-vit'})}
 // il torneo della città: iscrizione, turno, avversari col loro corredo, premio maturato
 function torneoH(l){const s=V.s,t=s.torneo,T=D.TORNEO,g=VEN.giorno(s),capi=VEN.capi(s),posta=capi.reduce((a,c)=>a+T.posta*c.liv,0);
  if(t&&t.lid===l.id){const av=VEN.avversariTorneo(s,t.lid,t.giorno,t.turno,capi.length),mat=VEN.premioTorneo(t),fin=T.mol[2]*t.posta;
   return riga(`<b>Torneo · ${esc(T.turni[t.turno])}</b><small>Duello ${t.turno+1} di 3, a piedi e senza arco: conta l'arma che porti. ${av.map(x=>esc(x.nome)+' ('+esc(x.corredo)+')').join(' · ')}</small>
<small class="vn-bene">${mat?'Premio maturato '+mat+' monete.':'Nessun premio ancora.'} Vincere tutti e tre: ${fin} monete, ${T.fama[2]} fama e un oggetto di pregio.</small>`,
    bt(ic('spada',16)+' In lizza','fai:lizza',{no:t.giorno!==g})+(mat?bt('Ritirati · '+mat,'fai:ritira'):bt('Ritirati','fai:ritira')))}
  if(VEN.torneoOggi(s,l)){const usato=!!s.torneoUsato&&s.torneoUsato[l.id]===g;
   return riga(`<b>Torneo di oggi</b><small>Tre duelli: sfidante, campione, gran campione. ${capi.length>1?'Scendete in lizza tutti insieme. ':''}Iscrizione ${posta} monete; i premi sono ${T.mol.map(m=>m+'×').join(', ')} l'iscrizione.</small>${usato?'<small class="vn-male">Hai già partecipato oggi.</small>':''}`,
    bt('Iscriviti · '+posta,'fai:torneo',{cls:'gold',no:usato||VEN.TU(s).oro<posta}))}
  const n=(7-(g+l.id)%7)%7;return riga(`<b>Torneo</b><small>Il prossimo si tiene qui ${esc(VEN.quando(n))}.</small>`,'')}

 // fasi dell'assedio (V5b): scale subito, breccia dopo i giorni di preparativi, porta con l'ariete
 function fasiH(){const a=VEN.assedioStato(V.s);if(!a)return'';const P=VEN.P,oro=VEN.TU(V.s).oro;
  return riga('<b>Scale</b><small>Pronte. Si sale uno alla volta, sotto tiro.</small>','')+
   riga(`<b>Breccia</b><small>${a.breccia?'Aperta: un tratto di muro è crollato.':'Tra '+a.oreBreccia+' ore. Paghe e viveri intanto corrono.'}</small>`,a.breccia?'':bt('Aspetta','scegli:attendi'))+
   riga(`<b>Ariete</b><small>${a.ariete?'Pronto davanti alla porta.':'Pronto '+P.ARIETE_ORE+' ore dopo averlo costruito.'}</small>`,a.ariete?'':bt('Costruisci, '+P.ARIETE_ORO+' monete','scegli:ariete',{no:oro<P.ARIETE_ORO}))}
  return{num,contoH,diploH,fondaH,sovranoH,passaH,coronaH,vittoriaH,torneoH,fasiH}})();
