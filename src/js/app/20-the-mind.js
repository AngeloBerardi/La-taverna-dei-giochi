/* ================= LA MENTE / LA MENTE ESTREMA =================
   Tempo reale, niente turni: al centro la pila (o le due pile), grande; la propria prossima carta è il pulsante. */
const MCOL={n:'n',w:'w',r:'r'};
/* carta: numero al centro di un'aura il cui colore scorre da 1 a 100; nell'Estrema la direzione è anche una freccia (su = crescente, giù = decrescente) */
function mcardH(c,o={}){if(c==null||o.back)return`<div class="mcd mcm back ${o.cls||''}" ${o.attrs||''}><i class="maura"></i></div>`;
 const k=MIND.col(c),v=MIND.num(c),fr=k==='n'?'':'<i class="mfr"></i>';return`<div class="mcd mcm ${MCOL[k]} ${o.cls||''}" ${o.attrs||''}><i class="maura" style="--h:${Math.round(210+v*2.3)}"></i><b>${v}</b><span>${v}${fr}</span><span class="giu">${v}${fr}</span>${fr}</div>`}
/* stella da lancio (lo shuriken) */
const mStella=(n=16)=>`<svg class="ico mst" viewBox="0 0 24 24" width="${n}" height="${n}" aria-hidden="true"><path fill-rule="evenodd" d="M12 0L15.5 8.5L24 12L15.5 15.5L12 24L8.5 15.5L0 12L8.5 8.5ZM12 9.8A2.2 2.2 0 1 0 12 14.2A2.2 2.2 0 1 0 12 9.8Z"/></svg>`;
/* CARTE BRUCIATE: dopo un errore (o uno shuriken) restano almeno 2 secondi accanto a chi le aveva, anche se intanto qualcuno tocca «pronto» */
const MBruc={gid:null,fino:0,l:[],tipo:'',
 leggi(s){const e=(s.ev||[]).find(x=>x.t==='err'||x.t==='star');return e?{l:e.lower||e.cards,tipo:e.t}:null},
 accendi(s){const r=MBruc.leggi(s);if(!r)return;Object.assign(MBruc,r,{gid:s.gid,fino:Date.now()+2600});setTimeout(()=>{if(G&&G.gid===MBruc.gid&&ui.screen==='game')render()},2650)},
 di(s){const r=MBruc.leggi(s);return r||(MBruc.gid===s.gid&&Date.now()<MBruc.fino?MBruc:{l:[],tipo:''})}};
function mPila(s,arr,k){const n=arr.length,bl=arr.some(e=>e.h),giu=k==='r',su=arr.slice(-4,-1);
 const cop=s.x&&s.blind.includes(k),dove=k==='n'?'In ordine crescente':giu?'Rosse: dal 50 all’1':'Bianche: dall’1 al 50';
 const c=n?su.map((e,i)=>mcardH(bl?null:e.c,{cls:'msotto',attrs:`style="--gr:${[-7,5,-3][(n-su.length+i)%3]}deg" aria-hidden="true"`})).join('')+mcardH(bl?null:arr[n-1].c,{cls:'mtop'}):`<div class="mvuota"><i class="mfr"></i><b>${giu?50:1}</b></div>`;
 return`<div class="mpila ${k}" id="mp${k}"><div class="mtit">${k==='n'?'':'<i class="mfr"></i>'}<span>${dove}</span></div><div class="mbox" data-misura="griglia:1:1:1.4:0:330"><div class="mst0">${c}</div></div><div class="mnum">${n?(n===1?'1 carta':n+' carte')+(bl?' coperte':''):cop?'Si giocano coperte':'&nbsp;'}</div></div>`}
function mPosti(s,v){const br=MBruc.di(s),att=s.phase==='ready',vota=s.phase==='starvote';
 return`<div class="mposti n${s.n}">${s.names.map((nm,i)=>{const k=s.hands[i].length,b=br.l.filter(e=>e.p===i),io=i===v,d=(i-Math.max(v,0)+s.n)%s.n;
  return`<div class="ms p${d}${io?' io':''}${b.length?' brucia':''}" data-m="ms${i}"><b>${esc(nm)}</b>${b.length?`<div class="mbr m-${br.tipo}">${b.slice(-4).map(e=>mcardH(e.c,{cls:'xs'})).join('')}</div><small>${br.tipo==='err'?'bruciat':'scartat'}${b.length===1?'a':'e'}</small>`
   :`<div class="mdorsi">${Array.from({length:Math.min(k,5)},()=>'<i></i>').join('')}</div><small>${att?(s.ready[i]?`<u>${ic('spunta',14)} pronto</u>`:'aspetta'):vota&&s.star.v[i]?'<u>d’accordo</u>':k?carteTxt(k):'ha finito'}</small>`}</div>`}).join('')}</div>`}
