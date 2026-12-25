/* ================= DUNGEON IN UNA CARTA =================
   Un diorama visto dall'alto: stanza, muri, terreni, miniature (tre pose: ferma, attacca, colpita), dadi e icone sono immagini nostre fatte
   in Blender (tools/discesa3d, assets/discesa). Le caselle sono rettangoli esatti: larghe --c, alte 0,84 --c (.dn in 22-discesa-tascabile.css).
   Turno: 1) i tre dadi vanno su Velocità, Attacco, Difesa (tocca il dado e la casella, o trascinalo); già alla scelta del dado la stanza mostra dove
   si arriva e chi si può colpire (DISC.prova + DISC.raggio); 2) si muove e si colpisce; prima di chiudere si legge il danno previsto (DISC.previsione).
   Toccando un mostro, o passandoci sopra col mouse, si vedono le caselle che può minacciare. Le animazioni sono in 22c2-discesa-mosse.js: mentre
   scorrono la vista disegna ui.dv, lo stato che cambia un passo alla volta.
   Le scelte non ancora inviate stanno in ui.dst e valgono solo per questo stato (gid ed evn): alla mossa dopo si riparte puliti. */
const DSN={S:'Velocità',A:'Attacco',D:'Difesa',R:'Gittata'},DSP={S:'2 punti a passo, 3 in diagonale',A:'togli 1 salute per ogni tot pari alla difesa del mostro',D:'divide il danno dei mostri',R:'distanza a cui colpisci'};
const DPC=matchMedia('(min-width:1100px) and (min-height:600px)'),DTB=matchMedia('(min-width:820px) and (max-width:1099px) and (min-height:600px)');for(const q of[DPC,DTB])q.addEventListener('change',()=>{if(ui.screen==='game'&&G&&G.g==='discesa')render()});
const DAS='/assets/discesa/',dIc=(k,w=18,cls='')=>`<i class="dic ${k} ${cls}" style="--s:${w}px" aria-hidden="true"></i>`;
const ddieH=(v,cls='',attrs='')=>`<span class="ddie ${cls}" ${attrs}><i class="dd d${v}" role="img" aria-label="dado ${v}"></i></span>`;
/* miniature: un file per mostro, nell'ordine dei livelli di ogni avventura (gli stessi nomi di tools/discesa3d/figure.py) */
const DNF={base:'ragno ratti goblin scheletri arcieri_morti orchi lupi_mannari spettri golem stregoni cavalieri_neri draghi',
 porto:'granchi ratti_stiva pirati annegati balestrieri squali sirene fantasmi kraken streghe capitani leviatani',
 vetta:'pipistrelli lupi_bianchi coboldi yeti_piccoli arcieri_ghiaccio troll aquile spiriti giganti sciamani yeti draghi_bianchi',
 soglia:'imp cerberi diavoletti dannati arcieri_inferno demoni segugi succubi golem_lava negromanti cavalieri_baratro arcidemoni'};
for(const k in DNF)DNF[k]=DNF[k].split(' ');
const dNome=(s,m)=>m.boss?(m.n==='Scettrarca'?'scettrarca':'guardiano'):m.n==='Comandanti'?'comandanti':(DNF[s.adv]||DNF.base)[Math.max(0,Math.min(11,s.level-1))];
const dFg=(n,cls='')=>`<i class="dfg ${cls}" style="background-image:url(${DAS}${n}.webp)" aria-hidden="true"></i>`;
/* chi sta basso sulle zampe: nei ritrattini si inquadra più giù */
const DBAS=/^(ragno|ratti|granchi|lupi_b|cerberi|segugi|imp|coboldi|goblin|diavoletti|yeti_p)/,dRit=n=>dFg(n,DBAS.test(n)?'basso':'');
const dTuo=()=>myTurn()&&!(ui.anim&&ui.dv);
/* scelte in corso */
function dSt(s=G){const k=(s.gid||'')+':'+(s.evn||0)+':'+s.phase;if(!ui.dst||ui.dst.k!==k)ui.dst={k,asg:s.lock?{[s.lock]:0}:{},sel:null,mode:null,bus:false,min:null};return ui.dst}
const dRanger=s=>s.cls==='ranger'&&!s.once.rng;
const dSlots=(s,a)=>a.R!=null?['R','A','D']:['S','A','D'];
const dLiberi=(s,a)=>[0,1,2].filter(i=>!Object.values(a).includes(i));
/* mette il dado i sulla caratteristica k: scambia se è occupata; il terzo dado va da solo al posto rimasto */
function dMetti(s,k,i){const t=dSt(s),a={...t.asg};if(s.lock&&(k===s.lock||i===0))return false;if(k==='R'&&!dRanger(s))return false;
 if(k==='R'&&a.S!=null)delete a.S;if(k==='S'&&a.R!=null)delete a.R;
 const da=Object.keys(a).find(x=>a[x]===i),via=a[k];if(da)delete a[da];a[k]=i;if(via!=null&&via!==i&&da&&da!==k)a[da]=via;
 const lib=dLiberi(s,a),vuoti=dSlots(s,a).filter(x=>a[x]==null);if(lib.length===1&&vuoti.length===1)a[vuoti[0]]=lib[0];
 t.asg=a;t.sel=null;return true}
