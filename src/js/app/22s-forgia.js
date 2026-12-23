/* ================= LA FORGIA DEI DADI =================
   HUD comune (HUD.html, 22ga-hud.js). Tavolo: in cielo, come il tabellone vero, il tempio con 10 nicchie a lato e sette isole volanti con le carte impresa e la pedana di partenza;
   gli eroi stanno sulle isole e si animano (fermo, salto, esultanza, colpo). Sotto, la plancia del giocatore con i tracciati, i due dadi aperti e
   le imprese compiute. Volti dei dadi, isole, tempio, miniature ed eroi sono immagini nostre fatte in Blender (tools/forgia3d, assets/forgia).
   Sulle carte solo miniatura, costo e gloria: il testo è nel riquadro dei comandi quando si tocca (e nella lente comune).
   Flusso: tempio → faccia del dado (o si trascina la faccia sul dado) → «Forgia»; carta impresa → «Compi»; rinforzo posseduto → «Usa».
   Il tiro: FGFX mostra i dadi di tutti (cubi 3D in CSS) sopra il tavolo; finché non si fermano i posti e i tracciati restano ai valori di prima.
   Stato: ui.fgv (plancia guardata), fgp (tempio), fgt (faccia da sostituire), fgf (carta), fgo (impresa posseduta), fgx (chiede conferma per passare). */
const FPC=['#e0573f','#4a90d9','#e5b53a','#9d6be0'];
/* le immagini della Forgia */
const FGAS='/assets/forgia/',FGIS=['bruma','satiri','abisso','sole','oracolo','ciclopi','giganti'];
const fgImg=(f,cls,x='')=>`<img class="${cls}" src="${FGAS}${f}.webp" alt="" draggable="false" ${x}>`;
const fgIco=k=>fgImg('i_'+k,'fg-i k'+k);
const fgVal=(k,n)=>`<span class="fg-g">${fgIco(k)}<b>${n}</b></span>`;
const fgArt=id=>fgImg('c_'+id,'fg-art');
const fgEroe=(p,x='')=>`<span class="fg-eroe e${p}" aria-hidden="true" ${x}></span>`;
/* si scaricano una volta, all'entrata: i dadi non devono comparire a metà del tiro */
let fgPre=0;
function fgPrecarica(){if(fgPre)return;fgPre=1;const l=['frontone','colonna','basamento','nuvola1','nuvola2'];for(const id in FORG.FACES)for(let d=0;d<3;d++)l.push(`f_${id}_${d}`);
 FORG.FEATS.forEach(f=>l.push('c_'+f.id));FGIS.forEach(n=>l.push('isola_'+n));for(let i=0;i<4;i++)l.push('eroe'+i,'volto'+i);l.forEach(n=>{new Image().src=FGAS+n+'.webp'})}
/* una faccia: icone e numeri; die 0 chiaro, 1 scuro, 2 pietra del tempio */
function fgFace(id,o){o=o||{};const die=o.die==null?2:o.die;return`<span class="fg-face d${die} ${o.cls||''}">${fgImg(`f_${id}_${die}`,'fg-fimg')}</span>`}
function fgLastGot(s,p){const a={};((s.last||[])[p]||[]).forEach(r=>{for(const k in r.got)a[k]=(a[k]||0)+r.got[k]});return a}
const fgGuad=g=>FORG.RES.filter(k=>g&&g[k]).map(k=>fgVal(k,'+'+g[k])).join('')||'<span class="fg-zero">niente</span>';
const fgCosto=c=>(c.s?fgVal('s',c.s):'')+(c.l?fgVal('l',c.l):'');
/* le risorse da mostrare: finché i dadi rotolano, quelle di prima del tiro (FGFX.pre) */
const fgMasc=(s,i)=>ui.anim&&ui.fgmos&&ui.fgmos.evn===s.evn?ui.fgmos.p[i]:null;
const fgRis=(s,i)=>fgMasc(s,i)||s.pl[i];
const fgTot=(s,i)=>s.over?s.over.scores[i]:FORG.score(s,i).tot-s.pl[i].g+fgRis(s,i).g;
/* ---- tavolo: templi e isole ---- */
function fgPoolH(s,pl,i,st){const ok=st.own&&!FORG.canBuy(s,i),col=st.own?ok:pl.n>0&&st.r.o>=pl.c,n0=s.n===2?2:4;
 return`<button class="fg-pool ${ok?'ok':'off'} ${col?'':'spento'} ${ui.fgp===i?'sel':''} ${pl.n<=0?'empty':''}" data-a="fgpool" data-v="${i}" ${ok&&ui.fgp==null&&ui.fgf==null&&i<10?`data-k="${(i+1)%10}"`:''} aria-label="${esc(FORG.faceTxt(pl.f))} · costa ${pl.c} oro · ${pl.n?'ne restano '+pl.n:'finita'}">
 <span class="fg-cost">${fgVal('o',pl.c)}</span>${fgFace(pl.f)}<span class="fg-stock" aria-hidden="true">${Array.from({length:n0},(_,k)=>`<i class="${k<pl.n?'on':''}"></i>`).join('')}</span></button>`}
