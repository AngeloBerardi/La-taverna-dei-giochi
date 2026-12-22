/* ================= DUNGEON IN UNA CARTA =================
   Turno: 1) i tre dadi vanno su Velocità, Attacco, Difesa (tocca il dado e la casella, o trascinalo); già alla scelta del dado la carta mostra dove si
   arriva e chi si può colpire (DISC.prova + DISC.raggio); 2) si muove e si colpisce; prima di chiudere si legge il danno previsto (DISC.previsione).
   Toccando un mostro, o passandoci sopra col mouse, si vedono le caselle che può minacciare. Figure in 22a-mostri-arte.js.
   Le scelte non ancora inviate stanno in ui.dst e valgono solo per questo stato (gid ed evn): alla mossa dopo si riparte puliti. */
const DSN={S:'Velocità',A:'Attacco',D:'Difesa',R:'Gittata'},DSP={S:'2 punti a passo, 3 in diagonale',A:'togli 1 salute per ogni tot pari alla difesa del mostro',D:'divide il danno dei mostri',R:'distanza a cui colpisci'};
const DSV={S:'<path d="M7 3h7v9l6 3q2 1 2 4v1H7z"/><path d="M6 22h16" fill="none"/>',A:'<path d="M20 2l2 2-1 4L11 17l-4-4L16 3z"/><path d="M4 11l9 9M7 17l-4 4" fill="none"/>',D:'<path d="M12 2l9 3v7q0 7-9 11-9-4-9-11V5z"/><path d="M12 6v12M7 11h10" fill="none" stroke="#1d1510"/>',R:'<circle cx="12" cy="12" r="9.500" fill="none"/><circle cx="12" cy="12" r="5" fill="none"/><circle cx="12" cy="12" r="1.800"/>',H:'<path d="M12 21C2 14 2 9 2 8c0-3 2-5 5-5 2 0 4 1 5 3 1-2 3-3 5-3 3 0 5 2 5 5 0 1 0 6-10 13z"/>'};
const dIc=(k,w=18,cls='')=>`<svg class="dic ${k} ${cls}" viewBox="0 0 24 24" width="${w}" height="${w}" aria-hidden="true">${DSV[k]}</svg>`;
const DPIP={1:[[.5,.5]],2:[[.28,.28],[.72,.72]],3:[[.25,.25],[.5,.5],[.75,.75]],4:[[.28,.28],[.72,.28],[.28,.72],[.72,.72]],5:[[.26,.26],[.74,.26],[.5,.5],[.26,.74],[.74,.74]],6:[[.28,.24],[.72,.24],[.28,.5],[.72,.5],[.28,.76],[.72,.76]]};
function ddieH(v,cls='',attrs=''){const p=(DPIP[v]||[]).map(([x,y])=>`<circle cx="${x*40}" cy="${y*40}" r="4.2"/>`).join('');return`<span class="ddie ${cls}" ${attrs}><svg viewBox="0 0 40 40" width="44" height="44" aria-label="dado ${v}"><rect x="2" y="2" width="36" height="36" rx="7"/>${p}</svg></span>`}
const dMonFig=(s,m)=>m.boss?(m.n==='Scettrarca'?DUM.re():DUM.guardiano()):m.n==='Comandanti'?DUM.comandante():(DMOS[s.adv]||DMOS.base)[Math.max(0,Math.min(11,s.level-1))]();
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
/* caselle minacciate da un mostro, sopra la carta */
const dMinaccia=(s,i)=>{const m=DISC.alive(s)[i];return m?DISC.minaccia(s,m).map(k=>{const[x,y]=k.split(',').map(Number);return`<rect x="${x*56+2}" y="${y*56+2}" width="52" height="52" rx="4"/><path d="M${x*56+5} ${y*56+16}L${x*56+16} ${y*56+5}M${x*56+5} ${y*56+30}L${x*56+30} ${y*56+5}"/>`}).join(''):''};
function dVedi(i){if(!matchMedia('(hover:hover)').matches)return;const g=document.getElementById('dthr');if(!g||!G.mon)return;const f=i==null?dSt().min:i;g.innerHTML=f==null?'':dMinaccia(G,f)}
/* ---- la carta: pavimento di pietra, muri in rilievo, terreni, figure ---- */
function dCasella(c,x,y){const X=x*56,Y=y*56,n=(x*7+y*13)%5;
 if(c==='#')return`<rect x="${X}" y="${Y}" width="56" height="56" fill="#17110d"/><rect x="${X+1}" y="${Y+1}" width="54" height="40" rx="3" fill="#7d7468"/><path d="M${X+4} ${Y+5}h48M${X+4} ${Y+5}v32" stroke="#a89d8c" stroke-width="2" fill="none"/><path d="M${X+20} ${Y+3}v12l14 4v20M${X+34} ${Y+19}l18-5M${X+20} ${Y+15}l-17 7" stroke="#5a5147" stroke-width="1.6" fill="none"/><path d="M${X+1} ${Y+41}h54v13h-54z" fill="#453c33"/><path d="M${X+1} ${Y+47.500}h54M${X+14} ${Y+41}v6.500M${X+36} ${Y+41}v6.500M${X+25} ${Y+47.500}v6.500M${X+47} ${Y+47.500}v6.500" stroke="#2a231c" stroke-width="1.5"/>`;
 const base=c==='~'?'#2f7fa8':c==='*'?'#dbe8f0':c==='x'?'#5a1f14':['#b7a688','#b09f80','#bba98c','#ab9a7c','#b4a284'][n];let g=`<rect x="${X+.7}" y="${Y+.7}" width="54.600" height="54.600" rx="3" fill="${base}"/>`;
 if(c==='~')g+=`<path d="M${X+7} ${Y+17}q6-6 12 0t12 0t12 0M${X+12} ${Y+31}q6-6 12 0t12 0M${X+6} ${Y+45}q6-6 12 0t12 0t12 0" stroke="#a5dcf4" stroke-width="2.200" fill="none" stroke-linecap="round"/>`;
 else if(c==='*')g+=[[16,18],[38,14],[28,34],[44,42],[13,44]].map(([u,v])=>`<path d="M${X+u-5} ${Y+v}h10M${X+u-2.500} ${Y+v-4.300}l5 8.600M${X+u+2.500} ${Y+v-4.300}l-5 8.600" stroke="#7fa8c4" stroke-width="1.6" stroke-linecap="round"/>`).join('');
 else if(c==='x')g+=`<path d="M${X+3} ${Y+20}q12-12 24 0t26-4v16q-10 12-24 4t-26 6z" fill="#e8541f"/><path d="M${X+8} ${Y+24}q10-8 20 0t20-2v5q-10 8-20 2t-20 3z" fill="#ffc24a"/><circle cx="${X+17}" cy="${Y+46}" r="4" fill="#ff8a2a"/><circle cx="${X+42}" cy="${Y+10}" r="3" fill="#ff8a2a"/>`;
 else g+=`<path d="M${X+3} ${Y+4}h50" stroke="#ffffff" stroke-opacity=".22" stroke-width="2"/><path d="${n===0?`M${X+8} ${Y+40}l9-4 5 7`:n===2?`M${X+38} ${Y+12}l6 8-3 7`:n===3?`M${X+10} ${Y+12}h7M${X+36} ${Y+44}h9`:`M${X+44} ${Y+44}l4-5`}" stroke="#7d6e54" stroke-width="1.5" fill="none" stroke-linecap="round"/>`;
 return g}
