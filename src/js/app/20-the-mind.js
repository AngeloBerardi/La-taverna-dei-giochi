/* ================= THE MIND / THE MIND EXTREME ================= */
const MCOL={n:'n',w:'w',r:'r'};
function mcardH(c,o={}){if(c==null||o.back)return`<div class="mcd back ${o.cls||''}" ${o.attrs||''}><i>?</i></div>`;
 const k=MIND.col(c),v=MIND.num(c);return`<div class="mcd ${MCOL[k]} ${o.cls||''}" ${o.attrs||''}><b>${v}</b><span>${v}</span></div>`}
function mindH(){const s=G,v=viewer(),L=local(),x=s.x,me=v>=0?s.hands[v]:[],ph=s.phase,inPlay=ph==='play';
 const lives=Array.from({length:Math.max(s.lives,0)},()=>ic('cuore',15)).join(''),stars=Array.from({length:s.stars},()=>ic('star',15)).join('');
 const fatti=[`Livello <b>${s.level}/${s.maxLevel}</b>`,`Vite <b class="mlife">${lives||'nessuna'}</b>`,`Shuriken <b class="mstar">${stars||'nessuno'}</b>`];
 const pileH=(arr,k)=>{const last=arr[arr.length-1];if(!last)return`<div class="mpile empty ${k}"><span>${k==='r'?'50 ↓':k==='w'?'1 ↑':'1 ↑'}</span></div>`;
  const bl=arr.some(e=>e.h);return`<div class="mpile ${k}" id="mp${k}">${bl?mcardH(null,{cls:'sm'})+`<em>${arr.length} coperte</em>`:mcardH(last.c)+`<em>${arr.length}</em>`}</div>`};
 const piles=x?`<div class="mpiles">${pileH(s.wp,'w')}${pileH(s.rp,'r')}</div>`:`<div class="mpiles">${pileH(s.wp,'n')}</div>`;
 const pl=HUD.posti({names:s.names,cur:-1,over:s.over,log:s.log},i=>({sotto:ph==='ready'?(s.ready[i]?'pronto':'aspetta'):carteTxt(s.hands[i].length),trn:ph==='ready'&&s.ready[i],ultima:''}));
 const burn=s.burn.length?`<div class="mburn"><small>Scartate</small>${s.burn.slice(-10).map(b=>mcardH(b.c,{cls:'xs'})).join('')}</div>`:'';
 let rev='';if(s.x&&s.blind&&s.res&&s.res.blindErr&&ph==='summary'){const bad=new Set(s.res.blindErr.map(e=>e.c));rev=`<div class="mrev"><small>Carte coperte rivelate</small><div>${[...s.wp,...s.rp].filter(e=>true).map(e=>mcardH(e.c,{cls:'xs '+(bad.has(e.c)?'bad':'')})).join('')}</div></div>`}
 const seatSel=L.length>1?`<div class="mseat"><small>Giochi come</small>${L.map(i=>`<button class="b sm ${i===v?'gold':''}" data-a="mseat" data-v="${i}">${esc(s.names[i])}</button>`).join('')}</div>`:'';
 let bub=esc(s.log[s.log.length-1]||''),ctl='',hand='';
 if(v<0)bub='Guardi la partita';
 else if(ph==='ready'){const rd=s.ready.filter(Boolean).length;bub+=` · pronti ${rd}/${s.n}`;ctl=s.ready[v]?`<button class="b disc" data-a="munready">Aspetta, non sono pronto</button>`:`<button class="b play" data-a="mready">Sono pronto</button>`}
 else if(inPlay){ctl=`<button class="b" data-a="mstop">Stop</button>${s.stars>0?`<button class="b" data-a="mstar">Shuriken</button>`:''}`;if(!x&&me.length)ctl=`<button class="b play" data-a="mplay" ${ui.anim?'disabled':''}>Gioca la più bassa</button>`+ctl}
 else if(ph==='starvote'){const sv=s.star,voted=sv.v[v]!=null;bub=`${esc(s.names[sv.by])} propone uno shuriken: ognuno scarta la propria carta più ${x?'bassa (bianca) o più alta (rossa)':'bassa'}.`;
  if(!voted){ctl=x?`<button class="b play sm" data-a="mvote" data-v="w">Sì · scarto bianca</button><button class="b play sm" data-a="mvote" data-v="r">Sì · scarto rossa</button>`:`<button class="b play" data-a="mvote" data-v="n">Sì</button>`;ctl+=`<button class="b disc sm" data-a="mvote" data-v="no">No</button>`}else ctl=`<small class="muted">Aspettiamo gli altri (${sv.v.filter(Boolean).length}/${s.n})</small>`}
 else if(ph==='summary'&&!s.over){const r=s.res||{};bub=`Livello ${s.level} completato`+(r.reward&&r.reward.length?(r.reward[0]==='life'?' · +1 vita ❤':' · +1 shuriken ★'):'');ctl=`<button class="b play" data-a="next">Livello ${s.level+1}</button>`}
 if(v>=0&&s.hands[v]){const fw=x?me.find(c=>MIND.col(c)==='w'):me[0],fr=x?me.find(c=>MIND.col(c)==='r'):null;
  hand=me.length?`<div class="mhand ${ph==='ready'?'tbl':''}">${me.map(c=>{const pl=inPlay&&(c===fw||c===fr);return mcardH(c,{cls:(pl?'can':'')+(ph==='ready'?' flat':''),attrs:pl?`data-a="mplay" data-v="${MIND.col(c)}" role="button" tabindex="0"`:''})}).join('')}</div>`:`<div class="mhand"><span class="muted">Mano vuota</span></div>`}
 const end=s.over?`<div class="modal late" style="--late:${(.6*SP).toFixed(2)}s"><div class="box endbox win"><div class="crown">${s.over.win?'🧠':'💀'}</div><h2>${s.over.win?'Siete una sola mente!':'Le menti si sono perse'}</h2><p>${s.over.win?'Avete completato tutti i '+s.maxLevel+' livelli.':esc(s.over.reason)+'.'}</p><div class="col"><button class="b play" data-a="rematch">Rivincita</button><button class="b disc" data-a="tolobby">Torna alla stanza</button></div></div></div>`:'';
 return HUD.html({titolo:GN(s.g),fatti,posti:pl,tavolo:`<div class="felt quadro">${pienoH(piles+rev+burn,2.2)}</div>`,stato:HUD.riga(bub,'',!inPlay&&ph!=='summary'&&v>=0),azioni:ctl,mano:(seatSel||'')+hand,fine:s.over&&!ui.anim?end:''})}
function mindClick(a,v){const s=G;
 if(a==='mseat'){ui.ms=+v;return render()}
 if(!myTurn())return;
 if(a==='mready')return dispatch({t:'ready'});if(a==='munready')return dispatch({t:'unready'});
 if(a==='mstop')return dispatch({t:'stop'});if(a==='mstar')return dispatch({t:'star',pick:s.x?'w':'n'});
 if(a==='mvote')return v==='no'?dispatch({t:'starvote',yes:false}):dispatch({t:'starvote',pick:v});
 if(a==='mplay')return dispatch(s.x?{t:'play',col:v||'w'}:{t:'play'})}
const MIFX={async pre(){return{}},async run(prev,ns){for(const e of ns.ev){
  if(e.t==='go'){banner('VIA!','');Snd.play('turn');await W(350)}
  else if(e.t==='play'){Snd.play('deal')}
  else if(e.t==='err'){Snd.play('err');banner('ERRORE!','Carte saltate');await W(700)}
  else if(e.t==='star'){Snd.play('redeem');banner('SHURIKEN','');await W(600)}
  else if(e.t==='done'){Snd.play('redeem')}
  else if(e.t==='stop'){Snd.play('ok')}}
  endFx(ns)}};