/* la fascia in cima alla carta dice che cosa fa, come le icone del gioco vero: oro = subito, blu = rinforzo, viola = fine partita */
function fgEffetto(f){const e=f.e,v=g=>FORG.RES.filter(k=>g&&g[k]).map(k=>`${g[k]}${fgIco(k)}`).join('');
 if(f.k==='f')return`<b>+${e.n}</b> a ${e.per==='forge'?'faccia':'carta'}`;
 if(f.k==='r')return`${ic('scambio',12)}${e.pay?v(e.pay)+'<em>→</em>':'+'}${v(e.gain)}`;
 return v(e.gain)?'+'+v(e.gain):'gloria'}
function fgFeatH(s,sk,i,st){const f=FORG.FE[sk.id],libero=!st.own||s.acts<s.max,paga=sk.left>0&&FORG.canPay(st.r,{s:f.c.s,l:f.c.l}),ok=st.own&&libero&&paga;
 return`<button class="fg-feat k${f.k} p${Math.min(4,sk.left)} ${ok?'ok':'off'} ${libero&&paga?'':'spento'} ${ui.fgf===i?'sel':''} ${sk.left<=0?'empty':''}" data-a="fgfeat" data-v="${i}" data-lente aria-label="${esc(f.nm)} · costa ${esc(FORG.costTxt(f.c))} · vale ${f.pt} punti · ${esc(FORG.featTxt(f))} · ne restano ${sk.left}"><span class="fg-ef" aria-hidden="true">${fgEffetto(f)}</span><span class="fg-quadro">${fgArt(sk.id)}</span><span class="fg-pie"><span class="fg-cs">${['s','l'].filter(k=>f.c[k]).map(k=>`<i class="fg-tk k${k}">${f.c[k]}</i>`).join('')}</span><span class="fg-tk kg">${f.pt}</span></span></button>`}
/* isole 0-2 in alto (si paga con la luna: carte sopra), 3-5 in basso (sole: carte sotto), 6 la grande a destra (luna e sole) */
function fgIsleH(s,ii,st){const occ=s.pl.findIndex(r=>r.isle===ii);
 return`<div class="fg-isle i${ii} ${ii<3?'su':ii<6?'giu':'grande'}"><div class="fg-scena"><div class="fg-isola">${fgImg('isola_'+FGIS[ii],'fg-terra')}<div class="fg-port ${occ>=0?'on':''}" data-m="ap${ii}" aria-label="${esc(FORG.ISLES[ii])}: ${occ>=0?'c’è l’eroe di '+esc(s.names[occ]):'approdo libero'}"><i>${occ>=0?fgEroe(occ):''}</i></div>
 <small class="fg-nome">${esc(FORG.ISLES[ii]).replace(/ (.*)/,'<span> $1</span>')}</small></div></div><div class="fg-stks">${s.stk.map((sk,i)=>FORG.FE[sk.id].i===ii?fgFeatH(s,sk,i,st):'').join('')}</div></div>`}
