/* ================= LAYOUT FISSO (nessuno scorrimento) =================
   La pagina occupa esattamente lo schermo, per tutti i giochi. Tre gusci: HUD.html (22ga-hud.js) è quello a cui si arriva; fixH qui sotto
   è il primo, ancora in uso in dodici giochi; Regicidio, Regicidio X e Azulejos hanno la loro disposizione (classe pcg). Posti, registro,
   tastiera, misura e ultima mossa sono gli stessi in tutti e tre. */
const FIXED=new Set(['fantasma','zucca','quiz','perudo','kittens','catan','coloniduello','pets','uno','trono','spie','accordi','forgia','briscola','island']);
['gang','saboteur','mind','mindx','harvest','valle','discesa','scoundrel','scopa','burraco','machiavelli','rlegacy'].forEach(g=>FIXED.add(g));
const fxOn=()=>ui.screen==='game'&&G&&FIXED.has(G.g);
/* COMPUTER (≥1100 px): Azulejos e i Regicidi allargano la pagina (classe pcg su #app, CSS in 48-computer.css) e mostrano il registro a destra */
const PCG=new Set(['azul','regicide','regix']);
const pcgOn=()=>ui.screen==='game'&&G&&!ui.tv&&PCG.has(G.g);
/* pannello del registro a destra (nascosto sotto i 1100 px) */
const fxLogRows=()=>(G.log||[]).slice().reverse().map(l=>`<div>${esc(l)}</div>`).join('')||'<small class="muted">Ancora niente.</small>';
const fxLogH=()=>`<aside class="fx-side"><h3>Registro</h3><div class="fx-log">${fxLogRows()}</div></aside>`,pcgSideH=()=>pcgOn()?fxLogH():'';
/* striscia giocatori: f(i) → {b: punti o carte, c: colore, out: eliminato, trn: segnalato, sotto, ris, tocco…}; il disegno è quello di HUD.posti */
function stripH(s,f){return`<div class="fx-strip">${HUD.posti(s,i=>{const o=f(i)||{};return{punti:o.b,...o}})}</div>`}
function fxSheetH(o){if(!ui.sheet)return'';
 const body=ui.sheet==='players'?`<h3>Giocatori</h3><div class="fx-list">${o.players||''}</div>`:`<h3>Registro</h3><div class="fx-log">${fxLogRows()}</div>`;
 return`<div class="fx-sheet" data-a="fxsheet" data-v=""><div class="fx-card" onclick="event.stopPropagation()"><button class="ib fx-x" data-a="fxsheet" data-v="" aria-label="Chiudi">${ic('x',18)}</button>${body}</div></div>`}
function fixH(o){const tab=(k,ic_,l)=>`<button class="fxt ${ui.sheet===k?'sel':''}" data-a="fxsheet" data-v="${k}">${ic(ic_,18)}${l}</button>`;
 return`<div class="fx g-${G.g}"><div class="fx-top">${hudH(o.title)}${o.chips?`<div class="tinfo fx-chips">${o.chips}</div>`:''}</div>${o.strip||''}<div class="fx-mid">${o.mid||''}</div><div class="fx-bot">${o.bot||''}<div class="err" role="alert">${esc(ui.err)}</div></div>${o.act?`<div class="fx-act">${o.act}</div>`:''}<aside class="fx-side">${o.players&&!/h2-posti/.test(o.strip||'')?`<div class="fx-list">${o.players}</div>`:''}<h3>Registro</h3><div class="fx-log">${fxLogRows()}</div></aside>${o.hand?`<div class="fx-hand">${o.hand}</div>`:''}<nav class="fx-tabs">${tab('players','amici','Giocatori')}${tab('log','diario','Registro')}<button class="fxt" data-a="rules" data-v="${G.g}">${ic('libro',18)}Regole</button><button class="fxt s-tasti" data-a="tasti">${ic('tasti',18)}Tasti</button></nav></div>${fxSheetH(o)}${o.end||''}${rulesH()}${cfgH()}`}
/* mano a ventaglio su una o due file: le carte si sovrappongono quanto serve per stare nella larghezza */
function fanRowsH(cards,per){per=per||8;const rows=cards.length>per?[cards.slice(0,Math.ceil(cards.length/2)),cards.slice(Math.ceil(cards.length/2))]:[cards];
 return rows.map(r=>`<div class="fanrow">${r.join('')}</div>`).join('')}