function dGridH(s,o){const z=56,W=DISC.W*z,H=DISC.H*z,passi=o.passi||{},colpi=o.colpi||[],dopo=o.dopo||[],pv=o.prev;let g='',su='';
 for(let y=0;y<DISC.H;y++)for(let x=0;x<DISC.W;x++){const c=s.map[y][x],k=x+','+y,X=x*z,Y=y*z,cost=passi[k];
  g+=`<g data-m="${k}" ${cost!=null&&o.tocca?`data-a="dmove" data-v="${k}" role="button" class="dtap" aria-label="Vai qui${cost?', costa '+cost:''}"`:''}>${dCasella(c,x,y)}${cost!=null?`<rect x="${X+3}" y="${Y+3}" width="${z-6}" height="${z-6}" rx="5" class="dreach ${o.tocca?'':'prev'}"/>${cost>0?`<circle cx="${X+z-13}" cy="${Y+13}" r="9" class="dcc"/><text x="${X+z-13}" y="${Y+17.500}" text-anchor="middle" class="dcost">${cost}</text>`:''}`:''}</g>`}
 if(s.chest)g+=`<g transform="translate(${s.chest.x*z+7} ${s.chest.y*z+6}) scale(.66)">${BST.tesoro()}</g>`;
 g+=`<g id="dthr" class="dthr">${o.min!=null?dMinaccia(s,o.min):''}</g>`;
 if(pv)pv.mosse.forEach(m=>{su+=`<path d="M${m.da[0]*z+28} ${m.da[1]*z+28}L${m.a[0]*z+28} ${m.a[1]*z+28}" class="dmv"/><circle cx="${m.a[0]*z+28}" cy="${m.a[1]*z+28}" r="6" class="dmvp"/>`});
 const vivi=DISC.alive(s),h=s.hero;
 vivi.forEach((m,i)=>{const X=m.x*z,Y=m.y*z,n=colpi[i]||0,t=o.libero?o.libero.has(i):n>0,acqua=s.map[m.y][m.x]==='~'&&m.bon;
  g+=`<g data-xy="${m.x},${m.y}" class="dmo dtap" data-a="dmon" data-v="${i}" role="button" onmouseenter="dVedi(${i})" onmouseleave="dVedi()" aria-label="${esc(m.n)}, salute ${m.hp}${t?', a tiro':''}"><rect x="${X+2}" y="${Y+2}" width="${z-4}" height="${z-4}" rx="6" class="${t?'datk':dopo[i]?'datk poi':'dvuo'}"/><ellipse cx="${X+28}" cy="${Y+49}" rx="19" ry="4.500" fill="#000" opacity=".32"/><g transform="translate(${X+3} ${Y+2}) scale(.78)">${dMonFig(s,m)}</g>`
   +`<rect x="${X+z-20}" y="${Y+z-20}" width="18" height="18" rx="5" class="dmhp"/><text x="${X+z-11}" y="${Y+z-6}" text-anchor="middle" class="dmhpt">${m.hp}</text>${m.lives>1?`<g transform="translate(${X+2} ${Y+z-17}) scale(.62)" class="dvita">${DSV.H}</g><text x="${X+22}" y="${Y+z-5}" class="dmhpt">+${m.lives-1}</text>`:''}${acqua?`<circle cx="${X+10}" cy="${Y+z-10}" r="6" fill="#a5dcf4" stroke="#123" stroke-width="1.500"/>`:''}${t&&n>0&&!o.libero?`<g class="dcol"><rect x="${X+1}" y="${Y+1}" width="23" height="17" rx="5"/><text x="${X+12.500}" y="${Y+14}" text-anchor="middle">×${n}</text></g>`:''}</g>`});
 g+=su+`<g class="dhero"><ellipse cx="${h.x*z+28}" cy="${h.y*z+47}" rx="22" ry="7.500" class="dhc"/><g transform="translate(${h.x*z+3} ${h.y*z+1}) scale(.78)">${(DEROI[s.cls]||DEROI.nessuna)()}</g></g>`;
 return`<svg class="dgrid" viewBox="-7 -7 ${W+14} ${H+14}" role="img" aria-label="Livello ${s.level} del dungeon"><rect x="-7" y="-7" width="${W+14}" height="${H+14}" rx="9" fill="#e6d5ad"/><rect x="-3" y="-3" width="${W+6}" height="${H+6}" rx="5" fill="#2a1d12"/>${g}</svg>`}