/* trascinare un dado su una casella (dito o mouse); sotto gli 8 px resta un tocco */
function dTrascina(e,i){if(!myTurn()||G.phase!=='energy'||e.button>0)return;const o=e.currentTarget,x0=e.clientX,y0=e.clientY;let c=null,sotto=null;
 const su=(x,y)=>{const q=document.elementFromPoint(x,y);return q&&q.closest('.dst[data-v]')},segna=q=>{if(q===sotto)return;if(sotto)sotto.classList.remove('sopra');sotto=q;if(q)q.classList.add('sopra')};
 const muovi=ev=>{if(ev.pointerId!==e.pointerId)return;if(!c){if(Math.hypot(ev.clientX-x0,ev.clientY-y0)<8)return;c=o.cloneNode(true);c.className='ddie trasc';c.removeAttribute('data-a');document.body.appendChild(c);o.classList.add('via')}
  c.style.left=ev.clientX+'px';c.style.top=ev.clientY+'px';segna(su(ev.clientX,ev.clientY))};
 const fine=ev=>{if(ev.pointerId!==e.pointerId)return;removeEventListener('pointermove',muovi);removeEventListener('pointerup',fine);removeEventListener('pointercancel',fine);if(!c)return;const q=ev.type==='pointerup'?su(ev.clientX,ev.clientY):null;c.remove();o.classList.remove('via');segna(null);
  ui.dtras=Date.now();if(q&&myTurn()&&dMetti(G,q.dataset.v,i))Snd.play('ok');render()};
 addEventListener('pointermove',muovi);addEventListener('pointerup',fine);addEventListener('pointercancel',fine)}
