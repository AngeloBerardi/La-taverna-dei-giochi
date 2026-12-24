/* ================= ULTIMA ================= */
const UCOL={R:'#d8342c',Y:'#f2b81c',G:'#2f9e44',B:'#2468c9',W:'#17171d'};
/* simboli stampati: salta, inverti e girandola del jolly (tratto pieno, il colore lo dà la carta) */
const USVG={S:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="3.6"/><path d="M6.4 17.6 17.6 6.4" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/></svg>',
 V:'<svg viewBox="0 0 24 24"><g transform="rotate(35 12 12)" fill="currentColor"><path d="M8 2.5 13.5 10H10v11.5H6V10H2.5z"/><path d="M16 21.5 10.5 14H14V2.5h4V14h3.5z"/></g></svg>',
 W:'<svg viewBox="0 0 24 24" stroke="#fff" stroke-width="1.4"><path d="M12 12V3A9 9 0 0 1 21 12z" fill="#d8342c"/><path d="M12 12h9a9 9 0 0 1-9 9z" fill="#2468c9"/><path d="M12 12v9a9 9 0 0 1-9-9z" fill="#2f9e44"/><path d="M12 12H3a9 9 0 0 1 9-9z" fill="#f2b81c"/></svg>'};
const USYM=(c,small)=>{const v=c[1];if(c==='WW')return small?USVG.W:'';if(c==='WF')return'+4';if(v==='S'||v==='V')return USVG[v];if(v==='D')return'+2';return v==='6'||v==='9'?`<span class="ul">${v}</span>`:v};
const UORD='R Y G B W'.split(' ');
/* carta stampata: bordo bianco, riquadro a colori, ovale inclinato, numero con ombra nera; i jolly hanno l'ovale a quattro colori */
const ucardH=(c,o={})=>{const w=c[0]==='W',lab=w?(c==='WF'?'Jolly più quattro':'Jolly cambia colore'):UNO.CN[c[0]]+' '+({S:'Salta',V:'Inverti',D:'più due'}[c[1]]||c[1]);
 return`<div class="uc ${w?'wild':''} k${c[1]} ${o.cls||''}" style="--uc:${UCOL[c[0]]};${o.style||''}" ${(o.attrs||'').includes('aria-label')?'':`aria-label="${lab}"`} ${o.attrs||''}><i class="ov"></i><em>${USYM(c,1)}</em><b>${USYM(c)}</b><em class="r">${USYM(c,1)}</em></div>`};
const ubackH=cls=>`<div class="uc back ${cls||''}"><i class="ov"></i></div>`;
const UVAL='0123456789SVDWF';
const uSort=h=>h.slice().sort((a,b)=>UORD.indexOf(a[0])-UORD.indexOf(b[0])||UVAL.indexOf(a[1])-UVAL.indexOf(b[1]));
/* il verso del giro: una corsia di frecce attorno alle pile, del colore in gioco, che scorrono nel senso in cui si gioca */
const ugiroH=dir=>`<div class="ugiro${dir===1?'':' inv'}" aria-hidden="true">${Array.from({length:22},(_,k)=>{const a=k/22*2*Math.PI;return`<i style="left:${(50+47*Math.sin(a)).toFixed(1)}%;top:${(50-46*Math.cos(a)).toFixed(1)}%;--a:${Math.round(k/22*360+(dir===1?0:180))}deg;--k:${dir===1?k:22-k}"></i>`}).join('')}</div>`;
/* mazzo con lo spessore, scarti ammucchiati storti (le ultime quattro carte giocate), verso e colore */
function unoTavoloH(s,o){const n=s.discard.length,arrivo=s.pend||(s.phase==='challenge'?4:0),sotto=s.discard.slice(-4),w=s.discard[n-1][0]==='W';
 return`<div class="utab c${s.color}" style="--uc:${UCOL[s.color]}">${ugiroH(s.dir)}<div class="upile"${o.pesca?' data-a="udraw" role="button" tabindex="0" aria-label="Pesca"':''}><div class="ustk${o.pesca?' can':''}" style="--h:${(s.deck.length*.0036+.02).toFixed(3)}"><i class="mz3-c"></i>${ubackH()}</div><span>${s.deck.length}</span></div>`
  +`<div class="uturn">${sotto.map((c,i)=>{const k=n-sotto.length+i,ult=k===n-1;return`<div class="upos${ult?'':' giu'}" style="--rz:${Mz.storta('u'+k+c,ult?7:16)}deg">${ucardH(c,{cls:ult?'big':'',attrs:`data-mc="d${k}"`})}</div>`}).join('')}<span class="ucn${w?' scelto':''}">${UNO.CN[s.color]}</span></div>${arrivo&&!s.over?`<div class="uarr2"><b>+${arrivo}</b> per ${esc(s.names[s.cur])}</div>`:''}</div>`}