/* la partenza: la pedana chiara con un posto per giocatore, dove sta chi non è ancora su un'isola */
const fgViaH=s=>`<div class="fg-via" data-m="casa" aria-label="Partenza">${s.pl.map((r,p)=>`<span data-p="${p}" style="--pc:${FPC[p]}" aria-label="${esc(s.names[p])}${r.isle<0?' è alla partenza':''}">${r.isle<0?fgEroe(p):''}</span>`).join('')}</div>`;
function fgTableH(s,st){const nf=st.own?s.pool.filter((_,i)=>!FORG.canBuy(s,i)).length:0,ni=st.own?s.stk.filter((_,i)=>!FORG.canFeat(s,i)&&s.acts<s.max).length:0,
  tab=ui.fgtab||(!nf&&ni?'isle':'forge'),tb=(k,l,n)=>`<button class="fg-tab ${tab===k?'on':''}" data-a="fgtab" data-v="${k}">${l}${n?` <b>${n}</b>`:''}</button>`;
 return`<div class="fg-table cielo"><div class="fg-mondo" data-tab="${tab}">${fgImg('nuvola1','fg-nube n1')}${fgImg('nuvola2','fg-nube n2')}${fgImg('nuvola1','fg-nube n3')}<div class="fg-tabs">${tb('forge','La Forgia',nf)}${tb('isle','Le Isole',ni)}</div>
 <section class="fg-forge" aria-label="La Forgia"><div class="fg-tetto">${fgImg('frontone','fg-frontone')}<i class="fg-fuoco sx"></i><i class="fg-fuoco dx"></i></div><div class="fg-tempio"><div class="fg-pools">${s.pool.map((pl,i)=>fgPoolH(s,pl,i,st)).join('')}</div></div>${fgImg('basamento','fg-base')}</section>
 <section class="fg-isole" aria-label="Le Isole">${[0,1,2,3,4,5,6].map(i=>fgIsleH(s,i,st)).join('')}${fgViaH(s)}</section></div></div>`}
/* ---- plancia: tracciati, due dadi aperti, imprese compiute ---- */
function fgDieH(s,r,d,view,st){const rec=fgMasc(s,view)?[]:((s.last||[])[view]||[]),hit=i=>rec.some(x=>x.d[d]===i&&x.f[d]===r.dice[d][i]),tgt=st.own&&ui.fgp!=null&&!FORG.canBuy(s,ui.fgp)&&view===s.cur;
 const cell=i=>{const sel=ui.fgt&&ui.fgt.d===d&&ui.fgt.f===i,nuova=(s.ev||[]).some(e=>e.t==='forge'&&e.p===view&&e.d===d&&e.f===i),c=`fg-cell c${i} ${hit(i)?'rolled':''} ${nuova?'nuova':''} ${sel?'sel':''}`,
   face=fgFace(sel&&tgt?s.pool[ui.fgp].f:r.dice[d][i],{die:d}),nome=esc(FORG.faceTxt(r.dice[d][i]));
  if(view!==s.cur)return`<span class="${c}" aria-label="${nome}">${face}</span>`;
  const k=tgt&&!ui.fgt?st.tasti():0;
  return`<button class="${c} ${tgt?'tgt':'off'}" data-a="fgslot" data-v="${d}:${i}" ${k&&k<=10?`data-k="${k%10}"`:''} aria-label="${tgt?'Sostituisci ':''}${nome}">${face}</button>`};
 return`<div class="fg-die d${d}" aria-label="${FORG.DADI[d]}">${[0,1,2,3,4,5].map(cell).join('')}</div>`}
/* le imprese di un giocatore, una casella per tipo; idx = le copie ancora da usare in questo turno */
function fgMie(s,p){const m=new Map();s.hands[p].forEach((id,i)=>{const x=m.get(id)||{id,n:0,idx:[]};x.n++;if(p===s.cur&&!s.used.includes(i))x.idx.push(i);m.set(id,x)});return[...m.values()]}
function fgRinNo(s,x){const f=FORG.FE[x.id];return s.acts?'Si usa prima dell’azione':!x.idx.length?'Già usata in questo turno':f.e.pay&&!FORG.canPay(s.pl[s.cur],f.e.pay)?'Servono '+FORG.payTxt(f.e.pay):''}
function fgBoardH(s,view,st,casa){const r=s.pl[view],v=fgRis(s,view),got=fgLastGot(s,view),mie=fgMie(s,view);
 const meter=k=>{const m=FORG.CAP[k];return`<span class="fg-m k${k}" aria-label="${FORG.RN[k]} ${v[k]}${m?' su '+m:''}">${fgIco(k)}<b>${v[k]}</b>${m?`<small>/${m}</small><span class="fg-trk" aria-hidden="true">${Array.from({length:m},(_,i)=>`<i class="${i<v[k]?'on':''}"></i>`).join('')}</span>`:''}</span>`};
 const own=mie.map(x=>{const f=FORG.FE[x.id],ok=st.own&&view===s.cur&&f.k==='r'&&!fgRinNo(s,x);
  return`<button class="fg-own k${f.k} ${ok?'ok':'off'} ${ui.fgo===x.id?'sel':''}" data-a="fgown" data-v="${x.id}" data-lente aria-label="${esc(f.nm)} · ${f.pt} punti · ${esc(FORG.featTxt(f))}">${fgArt(x.id)}${x.n>1?`<b>×${x.n}</b>`:''}</button>`}).join('');
 return`<div class="fg-board" data-p="${view}" style="--pc:${FPC[view]}"><div class="fg-bh"><i class="fg-volto" style="background-image:url(${FGAS}volto${view}.webp)" aria-hidden="true"></i><b>${view===casa&&local().length===1?'I tuoi dadi':'Dadi di '+esc(s.names[view])}</b><span class="fg-got">${fgMasc(s,view)?'':`Ultimo tiro ${fgGuad(got)}`}</span>${view!==casa?`<button class="fg-casa" data-a="fgview" data-v="${casa}">Torna ai tuoi</button>`:''}</div>
 <div class="fg-ms">${['o','s','l','g'].map(meter).join('')}</div><div class="fg-dice">${fgDieH(s,r,0,view,st)}${fgDieH(s,r,1,view,st)}</div>
 <div class="fg-owns${mie.length?'':' vuote'}">${own||'<small>Nessuna impresa ancora.</small>'}</div></div>`}