/* caselle minacciate da un mostro, disegnate sul pavimento (100 x 84 a casella) */
const dRet=(x,y,m,cls,r=9)=>`<rect x="${x*100+m}" y="${y*84+m}" width="${100-2*m}" height="${84-2*m}" rx="${r}" class="${cls}"/>`;
const dMinaccia=(s,i)=>{const m=DISC.alive(s)[i];return m?DISC.minaccia(s,m).map(k=>{const[x,y]=k.split(',').map(Number),X=x*100,Y=y*84;return dRet(x,y,3,'dmin')+`<path d="M${X+8} ${Y+28}L${X+30} ${Y+8}M${X+8} ${Y+54}L${X+58} ${Y+8}M${X+16} ${Y+76}L${X+88} ${Y+10}M${X+46} ${Y+76}L${X+92} ${Y+34}M${X+74} ${Y+76}L${X+92} ${Y+60}"/>`}).join(''):''};
function dVedi(i){if(!matchMedia('(hover:hover)').matches)return;const g=document.getElementById('dthr');if(!g||!G.mon||ui.anim)return;const f=i==null?dSt().min:i;g.innerHTML=f==null?'':dMinaccia(G,f)}
/* ---- la stanza: fondo, terreni, segni sul pavimento, muri e miniature in ordine di riga, numeri e, sopra tutto, le caselle da toccare ---- */
const dPos=(x,y)=>`--x:${x};--y:${y}`;
function dTerra(c,x,y){const f=c==='#'?0:c==='~'?'porto':c==='*'?'vetta':c==='x'?'soglia':null;return f===null?'':[f?`<i class="dn-t" style="${dPos(x,y)};--k:${(x*7+y*13)%3};background-image:url(${DAS}terra-${f}.webp)"></i>`:'',x,y]}
/* da che parte guarda: le miniature sono girate verso sinistra, a specchio verso destra */
const dGuarda=(p,q)=>q&&q.x>p.x?' gira':'';
function dPedina(s,p,i,verso,cls=''){const eroe=i==='h',n=eroe?s.cls:dNome(s,p);return`<div class="dn-p ${eroe?'dhero':'dmo'}${!eroe&&p.boss?' boss':''}${dGuarda(p,verso)} ${cls}" data-i="${i}" data-xy="${p.x},${p.y}" style="${dPos(p.x,p.y)};--r:${eroe?0:(i*37)%9}"><u></u><span class="dn-c">${dFg(n)}</span></div>`}
function dSalute(s,m,i){const acqua=s.map[m.y][m.x]==='~'&&m.bon;return`<div class="dn-b" data-i="${i}" style="${dPos(m.x,m.y)}">${m.lives>1?`<em>${dIc('H',13)}+${m.lives-1}</em>`:''}${acqua?'<s title="in acqua è più forte"></s>':''}<b>${m.hp}</b></div>`}
function dGridH(s,o){const passi=o.passi||{},colpi=o.colpi||[],dopo=o.dopo||[],pv=o.prev,vivi=DISC.alive(s),h=s.hero;let muri=s.level,terre='',alti='',giu='',su='',num='',tocchi='';
 for(let y=0;y<DISC.H;y++)for(let x=0;x<DISC.W;x++){const c=s.map[y][x],k=x+','+y,cost=passi[k],va=cost!=null&&o.tocca;
  if(c==='#')alti+=`<i class="dn-m" style="${dPos(x,y)};--k:${muri++%3};background-image:url(${DAS}muro-${s.adv}.webp)"></i>`;else if(c!=='.')terre+=(dTerra(c,x,y)||[''])[0];
  if(cost!=null){giu+=dRet(x,y,5,'dreach'+(o.tocca?'':' prev'));if(cost>0)num+=`<div class="dn-n" style="${dPos(x,y)}">${cost}</div>`}
  if(!vivi.some(m=>m.x===x&&m.y===y))tocchi+=`<div class="dn-x${va?' dtap':''}" data-m="${k}" style="${dPos(x,y)}" ${va?`data-a="dmove" data-v="${k}" role="button" aria-label="Vai qui${cost?', costa '+cost:''}"`:''}></div>`}
 if(s.chest)alti+=`<i class="dn-f" style="${dPos(s.chest.x,s.chest.y)}" title="Forziere"></i>`;
 vivi.forEach((m,i)=>{const n=colpi[i]||0,t=o.libero?o.libero.has(i):n>0,j=s.mon.indexOf(m);if(t||dopo[i])giu+=dRet(m.x,m.y,4,'datk'+(t?'':' poi'));
  alti+=dPedina(s,m,j,h,t?'tiro':'');num+=dSalute(s,m,j)+(t&&n>0&&!o.libero?`<div class="dn-v" style="${dPos(m.x,m.y)}">${dIc('A',14)}×${n}</div>`:'');
  tocchi+=`<div class="dn-x dtap mo" data-m="${m.x},${m.y}" data-a="dmon" data-v="${i}" role="button" style="${dPos(m.x,m.y)}" onmouseenter="dVedi(${i})" onmouseleave="dVedi()" aria-label="${esc(m.n)}, salute ${m.hp}${t?', a tiro':''}"></div>`});
 if(pv)pv.mosse.forEach(m=>{const P=v=>`${v[0]*100+50} ${v[1]*84+50}`,d=`M${P(m.da)}L${P(m.a)}`;su+=`<path d="${d}" class="dmv0"/><path d="${d}" class="dmv" marker-end="url(#dfr)"/>`});
 const vicino=vivi.slice().sort((a,b)=>DISC.dist(a,h)-DISC.dist(b,h))[0];alti+=dPedina(s,h,'h',vicino);
 return`<div class="dn a-${s.adv}${s.phase==='levelup'?' fatto':''}" role="img" aria-label="Livello ${s.level} del dungeon"><div class="dn-st" style="background-image:url(${DAS}stanza-${s.adv}.webp)"></div><i class="dn-porta"></i><i class="dn-luce"></i><i class="dn-luce due"></i>${terre}`
  +`<svg class="dn-s1" viewBox="0 0 500 504" aria-hidden="true">${giu}<g id="dthr" class="dthr">${o.min!=null?dMinaccia(s,o.min):''}</g></svg>${alti}`
  +`<svg class="dn-s2" viewBox="0 0 500 504" aria-hidden="true"><defs><marker id="dfr" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="3.4" markerHeight="3.4" orient="auto"><path d="M0 0L10 5L0 10z" fill="#ff8a1f" stroke="#2a1206" stroke-width=".8"/></marker></defs>${su}</svg>${num}${tocchi}</div>`}
