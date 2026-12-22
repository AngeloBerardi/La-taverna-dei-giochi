/* ================= IL FURFANTE =================
   Stanza di quattro carte grandi. Ogni mostro porta scritto quanta vita costa con l'arma e a mani nude, e si sceglie sulla carta stessa: un tocco per mossa.
   Se la mossa ti ucciderebbe serve un secondo tocco (ui.smor). Disegni in 22a-mostri-arte.js. Tasti: 1–4 carta, A arma, M mani, F scappa (22gd2). */
const SSY={C:'♣',S:'♠',D:'♦',H:'♥'},SKIND={C:'Mostro',S:'Mostro',D:'Arma',H:'Pozione'};
function scardH(c,o={}){const v=SCOUN.val(c),s=SCOUN.suit(c),r=SCOUN.rk(v),nome=s==='D'?FARN[FARM[v]]:s==='H'?'Pozione':FNOM[v],idx=`<span class="sidx"><b>${r}</b><i>${SSY[s]}</i></span>`;
 return`<div class="mcd sc ${s} ${o.cls||''}" data-c="${c}" aria-label="${nome}, ${SKIND[s].toLowerCase()} da ${v}" ${o.attrs||''}>${idx}<div class="sart">${dFig(s==='D'?dArma(v):s==='H'?dPozione(v):FMOS[v]())}</div><small>${nome}</small>${o.sotto||''}</div>`}
/* che cosa succede prendendo la carta: riga in fondo alla carta, con i due pulsanti per i mostri */
function scSottoH(s,c,i,mine){const t=SCOUN.suit(c),v=SCOUN.val(c);
 if(t==='D')return`<div class="seff arma">${s.weapon?`Cambia: ${s.weapon.c.slice(1)} → ${v}`:'Impugna'}</div>`;
 if(t==='H'){const h=s.potion?0:Math.min(s.max-s.life,v);return`<div class="seff ${h?'cura':'nulla'}">${h?`+${h} vita`:s.potion?'Già bevuta: +0':'Vita piena: +0'}</div>`}
 const d=SCOUN.danni(s,c),bt=(k,n,l)=>`<button class="sbt k${k} ${n!=null&&n>=s.life?'mor':''} ${ui.smor===k+i?'arm':''}" data-a="sfight" data-v="${k}${i}" ${n==null||!mine?'disabled':''} ${ui.ssel===i&&k==='w'?'data-conferma':''} aria-label="${l}${n==null?': non può colpirlo':', '+(n?'meno '+n:'nessuna')+' vita'}"><span>${l}</span><b>${n==null?'—':n?'−'+n:'0'}</b></button>`;
 return`<div class="sbts">${bt('w',d.arma,'Arma')}${bt('b',d.mani,'Mani')}</div>`}