/* salute, con i cuori che si perderebbero chiudendo adesso */
function dVitaH(s,pv){const h=s.hero,d=pv?Math.min(h.hp,pv.danno):0;
 return`<div class="dvitar"><div class="dhp" aria-label="Salute ${h.hp} su 6">${Array.from({length:6},(_,i)=>dIc('H',20,i<h.hp-d?'on':i<h.hp?'perso':'')).join('')}</div>${s.items.length?`<div class="ditems">${s.items.map(i=>`<span title="${esc(DISC.ITEMS[i].d)}">${esc(DISC.ITEMS[i].n)}</span>`).join('')}</div>`:''}</div>`}
/* le quattro caratteristiche: in energia sono le caselle dei dadi (Invio mette il dado scelto nella prima libera), poi mostrano quanto resta */
function dStatsH(s,t,mine){const h=s.hero,en=s.phase==='energy',lib=en?dLiberi(s,t.asg):[],pross=en?dSlots(s,t.asg).find(k=>t.asg[k]==null&&k!==s.lock):null,scelto=en&&mine&&(t.sel!=null||lib.length>0);
 return`<div class="dstats">${['S','A','D','R'].map(k=>{const i=en?t.asg[k]:null,v=en?(i!=null?s.dice[i]:0):(s.die||{})[k],accetta=k==='R'?dRanger(s):!(k==='S'&&t.asg.R!=null),go=en&&mine&&!t.bus&&accetta&&k!==s.lock&&(t.sel!=null||i!=null),tot=en?h[k]+v:DISC.hStat(s,k),left=!en&&k==='S'?DISC.leftS(s):!en&&k==='A'?DISC.leftA(s):tot;
  const corpo=`<span class="dsn">${dIc(k,15)}${DSN[k]}</span><span class="dsv"><u>${h[k]}</u>${en&&accetta?(i!=null?'<i>+</i>'+ddieH(v,'in'+(k===s.lock?' fisso':'')):`<i>+</i><span class="dvu ${scelto&&t.sel!=null?'chi':''}"></span>`):!en&&v?'<i>+</i>'+ddieH(v,'in'):''}</span><b>${left!==tot?`${left}<small>/${tot}</small>`:tot}</b>`;
  return en?`<button class="dst ${go&&t.sel!=null?'chiama':''} ${accetta?'':'no'}" data-a="dslot" data-v="${k}" ${go?'':'data-off="1"'} ${go&&t.sel!=null&&k===pross?'data-conferma':''} title="${DSP[k]}" aria-label="${DSN[k]} ${tot}${go?', metti qui il dado':''}">${corpo}</button>`:`<div class="dst" title="${DSP[k]}">${corpo}</div>`}).join('')}</div>`}