/* ---- stato e comandi: a riposo che cosa si può fare; con una scelta aperta, che cosa fa e il pulsante per farla ---- */
const fgInfo=t=>`<div class="cfb"><div class="cfb-t">${t}</div><div class="cfb-b"><button class="b cfb-no" data-annulla data-a="fgno">Chiudi</button></div></div>`;
function fgComandi(s,mine,own,view){const F=FORG,r=s.pl[s.cur],no=t=>t?`<b class="fg-no">${esc(t)}</b>`:'';
 if(s.over||ui.anim)return{stato:HUD.stato(s),azioni:''};
 if(ui.fgx&&own)return{azioni:confermaH({testo:'Passi il turno senza forgiare né compiere imprese?',si:['fgend','1','Passa il turno'],no:['fgno']})};
 if(ui.fgp!=null){const pl=s.pool[ui.fgp],t=`<b>${esc(F.faceTxt(pl.f))}</b> <span class="fg-pr">${fgVal('o',pl.c)}</span>`,why=own?F.canBuy(s,ui.fgp):'';
  if(!own||why)return{azioni:fgInfo(t+no(why))};
  if(ui.fgt)return{azioni:confermaH({testo:`${t} al posto di <b>${esc(F.faceTxt(r.dice[ui.fgt.d][ui.fgt.f]))}</b> sul ${F.DADI[ui.fgt.d].toLowerCase()}`,si:['fgok','','Forgia'],no:['fgno']})};
  return{azioni:confermaH({testo:t+' · tocca la faccia da sostituire',si:['fgok','','Scegli la faccia'],no:['fgno'],spento:true})}}
 if(ui.fgf!=null){const sk=s.stk[ui.fgf],f=F.FE[sk.id],why=own?(s.acts>=s.max?'Hai già fatto le azioni del turno':F.canFeat(s,ui.fgf)):sk.left?'':'La pila è finita',occ=s.pl.findIndex((x,i)=>x.isle===f.i&&i!==s.cur);
  const t=`<b>${esc(f.nm)}</b> <span class="fg-pr">${fgCosto(f.c)} → ${fgVal('g',f.pt)}</span> <span>${esc(F.featTxt(f))}.</span>`;
  if(!own||why)return{azioni:fgInfo(t+no(why))};
  const q=F.act(s,{t:'feat',i:ui.fgf}),d=q.err?null:F.score(q.s,s.cur).tot-F.score(s,s.cur).tot;
  return{azioni:confermaH({testo:t+(occ>=0?` <span>Scacci ${esc(s.names[occ])}, che tira i suoi dadi.</span>`:''),punti:d,si:['fgbuy','','Compi l’impresa'],no:['fgno']})}}
 if(ui.fgo){const x=fgMie(s,view).find(y=>y.id===ui.fgo);if(x){const f=F.FE[x.id],t=`<b>${esc(f.nm)}</b> <span class="fg-pr">${fgVal('g',f.pt)}</span> <span>${esc(F.featTxt(f))}.</span>`,mia=own&&view===s.cur&&f.k==='r',why=mia?fgRinNo(s,x):'';
  return{azioni:mia&&!why?confermaH({testo:t,si:['fgrin',x.idx[0],'Usa il rinforzo'],no:['fgno']}):fgInfo(t+no(why))}}}
 if(!mine||!own)return{stato:HUD.stato(s),azioni:''};
 const extra=s.acts===1&&s.max===1&&r.s>=2,rin=fgMie(s,s.cur).some(x=>F.FE[x.id].k==='r'&&!fgRinNo(s,x)),
  cosa=s.mode==='off'?'Forgia un’altra faccia, <b>diversa</b>, o chiudi.':s.acts>=s.max?(extra?'Con 2 sole fai un’altra azione.':'Azioni finite: chiudi il turno.'):rin?'Usa i rinforzi, poi forgia o compi un’impresa.':'Forgia una faccia o compi un’impresa.';
 return{stato:HUD.stato(s,'Tocca un tempio e poi la faccia del dado da sostituire, oppure trascina la faccia sul dado. Oppure tocca una carta delle isole. A colori ciò che puoi pagare.',cosa),
  azioni:(extra?`<button class="b" data-a="fgextra">Altra azione ${fgVal('s',2)}</button>`:'')+`<button class="b ${s.acts?'play':''}" data-a="fgend">Fine turno <kbd>F</kbd></button>`}}