/* salute, con i cuori che si perderebbero chiudendo adesso */
function dVitaH(s,pv){const h=s.hero,d=pv?Math.min(h.hp,pv.danno):0;
 return`<div class="dvitar"><div class="dhp" aria-label="Salute ${h.hp} su 6">${Array.from({length:6},(_,i)=>dIc('H',22,i<h.hp-d?'on':i<h.hp?'perso':'no')).join('')}</div></div>`}
const dOggettiH=s=>s.items.length?`<div class="ditems">${s.items.map(i=>`<span title="${esc(DISC.ITEMS[i].d)}">${esc(DISC.ITEMS[i].n)}</span>`).join('')}</div>`:'';
/* le quattro caratteristiche: in energia sono le caselle dei dadi (Invio mette il dado scelto nella prima libera), poi mostrano quanto resta */
function dStatsH(s,t,mine){const h=s.hero,en=s.phase==='energy',lib=en?dLiberi(s,t.asg):[],pross=en?dSlots(s,t.asg).find(k=>t.asg[k]==null&&k!==s.lock):null,scelto=en&&mine&&(t.sel!=null||lib.length>0);
 return`<div class="dstats">${['S','A','D','R'].map(k=>{const i=en?t.asg[k]:null,v=en?(i!=null?s.dice[i]:0):(s.die||{})[k],accetta=k==='R'?dRanger(s):!(k==='S'&&t.asg.R!=null),go=en&&mine&&!t.bus&&accetta&&k!==s.lock&&(t.sel!=null||i!=null),tot=en?h[k]+v:DISC.hStat(s,k),left=!en&&k==='S'?DISC.leftS(s):!en&&k==='A'?DISC.leftA(s):tot;
  const corpo=`<span class="dsn">${dIc(k,26)}<span>${DSN[k]}</span></span><span class="dsv"><u>${h[k]}</u>${en&&accetta?(i!=null?'<i>+</i>'+ddieH(v,'in'+(k===s.lock?' fisso':'')):`<i>+</i><span class="dvu ${scelto&&t.sel!=null?'chi':''}"></span>`):!en&&v?'<i>+</i>'+ddieH(v,'in'):''}</span><b>${left!==tot?`${left}<small>/${tot}</small>`:tot}</b>`;
  return en?`<button class="dst s${k} ${go&&t.sel!=null?'chiama':''} ${accetta?'':'no'}" data-a="dslot" data-v="${k}" ${go?'':'data-off="1"'} ${go&&t.sel!=null&&k===pross?'data-conferma':''} title="${DSP[k]}" aria-label="${DSN[k]} ${tot}${go?', metti qui il dado':''}">${corpo}</button>`:`<div class="dst s${k}" data-v="${k}" title="${DSP[k]}">${corpo}</div>`}).join('')}</div>`}
/* mostri: una riga per tipo; toccandola si vede la zona che minaccia */
function dMonInfo(s,t){const ms=DISC.alive(s),seen=new Set(),rows=[];
 ms.forEach((m,i)=>{if(seen.has(m.n))return;seen.add(m.n);const n=ms.filter(x=>x.n===m.n).length,b=m.bon?` <span class="dbon">in acqua +${['velocità','attacco','difesa','gittata'].map((q,j)=>m.bon[j]?m.bon[j]+' '+q:'').filter(Boolean).join(', +')}</span>`:'';
  rows.push(`<button class="dmr ${t.min===i?'on':''}" data-a="dmin" data-v="${i}" onmouseenter="dVedi(${i})" onmouseleave="dVedi()" aria-label="Mostra dove può colpire: ${esc(m.n)}"><span class="dmf">${dRit(dNome(s,m))}</span><span><b>${n>1?n+' ':''}${esc(m.n)}</b>${b}<em>${[['H',m.max,'salute'],['A',m.atk,'attacco'],['D',m.def,'difesa'],['R',m.rng,'gittata'],['S',m.spd,'velocità']].map(([k,v,l])=>`<i title="${l}">${dIc(k,19)}${v}</i>`).join('')}</em></span></button>`)});
 return`<div class="dmi n${rows.length}">${rows.join('')||(s.phase==='levelup'||s.over?'<p class="dvinto">Nessun mostro in piedi.</p>':'')}</div>`}
