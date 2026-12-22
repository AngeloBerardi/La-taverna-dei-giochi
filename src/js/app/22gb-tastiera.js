/* ================= TASTIERA E MOUSE (tutti i giochi) =================
   Invio = pulsante principale (o ciò che ha il fuoco), Esc = chiudi, annulla o lascia la scelta, 1–9 e 0 = le carte della mano (o le scelte sul pannello),
   frecce = sposta il fuoco tra le mosse possibili, R regole, G giocatori, L registro, M musica, ? = questo elenco.
   Le viste non devono fare nulla: i numeri li mette Tasti.dopo() dopo ogni disegno. Per cambiarli basta scrivere data-k nella vista;
   data-conferma e data-annulla (confermaH) dicono quali sono Invio ed Esc. */
const Tasti={fuoco:null,aperto:false,
 MANO:'#hand [data-a],.fanrow [data-a],.mhand [data-a],.phand [data-a],.hmarket [data-a],.sroom [data-a],.vdisp .vpt[data-a],.ddice [data-a],.pfaces [data-a],.chand [data-a],.center [data-a]',
 TAVOLO:'.h2-tav [data-a],.fx-mid [data-a],.h2-sch [data-a],.arena [data-a],.azx [data-a]',
 /* dove portano le frecce: solo ciò che è una mossa, non i fogli né i menu (a quelli si arriva con Tab) */
 GIOCO:'.h2-tav,.h2-sch,.h2-az,.h2-mano,.fx-mid,.fx-act,.fx-bot,.fx-hand,.rgx,.azx,.rl,.h2-p.tgt',
 COMANDI:'.h2-az .b,.h2-sch .b,.fx-act .b,.fx-act .cbtn,.fx-bot .b,.fx-bot .kch,.rgB .ctl .b,.azx .prev .b',
 vis:e=>!e.disabled&&!!(e.offsetWidth||e.getClientRects().length)&&getComputedStyle(e).visibility!=='hidden',
 /* la finestra aperta sopra a tutto, altrimenti la partita */
 radice(){const m=[...document.querySelectorAll('#app .modal,#app .h2-fg,#app .fx-sheet,#app .ac-sheet')].filter(Tasti.vis);return m[m.length-1]||document.getElementById('app')},
 finestra:()=>Tasti.radice().id!=='app',
 principale(){const r=Tasti.radice(),q=s=>[...r.querySelectorAll(s)].filter(e=>Tasti.vis(e)&&!['tolobby','askstop','askstopx','iwater'].includes(e.dataset.a)&&!(e.closest('.modal,.h2-fg,.fx-sheet')&&r.id==='app'));
  const c=q('[data-conferma]');if(c.length)return c[0];const p=q('.b.play');if(p.length)return p[0];const g=q('.b.gold');return g.length===1?g[0]:null},
 annulla(){if(Tasti.aperto){Tasti.mostra(false);return true}if(Lente.chiudi())return true;const i=document.querySelector('.info.open');if(i){i.classList.remove('open');return true}
  if(ui.rules){ui.rules=null;render();return true}if(ui.modal){ui.modal=null;ui.cfgAll=false;ui.confirm=false;render();return true}if(ui.sheet){ui.sheet=null;render();return true}if(ui.cd){ui.cd=false;render();return true}
  const r=Tasti.radice(),b=[...r.querySelectorAll('[data-annulla],[data-a=yieldno],[data-a=rlyn],[data-a=rlrcno],[data-a=azno],[data-a=ucx],[data-a=udx],[data-a=fcancel],[data-a=fgno],[data-a=acno],[data-a=acsx],[data-a=cdevx],[data-a=gspec],[data-a=gcard],[data-a=hguide],[data-a=ctrx]')].filter(e=>Tasti.vis(e)&&(r.id!=='app'||!e.closest('.gc,.gcs')&&!/^(hguide|gcard)$/.test(e.dataset.a)))[0];
  if(b){b.click();return true}if(ui.sel.length||ui.tsel.length||ui.cmode){ui.sel=[];ui.tsel=[];ui.cmode=null;ui.err='';render();return true}return false},
 /* dopo ogni disegno: numeri, elementi raggiungibili con Tab, fuoco rimesso dov'era */
 dopo(){const app=document.getElementById('app');if(!(ui.screen==='game'&&G)||ui.tv){Tasti.titolo(false);return}
  app.querySelectorAll('[data-a]:not(button):not(input):not(select):not([tabindex])').forEach(e=>{if(!/^(fxsheet)$/.test(e.dataset.a)){e.setAttribute('tabindex','0');if(!e.getAttribute('role'))e.setAttribute('role','button')}});
  if(!app.querySelector('[data-k]:not([data-ka])')){app.querySelectorAll('[data-ka]').forEach(e=>{delete e.dataset.k;delete e.dataset.ka});
   if(myTurn()){let l=[...app.querySelectorAll(Tasti.MANO)].filter(e=>Tasti.vis(e)&&!e.matches('.dim,.off')&&!e.closest('.modal'));if(!l.length)l=[...app.querySelectorAll(Tasti.COMANDI)].filter(e=>Tasti.vis(e)&&e.dataset.a&&!e.matches('[data-annulla]'));if(!l.length){l=[...app.querySelectorAll(Tasti.TAVOLO)].filter(e=>Tasti.vis(e)&&!/^(fzoom|cpeek|vgoal)$/.test(e.dataset.a));if(l.length>10)l=[]}
    l.slice(0,10).forEach((e,i)=>{e.dataset.k=(i+1)%10;e.dataset.ka='1'})}}
  const f=Tasti.fuoco;if(f&&document.documentElement.classList.contains('tasti')&&(!document.activeElement||document.activeElement===document.body)){
   const e=[...Tasti.radice().querySelectorAll(`[data-a="${f.a}"]`)].find(x=>(x.dataset.v||'')===f.v&&Tasti.vis(x));if(e)e.focus({preventScroll:true})}
  Tasti.titolo(!G.over&&R.on&&myTurn()&&!G.sim)},
 /* il titolo della scheda del browser avvisa quando tocca a te e stai guardando altro */
 titolo(mio){const t='La Taverna dei Giochi',n=(mio?'● Tocca a te · ':'')+t;if(document.title!==n&&(mio||document.title.startsWith('●')))document.title=n},
 /* frecce: l'elemento toccabile più vicino in quella direzione */
 muovi(dx,dy){const r=Tasti.radice(),l=[...r.querySelectorAll('[data-a]')].filter(e=>Tasti.vis(e)&&(r.id!=='app'||(e.closest(Tasti.GIOCO)&&!/^(fxsheet|szoom|vgoal|hguide|cscr)$/.test(e.dataset.a)&&!e.closest('.modal')))&&!e.matches('.off'));if(!l.length)return;
  const c=e=>{const q=e.getBoundingClientRect();return[q.left+q.width/2,q.top+q.height/2]},a=document.activeElement;
  if(!a||!l.includes(a)){/* con una carta già scelta si parte dai posti dove può andare */
   const p=([...r.querySelectorAll('[data-annulla]')].some(Tasti.vis)&&l.find(e=>e.matches(Tasti.TAVOLO)&&!e.dataset.k))||l.find(e=>e.dataset.k)||l.find(e=>e.matches(Tasti.TAVOLO))||l[0];p.focus({preventScroll:false});return}
  const[x,y]=c(a);let m=null,mv=1e9;l.forEach(e=>{if(e===a)return;const[u,w]=c(e),av=(u-x)*dx+(w-y)*dy,lat=Math.abs((u-x)*dy)+Math.abs((w-y)*dx);if(av<4)return;const v=av+lat*2.2;if(v<mv){mv=v;m=e}});if(m)m.focus()},
 mostra(si){Tasti.aperto=si;let d=document.getElementById('tasti');if(!si){if(d)d.remove();return}if(!d){d=document.createElement('div');d.id='tasti';document.body.appendChild(d)}
  const r=[['Invio','pulsante principale, oppure ciò che è evidenziato'],['Esc','annulla la scelta o chiudi la finestra'],['1 – 9, 0','carte della mano o scelte sul pannello'],['Frecce','spostati tra le mosse possibili'],['Tab','passa al comando successivo'],['R','regole'],['G','giocatori'],['L','registro'],['M','musica'],['?','questo elenco']];
  d.innerHTML=`<div class="box" role="dialog" aria-label="Scorciatoie"><h2>Scorciatoie da tastiera</h2><dl>${r.map(([k,t])=>`<dt><kbd>${k}</kbd></dt><dd>${t}</dd>`).join('')}</dl><p class="muted">Passa il mouse su una carta per vederla grande; sul telefono tienila premuta.</p></div>`;d.onclick=()=>Tasti.mostra(false)},
 premi(e){if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||ui.tv)return;const t=e.target,campo=/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName||'');
  if(e.key==='Escape'){if(campo)t.blur();if(ui.screen==='game'&&G||Tasti.aperto||ui.modal||ui.rules){if(Tasti.annulla())e.preventDefault()}return}
  if(campo||!(ui.screen==='game'&&G))return;const k=e.key,click=b=>{e.preventDefault();Tasti.segna();b.click?b.click():b.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}))};
  const az=t.closest&&t.closest('[data-a]');
  if(k==='Enter'||k===' '){if(az&&az.closest('#app')){if(az.tagName==='BUTTON'){Tasti.segna();return}return click(az)}if(k==='Enter'){const p=Tasti.principale();if(p){Tasti.fuoco=null;click(p)}else{e.preventDefault();Tasti.segna();Tasti.muovi(0,1)}}return}
  const fr={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[k];if(fr){e.preventDefault();Tasti.segna();return Tasti.muovi(...fr)}
  if(k==='?'){e.preventDefault();return Tasti.mostra(!Tasti.aperto)}
  if(/^\d$/.test(k)&&!Tasti.finestra()){const b=[...document.querySelectorAll(`#app [data-k="${k}"]`)].find(Tasti.vis);if(b){Tasti.fuoco=null;if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();click(b)}return}
  const l=k.toLowerCase();if(l==='r'){ui.rules=ui.rules?null:G.g;return render()}if((l==='g'||l==='l')&&!ui.modal){const s=l==='g'?'players':'log';ui.sheet=ui.sheet===s?null:s;return render()}if(l==='m'){Snd.setMus(!Snd.mus);render()}},
 segna(){document.documentElement.classList.add('tasti')}
};
document.addEventListener('keydown',Tasti.premi);
document.addEventListener('keydown',e=>{if(e.key==='Tab')Tasti.segna()});
document.addEventListener('pointerdown',()=>{document.documentElement.classList.remove('tasti');Tasti.fuoco=null},true);
document.addEventListener('focusin',e=>{const a=e.target.closest&&e.target.closest('#app [data-a]');if(a)Tasti.fuoco={a:a.dataset.a,v:a.dataset.v||''}});
