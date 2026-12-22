/* ================= GIRO: il tavolo di Ultima Carta, Gattini, Bestie e Trono =================
   Sul computer gli avversari siedono attorno al tavolo nel verso di gioco (io sono in basso: il prossimo in senso orario sta alla mia sinistra),
   al centro c'è la parte comune. Sul telefono i posti del giro si vedono solo se la vista li usa (Bestie, Trono): il resto lo dice HUD.posti.
   data-m="gp<i>" è il posto di i, bersaglio dei voli (GIRO.sel). data-tasto="p" su un pulsante = la lettera che lo preme. */
const GIRO={
 pc:()=>innerWidth>=1100&&innerHeight>=600,
 /* dove volano le carte di i: il suo posto al tavolo, altrimenti il riquadro in alto; le mie arrivano in mano */
 sel:i=>i===viewer()?'.h2-mano':`[data-m="gp${i}"],#av${i}`,
 el:i=>[...document.querySelectorAll(GIRO.sel(i))].find(e=>e.closest('#app')&&e.getBoundingClientRect().width>0),
 /* scritta che si alza da un posto («+4», «Niet!») */
 scritta(i,t,c='red'){const e=GIRO.el(i);if(e)flt(e,t,c);return e},
 ordine:(s,io)=>Array.from({length:s.n-(io>=0?1:0)},(_,k)=>((io>=0?io+1:0)+k)%s.n),
 /* un posto. o: {corpo, nota, cls, act, out, tgt:[azione,valore,numero]} */
 posto(s,i,o){const t=o.tgt,act=o.act!=null?o.act:i===s.cur&&!s.over;
  return`<div class="gposto${act?' act':''}${o.out?' out':''}${t?' tgt':''} ${o.cls||''}" data-m="gp${i}"${t?` data-a="${t[0]}" data-v="${t[1]}"${t[2]?` data-k="${t[2]}"`:''} role="button" tabindex="0" aria-label="Scegli ${esc(s.names[i])}"`:''}><div class="gposto-n"><b>${esc(s.names[i])}</b>${o.nota?`<small>${o.nota}</small>`:''}</div>${o.corpo||''}</div>`},
 /* o: {io, posto:i=>html, centro, mio, sopra: tutti in alto, cls} */
 html(s,o){const l=GIRO.ordine(s,o.io),n=l.length,a=o.sopra||n<2?0:n<7?1:2,b=n-2*a,P=x=>x.map(o.posto).join('');
  return`<div class="giro ${o.cls||''} n${s.n}">${a?`<div class="giro-l">${P(l.slice(0,a).reverse())}</div>`:''}<div class="giro-s">${P(l.slice(a,a+b))}</div>${a?`<div class="giro-r">${P(l.slice(a+b))}</div>`:''}<div class="giro-c">${o.centro}</div>${o.mio?`<div class="giro-m">${o.mio}</div>`:''}</div>`},
 /* carte coperte in mano a un avversario: quante, mai quali */
 dorsi(n,cls=''){const k=Math.min(n,8);return`<div class="gdor ${cls}" aria-label="${carteTxt(n)}">${Array.from({length:k},(_,i)=>`<i style="--r:${((i-(k-1)/2)*Math.min(7,40/k)).toFixed(1)}deg"></i>`).join('')}<b>${n}</b></div>`},
 /* carte in fila che si sovrappongono quanto basta per stare nella larghezza (senza misure in JS); --w è la larghezza della carta */
 fila:(l,cls='')=>`<div class="gfila ${cls}" style="--n:${Math.max(0,l.length-1)}">${l.join('')}</div>`,
 tasto:t=>`<kbd class="gk">${t}</kbd>`,
 /* foglio sopra la partita (promemoria delle carte, testo di una carta) */
 foglio:(a,titolo,h)=>`<div class="h2-fg" data-a="${a}" data-v=""><div class="h2-fc" onclick="event.stopPropagation()"><button class="h2-x" data-annulla data-a="${a}" data-v="" aria-label="Chiudi">${ic('x',20)}</button><h3>${titolo}</h3>${h}</div></div>`,
 /* barra dei fogli con una voce in più */
 schede:x=>[x,['fxsheet','players','amici','Giocatori'],['fxsheet','log','diario','Registro'],['rules',G.g,'libro','Regole']],
 passa:s=>({stato:HUD.riga('Passa il telefono a '+esc(s.names[s.cur]),'&nbsp;',1),azioni:`<button class="b play" data-conferma data-a="reveal">Sono ${esc(s.names[s.cur])}</button>`}),
 fine(s,titolo,sotto,righe){return s.over&&!ui.anim?`<div class="modal late" style="--late:${(.6*SP).toFixed(2)}s"><div class="box endbox win"><div class="crown">${ic('corona',48)}</div><h2>${titolo}</h2>${sotto?`<p>${sotto}</p>`:''}${righe?`<div class="scores">${righe.map(([n,v,t,w])=>`<div class="${w?'w':''}"><span>${esc(n)}</span><b>${v}</b><small>${t}</small></div>`).join('')}</div>`:''}<div class="col"><button class="b play" data-a="rematch">Rivincita</button><button class="b disc" data-a="tolobby">Torna alla stanza</button></div></div></div>`:''}
};
document.addEventListener('keydown',e=>{if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.repeat||ui.tv||!(ui.screen==='game'&&G)||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName||'')||Tasti.finestra())return;
 const k=e.key===' '?'spazio':e.key.toLowerCase();if(k==='spazio'&&e.target.closest&&e.target.closest('#app [data-a]'))return;
 const b=[...document.querySelectorAll('#app [data-tasto]')].find(x=>x.dataset.tasto===k&&Tasti.vis(x));if(!b)return;e.preventDefault();Tasti.segna();b.click()});