function mindH(){const s=G,v=viewer(),L=local(),x=s.x,me=v>=0?s.hands[v]:[],ph=s.phase,inPlay=ph==='play',premio=MIND.REW[s.level];
 const lives=Array.from({length:Math.max(s.lives,0)},()=>ic('cuore',15)).join(''),stars=mStella().repeat(s.stars);
 const fatti=[`Livello <b>${s.level}/${s.maxLevel}</b>`,`Vite <b class="mlife">${lives||'nessuna'}</b>`,`Shuriken <b class="mstar">${stars||'nessuno'}</b>`,...(premio?[`Premio <b class="${premio==='life'?'mlife':'mstar'}">+${premio==='life'?ic('cuore',15):mStella()}</b>`]:[])];
 const pile=x?mPila(s,s.wp,'w')+mPila(s,s.rp,'r'):mPila(s,s.wp,'n');
 const pl=HUD.posti({names:s.names,cur:-1,over:s.over,log:s.log},i=>({sotto:ph==='ready'?(s.ready[i]?'pronto':'aspetta'):carteTxt(s.hands[i].length),trn:ph==='ready'&&s.ready[i],ultima:''}));
 const burn=s.burn.length?`<div class="mburn"><small>Scartate</small><div>${s.burn.slice(-8).map(b=>mcardH(b.c,{cls:'xs'})).join('')}</div></div>`:'';
 let rev='';if(x&&s.blind&&s.res&&s.res.blindErr&&ph==='summary'){const bad=new Set(s.res.blindErr.map(e=>e.c)),fila=(a,k)=>s.blind.includes(k)&&a.length?`<div>${a.map(e=>mcardH(e.c,{cls:'xs '+(bad.has(e.c)?'bad':'')})).join('')}</div>`:'';
  rev=`<div class="mrev"><small>${bad.size?'Carte coperte: quelle cerchiate erano troppo presto':'Carte coperte: tutte in ordine'}</small>${fila(s.wp,'w')}${fila(s.rp,'r')}</div>`}
 const seatSel=L.length>1?`<div class="mseat"><small>Giochi come</small>${L.map(i=>`<button class="b sm ${i===v?'on':''}" data-a="mseat" data-v="${i}">${esc(s.names[i])}</button>`).join('')}</div>`:'';
 const ha=c=>me.find(y=>MIND.col(y)===c)||null,fw=x?ha('w'):me[0]||null,fr=x?ha('r'):null,ult=esc(s.log[s.log.length-1]||'');
 let forte=ult,cosa='',mio=false,ctl='';
 const scelta=si=>[['w',fw,'Bianca'],['r',fr,'Rossa']].filter(o=>o[1]).map(([c,y,t])=>`<button class="b mlargo" data-a="${si}" data-v="${c}">${t} ${MIND.num(y)}</button>`).join('');
 if(v<0)forte='Guardi la partita';
 else if(ph==='ready'){const rd=s.ready.filter(Boolean).length;mio=!s.ready[v];forte=`Livello ${s.level} · pronti ${rd}/${s.n}`;
  cosa=s.ready[v]?'Aspettiamo gli altri, in silenzio':'Guarda le tue carte: si accendono quando tutti sono pronti';ctl=s.ready[v]?'<button class="b" data-a="munready">Aspetta, non sono pronto</button>':'<button class="b play" data-a="mready">Sono pronto</button>'}
 else if(inPlay){mio=me.length>0;forte=me.length?'In silenzio…':'Hai finito le carte';
  if(ui.mpick===s.gid+s.level)cosa='Quale carta scarteresti con lo shuriken?';else cosa=!me.length?'Ora tocca agli altri: non dire nulla':x?(fw&&fr?'Tocca la bianca più bassa o la rossa più alta quando senti che è ora':`Tocca la tua ${fw?'bianca più bassa':'rossa più alta'} quando senti che è ora`):'Tocca la tua carta più bassa quando senti che è ora';
  if(me.length&&ui.mpick!==s.gid+s.level)cosa+=`<span class="mtasto">${x?`${fw?'<kbd>1</kbd> bianca ':''}${fr?'<kbd>2</kbd> rossa':''}`:'<kbd>Spazio</kbd>'}</span>`;
  ctl=ui.mpick===s.gid+s.level?`${scelta('mstar')}<button class="b" data-annulla data-a="mstarx">Annulla</button>`:`<button class="b mlargo" data-a="mstop">Fermi<kbd>F</kbd></button>${s.stars>0?`<button class="b mlargo" data-a="mstar">${mStella(18)} Shuriken<kbd>S</kbd></button>`:''}`}
 else if(ph==='starvote'){const sv=s.star,voted=sv.v[v]!=null;mio=!voted;forte=`${esc(s.names[sv.by])} propone uno shuriken`;cosa=voted?`Aspettiamo gli altri (${sv.v.filter(Boolean).length}/${s.n})`:x?'D’accordo? Scegli quale carta scartare':'Se siete tutti d’accordo, ognuno scarta la sua carta più bassa';
  if(!voted)ctl=(x&&me.length?scelta('mvote'):'<button class="b play" data-a="mvote" data-v="n">D’accordo</button>')+'<button class="b" data-a="mvote" data-v="no">No</button>'}
 else if(ph==='summary'&&!s.over){const r=s.res||{},g=r.reward&&r.reward[0];mio=true;forte=`Livello ${s.level} completato`;cosa=g==='life'?'Premio: una vita in più':g==='star'?'Premio: uno shuriken in più':'';ctl=`<button class="b play" data-a="next">Vai al livello ${s.level+1}</button>`}
 let hand='';if(v>=0)hand=me.length?`<div class="mhand ${inPlay?'':'ferma'}${me.length>8?' fitta':''}">${me.map((c,i)=>{const k=MIND.col(c),gioca=inPlay&&(c===fw||c===fr);
   return`<div class="msl${c===fw||c===fr?' prima':''}${k==='r'&&i&&MIND.col(me[i-1])==='w'?' stacco':''}">${mcardH(c,{cls:gioca?'can':'',attrs:gioca?`data-a="mplay" data-v="${k}" data-k="${k==='r'?2:1}" role="button" tabindex="0" aria-label="Gioca il ${MIND.num(c)}${x?k==='r'?' rosso':' bianco':''}"`:''})}</div>`}).join('')}</div>`:'<div class="mhand"><span class="muted">Mano vuota</span></div>';
 const end=s.over?`<div class="modal late" style="--late:${(.6*SP).toFixed(2)}s"><div class="box endbox ${s.over.win?'win':'lose'}"><div class="crown">${ic(s.over.win?'corona':'teschio',44)}</div><h2>${s.over.win?'Siete una sola mente!':'Le menti si sono perse'}</h2><p>${s.over.win?'Avete completato tutti i '+s.maxLevel+' livelli.':esc(s.over.reason)+'.'}</p><div class="col"><button class="b play" data-a="rematch">Rivincita</button><button class="b disc" data-a="tolobby">Torna alla stanza</button></div></div></div>`:'';
 return HUD.html({titolo:GN(s.g),cls:'mente'+(inPlay?' gioca':''),fatti,posti:pl,tavolo:`<div class="felt mente">${mPosti(s,v)}${rev||`<div class="mpiles2">${pile}</div>${burn}`}</div>`,stato:HUD.riga(forte,ult.startsWith(forte)?'':ult,mio&&!s.over,s.over?'':cosa),azioni:s.over?'':ctl,mano:seatSel+hand,fine:s.over&&!ui.anim?end:''})}