/* i dadi da assegnare, poi il pericolo (stesso posto e stessa altezza) */
const dDadiH=(s,t,mine)=>`<div class="ddice">${(s.dice||[]).map((v,i)=>{const at=Object.keys(t.asg).find(k=>t.asg[k]===i);return ddieH(v,(at?'used ':'')+(t.sel===i?'sel ':'')+(t.bus?'bus':''),mine?`data-a="ddie" data-v="${i}" role="button" tabindex="0" onpointerdown="dTrascina(event,${i})" aria-pressed="${t.sel===i}"`:'')}).join('')}</div>`;
function dPericoloH(pv){if(!pv)return'<div class="dper"></div>';
 return`<div class="dper ${pv.muore?'morte':pv.danno?'male':'bene'}">${pv.muore?ic('teschio',24):dIc('D',28)}<span>Se finisci ora: <b>${pv.muore?'muori':pv.danno?'−'+pv.danno+' salute':'nessun danno'}</b><small>${pv.tot?`attacco ${pv.tot} contro difesa ${pv.def}${pv.lava?', più 1 dalla lava':''}`:pv.lava?'la lava ti brucia':'nessun mostro arriva a colpirti'}</small></span></div>`}
/* sul computer, quando non c'è un pericolo da dire, allo stesso posto c'è che cosa vogliono dire i colori */
const DLEG='<div class="dper dleg"><span><i class="g"></i>dove arrivi</span><span><i class="r"></i>chi colpisci</span><span><i class="a"></i>dove vanno i mostri</span></div>';
/* la discesa: i dodici livelli coi loro mostri (sul telefono solo le tacche) */
const dCapo=(s,l)=>l===12&&(s.mods.boss||s.adv==='soglia')?(s.mods.boss?'scettrarca':'guardiano'):DNF[s.adv][l-1];
const dTaccheH=s=>`<span class="dtac" aria-hidden="true">${Array.from({length:12},(_,i)=>`<i class="${i+1<s.level?'ok':i+1===s.level?'ora':''}"></i>`).join('')}</span>`;
const dPianiH=s=>`<div class="dpia"><h3>La discesa</h3><ol>${Array.from({length:12},(_,i)=>{const l=i+1,A=DISC.ADV[s.adv],n=l===12&&(s.mods.boss||s.adv==='soglia')?(s.mods.boss?'Scettrarca':'Guardiano della Soglia'):A.names?A.names[i]:DISC.MON[i][0];return`<li class="${l<s.level?'ok':l===s.level?'ora':''}" title="Livello ${l}: ${esc(n)}" aria-label="Livello ${l}: ${esc(n)}${l<s.level?', superato':l===s.level?', sei qui':''}">${dRit(dCapo(s,l))}<b>${l}</b><em>${esc(n)}</em></li>`}).join('')}</ol></div>`;
/* la scheda dell'eroe, sul computer a sinistra della stanza */
const dSchedaH=(s,t,mine,pv)=>`<aside class="dfoglio"><h2>${s.cls==='nessuna'?'Avventuriero':esc(DISC.CLS[s.cls].n)}</h2><div class="dritr" style="--st:url(${DAS}stanza-${s.adv}.webp)">${dFg(s.cls)}</div>${dVitaH(s,pv)}<p class="dpotere">${s.cls==='nessuna'?'Nessun potere: solo spada, scudo e sangue freddo.':esc(DISC.CLS[s.cls].d)}</p>${dOggettiH(s)}${s.phase==='energy'?dDadiH(s,t,mine):''}${dStatsH(s,t,mine)}</aside>`;
function discSetupH(s){const c=ui.dcls||'nessuna',mo=ui.dmods||{},tog=(k,lab,desc)=>`<button class="dtog ${mo[k]?'on':''}" data-a="dmod" data-v="${k}" aria-pressed="${!!mo[k]}"><i>${mo[k]?ic('v',16):''}</i><span><b>${lab}</b><small>${desc}</small></span></button>`;
 return`<div class="dsetup"><div class="dscelto" style="background-image:url(${DAS}stanza-${s.adv}.webp)"><h3>${esc(DISC.ADV[s.adv].n)}</h3>${dFg(c)}<p class="dpot">${dPotere(c)}</p></div><div class="dscelte"><div class="dlab">Scegli l’eroe</div><div class="dcls">${Object.keys(DISC.CLS).map(k=>`<button class="dero ${k===c?'on':''}" data-a="dcls" data-v="${k}" aria-pressed="${k===c}">${dFg(k)}<b>${k==='nessuna'?'Avventuriero':DISC.CLS[k].n}</b></button>`).join('')}</div>
 <div class="dlab">Aggiunte facoltative</div><div class="dtogs">${tog('chest','Forzieri','Un forziere in ogni livello.')}${tog('items','Oggetti','Tre oggetti da usare una volta.')}${tog('boss','Boss finale','Lo Scettrarca e i comandanti al livello 12.')}${tog('stone','Pietra della Perdizione','+1 ai dadi, −1 salute a ogni livello.')}</div></div></div>`}