function fgEndH(s){const o=s.over,w=o.win,rows=[['g','Gloria'],['c','Carte impresa'],['f','Bonus finali']];
 return`<div class="modal late" style="--late:${(.6*SP).toFixed(2)}s"><div class="box endbox win"><div class="crown">${ic(w==null?'stretta':'corona',48)}</div><h2>${w==null?'Pareggio!':'Vince '+esc(s.names[w])+'!'}</h2>
 <table class="vscore"><tr><th></th>${s.names.map(n=>`<th>${esc(n)}</th>`).join('')}</tr>${rows.map(([k,l])=>`<tr><th>${l}</th>${o.det.map(d=>`<td>${d[k]}</td>`).join('')}</tr>`).join('')}<tr class="tot"><th>Totale</th>${o.scores.map((v,i)=>`<td class="${o.winners.includes(i)?'w':''}">${v}</td>`).join('')}</tr></table>
 <div class="col"><button class="b play" data-a="rematch">Rivincita</button><button class="b disc" data-a="tolobby">Torna alla stanza</button></div></div></div>`}
const fgLascia=()=>{ui.fgp=null;ui.fgt=null;ui.fgf=null;ui.fgo=null;ui.fgx=false};
/* la mia plancia: quella di chi è di turno se gioca su questo schermo, altrimenti la prima delle mie (sulla TV, quella di turno) */
const fgCasa=s=>{const L=local();return isMine(s.cur)||!L.length?s.cur:L[0]};
function forgiaH(){fgPrecarica();const s=G,mine=myTurn(),casa=fgCasa(s);
 const key=s.gid+':'+s.rd+':'+s.cur;if(ui.fgk!==key){ui.fgk=key;fgLascia();ui.fgv=null;ui.fgtab=null}
 const view=ui.fgv!=null&&ui.fgv<s.n?ui.fgv:casa,own=mine&&view===s.cur,visti={};let k=0;
 const st={mine,own,r:fgRis(s,casa),tasti:()=>++k};
 /* tasti 1–9, 0 sulle facce del dado: le facce uguali dello stesso dado contano una volta sola */
 const conta=st.tasti;st.tasti=()=>{const d=conta()-1,id=(d<6?0:1)+s.pl[s.cur].dice[d<6?0:1][d%6];return visti[id]?0:visti[id]=Object.keys(visti).length+1};
 const c=fgComandi(s,mine,own,view);fgPrimo(s);
 return HUD.html({titolo:GN('forgia'),fatti:[`Giro <b>${Math.min(s.rd,s.R)}</b> di ${s.R}`],
  posti:HUD.posti(s,i=>{const r=fgRis(s,i);return{punti:fgTot(s,i),c:FPC[i],tocco:['fgview',i],trn:i===view&&view!==casa,ris:['o','s','l','g'].map(q=>[fgIco(q),r[q],FORG.RN[q]])}}),
  tavolo:fgTableH(s,st),stato:c.stato||'',azioni:c.azioni,mano:fgBoardH(s,view,st,casa),fine:s.over&&!ui.anim?fgEndH(s):''})}