/* mostri: una riga per tipo; toccandola si vede la zona che minaccia */
function dMonInfo(s,t){const ms=DISC.alive(s),seen=new Set(),rows=[];
 ms.forEach((m,i)=>{if(seen.has(m.n))return;seen.add(m.n);const n=ms.filter(x=>x.n===m.n).length,b=m.bon?` <span class="dbon">in acqua +${['velocità','attacco','difesa','gittata'].map((q,j)=>m.bon[j]?m.bon[j]+' '+q:'').filter(Boolean).join(', +')}</span>`:'';
  rows.push(`<button class="dmr ${t.min===i?'on':''}" data-a="dmin" data-v="${i}" onmouseenter="dVedi(${i})" onmouseleave="dVedi()" aria-label="Mostra dove può colpire: ${esc(m.n)}">${dFig(dMonFig(s,m))}<span><b>${n>1?n+' ':''}${esc(m.n)}</b>${b}<em>${[['H',m.max,'salute'],['A',m.atk,'attacco'],['D',m.def,'difesa'],['R',m.rng,'gittata'],['S',m.spd,'velocità']].map(([k,v,l])=>`<i title="${l}">${dIc(k,14)}${v}</i>`).join('')}</em></span></button>`)});
 return rows.length?`<div class="dmi">${rows.join('')}</div>`:''}
