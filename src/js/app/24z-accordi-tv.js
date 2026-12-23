/* ---- Armonie sullo schermo comune (?tv=CODICE): le isole di tutti ----
   Le stesse tessere del telefono, grandi: una plancia per giocatore (quella di turno illuminata), sopra il centro con i suoi vassoi; a destra
   posti, carte di chi gioca, animali in fila e cronaca. Solo grafica: legge lo stato. */
LP.reg=LP.reg||{};LP.reg.accordi={hide(){}};
function accordiTVH(){const s=G,nm=i=>esc(s.names[i]),o=s.over;document.documentElement.dataset.tv3='1';
 const sc=acLive(s),tot=i=>o?o.scores[i]:sc[i].tot;
 const state=o?(o.win==null?(s.n===1?'<b>'+o.scores[0]+' punti</b>':'Pareggio in testa'):'<b>'+nm(o.win)+'</b> vince la partita'):s.took==null?'<b>'+nm(s.cur)+'</b> sceglie tre dischi dal centro':'<b>'+nm(s.cur)+'</b> fa crescere il paesaggio';
 const pls=s.names.map((n,i)=>{const b=s.pl[i];return`<li class="${i===s.cur&&!o?'act':''}" style="--pc:${APC[i]}"><i class="tv3-dot"></i><span class="tv3-n">${esc(n)}</span><b class="tv3-vp">${tot(i)}<small>pt</small></b><span class="tv3-st"><span>Carte <b>${b.done.length}</b></span><span>Cubetti <b>${sc[i].cubes||0}</b></span><span>Vuote <b>${ACC.empty(s,i)}</b></span></span></li>`}).join('');
 const cur=s.pl[s.cur],hand=cur.hand.map(h=>acCardH(h.id,h.n,{})).join('');
 const disp=`<div class="tv3-lt">Animali</div><div class="ac-tvrow">${s.disp.map(id=>acCardH(id,0,{})).join('')}</div>`;
 const presi=!o&&s.hold.length?`<div class="ac-tvpresi">${s.hold.map(c=>`<svg viewBox="0 0 40 36" aria-label="${ACC.CN[c]}">${acDisc(c,20,15,19)}</svg>`).join('')}</div>`:'';
 const mid=`<div class="ac-tvmid cielo"><div class="ac-tvc">${acCentreH(s,false)}${presi}<div class="ac-tvdisp">${disp}</div></div><div class="ac-tvflat n${s.n}">${s.names.map((n,i)=>`<div class="ac-tvfb ${i===s.cur&&!o?'act':''}" style="--pc:${APC[i]}"><b>${esc(n)} · ${tot(i)} punti</b>${acBoardSVG(s,i,{W:520,fill:1,zmax:120})}</div>`).join('')}</div></div>`;
 let end='';if(o)end=LP.endH(o.win!=null||s.n===1,s.n===1?o.scores[0]+' punti · '+o.suns+' soli':o.win==null?'Pareggio!':'Vince '+nm(o.win)+'!','Il paesaggio è completo',`<ul>${s.names.map((n,i)=>`<li class="${o.winners.includes(i)?'w':''}"><span>${esc(n)}</span><b>${o.scores[i]}</b></li>`).join('')}</ul>`);
 return LP.shell({cls:'actv n'+s.n,logo:GN('accordi'),sub:'Lato '+s.side+' · '+ACC.SIDES[s.side]+' · sacchetto '+s.bag.length+(s.endTrig&&!o?' · ultimo giro':''),state,mid,
  right:`<ul class="tv3-pl">${pls}</ul>${hand?`<div class="tv3-lt">Carte di ${nm(s.cur)}</div><div class="ac-tvrow">${hand}</div>`:''}${LP.feedH(s)}`,foot:'',end})}
