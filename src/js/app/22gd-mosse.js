/* ================= MOSSE: dagli eventi del motore a ciò che si vede sul tavolo =================
   Per ogni gioco: segna(e,s) → selettori degli elementi cambiati (restano segnati come ultima mossa, Ultima in 06-effetti.js);
   vola(e,s,prima,mia) → {da, a, html?, dopo?, …opzioni di volaPezzi} o una lista: i pezzi che si spostano. Si parte dal tavolo com'era (da),
   si arriva sul tavolo com'è (a). I giochi che fanno già volare le carte da sé (FX.pre) qui hanno solo segna.
   Mai mettere nei selettori o nei pezzi un'informazione che gli altri non devono avere (carte coperte, posizione del Fantasma). */
const mCd=e=>mS('cd'+e.p+':'+(e.t==='card'?e.col+e.side+e.k:e.w==='strada'?e.side:'c'+e.col));
const mS=(k,dove='')=>`${dove}[data-m="${k}"]`,mAv=p=>'#av'+p;
const isXY=a=>'#ic'+(Array.isArray(a)?a.join('_'):String(a).replace(',','_'));
const RGMOSSA={segna:e=>e.t==='play'?'#played .card':e.t==='disc'?'#pdisc .stk':e.t==='next'?'#boss .frame':null};
const MIMOSSA={segna:e=>e.t==='play'?`#mp${MIND.col(e.c)} .mcd`:e.t==='err'?'.mburn .mcd':null,
 vola:(e,s,pr,mia)=>e.t==='play'?{da:mia&&!pr.x?'.mhand .mcd.can':null,html:mia&&!pr.x?null:mcardH(e.blind?null:e.c,{cls:'sm'}),p:e.p,a:'#mp'+MIND.col(e.c)}:null};