/* fascia sopra le caratteristiche: i dadi da assegnare, poi il pericolo */
function dFasciaH(s,t,mine,pv){
 if(s.phase==='energy')return`<div class="ddice">${s.dice.map((v,i)=>{const at=Object.keys(t.asg).find(k=>t.asg[k]===i);return ddieH(v,(at?'used ':'')+(t.sel===i?'sel ':'')+(t.bus?'bus':''),mine?`data-a="ddie" data-v="${i}" role="button" tabindex="0" onpointerdown="dTrascina(event,${i})" aria-pressed="${t.sel===i}"`:'')}).join('')}</div>`;
 if(!pv)return'<div class="dper"></div>';
 return`<div class="dper ${pv.muore?'morte':pv.danno?'male':'bene'}">${pv.muore?ic('teschio',24):dIc('D',24)}<span>Se finisci ora: <b>${pv.muore?'muori':pv.danno?'−'+pv.danno+' salute':'nessun danno'}</b><small>${pv.tot?`attacco ${pv.tot} contro difesa ${pv.def}${pv.lava?', più 1 dalla lava':''}`:pv.lava?'la lava ti brucia':'nessun mostro arriva a colpirti'}</small></span></div>`}
function discSetupH(s){const c=ui.dcls||'nessuna',mo=ui.dmods||{},tog=(k,lab,desc)=>`<button class="dtog ${mo[k]?'on':''}" data-a="dmod" data-v="${k}" aria-pressed="${!!mo[k]}"><i>${mo[k]?ic('v',16):''}</i><span><b>${lab}</b><small>${desc}</small></span></button>`;
 return`<div class="dsetup"><h3>${esc(DISC.ADV[s.adv].n)}</h3><div class="dlab">Scegli l’eroe</div><div class="dcls">${Object.keys(DISC.CLS).map(k=>`<button class="dero ${k===c?'on':''}" data-a="dcls" data-v="${k}" aria-pressed="${k===c}">${dFig(DEROI[k]())}<b>${k==='nessuna'?'Avventuriero':DISC.CLS[k].n}</b></button>`).join('')}</div>
 <p class="dpot">${dPotere(c)}</p><div class="dlab">Aggiunte facoltative</div><div class="dtogs">${tog('chest','Forzieri','Un forziere in ogni livello.')}${tog('items','Oggetti','Tre oggetti da usare una volta.')}${tog('boss','Boss finale','Lo Scettrarca e i suoi comandanti al livello 12.')}${tog('stone','Pietra della Perdizione','+1 a ogni dado, ma −1 salute a ogni nuovo livello.')}</div></div>`}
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
function discesaH(){const s=G,mine=myTurn();
 if(s.phase==='setup')return HUD.html({titolo:GN('discesa'),cls:'prep',tavolo:mine?discSetupH(s):'<p class="muted">Il giocatore sta preparando la discesa…</p>',azioni:mine?'<button class="b play" data-a="dstart">Scendi nel dungeon</button>':''});
 const t=dSt(s),[o,cosa]=dMomento(s,t,mine),pv=s.phase==='hero'?DISC.previsione(s):null;let ctl='';o.prev=pv;
 if(mine&&s.phase==='energy'){const n=Object.keys(t.asg).length;ctl=confermaH({si:['dasg','',n>=3?'Conferma i dadi':'Metti i dadi'],no:n>(s.lock?1:0)||t.sel!=null||t.bus?['dundo']:null,spento:n<3})+dPoteriH(s,t)}
 if(mine&&s.phase==='hero')ctl=dPoteriH(s,t)+(t.mode||t.min!=null?'<button class="b sm" data-annulla data-a="dcancel">Annulla</button>':'')+`<button class="b play" data-a="dend">Fine turno${pv.danno?` (−${pv.danno} salute)`:''}</button>`;
 const up=s.phase==='levelup'&&mine&&!ui.anim?`<div class="modal"><div class="box"><h2>Livello ${s.level} completato!</h2><p>Scegli una ricompensa:</p><div class="col dup">${['S','A','D','R'].map(k=>`<button class="b" data-a="dup" data-v="${k}" ${s.hero[k]>=6?'disabled':''}>${dIc(k,20)} ${DSN[k]} ${s.hero[k]} → ${Math.min(6,s.hero[k]+1)}</button>`).join('')}<button class="b play" data-a="dup" data-v="heal">${dIc('H',20)} Cura completa: ${s.hero.hp} → 6</button></div></div></div>`:'';
 const end=s.over&&!ui.anim?`<div class="modal late" style="--late:${(.6*SP).toFixed(2)}s"><div class="box endbox ${s.over.win?'win':'lose'}"><div class="crown">${ic(s.over.win?'corona':'teschio',44)}</div><h2>${s.over.win?'Vittoria!':'Sconfitta'}</h2><p>${esc(s.over.reason)}</p><p class="muted">${s.over.win?'Hai finito con '+s.hero.hp+' di salute':'Arrivato al livello '+s.over.lv+' di 12'}${s.cls!=='nessuna'?' · '+esc(DISC.CLS[s.cls].n):''}</p><div class="col"><button class="b play" data-a="rematch">Rigioca</button><button class="b disc" data-a="tolobby">Torna alla stanza</button></div></div></div>`:'';
 return HUD.html({titolo:GN('discesa'),fatti:[`Livello <b>${s.level}/12</b>`,esc(DISC.ADV[s.adv].n),...(s.cls!=='nessuna'?[`<b>${esc(DISC.CLS[s.cls].n)}</b>${infoH(DISC.CLS[s.cls].d)}`]:[])],tavolo:`<div class="dwrap">${dGridH(s,o)}</div>`,
  scheda:dVitaH(s,pv)+dFasciaH(s,t,mine,pv)+dStatsH(s,t,mine)+dMonInfo(s,t),stato:HUD.stato(s,'',cosa),azioni:ctl,fine:up+end})}
