/* ---- Terre di Cascata sullo schermo comune (?tv=CODICE): le valli di tutti intorno al sentiero ----
   Le stesse terre e gli stessi dischi del telefono, grandi: il sentiero al centro, una valle per giocatore (quella di turno illuminata), a destra i posti
   e la tabella dei punti per specie, corridoio e pigne. I pezzi volano dal sentiero alla valle (VLFX in 22b3-valle-mosse.js). Solo grafica: legge lo stato. */
LP.reg=LP.reg||{};LP.reg.valle={hide(){}};
function valleTVH(){const s=G,nm=i=>esc(s.names[i]),o=s.over,fin=o&&ui.vfin;document.documentElement.dataset.tv3='1';
 let sc;try{sc=VALLE.score(s)}catch(e){sc=s.names.map(()=>vZero)}
 const ART={o:'un orso',a:'un alce',s:'un salmone',f:'un falco',v:'una volpe'},tot=i=>`<span data-vn="${i}">${fin?fin.par[i]:o?o.scores[i]:sc[i].tot}</span>`,att=i=>i===s.cur&&!o?' act':'';
 const state=fin?'Si contano i punti':o?(s.n===1?'<b>'+o.scores[0]+' punti</b>':o.win==null?'Pareggio in testa':'<b>'+nm(o.win)+'</b> vince la partita'):s.phase==='token'&&s.held?'<b>'+nm(s.cur)+'</b> porta '+ART[s.held]+' su una tessera':'<b>'+nm(s.cur)+'</b> sceglie una tessera e un animale';
 const pls=s.names.map((n,i)=>`<li class="${att(i)}" style="--pc:${VPC[i]}"><i class="tv3-dot"></i><span class="tv3-n">${esc(n)}</span><b class="tv3-vp">${tot(i)}</b><span class="tv3-st"><span>Turni <b>${s.left[i]}</b></span><span data-vpig="${i}">${vPig()}<b>${s.boards[i].nature}</b></span></span></li>`).join('');
 const riga=(k,ico,f)=>`<tr${fin&&fin.v===k?' class="ora"':''}><th>${ico}</th>${s.names.map((_,i)=>`<td>${f(sc[i])}</td>`).join('')}</tr>`;
 const tab=`<table class="vtv-tab"><tr><th></th>${s.names.map((n,i)=>`<th><i class="tv3-dot" style="--pc:${VPC[i]}"></i></th>`).join('')}</tr>${[...'oasfv'].map(a=>riga(a,VAI[a],d=>d.an[a]||0)).join('')}${[...'MFPWR'].map(h=>riga(h,vHab(h),d=>(d.cor[h]||0)+(d.bon[h]||0))).join('')}${riga('n',vPig(),d=>d.nat||0)}</table>`;
 const valle=i=>`<div class="vtv-v${att(i)} v${i}" style="--pc:${VPC[i]}"><b>${esc(s.names[i])}</b>${vBoardH(s,i,{fin:fin&&fin.v})}</div>`;
 const held=!o&&s.held?`<div class="vtv-held"><small>${nm(s.cur)}</small>${vGet(s.held)}</div>`:'';
 const sent=`<div class="vtv-s"><b>Il sentiero</b>${vVassoioH(s,()=>({ta:'disabled',ka:'disabled'}))}</div>`;
 const mid=`<div class="vtv-m n${s.n}${fin?' conta':''}">${s.names.map((_,i)=>valle(i)).join('')}${fin?vFinH(s,fin):sent}${held}</div>`;
 let end='';if(o&&!fin&&!ui.anim)end=LP.endH(o.win!=null||s.n===1,s.n===1?o.scores[0]+' punti':o.win==null?'Pareggio!':'Vince '+nm(o.win)+'!','La valle è completa',`<ul>${s.names.map((n,i)=>`<li class="${o.winners.includes(i)?'w':''}"><span>${esc(n)}</span><b>${o.scores[i]}</b></li>`).join('')}</ul>`);
 return LP.shell({cls:'vtv n'+s.n,logo:GN('valle'),sub:'Turni rimasti '+(s.left[s.cur]||0)+' · tessere nella pila '+s.pile.length,state,mid,right:`<ul class="tv3-pl">${pls}</ul>${tab}${LP.feedH(s)}`,foot:'',end})}