function forgiaClick(a,v){const s=G;
 if(a==='fgview'){fgLascia();ui.fgtab='forge';ui.fgv=+v===fgCasa(s)?null:+v;ui.sheet=null;return render()}
 if(a==='fgtab'){fgLascia();ui.fgtab=v;return render()}
 if(ui.anim||s.over)return;ui.err='';
 const mia=myTurn(),torna=()=>{if(mia)ui.fgv=null},era={p:ui.fgp,f:ui.fgf,o:ui.fgo};
 if(a==='fgno'){if(ui.fgt)ui.fgt=null;else fgLascia();return render()}
 /* leggere una carta si può sempre, anche se non è il mio turno o non posso pagarla */
 if(a==='fgpool'){if(Date.now()<FgTira.zitto)return;torna();fgLascia();ui.fgp=era.p===+v?null:+v;Snd.play('sel');return render()}
 if(a==='fgfeat'){torna();fgLascia();ui.fgf=era.f===+v?null:+v;Snd.play('sel');return render()}
 if(a==='fgown'){fgLascia();ui.fgo=era.o===v?null:v;Snd.play('sel');return render()}
 if(!mia)return;
 if(a==='fgslot'){if(ui.fgp==null||FORG.canBuy(s,ui.fgp)){ui.err='Prima scegli una faccia della Forgia';return render()}const[d,f]=v.split(':').map(Number);ui.fgt={d,f};Snd.play('sel');return render()}
 if(a==='fgok'){if(ui.fgp==null||!ui.fgt)return;const x={t:'forge',p:ui.fgp,d:ui.fgt.d,f:ui.fgt.f};fgLascia();return dispatch(x)}
 if(a==='fgbuy'){if(ui.fgf==null)return;const x={t:'feat',i:ui.fgf};fgLascia();return dispatch(x)}
 if(a==='fgrin'){fgLascia();return dispatch({t:'rin',i:+v})}
 if(a==='fgextra'){fgLascia();return dispatch({t:'extra'})}
 if(a==='fgend'){/* passare senza aver fatto nulla, potendo fare qualcosa, chiede conferma */
  if(!s.acts&&v!=='1'&&(s.pool.some((_,i)=>!FORG.canBuy(s,i))||s.stk.some((_,i)=>!FORG.canFeat(s,i)))){fgLascia();ui.fgv=null;ui.fgx=true;return render()}
  fgLascia();return dispatch({t:'end'})}}
/* ---- trascinare la faccia di un tempio su una faccia del dado (mouse e dito); tasto F = fine turno ---- */
const FgTira={i:null,n:null,x:0,y:0,zitto:0,
 sotto(e){const c=document.elementFromPoint(e.clientX,e.clientY);return c&&c.closest('.fg-cell.tgt')},
 giu(e){if(!(G&&G.g==='forgia'&&ui.screen==='game')||ui.tv||e.button>0)return;const b=e.target.closest&&e.target.closest('#app .fg-pool.ok');if(b){FgTira.i=+b.dataset.v;FgTira.x=e.clientX;FgTira.y=e.clientY}},
 muovi(e){const T=FgTira;if(T.i==null)return;
  if(!T.n){if(Math.hypot(e.clientX-T.x,e.clientY-T.y)<10)return;const f=document.querySelector(`#app .fg-pool[data-v="${T.i}"] .fg-face`);if(!f||!myTurn()){T.i=null;return}
   Lente.chiudi();const n=T.n=clonaPezzo(f),r=f.getBoundingClientRect();n.classList.add('fg-tira');n.style.position='fixed';n.style.margin='0';[n,...n.querySelectorAll('*')].forEach(x=>{x.style.pointerEvents='none'});n.style.zIndex=79;T.w=r.width/2;T.h=r.height/2;$('#fx').appendChild(n);
   fgLascia();ui.err='';ui.fgp=T.i;render()}
  T.n.style.left=e.clientX-T.w+'px';T.n.style.top=e.clientY-T.h+'px';const c=T.sotto(e);document.querySelectorAll('.fg-cell.sopra').forEach(x=>x!==c&&x.classList.remove('sopra'));if(c)c.classList.add('sopra')},
 su(e){const T=FgTira;if(T.i==null)return;T.i=null;if(!T.n)return;T.n.remove();T.n=null;T.zitto=Date.now()+80;const c=e.type==='pointerup'&&T.sotto(e);
  if(c&&ui.fgp!=null&&myTurn()){const[d,f]=c.dataset.v.split(':').map(Number);ui.fgt={d,f};Snd.play('sel')}render()}};
document.addEventListener('pointerdown',FgTira.giu);document.addEventListener('pointermove',FgTira.muovi);['pointerup','pointercancel'].forEach(n=>document.addEventListener(n,FgTira.su));
document.addEventListener('keydown',e=>{if((e.key!=='f'&&e.key!=='F')||e.repeat||e.ctrlKey||e.metaKey||e.altKey||ui.tv||!(ui.screen==='game'&&G&&G.g==='forgia')||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName||'')||Tasti.finestra()||Tasti.aperto||!myTurn())return;
 e.preventDefault();Tasti.segna();forgiaClick('fgend')});