function fanFit(){document.querySelectorAll('.fanrow').forEach(r=>{const k=[...r.children],n=k.length;if(n<2){r.style.setProperty('--ov','0px');return}
 const b=r.getBoundingClientRect(),w=Math.min(b.right,innerWidth-4)-Math.max(b.left,4),cw=k[0].offsetWidth||56,step=Math.min(cw+4,(w-cw)/(n-1));r.style.setProperty('--ov',(cw-step)+'px')})}
/* ---- MISURA SUL RIQUADRO: i pezzi si misurano sullo spazio vero del tavolo, non sullo schermo. Il riquadro porta data-misura:
   griglia:colonne:righe[:rapporto altezza/larghezza[:spazio[:max]]]  → variabile --cel, il lato (o la larghezza) della casella più grande che ci sta
   pezzi:quanti[:rapporto[:spazio[:max]]]                             → --cel, la larghezza della carta più grande con cui ci stanno tutte, andando a capo
   pieno[:max[:min]]                                                  → il primo figlio si ingrandisce o rimpicciolisce (zoom) fino a riempire il riquadro ---- */
const Misura={
 box(e){const c=getComputedStyle(e),p=k=>parseFloat(c[k])||0;return[e.clientWidth-p('paddingLeft')-p('paddingRight'),e.clientHeight-p('paddingTop')-p('paddingBottom')]},
 pezzi(n,W,H,r,g){let m=0;for(let c=1;c<=n;c++){const q=Math.ceil(n/c);m=Math.max(m,Math.min((W-g*(c-1))/c,(H-g*(q-1))/q/r))}return m},
 uno(e){const[t,...a]=e.dataset.misura.split(':'),x=a.map(Number);
  if(t==='pieno'){const k=e.firstElementChild;if(!k)return;k.style.zoom='';const[W,H]=Misura.box(e);if(W<1||H<1||!k.offsetWidth)return;
   k.style.zoom=Math.max(x[1]||.45,Math.min(x[0]||2.4,W/k.offsetWidth,H/k.offsetHeight)).toFixed(3);return}
  e.style.removeProperty('--cel');const[W,H]=Misura.box(e);if(W<1||H<1)return;
  const g=t==='griglia'?x[3]||0:x[2]||0,max=(t==='griglia'?x[4]:x[3])||999,v=t==='griglia'?Math.min((W-g*(x[0]-1))/x[0],(H-g*(x[1]-1))/x[1]/(x[2]||1)):Misura.pezzi(x[0]||1,W,H,x[1]||1.4,g);
  e.style.setProperty('--cel',Math.max(8,Math.min(max,Math.floor(v*10)/10))+'px')},
 tutto(){document.querySelectorAll('#app [data-misura]').forEach(Misura.uno)}
};
/* riquadro pronto: contenuto che riempie lo spazio (max = ingrandimento massimo) */
const pienoH=(h,max=2.4,cls='')=>`<div class="mis ${cls}" data-misura="pieno:${max}"><div>${h}</div></div>`;
/* ADATTAMENTO ALLO SCHERMO: --k scala carte e pezzi in base allo spazio; i giochi con la loro disposizione (Regicidi, Azulejos) vengono rimpiccioliti (zoom) quanto basta per non scorrere */
const FITMIN=.58;
function adaptScreen(){const root=document.documentElement,app=document.getElementById('app');if(!app)return;
 const wide=innerWidth>=820||(innerWidth>innerHeight&&innerHeight<=520),pc=!ui.tv&&innerWidth>=1100&&innerHeight>=600,k=Math.max(.7,Math.min(ui.tv?2.6:pc?1.9:1.5,Math.min(innerHeight/(pc?700:760),innerWidth/(wide?700:390))));
 root.style.setProperty('--k',k.toFixed(3));root.style.setProperty('--kc',(pc?k*1.6:k).toFixed(3));root.classList.toggle('wide',wide);
 app.style.zoom='';
 if(ui.screen==='game'&&G&&!fxOn()&&!(pcgOn()&&innerWidth>=1100&&innerHeight>=600)){const ov=()=>root.scrollHeight-innerHeight;
  if(ov()>2){let z=Math.max(FITMIN,Math.min(1,innerHeight/root.scrollHeight));app.style.zoom=z.toFixed(3);
   if(ov()>2){z=Math.max(FITMIN,z*innerHeight/root.scrollHeight);app.style.zoom=z.toFixed(3)}}}
 if(ui.screen==='game'&&G){if(fxOn())fanFit();Misura.tutto()}}
