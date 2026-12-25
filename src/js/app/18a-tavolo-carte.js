/* ================= TAVOLI DI CARTE: pezzi comuni a Briscola, Scopa, Burraco e Machiavelli =================
   mazzettoH   il mazzetto delle prese accanto al posto, con le scope di traverso; un tocco mostra l'ultima presa
   manoRigheH  la mano lunga: una fila (due sul telefono oltre le 13 carte) sovrapposta quanto basta, indici sempre in vista
   cartaMax    la carta più grande con cui più combinazioni ci stanno, andando a capo (tutto CSS: si adatta da solo al riquadro)
   Foglio      carte ingrandite sopra la partita (ultima presa, una combinazione, tutti gli scarti)
   Tira        trascinare le carte su una combinazione, sugli scarti, sul tavolo (mouse e dito) */
const SQT=['#b9781f','#3f74b5'];/* colore delle due coppie */
/* il primo selettore che c'è nella pagina: sul telefono i pezzi hanno il loro posto, sulla TV si ripiega sul giocatore */
const primoQ=(...q)=>q.find(x=>document.querySelector(x))||q[q.length-1];
const stretto=matchMedia('(max-width:819px)');
stretto.addEventListener('change',()=>{if(ui.screen==='game'&&G&&(G.g==='burraco'||G.g==='machiavelli'))render()});
/* o: {id, n carte, testo, nome, t squadra, scope: carte di traverso, v: che cosa mostra il foglio (vuoto = niente da mostrare)} */
function mazzettoH(o){const sc=(o.scope||[]).slice(-4),h=o.n?Math.min(.34,.03+o.n*.0065):0;
 return`<button class="mzp${o.t!=null?' t'+o.t:''}${o.n?'':' vuoto'}" id="${o.id}" data-a="z" data-v="${o.v||''}" ${o.v?'':'disabled'} aria-label="Prese di ${esc(o.nome)}: ${o.testo.replace(/<[^>]*>/g,'')}${o.v?'. Mostra l’ultima presa':''}">`
  +`<span class="mzs" style="--sc:${sc.length};--h:${h.toFixed(3)}">${sc.map((c,i)=>`<span class="mzt" style="--i:${i};--rz:90deg">${icardH(c,{attrs:`data-v="${c}"`})}</span>`).join('')}${o.n?`<i class="mz3-c"></i>${[1,2,3].filter(k=>o.n>k*2).map(k=>`<span class="mzd" style="--r:${Mz.storta(o.id+k+(o.n>>2),6)}deg">${cardH('',{back:1})}</span>`).join('')}<span class="mzd" style="--r:${Mz.storta(o.id+o.n,5)}deg">${cardH('',{back:1})}</span>`:'<i class="mzv"></i>'}</span><span class="mzn"><b>${esc(o.nome)}</b><small>${o.testo}</small></span></button>`}
/* mano su una o più file. o: {mine, a: azione del tocco} */
function manoRigheH(cards,rend,{mine,a='sel',sel=ui.sel}={}){const owner=viewer(),same=seen.h&&seen.h.owner===owner,prima=new Set(same?seen.h.ids:[]),n=cards.length,q=Math.max(1,Math.ceil(n/(stretto.matches?13:32))),per=Math.ceil(n/q);
 const slot=c=>`<div class="slot ${sel.includes(c)?'sel':''}">${rend(c,{cls:(mine?'':'off ')+(seen.h!==null&&same&&!prima.has(c)?'deal':''),attrs:`data-a="${a}" data-v="${c}" tabindex="0" role="button" ${sel.includes(c)?'aria-pressed="true"':''}`})}</div>`;
 const h=Array.from({length:q},(_,r)=>{const l=cards.slice(r*per,(r+1)*per);return`<div class="riga" style="--n:${l.length};--m:${Math.max(1,l.length-1)}">${l.map(slot).join('')}</div>`}).join('');
 seen.h={owner,ids:cards};return`<div class="hand many righe q${q}" id="hand">${n?h:'<span class="muted">Nessuna carta in mano</span>'}</div>`}
/* unita = larghezza di ogni combinazione in «carte»; oltre = pixel che ogni fila spende oltre alla carta. Il contenitore deve avere container-type:size */
function cartaMax(unita,{file=6,min=44,max=90,oltre=20}={}){const U=unita.reduce((a,b)=>a+b,0)||1,M=Math.max(1,...unita),t=[];
 for(let r=1;r<=file;r++)t.push(`min((100cqh - ${r*oltre}px)/${(r*1.4).toFixed(2)},100cqw/${((U+(r-1)*M)/r+.05).toFixed(3)})`);
 return`--cw:clamp(${min}px,max(${t.join(',')}),${max}px)`}