/* ---- IL TIRO: i dadi di tutti rotolano sopra il tavolo, si fermano e restano in vista; poi le risorse volano al tracciato di ognuno ---- */
const FGR=[[0,0],[0,-90],[0,180],[0,90],[-90,0],[90,0]];
const fgCubo=(dado,d,q)=>`<span class="fg-cubo"><span class="fg-cu" data-q="${q}">${dado.map((id,i)=>`<i class="l${i} ${i===q?'esce':''}">${fgFace(id,{die:d})}</i>`).join('')}</span></span>`;
/* tiri: gli eventi roll; poi() si chiama a dadi fermi, quando i valori nuovi si possono mostrare */
async function fgTiro(s,tiri,poi){document.querySelectorAll('.fg-tiro').forEach(e=>e.remove());const T=document.querySelector('#app .h2-tav');if(!T||!tiri.length){if(poi)poi();return}
 const q=T.getBoundingClientRect(),per=new Map();tiri.forEach(e=>{if(!per.has(e.p))per.set(e.p,[]);per.get(e.p).push(e)});
 const n=per.size,largo=q.width>620&&n>2,righe=Math.ceil(n/(largo?2:1)),dadi=Math.max(...[...per.values()].map(l=>l.length))*2;
 const w=document.createElement('div');w.className='fg-tiro'+(largo?' due':'');w.setAttribute('aria-hidden','true');
 w.style.cssText=`left:${q.left}px;top:${q.top}px;width:${q.width}px;height:${q.height}px;--cu:${Math.floor(Math.max(34,Math.min(n>1?84:120,((q.height-30)/righe-52)/1.4,(q.width/(largo?2:1)-40)/dadi-20)))}px`;
 w.innerHTML=[...per].map(([p,l])=>`<div class="fg-tr" data-p="${p}" style="--pc:${FPC[p]}"><b>${esc(s.names[p])}${l[0].why==='scacciato'?' · scacciato, tira':''}</b><div class="fg-td">${l.map(e=>`<span class="fg-cop">${[0,1].map(d=>fgCubo(s.pl[p].dice[d],d,e.d[d])).join('')}</span>`).join('')}</div><div class="fg-te">${l.map(e=>`<span>${fgGuad(e.got)}${Object.keys(e.lost||{}).length?`<em>oltre il massimo: ${esc(FORG.payTxt(e.lost))}</em>`:''}</span>`).join('')}</div></div>`).join('');
 $('#fx').appendChild(w);const fine=()=>w.remove();
 try{Snd.play('dice');
  await Promise.all([...w.querySelectorAll('.fg-cu')].map((c,i)=>{const[x,y]=FGR[+c.dataset.q],I='rotateX(-15deg) rotateY(17deg) ',f=I+`rotateX(${x}deg) rotateY(${y}deg)`;c.style.transform=f;if(RM||!c.animate)return 0;const g=i%2?-1:1;
   return c.animate([{transform:`translateY(-34px) ${I}rotateX(${x+g*600}deg) rotateY(${y-g*500}deg)`},{transform:`translateY(0) ${I}rotateX(${x+g*170}deg) rotateY(${y-g*130}deg)`,offset:.6},{transform:`translateY(-7px) ${I}rotateX(${x+g*50}deg) rotateY(${y-g*30}deg)`,offset:.78},{transform:'translateY(0) '+f}],{duration:(760+i%4*70)*SP,easing:'cubic-bezier(.2,.6,.4,1)'}).finished.catch(()=>0)}));
  w.classList.add('fermi');w.dataset.da=Math.round(performance.now());const resta=W(1700);await W(450);if(!w.isConnected){if(poi)poi();return}
  if(tiri.some(e=>e.got&&e.got.g))Snd.play('gold');else Snd.play('coin');
  await Promise.all([...per].map(([p,l])=>{const g={};l.forEach(e=>{for(const k in e.got)g[k]=(g[k]||0)+e.got[k]});return fgVolaRis(g,p,w.querySelector(`.fg-tr[data-p="${p}"] .fg-te`))}));
  if(poi)poi();await resta;w.classList.add('via');await W(180)}finally{fine()}}
/* scintille e lampo dove il martello ha battuto */
function fgScintille(el){if(!el||RM)return;const r=el.getBoundingClientRect();if(!r.width)return;const w=document.createElement('div');w.className='fg-scintille';w.setAttribute('aria-hidden','true');
 w.style.cssText=`left:${r.left+r.width/2}px;top:${r.top+r.height/2}px`;w.innerHTML='<b></b>'+Array.from({length:18},(_,i)=>`<i style="--a:${i*20+Math.random()*14}deg;--d:${30+Math.random()*46}px;--t:${Math.random()*90}ms"></i>`).join('');
 $('#fx').appendChild(w);setTimeout(()=>w.remove(),900)}