const dPotere=c=>`<b>${c==='nessuna'?'Avventuriero':DISC.CLS[c].n}</b> ${c==='nessuna'?'Nessun potere speciale: ideale per imparare.':DISC.CLS[c].d}`;
/* pulsanti dei poteri e degli oggetti */
function dPoteriH(s,t){const cl=s.cls,o=s.once,b=(a,v,l,on,x='')=>`<button class="b sm ${on?'on':''}" data-a="${a}" data-v="${v}" ${x}>${l}</button>`;let h='';
 if(s.phase==='energy'){
  if(cl==='mago'&&!o.mago||cl==='barbaro'&&s.hero.hp===1&&!o.barb)h+=b('dreroll','','Ritira tutto');
  if(cl==='paladino'&&!o.pal&&s.prevDie&&!Object.keys(t.asg).length)h+=['S','A','D'].map(k=>b('dpal',k,`Tieni ${DSN[k]} ${s.prevDie[k]}`)).join('');
  return h+s.items.filter(i=>i==='bussola'||i==='specchio').map(i=>b('ditem',i,DISC.ITEMS[i].n,t.bus&&i==='bussola')).join('')}
 const md=t.mode;if(cl==='corsaro'&&!o.cor)h+=b('dpow','warp','Balzo',md==='warp');if(cl==='sherpa'&&!o.she)h+=b('dpow','sherpa','Scavalca',md==='sherpa');
 if(cl==='assassino'&&!o.ass)h+=b('dpow','ass','Nell’ombra',md==='ass');if(cl==='esorcista'&&!o.eso)h+=b('dpow','eso','Esorcismo',md==='eso');
 if(cl==='chierico'&&!o.chi)h+=b('dpw2','','Preghiera');if(cl==='monaco'&&!o.mon&&!s.monk)h+=b('dpw2','','Concentrazione');
 return h+s.items.filter(i=>i!=='bussola'&&i!=='specchio').map(i=>b('ditem',i,DISC.ITEMS[i].n,md==='santa'&&i==='acquasanta',`title="${esc(DISC.ITEMS[i].d)}"`)).join('')}
/* che cosa mostrare sulla carta e che cosa dire, secondo il momento */
function dMomento(s,t,mine){const o={min:t.min};let cosa='';if(!mine)return[o,cosa];
 if(s.phase==='energy'){const a=t.asg,val=k=>a[k]!=null?s.dice[a[k]]:0,sel=t.sel!=null?s.dice[t.sel]:0,n=Object.keys(a).length;
  if(t.sel!=null||n){const die={S:val('S')||(a.R==null?sel:0),A:val('A')||sel,D:val('D'),R:val('R')},r=DISC.raggio(DISC.prova(s,die));o.passi=r.passi;delete o.passi[s.hero.x+','+s.hero.y];o.colpi=r.colpi;o.dopo=r.dopo}
  const primo=s.turn<=1&&!n&&t.sel==null;
  cosa=t.bus?'Bussola: tocca il dado da ritirare.':t.sel!=null?`Dado ${sel}: Velocità (giallo), Attacco (rosso) o Difesa${dRanger(s)?', o Gittata':''}?`:n>=3?'Giallo: dove arrivi. Rosso: chi colpisci. Va bene?'
   :s.lock?`Il Paladino tiene il ${s.dice[0]} su ${DSN[s.lock]}: metti gli altri due dadi.`:n?'Ora metti un altro dado.':(primo?'Primo passo: scegli':'Scegli')+' un dado e mettilo su Velocità, Attacco o Difesa.';return[o,cosa]}
 if(s.phase!=='hero')return[o,cosa];const h=s.hero,md=t.mode,r=DISC.raggio(s);o.tocca=1;o.colpi=r.colpi;o.dopo=r.dopo;o.passi=r.passi;delete o.passi[h.x+','+h.y];
 if(md==='warp'){o.passi={};for(let y=0;y<DISC.H;y++)for(let x=0;x<DISC.W;x++)if(!DISC.wall(s,x,y)&&!DISC.monAt(s,x,y)&&!(x===h.x&&y===h.y))o.passi[x+','+y]=0}
 if(md==='sherpa'){const P=DISC.paths(s,h,DISC.leftS(s),(x,y)=>!DISC.monAt(s,x,y),true);o.passi={};for(const k in P){const[x,y]=k.split(',').map(Number);if(P[k]>0&&!DISC.wall(s,x,y))o.passi[k]=P[k]}}
 if(md==='eso'||md==='santa'||md==='ass'){o.passi={};o.dopo=[];o.libero=new Set(DISC.alive(s).map((m,i)=>(md==='ass'?DISC.dist(h,m)<=DISC.hStat(s,'R')&&DISC.leftA(s)>=DISC.mStat(s,m,'def'):DISC.los(s,h,m))?i:-1).filter(i=>i>=0))}
 const tiro=r.colpi.some(n=>n>0),va=Object.keys(o.passi).length,poi=r.dopo.some(Boolean);
 cosa={warp:'Balzo: tocca una casella libera qualsiasi.',sherpa:'Scavalca: tocca dove andare, anche oltre i muri.',ass:'Nell’ombra: tocca un mostro in gittata, anche dietro un muro.',eso:'Esorcismo: tocca un mostro in vista.',santa:'Acqua santa: tocca un mostro in vista.'}[md]
  ||(tiro?'Tocca un mostro in rosso'+(va?' o una casella gialla.':'.'):va?(poi?'Avvicinati (giallo) al mostro tratteggiato.':'Muoviti sulle caselle gialle, o chiudi il turno.'):'Non puoi fare altro: chiudi il turno.');return[o,cosa]}