const MOSSE={
 briscola:{segna:e=>e.t==='play'?e.c.map(c=>`#trick [data-v="${c}"]`):null},
 scopa:{segna:e=>e.t==='play'?(e.take.length?mAv(e.p):e.c.map(c=>`#table [data-v="${c}"]`)):null},
 burraco:{segna:e=>e.t==='meld'||e.t==='add'?e.cards.map(c=>`.melds [data-v="${c}"]`):e.t==='discard'?`#bdisc [data-v="${e.c}"]`:e.t==='drawdisc'?mAv(e.p):e.t==='drawdeck'?'#deck .stk':null,
  vola:(e,s,pr,mia)=>e.t==='drawdeck'?{da:'#deck .card:last-child',a:mia?'#hand':mAv(e.p),scale:.8}:null},
 machiavelli:{segna:e=>e.t==='play'?e.cards.map(c=>`#mtab [data-v="${c}"]`):null,
  vola:(e,s,pr,mia)=>e.t==='play'&&!mia?e.cards.slice(0,8).map(c=>({html:mCardH(c),da:mAv(e.p),a:`#mtab [data-v="${c}"]`,dopo:1})):e.t==='draw'?{html:cardH('',{back:1,cls:'sm'}),da:'.h2-fatti',a:mia?'#hand':mAv(e.p),scale:.8}:null},
 regicide:RGMOSSA,regix:RGMOSSA,
 rlegacy:{segna:e=>e.t==='play'?`#played .card`:e.t==='disc'?'#pdisc .card':null},
 gang:{segna:e=>e.t==='take'?'#pc'+e.p:e.t==='reveal'?`#board .bslot:not(.empty):nth-child(n+${e.k===3?1:e.k===1&&G?G.board.filter(Boolean).length:1}) .card`:null},
 saboteur:{segna:e=>e.t==='path'||e.t==='rock'?`#cell${e.x}_${e.y}`:e.t==='act'?mAv(e.to):e.t==='map'?`#cell8_${e.y}`:null,
  vola:(e,s,pr,mia)=>{const b=s.board[e.x+','+e.y];return e.t==='path'&&!mia&&b?{html:`<div class="card scard" style="--cw:44px">${tileSVG(b.id,b.r)}</div>`,da:mAv(e.p),a:`#cell${e.x}_${e.y}`,dopo:1}:null}},
 mind:MIMOSSA,mindx:MIMOSSA,
 azul:{segna:e=>e.t==='take'?(e.line==='f'?`#azf${e.p} .azf:has(.azt)`:`#azl${e.p}_${e.line} .azs.f`):e.t==='wall'?`#azc${e.p}_${e.r}_${e.col}`:null,
  vola:e=>e.t==='take'?{da:(e.src==='c'?'#azfc':'#azfa'+e.src)+` [data-col="${e.color}"]`,a:e.line==='f'?`#azf${e.p}`:`#azl${e.p}_${e.line}`,passo:50,sp:-6}:e.t==='wall'?{da:`#azl${e.p}_${e.r} .azs.f:last-child`,a:`#azc${e.p}_${e.r}_${e.col}`,dopo:1,dur:380}:null},
 harvest:{segna:e=>e.t==='tractor'?mS(e.to.join?e.to.join(','):e.to,'#hv '):e.t==='place'||e.t==='weeds'?mS(e.x+','+e.y,'#hv '):null,
  vola:(e,s,pr,mia)=>e.t==='place'?{da:mia&&document.querySelector('.hmarket .sel')?'.hmarket .sel':null,html:mia?null:`<div style="--cs:52px;width:52px;height:52px">${hcardH(e.card)}</div>`,p:e.p,a:mS(e.x+','+e.y,'#hv '),dopo:1}
   :e.t==='tractor'?{da:mS(e.x+','+e.y,'#hv ')+' .hc2',a:mS(e.to.join?e.to.join(','):e.to,'#hv '),dopo:1}:null},
 valle:{segna:e=>e.t==='place'||e.t==='token'?mS(e.p+':'+e.q+','+e.r):null,
  vola:(e,s,pr,mia)=>e.t==='place'?{da:mia?'.vpair.sel .vpt svg':null,html:mia?null:vMiniTile(s.boards[e.p].cells[e.q+','+e.r].t),p:e.p,a:mS(e.p+':'+e.q+','+e.r),dopo:1}
   :e.t==='token'?{html:`<span class="vheld">${VAI[e.an]}</span>`,da:mia?'.h2-az .vheld':mAv(e.p),a:mS(e.p+':'+e.q+','+e.r),scale:.6}:null},
 discesa:{segna:(e,s)=>e.t==='move'?'.dhero':e.t==='hit'?mS(e.x+','+e.y):e.t==='mmove'?mS(e.to.join(',')):null,
  vola:e=>e.t==='move'?{da:'.dhero',a:mS(e.to.join(',')),arco:14,zoom:1,nascondi:'.dhero'}:e.t==='mmove'?{da:`.dmo[data-xy="${e.from.join(',')}"]`,a:mS(e.to.join(',')),arco:8,zoom:1,nascondi:`.dmo[data-xy="${e.to.join(',')}"]`}:null},
 scoundrel:{segna:e=>e.t==='weapon'||(e.t==='fight'&&e.weapon)?'.swc .mcd:last-child':null,
  vola:e=>e.t==='weapon'?{da:`.sroom [data-c="${e.c}"]`,a:'.swp',dopo:1}:e.t==='fight'?{da:`.sroom [data-c="${e.c}"]`,a:e.weapon?'.swp':'.slife',scale:.5,fade:!e.weapon}:e.t==='potion'?{da:`.sroom [data-c="${e.c}"]`,a:'.slife',scale:.4,fade:true}:null},
 island:{segna:e=>e.t==='move'||e.t==='eat'||e.t==='whale'?isXY(e.at||e.to):e.t==='swap'?[isXY(e.a),isXY(e.b)]:null},
 catan:{segna:e=>e.t==='build'?mS((e.k==='road'||e.k==='ship'?'e':'v')+e.x):e.t==='mship'?mS('e'+e.y):e.t==='robber'?mS('ladro'):e.t==='pirate'?mS('pirata'):null,
  vola:(e,s,pr)=>{const sg=(p,h)=>`<svg viewBox="0 0 24 24" width="30" height="30"><g fill="${CPC[p]}" stroke="#1a120a" stroke-width="1.6">${h}</g></svg>`;
   if(e.t==='build')return{html:sg(e.p,e.k==='road'||e.k==='ship'?'<rect x="2" y="9" width="20" height="6" rx="2"/>':'<path d="M4 21V11l8-8 8 8v10z"/>'),da:mAv(e.p),a:mS((e.k==='road'||e.k==='ship'?'e':'v')+e.x),dopo:1};
   if(e.t==='robber')return{da:mS('ladro'),a:mS('ladro'),dopo:1};if(e.t==='pirate')return{da:mS('pirata'),a:mS('pirata'),dopo:1};
   if(e.t==='steal')return{html:'<span class="vol-c"></span>',da:mAv(e.from),a:mAv(e.p)};
   if(e.t==='gain'){const l=e.all?(Array.isArray(e.all)?e.all.map((g,i)=>[i,g]):Object.entries(e.all)):[[e.p,e.res]];return l.flatMap(([p,g])=>g?Object.keys(g).filter(k=>g[k]>0&&CTC[k]).slice(0,3).map((k,j)=>({html:`<span class="vol-c" style="background:${CTC[k]}"></span>`,da:'.cboard',a:mAv(p),scale:.6})):[])}return null}},
 coloniduello:{segna:e=>e.t==='build'?mCd(e):e.t==='card'?(e.side?mCd(e):mAv(e.p)):e.t==='prod'?mS('cd'+e.p+':'+e.ref):e.t==='trade'?mS('cd'+e.p+':'+e.to):e.t==='steal'?mS('cd'+e.from+':'+e.ref):e.t==='raid'?mAv(e.p):null,
  vola:(e,s,pr,mia)=>e.t==='build'?{html:`<svg viewBox="0 0 48 40" width="44" height="37">${e.w==='strada'?'<rect x="4" y="15" width="40" height="10" rx="2" fill="#9a6a34" stroke="#3a2a12" stroke-width="2"/>':cduHouse(13,20,22,e.w==='citta'?'#a5471f':'#8a5a22')}</svg>`,da:mAv(e.p),a:mCd(e),dopo:1}
   :e.t==='card'&&e.side?{html:mia?null:cduCardH(e.id,'',''),da:mia?'.dqhand .dqc.sel':mAv(e.p),a:mCd(e),dopo:1}
   :e.t==='draw'?{da:`.dqstack[data-v="${e.k}"]`,a:mia?'.dqhand':mAv(e.p),scale:.8}
   :e.t==='steal'?{html:'<span class="vol-c"></span>',da:mS('cd'+e.from+':'+e.ref),a:mAv(e.p)}:null},
 pets:{segna:e=>e.t==='play'?mS('pt'+e.p)+' .pcr .pc:last-child':null,vola:(e,s,pr,mia)=>e.t==='play'?{da:mia?'.phand .pc.sel':null,html:mia?null:pcardH(e.c),p:e.p,a:mS('pt'+e.p)+' .pcr',scale:.5}:null},
 uno:{segna:e=>e.t==='play'?'.uturn .uc.big':e.t==='draw'?'.upile .uc':null,
  vola:(e,s,pr,mia)=>e.t==='play'?{html:ucardH(e.c),da:mia?`.uhand [data-v="${e.c}"]`:mAv(e.p),a:'.uturn .uc.big',scale:1.2}:e.t==='draw'?Array.from({length:Math.min(4,e.n)},(_,i)=>({html:ubackH(),da:'.upile .uc',a:mia?'.uhand':mAv(e.p),scale:.6,attesa:i*70})):null},
 kittens:{segna:e=>e.t==='play'||e.t==='nope'?'.kpile.sc .kc':null,
  vola:(e,s,pr,mia)=>e.t==='play'?e.cards.map(c=>({html:kcardH(c,{cls:'sm'}),da:mia?`.khand [data-v="${c}"]`:mAv(e.p),a:'.kpile.sc .kc'})):e.t==='draw'?{da:'.kpile.mz .kc',a:mia?'.khand':mAv(e.p),scale:.6}:e.t==='give'||e.t==='steal'?{da:'.kpile.mz .kc',html:'<div class="kc sm back"><i></i></div>',p:e.t==='give'?e.p:e.from,a:mAv(e.t==='give'?e.to:e.p),scale:.6}:null},
 trono:{segna:e=>e.t==='reveal'?'.trow .tslot:last-child .tc':e.t==='collect'||e.t==='swap'?mS('tr'+e.p):e.t==='destroy'?mS('tr'+e.q):null,
  vola:e=>e.t==='collect'?{da:'.trow .tc',a:mS('tr'+e.p),scale:.5,sp:6}:e.t==='swap'?{da:'.trow .tc',a:mS('tr'+e.q),scale:.5}:null},
 perudo:{segna:e=>e.t==='bid'?'.ptable .pbid':null,vola:e=>e.t==='bid'?{html:dieH(e.f,{cls:'md'}),da:mAv(e.p),a:'.ptable .pbid',scale:1.2}:null},
 spie:{segna:e=>e.t==='reveal'?mS('w'+e.i):null},
 quiz:{segna:e=>e.t==='move'?mS('q'+e.to):null,vola:e=>e.t==='move'?{da:mS('g'+e.p),a:mS('g'+e.p),dopo:1,arco:30}:null},
 zucca:{segna:e=>e.t==='move'?mS('z'+e.to):null,vola:e=>e.t==='move'?{da:mS('g'+e.p),a:mS('g'+e.p),dopo:1,arco:30}:null},
 fantasma:{segna:e=>e.t==='det'?mS('d'+e.p):e.t==='ghost'?'.ftr i:last-of-type':null,vola:(e,s,pr)=>e.t==='det'?{da:mS('d'+e.p),a:mS('n'+e.to),arco:20,nascondi:mS('d'+e.p)}:null},
 accordi:{segna:e=>e.t==='put'||e.t==='cube'?mS(e.p+':'+e.k):e.t==='take'?mS('sl'+e.i):null,
  vola:(e,s,pr,mia)=>{const d=c=>`<svg viewBox="0 0 40 36" width="42" height="38">${acDisc(c,20,18,16,9,8)}</svg>`;
   return e.t==='put'?{html:d(e.c),da:mia?'.ac-tok.on':mAc(e.p),a:mS(e.p+':'+e.k),dopo:1}:e.t==='take'?{da:mS('sl'+e.i),a:mia?'.ac-tray':mAc(e.p),scale:.6}:null}},
 forgia:{segna:(e,s)=>e.t==='forge'?`[data-a="fgpool"][data-v="${e.pool}"]`:e.t==='feat'?`[data-a="fgfeat"][data-v="${s.stk.findIndex(x=>x.id===e.id)}"]`:null,
  vola:(e,s,pr,mia)=>e.t==='forge'?{da:`[data-a="fgpool"][data-v="${e.pool}"] .fg-face`,a:mia?`[data-a="fgslot"][data-v="${e.d}:${e.f}"]`:mAv(e.p),scale:.8}:e.t==='feat'?{da:`[data-a="fgfeat"][data-v="${s.stk.findIndex(x=>x.id===e.id)}"]`,a:mAv(e.p),scale:.25,fade:true}:null}
};
const mAc=p=>`.ac-pls .ac-pl:nth-child(${p+1}),.ac-pp .ac-pr:nth-of-type(${p+1})`;
/* prima del cambio di stato: si fotografano i pezzi che stanno per muoversi */
function prepara(prev,ns,own){if(RM||ui.tv||SP<.02||!prev||ui.screen!=='game')return[];const m=MOSSE[ns.g];if(!m||!m.vola)return[];const out=[];
 for(const e of ns.ev||[]){if(out.length>12)break;let l;try{l=m.vola(e,ns,prev,own)}catch(x){ERR.n(x);continue}
  [].concat(l||[]).forEach(o=>{const vis=q=>[...document.querySelectorAll(q)].filter(x=>x.closest('#app')&&x.getBoundingClientRect().width>0);let nodi=[];
   if(o.html!=null){const f=vis(o.da&&(o.p==null||!/\[data-m|kpile/.test(o.da))?o.da:mAv(o.p))[0];if(!f)return;const d=document.createElement('div');d.innerHTML=o.html;const n=d.firstElementChild,q=f.getBoundingClientRect();if(!n)return;$('#fx').appendChild(n);const r0=n.getBoundingClientRect(),w=r0.width||q.width,h=r0.height||q.height;n.remove();nodi=[{n,r:{left:q.left+q.width/2-w/2,top:q.top+q.height/2-h/2,width:w,height:h}}]}
   else if(o.da)nodi=vis(o.da).slice(0,12).map(x=>({n:clonaPezzo(x),r:x.getBoundingClientRect(),sp:o.sp||0}));
   if(nodi.length)out.push({nodi,o})})}
 return out}
/* dopo: volano fino al posto nuovo; ciò che è già disegnato all'arrivo si mostra solo quando il pezzo è atterrato */
async function parti(l,mia){if(!l||!l.length)return;Snd.play('whoosh');const st=document.createElement('style');
 const nas=l.map(x=>x.o.nascondi||(x.o.dopo&&!/^\.(swp|ac-)/.test(x.o.a)?x.o.a:null)).filter(Boolean);if(nas.length){st.textContent=nas.map(q=>`#app :is(${q}){visibility:hidden}`).join('');document.head.appendChild(st)}
 try{await Promise.all(l.map(async(x,i)=>{const t=[...document.querySelectorAll(x.o.a)].find(e=>e.closest('#app')&&e.getBoundingClientRect().width>0);if(!t)return;if(x.o.attesa)await W(x.o.attesa);const r=t.getBoundingClientRect();await volaNodi(x.nodi,{x:r.left+r.width/2,y:r.top+r.height/2,r},mia?{dur:340,...x.o}:x.o)}))}finally{st.remove()}}