function discClick(a,v){const s=G;
 if(a==='dmin'){const t=dSt(s);t.min=t.min===+v?null:+v;return render()}
 if(a==='dcancel'){const t=dSt(s);if(t.mode)t.mode=null;else t.min=null;ui.err='';return render()}
 if(!myTurn())return;ui.err='';
 if(a==='dcls'){ui.dcls=v;return render()}
 if(a==='dmod'){ui.dmods=Object.assign({},ui.dmods);ui.dmods[v]=!ui.dmods[v];return render()}
 if(a==='dstart'){const m=ui.dmods||{};return dispatch({t:'setup',cls:ui.dcls||'nessuna',chest:!!m.chest,items:!!m.items,boss:!!m.boss,stone:!!m.stone})}
 const t=dSt(s);
 if(a==='ddie'){const i=+v;if(Date.now()-(ui.dtras||0)<80)return;if(t.bus)return dispatch({t:'item',id:'bussola',i});if(s.lock&&i===0)return;t.sel=t.sel===i?null:i;Snd.play('sel');return render()}
 if(a==='dslot'){if(s.phase!=='energy'||t.bus)return;if(t.sel==null){if(t.asg[v]!=null&&v!==s.lock){t.sel=t.asg[v];Snd.play('sel');return render()}ui.err='Prima scegli un dado, poi la caratteristica.';return render()}if(dMetti(s,v,t.sel))Snd.play('ok');else ui.err=v==='R'?'La Gittata non prende dadi.':'';return render()}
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
const DIFX={async pre(){return{}},async run(prev,ns){for(const e of ns.ev){
  if(e.t==='move'){Snd.play('deal');await W(90)}
  else if(e.t==='hit'){Snd.play('impact');flt(`#app [data-m="${e.x},${e.y}"]`,'−'+e.n,'dmg');await W(160)}
  else if(e.t==='kill'){Snd.play('redeem');await W(200)}
  else if(e.t==='rise'){banner('SI RIALZA!','');Snd.play('err');await W(700)}
  else if(e.t==='matk'&&e.tot){banner(e.dmg?'−'+e.dmg+' salute':'Parato!',e.tot+' contro difesa '+e.def);Snd.play(e.dmg?'impact':'ok');await W(e.dmg?750:450)}
  else if(e.t==='chest'){banner('Forziere: '+e.r,e.txt);Snd.play('redeem');await W(900)}
  else if(e.t==='lava'){Snd.play('impact');await W(200)}
  else if(e.t==='clear'){banner('LIVELLO '+e.lv+' COMPLETATO','');Snd.play('win');await W(800)}
  else if(e.t==='level'&&e.lv>1){banner('LIVELLO '+e.lv,'');await W(500)}
  else if(e.t==='roll'){Snd.play('deal');await W(120)}}
  endFx(ns)}};