function scoundH(){const s=G,mine=myTurn(),w=s.weapon,sel=ui.ssel!=null&&s.room[ui.ssel]?ui.ssel:null,q=Math.max(0,s.life/s.max*100);
 const vita=`<div class="slife ${s.life<=6?'poca':''}" aria-label="Vita ${s.life} su ${s.max}">${ic('cuore',24)}<b>${s.life}</b><small>/ ${s.max}</small><div class="sbar"><i style="width:${q}%"></i></div></div>`;
 const pila=(n,l,cls)=>`<div class="spil ${cls}"><div class="${n?'sdor':'sdor vuo'}"><b>${n}</b></div><small>${l}</small></div>`;
 const wp=`<div class="slato">${pila(s.dungeon.length,'Dungeon','')}<div class="swp"><div class="swc${w?'':' empty'}">${w?`${scardH(w.c,{cls:'arm'})}<div class="sstack">${w.stack.slice(-6).map(c=>scardH(c,{cls:'xs'})).join('')}</div>`:'<span>Mani nude</span>'}</div><small>${w?(w.last==null?'Colpisce qualsiasi mostro':w.last<=2?'Consumata: solo mostri da 2':'Colpisce mostri fino a '+SCOUN.rk(w.last)):'Prendi un quadri per armarti'}</small></div>${pila(s.discard.length,'Scarti','scr')}</div>`;
 const room=`<div class="sroom" data-misura="pezzi:4:1.42:10:230">${s.room.map((c,i)=>scardH(c,{cls:'gr '+(sel===i?'sel ':'')+(mine?'can':''),sotto:scSottoH(s,c,i,mine),attrs:mine?`data-a="stake" data-v="${i}" data-k="${i+1}" role="button" tabindex="0"`:''})).join('')}</div>`;
 const can=mine&&s.took===0&&!s.ranLast&&s.room.length===4&&s.dungeon.length>0,perche=s.ranLast?'Sei già scappato dalla stanza prima':s.took?'Stanza già iniziata':'';
 const ctl=mine?`${sel!=null||ui.smor?'<button class="b cfb-no" data-annulla data-a="scancel">Annulla</button>':''}<button class="b" data-a="srun" ${can?'':'disabled'} ${perche?`title="${perche}"`:''}>Scappa dalla stanza</button>`:'';
 const left=s.need-s.took,cosa=ui.smor?'Questa mossa ti uccide: tocca ancora per confermare.':sel!=null?'Arma o mani nude? Scegli sulla carta.':`${s.took?'Ancora':'Affronta'} ${left} ${left===1?'carta':'carte'}${s.room.length>left?', '+(s.room.length-left===1?'una resta':'le altre restano')+' per la prossima stanza':''}${s.took&&s.potion?'. Pozione già bevuta':''}.${s.ranLast&&!s.took?' Non puoi scappare due volte di fila.':''}`;
 const end=s.over&&!ui.anim?`<div class="modal late" style="--late:${(.6*SP).toFixed(2)}s"><div class="box endbox ${s.over.win?'win':'lose'}"><div class="crown">${ic(s.over.win?'coppa':'teschio',44)}</div><h2>${s.over.win?'Dungeon ripulito!':'Sei caduto nel dungeon'}</h2><div class="scores"><div class="w"><span>Punteggio</span><b>${s.over.scores[0]}</b></div></div><p class="muted">${s.over.win?'La vita che ti resta.':'La tua vita meno i mostri rimasti.'}</p><div class="col"><button class="b play" data-a="rematch">Rigioca</button><button class="b disc" data-a="tolobby">Torna alla stanza</button></div></div></div>`:'';
 return HUD.html({titolo:GN('scoundrel'),fatti:[`Carte nel dungeon <b>${s.dungeon.length}</b>`,`Mostri rimasti <b>${[...s.dungeon,...s.room].filter(SCOUN.isMon).length}</b>`],tavolo:`<div class="stav">${wp}${room}</div>`,scheda:vita,stato:HUD.stato(s,'',cosa),azioni:ctl,fine:end})}
/* mossa: se è mortale il primo tocco avvisa, il secondo conferma */
function scPrendi(i,arma){const s=G,c=s.room[i];if(c==null)return;if(SCOUN.isMon(c)){const d=SCOUN.danni(s,c),n=arma?d.arma:d.mani,k=(arma?'w':'b')+i;if(n==null)return;if(n>=s.life&&ui.smor!==k){ui.smor=k;ui.ssel=null;Snd.play('err');return render()}}
 ui.ssel=null;ui.smor=null;return dispatch({t:'take',i,weapon:arma})}
function sclClick(a,v){const s=G;if(a==='scancel'){ui.ssel=null;ui.smor=null;return render()}if(!myTurn())return;
 if(a==='srun'){ui.ssel=null;ui.smor=null;return dispatch({t:'run'})}
 if(a==='stake'){const i=+v,c=s.room[i];if(c==null)return;if(SCOUN.isMon(c)&&SCOUN.canWeapon(s,c)){ui.smor=null;ui.ssel=ui.ssel===i?null:i;Snd.play('sel');return render()}return scPrendi(i,false)}
 if(a==='sfight')return scPrendi(+v.slice(1),v[0]==='w')}
const SCFXX={async pre(){return{}},async run(prev,ns){ui.smor=null;for(const e of ns.ev){
  if(e.t==='fight'){Snd.play(e.dmg?'err':'impact');if(e.dmg)flt('.slife','−'+e.dmg,'dmg');await W(150)}else if(e.t==='potion'){Snd.play('redeem');flt('.slife','+'+e.heal,'gold')}else if(e.t==='weapon'){Snd.play('draw')}else if(e.t==='run'){Snd.play('ok')}}
  endFx(ns)}};