/* il panno coi posti attorno; tv: nessuno in basso */
const unoPannoH=(s,io,o={})=>`<div class="quadro gtavolo upan tavolo3 g${s.n}">${GIRO.html(s,{io,posto:i=>GIRO.posto(s,i,{nota:unoNota(s,i),corpo:GIRO.dorsi(s.hands[i].length),tgt:o.swap&&i!==s.cur?['uswap',i]:null,cls:o.tv?'tvk-seat':''}),centro:unoTavoloH(s,o)})}${oggettoH('bibita')}${oggettoH('ciotola')}</div>`;
/* un avversario al tavolo: dorsi, conto e avvisi */
const unoNota=(s,i)=>s.miss===i?'<span class="uav">senza ULTIMA</span>':s.hands[i].length===1?'<span class="uav ok">ULTIMA!</span>':'';
function unoH(){const s=Mz.s(),v=viewer(),cover=needCover(),mine=myTurn()&&!cover&&!s.over,ph=s.phase;
 const key=s.gid+':'+s.evn,fresh=ui.uk!==key;if(fresh){ui.uk=key;ui.ucs=null;ui.udbl=null;ui.uuno=false}
 const fatti=[`Colore <i class="ucd" style="background:${UCOL[s.color]}"></i> <b>${UNO.CN[s.color]}</b>`,`giro <b>${s.dir===1?'orario':'antiorario'}</b>`,`mazzo <b>${s.deck.length}</b>`];
 if(s.edi==='stack')fatti.push('<span class="h2-mod">accumulo</span>');if(s.sw)fatti.push('<span class="h2-mod">Sette-Zero</span>');
 const h=v>=0?s.hands[v]:[],swap=mine&&ph==='swap';let scheda='',cosa='';const az=[];
 /* chi ha giocato la penultima carta senza dire ULTIMA può dirlo anche dopo, finché il prossimo non muove */
 const late=!mine&&!s.over&&s.miss!=null&&isMine(s.miss)&&!multiLocal();
 if(late){cosa='Hai una carta sola: dillo prima che il prossimo muova!';az.push(`<button class="uult" data-a="ulate" data-tasto="u">ULTIMA!${GIRO.tasto('U')}</button>`)}
 if(mine){
  const denuncia=s.miss!=null&&s.miss!==s.cur?`<button class="uult den" data-a="ucatch">${ic('megafono',20)}Denuncia ${esc(s.names[s.miss])}: pesca 2</button>`:'';
  if(swap){cosa='Hai giocato un 7: con chi scambi la mano?';
   scheda=`<div class="gsc"><div>${GIRO.ordine(s,s.cur).map((i,k)=>`<button class="b" data-a="uswap" data-v="${i}" data-k="${(k+1)%10}">${ic('scambio',16)} ${esc(s.names[i])} · ${s.hands[i].length}</button>`).join('')}</div></div>`}
  else if(ph==='challenge'){cosa=`${esc(s.names[s.w4.by])} ti ha dato un +4${infoH('Se chi l’ha giocato aveva in mano una carta del colore di prima, con la sfida pesca lui 4 carte. Altrimenti ne peschi 6 tu.')}`;
   az.push(denuncia,`<button class="b play" data-a="uacc" data-tasto="p">Pesca 4${GIRO.tasto('P')}</button><button class="b" data-a="uchal">${ic('bilancia',16)} Sfida: 4 a lui o 6 a te</button>`)}
  else{const gio=UNO.canPlay(s,v).filter(c=>ph!=='pass'||c===s.drawn);
   /* si può restare con una carta sola: dopo la pesca (1+1-1), con una carta normale (2-1) o con una doppia (3-2) */
   const dbl=ph!=='pass'&&h.length===3&&h.some(c=>UNO.maxN(s,v,c)>=2),serve=(h.length===2&&gio.length>0)||dbl;
   const grido=serve?`<button class="uult${ui.uuno?' on':''}" data-a="uuno" data-tasto="u" aria-pressed="${!!ui.uuno}">${ui.uuno?ic('spunta',20)+'ULTIMA!':'Di’ ULTIMA'}${GIRO.tasto('U')}</button>`:'';
   cosa=s.pend?`Rispondi con un ${s.pendK==='D'?'+2':'+4'} o pesca ${s.pend} carte`:ph==='pass'?'Hai pescato: gioca quella carta o passa':gio.length?'Gioca una carta illuminata':'Niente da giocare: pesca';
   if(serve&&!ui.uuno)cosa='Prima di giocare di’ ULTIMA!';
   if(ui.ucs){cosa='Che colore scegli?';scheda=`<div class="ucolors">${UNO.COLORS.map((c,k)=>`<button class="ucb c${c}" style="--uc:${UCOL[c]}" data-a="ucolor" data-v="${c}" data-k="${k+1}">${UNO.CN[c]}</button>`).join('')}</div>`;az.push(grido,'<button class="b" data-annulla data-a="ucx">Annulla</button>')}
   else if(ui.udbl){const mx=UNO.maxN(s,v,ui.udbl);cosa=`Hai ${mx} carte uguali: quante ne giochi?`;
    az.push(grido,'<button class="b" data-annulla data-a="udx">Annulla</button>',...Array.from({length:mx},(_,k)=>`<button class="b${k===mx-1?' play':''}" data-a="uplay" data-v="${k+1}" data-k="${k+1}">${k?(k+1)+' insieme':'Solo 1'}</button>`))}
   else az.push(denuncia,grido,ph==='pass'?`<button class="b" data-a="upass" data-tasto="p">Passa${GIRO.tasto('P')}</button>`:`<button class="b${gio.length?'':' play'}" data-a="udraw" data-tasto="p">Pesca${s.pend?' '+s.pend:''}${GIRO.tasto('P')}</button>`)}}
 const posti=HUD.posti(s,i=>({punti:s.hands[i].length,sotto:unoNota(s,i)||(s.hands[i].length===1?'carta':'carte'),trn:s.hands[i].length===1,tgt:swap&&i!==s.cur,tocco:swap&&i!==s.cur?['uswap',i]:null}));
 const tavolo=unoPannoH(s,v,{pesca:mine&&ph==='play'&&!ui.ucs&&!ui.udbl,swap});
 let mano='';const P=GIRO.passa(s);
 if(v>=0&&!cover){const per=GIRO.pc()?13:8,q=h.length>2*per?Math.ceil(h.length/3):per,l=uSort(h).map(c=>{const can=mine&&(ph==='play'||ph==='pass')&&UNO.playable(s,c)&&(ph!=='pass'||c===s.drawn);
   return ucardH(c,{cls:(can?'can ':mine?'dim ':'')+(ui.ucs===c||ui.udbl===c?'sel':''),attrs:`data-a="ucard" data-v="${c}" role="button" tabindex="0"`})});
  /* file piene da sinistra: fino a 8 per fila sul telefono, così di ogni carta si legge il valore grande */
  const file=h.length>2*per?[l.slice(0,q),l.slice(q,2*q),l.slice(2*q)]:h.length>per?[l.slice(0,Math.ceil(l.length/2)),l.slice(Math.ceil(l.length/2))]:[l];
  mano=`<div class="uhand gmano r${file.length}" style="--q:${file[0].length}">${file.map(r=>`<div class="fanrow">${r.join('')}</div>`).join('')}</div>`}
 const fine=GIRO.fine(s,s.over?`Vince ${esc(s.names[s.over.win])}!`:'','',s.over?s.names.map((n,i)=>[n,s.over.scores[i],i===s.over.win?'punti presi':'punti in mano',i===s.over.win]):null);
 return HUD.html({titolo:GN('uno'),fatti,posti,tavolo,scheda:cover?'':scheda,stato:cover?P.stato:HUD.stato(s,'',mine||late?cosa:null),azioni:cover?P.azioni:az.join(''),mano,fine})}