function discesaH(){const s=ui.anim&&ui.dv||G,mine=dTuo(),pc=DPC.matches;
 if(s.phase==='setup')return HUD.html({titolo:GN('discesa'),cls:'prep a-'+s.adv,tavolo:mine||ui.anim?discSetupH(s):'<p class="dvinto">Il giocatore sta preparando la discesa…</p>',scheda:pc?dPianiH({...s,level:0,mods:ui.dmods||{}}):'',azioni:mine?'<button class="b play" data-a="dstart">Scendi nel dungeon</button>':''});
 const t=dSt(s),[o,cosa]=dMomento(s,t,mine),pv=s.phase==='hero'&&mine?DISC.previsione(s):null;let ctl='';o.prev=pv;
 if(mine&&s.phase==='energy'){const n=Object.keys(t.asg).length;ctl=confermaH({si:['dasg','',n>=3?'Conferma i dadi':'Metti i dadi'],no:n>(s.lock?1:0)||t.sel!=null||t.bus?['dundo']:null,spento:n<3})+dPoteriH(s,t)}
 if(mine&&s.phase==='hero')ctl=dPoteriH(s,t)+(t.mode||t.min!=null?'<button class="b sm" data-annulla data-a="dcancel">Annulla</button>':'')+`<button class="b play" data-a="dend">Fine turno${pv.danno?` (−${pv.danno} salute)`:''}</button>`;
 const up=s.phase==='levelup'&&mine&&!ui.anim?`<div class="modal"><div class="box dpremio"><h2>Livello ${s.level} ripulito!</h2><p>Scegli una ricompensa prima di scendere:</p><div class="dup">${['S','A','D','R'].map(k=>`<button class="b" data-a="dup" data-v="${k}" ${s.hero[k]>=6?'disabled':''}>${dIc(k,46)}<b>${DSN[k]}</b><em>${s.hero[k]} → ${Math.min(6,s.hero[k]+1)}</em></button>`).join('')}<button class="b play" data-a="dup" data-v="heal">${dIc('H',30)} Cura completa: ${s.hero.hp} → 6</button></div></div></div>`:'';
 const end=s.over&&!ui.anim?`<div class="modal late" style="--late:${(.6*SP).toFixed(2)}s"><div class="box endbox ${s.over.win?'win':'lose'}"><div class="dfine">${dFg(s.cls)}${s.over.win?'<i class="dteso"></i>':dFg(dCapo(s,s.level))}</div><h2>${s.over.win?'Vittoria!':'Sconfitta'}</h2><p>${esc(s.over.reason)}</p><p class="muted">${s.over.win?'Hai finito con '+s.hero.hp+' di salute':'Arrivato al livello '+s.over.lv+' di 12'}${s.cls!=='nessuna'?' · '+esc(DISC.CLS[s.cls].n):''}</p><div class="col"><button class="b play" data-a="rematch">Rigioca</button><button class="b disc" data-a="tolobby">Torna alla stanza</button></div></div></div>`:'';
 const stanza=`<div class="dwrap">${dGridH(s,o)}</div>`,stato=ui.anim&&ui.dv?HUD.riga(ui.dtx||'&nbsp;','',0,'Un tocco per andare più veloce'):HUD.stato(s,'',cosa),per=s.phase==='hero'?dPericoloH(pv):'';
 return HUD.html({titolo:GN('discesa'),cls:'a-'+s.adv,fatti:[`Livello <b>${s.level}/12</b>`,esc(DISC.ADV[s.adv].n),...(s.cls!=='nessuna'&&!pc?[`<b>${esc(DISC.CLS[s.cls].n)}</b>${infoH(DISC.CLS[s.cls].d)}`]:[]),...(pc||DTB.matches||s.cls!=='nessuna'&&(DISC.ADV[s.adv].n+DISC.CLS[s.cls].n).length>20?[]:[dTaccheH(s)])],
  tavolo:pc?`<div class="dtavolo">${dSchedaH(s,t,mine,pv)}${stanza}</div>`:stanza,
  scheda:pc?dPianiH(s)+dMonInfo(s,t)+(pv?per:DLEG):(DTB.matches?dPianiH(s):'')+dMonInfo(s,t)+`<div class="driga">${dVitaH(s,pv)}${s.phase==='energy'?dDadiH(s,t,mine):per||'<div class="dper"></div>'}</div>`+dStatsH(s,t,mine),stato,azioni:ctl,fine:up+end})}