/* le risorse volano: sul tracciato della plancia in vista, oppure al posto del giocatore */
function fgVolaRis(got,p,da){if(!da||!da.getBoundingClientRect().width)return;const l=FORG.RES.filter(k=>got&&got[k]>0);
 return Promise.all(l.map((k,j)=>{const m=document.querySelector(`#app .fg-board[data-p="${p}"] .fg-m.k${k}`)||document.getElementById('av'+p);
  return m&&Promise.all(Array.from({length:Math.min(4,got[k])},(_,i)=>volaPezzi({html:`<span class="fg-vr">${fgIco(k)}</span>`,da},m,{dur:520+i*70+j*50,scale:.7,arco:30+i*8})))}))}
/* il primo tiro della partita non arriva come mossa: lo mostra la vista, una volta, dopo il cartello d'inizio */
function fgPrimo(s){if(s.evn||ui.fgini===s.gid||!s.ev||!s.ev.length)return;ui.fgini=s.gid;setTimeout(()=>{if(G&&G.gid===s.gid&&!G.evn&&ui.screen==='game'&&!ui.anim)fgTiro(G,G.ev.filter(e=>e.t==='roll'))},1500*SP)}
const FGFX={async pre(prev,ns){const f=ns.ev.find(e=>e.t==='feat');if(f)ui.fgtab='isle';else if(ns.ev.some(e=>e.t==='forge'))ui.fgtab='forge';const chi=new Set(ns.ev.filter(e=>e.t==='roll').map(e=>e.p));
  ui.fgmos=chi.size?{evn:ns.evn,p:ns.pl.map((_,i)=>chi.has(i)&&!(f&&f.p===i)?{o:prev.pl[i].o,s:prev.pl[i].s,l:prev.pl[i].l,g:prev.pl[i].g}:null)}:null;
  return{isola:f?prev.pl[f.p].isle:-1}},
 async run(prev,ns,own,cx){const tiri=ns.ev.filter(e=>e.t==='roll'),svela=()=>{if(ui.fgmos){ui.fgmos=null;render()}};
 try{for(const e of ns.ev){
  if(e.t==='forge'){Snd.play('forgia');await W(120);fgScintille(document.querySelector(`#app .fg-board[data-p="${e.p}"] .fg-cell.nuova`));await W(320)}
  else if(e.t==='feat'){const F=FORG.FE[e.id],i=ns.stk.findIndex(x=>x.id===e.id),porto=`#app [data-m="ap${e.isle}"] i`,qui=()=>document.querySelector(porto+' .fg-eroe');Snd.play('build');
   if(qui())qui().classList.add('arriva-dopo');
   const casa=p=>`#app [data-m="casa"] [data-p="${p}"]`,torna=e.oust!=null?document.querySelector(casa(e.oust)+' .fg-eroe'):null;
   if(torna){torna.classList.add('arriva-dopo');volaPezzi({html:`<span class="fg-ve colpito">${fgEroe(e.oust)}</span>`,da:porto},casa(e.oust),{dur:900,arco:90}).then(()=>torna.classList.remove('arriva-dopo'))}
   await Promise.all([volaPezzi({html:`<span class="fg-ve">${fgEroe(e.p)}</span>`,da:cx.isola>=0?`#app [data-m="ap${cx.isola}"] i`:casa(e.p)},porto,{dur:620,arco:70}),
    F.k==='i'?fgVolaRis(F.e.gain,e.p,document.querySelector(`#app .fg-feat[data-v="${i}"]`)):0,W(640)]);
   if(qui()){qui().classList.remove('arriva-dopo');qui().classList.add('arriva');await W(1100)}
   banner(F.nm,ns.names[e.p]+' compie l’impresa')}
  else if(e.t==='rin'){Snd.play('coin');await Promise.all([fgVolaRis(e.got,e.p,document.querySelector(`#app .fg-board[data-p="${e.p}"] .fg-own[data-v="${e.id}"]`)||document.getElementById('av'+e.p)),W(200)])}
  else if(e.t==='extra'){Snd.play('turn');await W(160)}
  else if(e.t==='roll'&&e===tiri[0])await fgTiro(ns,tiri,svela);
  else if(e.t==='end'){banner('LA GARA È FINITA','Si contano gloria e carte');Snd.play('win');await W(900)}}}
 finally{ui.fgmos=null}
 endFx(ns)}};