function unoClick(a,v){const s=G;
 if(a==='ulate')return dispatch({t:'uno'});
 if(!myTurn())return;
 if(a==='uswap')return dispatch({t:'swap',to:+v});
 if(a==='ucard'){if(s.phase==='challenge'||s.phase==='swap')return;const c=v;if(!UNO.playable(s,c)||(s.phase==='pass'&&c!==s.drawn)){ui.err=s.pend?'Devi rispondere con '+(s.pendK==='D'?'un +2':'un +4')+' o pescare':'Questa carta non si può giocare adesso';Snd.play('err');return render()}ui.err='';
  if(c[0]==='W'){if(s.hands[s.cur].length===1)return dispatch({t:'play',c,uno:false});ui.ucs=c;return render()}
  if(UNO.maxN(s,s.cur,c)>=2){ui.udbl=c;Snd.play('sel');return render()}
  return dispatch({t:'play',c,uno:ui.uuno})}
 if(a==='uplay'){const c=ui.udbl;ui.udbl=null;return dispatch({t:'play',c,n:+v,uno:ui.uuno})}
 if(a==='udx'){ui.udbl=null;return render()}
 if(a==='ucatch')return dispatch({t:'catch'});
 if(a==='ucolor'){const c=ui.ucs;ui.ucs=null;return dispatch({t:'play',c,color:v,uno:ui.uuno})}
 if(a==='ucx'){ui.ucs=null;return render()}
 if(a==='uuno'){ui.uuno=!ui.uuno;return render()}
 if(a==='udraw')return dispatch({t:'draw'});
 if(a==='upass')return dispatch({t:'pass'});
 if(a==='uacc')return dispatch({t:'accept'});
 if(a==='uchal')return dispatch({t:'challenge'})}