function discClick(a,v){const s=G;
 if(a==='dmin'){const t=dSt(s);t.min=t.min===+v?null:+v;return render()}
 if(a==='dcancel'){const t=dSt(s);if(t.mode)t.mode=null;else t.min=null;ui.err='';return render()}
 if(!myTurn())return;ui.err='';
 if(a==='dcls'){ui.dcls=v;return render()}
 if(a==='dmod'){ui.dmods=Object.assign({},ui.dmods);ui.dmods[v]=!ui.dmods[v];return render()}
 if(a==='dstart'){const m=ui.dmods||{};return dispatch({t:'setup',cls:ui.dcls||'nessuna',chest:!!m.chest,items:!!m.items,boss:!!m.boss,stone:!!m.stone})}
 const t=dSt(s);
 if(a==='ddie'){const i=+v;if(Date.now()-(ui.dtras||0)<80)return;if(t.bus)return dispatch({t:'item',id:'bussola',i});if(s.lock&&i===0)return;t.sel=t.sel===i?null:i;Snd.play('sel');return render()}
 if(a==='dslot'){if(s.phase!=='energy'||t.bus)return;if(t.sel==null){if(t.asg[v]!=null&&v!==s.lock){t.sel=t.asg[v];Snd.play('sel');return render()}ui.err='Prima scegli un dado, poi la caratteristica.';return render()}const volo=dVoloDadi();if(dMetti(s,v,t.sel))Snd.play('ok');else ui.err=v==='R'?'La Gittata non prende dadi.':'';render();return volo()}
 if(a==='dundo'){if(t.bus)t.bus=false;else if(t.sel!=null)t.sel=null;else t.asg=s.lock?{[s.lock]:0}:{};return render()}
 if(a==='dasg'){const g=t.asg,r=g.R!=null;if(Object.keys(g).length<3)return;return dispatch({t:'assign',order:[r?g.R:g.S,g.A,g.D],ranger:r})}
 if(a==='dreroll')return dispatch({t:'reroll'});
 if(a==='dpal')return dispatch({t:'paladin',stat:v});
 if(a==='dmove'){const[x,y]=v.split(',').map(Number);if(t.mode==='warp')return dispatch({t:'warp',x,y});return dispatch({t:'move',x,y,sherpa:t.mode==='sherpa'})}
 if(a==='dmon'){const m=+v,md=t.mode;if(s.phase==='hero'){if(md==='eso')return dispatch({t:'power',m});if(md==='santa')return dispatch({t:'item',id:'acquasanta',m});
   if(md==='ass'||DISC.raggio(s).colpi[m]>0)return dispatch({t:'attack',m,ignoreLos:md==='ass'})}
  t.min=t.min===m?null:m;Snd.play('sel');return render()}
 if(a==='dpow'){t.mode=t.mode===v?null:v;return render()}
 if(a==='dpw2')return dispatch({t:'power'});
 if(a==='ditem'){if(v==='acquasanta'){t.mode=t.mode==='santa'?null:'santa';return render()}if(v==='bussola'){t.bus=!t.bus;return render()}return dispatch({t:'item',id:v})}
 if(a==='dend')return dispatch({t:'end'});
 if(a==='dup')return dispatch({t:'up',stat:v})}