/* FOGLIO: ui.z = {gid, v}; chi disegna passa titolo e corpo. Un tocco fuori, la × o Esc lo chiudono */
const Foglio={v:()=>ui.z&&G&&ui.z.gid===G.gid?ui.z.v:null,
 html:(titolo,corpo,az='')=>`<div class="h2-fg" data-a="z" data-v=""><div class="h2-fc zf"><button class="h2-x" data-annulla data-a="z" data-v="" aria-label="Chiudi">${ic('x',20)}</button><h3>${titolo}</h3>${corpo}${az}</div></div>`,
 click(a,v){if(a!=='z'){ui.z=null;return false}ui.z=v?{gid:G.gid,v}:null;Snd.play(v?'sel':'unsel');render();return true}};
/* TRASCINARE. TIRA[gioco] = {da: selettore di ciò che si prende, carte(v) → carte che si spostano (null = niente), mete(carte) → elementi che le ricevono, posa(meta, carte)} */
const TIRA={};
const Tira={v:null,l:null,n:null,x:0,y:0,fino:0,ora:0,
 gioco:()=>ui.screen==='game'&&G&&!ui.tv&&!ui.anim&&!ui.busy&&!G.over?TIRA[G.g]:null,
 appena:()=>Date.now()-Tira.ora<900,
 sotto(e){const c=document.elementFromPoint(e.clientX,e.clientY);return c&&c.closest('.meta')},
 giu(e){const g=Tira.gioco();if(!g||e.button>0||Tira.n||!e.target.closest)return;const b=e.target.closest('#app '+g.da);if(!b||!myTurn())return;Tira.v=b.dataset.v;Tira.el=b;Tira.x=e.clientX;Tira.y=e.clientY;Tira.id=e.pointerId},
 muovi(e){const T=Tira;if(T.v==null||e.pointerId!==T.id)return;const g=T.gioco();if(!g)return T.via();
  if(!T.n){if(Math.hypot(e.clientX-T.x,e.clientY-T.y)<9)return;/* chi parte piano ha già aperto la lente: muovendo il dito si chiude e la carta si sposta lo stesso */const l=g.carte(T.v);if(!l||!l.length)return T.via();
   Lente.chiudi();T.l=l;T.n=document.createElement('div');T.n.className='tira';const r=T.el.getBoundingClientRect();
   l.slice(0,8).forEach((c,i)=>{const o=document.querySelector(`#app ${g.da}[data-v="${c}"]`);if(!o)return;o.classList.add('tirata');const k=clonaPezzo(o);k.style.width=r.width+'px';k.style.height=r.height+'px';k.style.position='absolute';k.style.left=i*r.width*.42+'px';k.style.top='0';k.style.margin='0';k.style.transform='none';k.style.opacity='1';T.n.appendChild(k)});
   T.w=r.width/2;T.h=r.height*.7;$('#fx').appendChild(T.n);document.documentElement.classList.add('tirando');g.mete(l).forEach(x=>x.classList.add('meta'));Snd.play('sel')}
  T.n.style.transform=`translate(${e.clientX-T.w}px,${e.clientY-T.h}px)`;const c=T.sotto(e);document.querySelectorAll('.sopra').forEach(x=>x!==c&&x.classList.remove('sopra'));if(c)c.classList.add('sopra')},
 su(e){const T=Tira;if(T.v==null||e.pointerId!==T.id)return;if(!T.n)return T.via();const g=T.gioco(),l=T.l,c=e.type==='pointerup'&&T.sotto(e);T.fino=Date.now()+120;{const r=T.n.firstElementChild&&T.n.firstElementChild.getBoundingClientRect();T.r=r?{l,x:r.left+r.width/2,y:r.top+r.height/2}:null}T.via();if(g&&c&&myTurn()){T.ora=Date.now();g.posa(c,l)}},
 via(){Tira.v=null;Tira.el=null;if(Tira.n)Tira.n.remove();Tira.n=null;document.documentElement.classList.remove('tirando');document.querySelectorAll('.tirata,.meta,.sopra').forEach(x=>x.classList.remove('tirata','meta','sopra'))}
};
document.addEventListener('pointerdown',Tira.giu);document.addEventListener('pointermove',Tira.muovi);['pointerup','pointercancel'].forEach(n=>document.addEventListener(n,Tira.su));
/* il clic che segue un trascinamento non deve scegliere la carta */
document.addEventListener('click',e=>{if(Date.now()<Tira.fino){Tira.fino=0;e.preventDefault();e.stopImmediatePropagation()}},true);
document.addEventListener('dragstart',e=>{if(Tira.v!=null)e.preventDefault()});
/* LETTERE: tasti propri di un gioco. LETTERE[gioco] = {tasto: () => azione}; «ctrl+z» per le combinazioni */
const LETTERE={};
document.addEventListener('keydown',e=>{if(e.defaultPrevented||e.repeat||e.altKey||ui.tv||!(ui.screen==='game'&&G&&LETTERE[G.g])||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName||'')||Tasti.finestra()||Tasti.aperto||!myTurn())return;
 const f=LETTERE[G.g][(e.ctrlKey||e.metaKey?'ctrl+':'')+e.key.toLowerCase()];if(!f)return;e.preventDefault();Tasti.segna();f()});