/* la carta giocata parte dalla mia mano o dal ventaglio di chi gioca e cade sugli scarti; quelle pescate escono dal mazzo una alla volta */
CARTE3.uno={passo:()=>85,retro:(k,ev)=>k[0]!=='d'||!ev.some(e=>e.t==='play'&&isMine(e.p)),
 da:(k,e,ev)=>k[0]==='d'?ev.some(x=>x.t==='play')&&+k.slice(1)>=Mz.scarti?Mz.uscita:null:ev.some(x=>x.t==='draw')&&!ev.some(x=>x.t==='swap'||x.t==='rotate')?'.upile .uc':null,
 apri:s=>Mz.lungo(async()=>{await Mz.mescola('.upile .uc');await Mz.distribuisci({n:7,da:'.upile .uc',mia:viewer(),posti:GIRO.el,vela:'.gdor i',max:s.n>5?2:4})})};
const UNFX={async pre(prev,ns){const pl=ns.ev.find(e=>e.t==='play');Mz.scarti=pl?ns.discard.length-pl.n:1e9;Mz.uscita=null;if(pl){const m=viewer()===pl.p&&[...document.querySelectorAll('.uhand .uc')].find(e=>e.dataset.v===pl.c);Mz.uscita=Mz.dove(m||GIRO.el(pl.p));if(Mz.uscita&&!m)Mz.uscita.w=Math.min(Mz.uscita.w,44);Snd.play('whoosh')}Mz.ev=ns.ev;return{}},
 async run(prev,ns){const pl=ns.ev.find(e=>e.t==='play'),b=ubackH(),dorsi=(da,a,n,passo=85)=>Promise.all(Array.from({length:Math.min(6,n)},(_,i)=>{const D=Mz.dove(da),A=Mz.dove(a);return D&&A?Mz.vola({n:b,da:{...D,w:Math.min(D.w,64)},a:{...A,w:34},att:i*passo,rz:i*5-10}):0}));await Mz.segui();
 /* il jolly tinge il tavolo del colore scelto */
 if(pl&&pl.c[0]==='W'&&Mz.vivo()&&!ns.over){const c=ctr('.uturn .big');add(null,'uonda',c.x,c.y,900).style.setProperty('--uc',UCOL[ns.color]);Snd.play('redeem');await Mz.att(260)}
 for(const e of ns.ev){
  if(e.t==='play'){const k=ns.pend||(ns.phase==='challenge'?4:0);if(k){GIRO.scritta(ns.cur,'+'+k);Mz.batti('.uarr2')}await Mz.att(60)}
  else if(e.t==='draw'){Snd.play('draw');if(e.n>1)GIRO.scritta(e.p,'+'+e.n);if(e.p!==viewer())await dorsi('.upile .uc',GIRO.el(e.p),e.n);else await Mz.att(60)}
  else if(e.t==='skip'){Snd.play('whoosh');GIRO.scritta(e.p,'salta','gry');bump(GIRO.el(e.p),'usalta',600);await Mz.att(260)}
  else if(e.t==='reverse'){Snd.play('whoosh');bump('.ugiro','gira',700);await Mz.att(320)}
  else if(e.t==='uno'){Snd.play('redeem');GIRO.scritta(e.p,'ULTIMA!','gold');await Mz.att(300)}
  else if(e.t==='challenge'||e.t==='catch'){Snd.play('atk');GIRO.scritta(e.q,e.t==='catch'?'denunciato':'sfidato','gry');await Mz.att(300)}
  else if(e.t==='swap'){Snd.play('shuffle');await Promise.all([dorsi(GIRO.el(e.p),GIRO.el(e.q),4,40),dorsi(GIRO.el(e.q),GIRO.el(e.p),4,40)])}
  else if(e.t==='rotate'){Snd.play('shuffle');await Promise.all(ns.names.map((_,i)=>dorsi(GIRO.el(i),GIRO.el((i+ns.dir+ns.n)%ns.n),3,40)))}
  else if(e.t==='reshuffle')await Mz.mescola('.upile .uc')}
  endFx(ns)}};