function mindClick(a,v){const s=G;
 if(a==='mseat'){ui.ms=+v;return render()}
 if(!myTurn())return;
 if(a==='mready')return dispatch({t:'ready'});if(a==='munready')return dispatch({t:'unready'});
 if(a==='mstop')return dispatch({t:'stop'});if(a==='mstarx'){ui.mpick=null;return render()}
 /* Estrema con carte dei due colori: chi propone sceglie prima quale scartare */
 if(a==='mstar'){const h=s.hands[viewer()]||[],c=[...new Set(h.map(MIND.col))];if(s.x&&!v&&c.length>1){ui.mpick=s.gid+s.level;return render()}ui.mpick=null;return dispatch({t:'star',pick:v||(s.x?c[0]||'w':'n')})}
 if(a==='mvote')return v==='no'?dispatch({t:'starvote',yes:false}):dispatch({t:'starvote',pick:v==='n'&&s.x?'w':v});
 if(a==='mplay')return dispatch(s.x?{t:'play',col:v||'w'}:{t:'play'})}
const MIFX={async pre(){return{}},async run(prev,ns){for(const e of ns.ev){
  if(e.t==='go'){banner('VIA!','');Snd.play('turn');await W(350)}
  else if(e.t==='play'){Snd.play('deal')}
  else if(e.t==='err'){MBruc.accendi(ns);Snd.play('err');banner('ERRORE!',e.lower.length===1?'Una carta veniva prima':e.lower.length+' carte venivano prima','red');shake(8);await W(700)}
  else if(e.t==='star'){MBruc.accendi(ns);Snd.play('redeem');banner('SHURIKEN','Ognuno scarta una carta');await W(600)}
  else if(e.t==='done'){Snd.play('redeem')}
  else if(e.t==='stop'){Snd.play('ok');banner('FERMI!',ns.names[e.p]||'')}}
  endFx(ns)}};
