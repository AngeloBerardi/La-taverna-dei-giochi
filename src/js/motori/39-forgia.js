/* LA FORGIA DEI DADI (2-4) – dadi a facce sostituibili, forgia di facce nuove, imprese sulle isole.
   Meccaniche ispirate a un gioco commerciale del 2017; nomi, facce, carte impresa, isole e testi sono nostri (docs/rules/forgia.md).
   Ognuno ha due dadi da 6 facce (chiaro e scuro). A ogni turno TUTTI tirano i propri dadi (due volte in due giocatori) e prendono le
   risorse uscite; chi è di turno usa i rinforzi e poi fa una azione: A offerta (compra facce tutte diverse e le forgia subito su un dado)
   oppure B impresa (paga sole/luna, sposta l'eroe all'approdo dell'isola, scaccia chi c'era e prende la carta). Con 2 sole una azione extra.
   Risorse: oro (max 12), sole (max 6), luna (max 6), gloria (punteggio). Il di più oltre il massimo si perde.
   Facce: stringhe che puntano a FACES (es. 'o3' = +3 oro). Stato JSON: hands[p] = carte impresa possedute (id). Tutto è pubblico. */
const FORG=(()=>{
let RND=Math.random;
const clone=o=>JSON.parse(JSON.stringify(o));
const RES=['o','s','l','g'],RN={o:'oro',s:'sole',l:'luna',g:'gloria'},CAP={o:12,s:6,l:6};
const L=(s,t)=>{s.log.push(t);if(s.log.length>90)s.log.shift()};const E=(s,o)=>s.ev.push(o);
/* ---------- facce: o oro, s sole, l luna, g gloria; x = moltiplica l'altro dado ---------- */
const FACES={o1:{o:1},o3:{o:3},s1:{s:1},l1:{l:1},g2:{g:2},o1g2:{o:1,g:2},o2l1:{o:2,l:1},s1l1:{s:1,l:1},s2:{s:2},l2:{l:2},g4:{g:4},x3:{x:3}};
const START=[['o1','o1','o1','o1','o1','s1'],['o1','o1','o1','o1','l1','g2']];   // dado chiaro, dado scuro
const DADI=['Dado chiaro','Dado scuro'];
/* i 10 templi della Forgia: [prezzo in oro, faccia] */
const POOLS=[[2,'o3'],[2,'l1'],[3,'s1'],[3,'o1g2'],[4,'o2l1'],[5,'s1l1'],[6,'s2'],[6,'l2'],[8,'g4'],[12,'x3']];
/* come nel tabellone vero: 0-2 in alto (si pagano soprattutto a luna), 3-5 in basso (a sole), due carte ciascuna; 6 la grande, a luna e sole (tre) */
const ISLES=['Scogliera della Bruma','Bosco dei Satiri','Scogli dell’Abisso','Lido del Sole','Fonti dell’Oracolo','Grotta dei Ciclopi','Altopiano dei Giganti'];
/* ---------- carte impresa: i isola, c costo {s,l}, pt gloria stampata, k tipo (i subito, r rinforzo, f finale), e effetto ---------- */
const FEATS=[
 {id:'corno',nm:'Corno di Bruma',i:0,c:{l:1},pt:2,k:'i',e:{gain:{o:3}}},
 {id:'sirena',nm:'Canto della Sirena',i:0,c:{l:2},pt:5,k:'r',e:{gain:{o:2}}},
 {id:'abisso',nm:'Occhio dell’Abisso',i:2,c:{l:5},pt:15,k:'i',e:{gain:{o:4}}},
 {id:'conchiglia',nm:'Conchiglia Rossa',i:3,c:{s:1},pt:2,k:'r',e:{gain:{o:2}}},
 {id:'fiamma',nm:'Fiamma del Faro',i:3,c:{s:2},pt:4,k:'r',e:{gain:{g:1}}},
 {id:'raggi',nm:'Corona di Raggi',i:4,c:{s:4},pt:12,k:'i',e:{gain:{o:3,l:1}}},
 {id:'gigante',nm:'Gigante Dormiente',i:6,c:{s:1,l:1},pt:6,k:'i',e:{gain:{o:4}}},
 {id:'colosso',nm:'Colosso di Bronzo',i:6,c:{s:2,l:2},pt:13,k:'i',e:{gain:{o:2}}},
 {id:'serpente',nm:'Serpente a Nove Teste',i:6,c:{s:3,l:3},pt:26,k:'i',e:{gain:{}}},
 {id:'banco',nm:'Banco del Satiro',i:1,c:{l:2},pt:4,k:'r',e:{pay:{o:2},gain:{s:1}}},
 {id:'oracolo',nm:'Oracolo delle Fonti',i:4,c:{s:2},pt:4,k:'r',e:{pay:{o:2},gain:{l:1}}},
 {id:'festa',nm:'Festa del Raccolto',i:1,c:{s:1,l:2},pt:8,k:'r',e:{pay:{o:3},gain:{g:3}}},
 {id:'maglio',nm:'Il Maglio',i:5,c:{s:3},pt:4,k:'f',e:{per:'forge',n:1}},
 {id:'incudine',nm:'Incudine dei Ciclopi',i:2,c:{l:3},pt:4,k:'f',e:{per:'cards',n:2}},
 {id:'forziere',nm:'Forziere dei Ciclopi',i:5,c:{s:2,l:1},pt:8,k:'r',e:{pay:{s:1},gain:{o:5}}}];
const FE={};FEATS.forEach(f=>{FE[f.id]=f});
/* ---------- testi ---------- */
const gainTxt=g=>{const a=RES.filter(k=>g&&g[k]).map(k=>'+'+g[k]+' '+RN[k]);return a.length?a.join(', '):'niente'};
const payTxt=g=>RES.filter(k=>g&&g[k]).map(k=>g[k]+' '+RN[k]).join(' e ');
const faceTxt=id=>{const F=FACES[id];return F.x?'Triplo: l’altro dado vale il triplo':gainTxt(F)};
const featTxt=f=>f.k==='i'?(Object.keys(f.e.gain).length?'Subito: '+gainTxt(f.e.gain):'Solo gloria')
 :f.k==='r'?'Rinforzo: '+(f.e.pay?'paga '+payTxt(f.e.pay)+' → ':'')+gainTxt(f.e.gain)
 :'Fine partita: '+f.e.n+(f.e.n>1?' punti':' punto')+(f.e.per==='forge'?' per ogni faccia forgiata':' per ogni carta impresa che hai');
const costTxt=c=>[(c.s?c.s+' sole':''),(c.l?c.l+' luna':'')].filter(Boolean).join(' e ');
/* ---------- risorse ---------- */
function give(s,p,g){const r=s.pl[p],got={},lost={};
 for(const k of RES){const v=g&&g[k]|0;if(!v)continue;const nv=CAP[k]==null?r[k]+v:Math.min(CAP[k],r[k]+v);got[k]=nv-r[k];if(v>nv-r[k])lost[k]=v-(nv-r[k]);r[k]=nv}
 return{got,lost}}
const canPay=(r,c)=>RES.every(k=>(c[k]|0)<=r[k]);
const take=(r,c)=>{for(const k of RES)r[k]-=c[k]|0};
/* le due facce di una benedizione: si sommano (l'ordine non conta, il tetto si applica alla fine); il Triplo moltiplica l'altra faccia, due Triplo si annullano */
function faceGain(a,b){const A=FACES[a],B=FACES[b],out={};const add=(F,m)=>{for(const k of RES)if(F[k])out[k]=(out[k]||0)+F[k]*m};
 if(A.x&&B.x)return out;if(A.x)add(B,A.x);else if(B.x)add(A,B.x);else{add(A,1);add(B,1)}return out}
/* benedizione divina: il giocatore tira i suoi due dadi */
function bless(s,p,why){const r=s.pl[p],d=[Math.floor(RND()*6),Math.floor(RND()*6)],f=[r.dice[0][d[0]],r.dice[1][d[1]]],res=give(s,p,faceGain(f[0],f[1])),rec={d,f,got:res.got,lost:res.lost};
 s.last[p].push(rec);E(s,{t:'roll',p,d,f,got:res.got,lost:res.lost,why:why||'turno'});return rec}
function blessAll(s){s.last=s.names.map(()=>[]);const times=s.n===2?2:1,parts=[];
 for(let p=0;p<s.n;p++){const acc={};for(let k=0;k<times;k++){const g=bless(s,p).got;for(const x in g)acc[x]=(acc[x]||0)+g[x]}parts.push(s.names[p]+' '+gainTxt(acc))}
 L(s,'Benedizione: '+parts.join(' · '))}
/* ---------- punteggio ---------- */
function score(s,p){const r=s.pl[p];let c=0,f=0;s.hands[p].forEach(id=>{const F=FE[id];c+=F.pt;if(F.k==='f')f+=F.e.n*(F.e.per==='forge'?r.forged:s.hands[p].length)});return{g:r.g,c,f,tot:r.g+c+f}}
const rounds=(n,o)=>{o=o||{};if(o.giri>0)return o.giri|0;const R=n===3?10:9;return o.x==='breve'?Math.ceil(R*.55):R};
const startGold=[3,2,1,0];
/* ---------- fine turno e fine partita ---------- */
function finish(s){const det=s.names.map((_,p)=>score(s,p)),sc=det.map(d=>d.tot),best=Math.max(...sc),ws=sc.map((v,i)=>v===best?i:-1).filter(i=>i>=0);
 s.over={scores:sc,det,win:ws.length===1?ws[0]:null,winners:ws};s.phase='summary';E(s,{t:'end'});L(s,'La gara è finita: '+(ws.length===1?s.names[ws[0]]+' vince con '+best+' punti':'pareggio a '+best+' punti'))}
function endTurn(s){s.cur=(s.cur+1)%s.n;if(s.cur===0){s.rd++;if(s.rd>s.R){finish(s);return}}
 s.acts=0;s.max=1;s.mode=null;s.off=[];s.used=[];blessAll(s);L(s,'Giro '+s.rd+': tocca a '+s.names[s.cur])}
/* ---------- verifiche per la vista ---------- */
const canFeat=(s,i,p)=>{p=p==null?s.cur:p;const st=s.stk[i];if(!st)return'Carta sconosciuta';if(st.left<=0)return'La pila è finita';const c=FE[st.id].c;if(!canPay(s.pl[p],{s:c.s,l:c.l}))return'Servono '+costTxt(c);return''};
const canBuy=(s,pi,p)=>{p=p==null?s.cur:p;const pool=s.pool[pi];if(!pool)return'Tempio sconosciuto';if(pool.n<=0)return'Questo tempio è vuoto';if(s.pl[p].o<pool.c)return'Servono '+pool.c+' oro';
 if(s.mode==='off'&&s.off.includes(pi))return'Facce tutte diverse nella stessa offerta';if(s.mode!=='off'&&s.acts>=s.max)return'Hai già fatto le azioni del turno';return''};
/* ---------- il motore ---------- */
return{FACES,POOLS,ISLES,FEATS,FE,CAP,RES,RN,START,DADI,gainTxt,payTxt,faceTxt,featTxt,costTxt,faceGain,score,rounds,canFeat,canBuy,canPay,
 newGame(n,names,opts){opts=opts||{};n=Math.max(2,Math.min(4,n|0));const R=rounds(n,opts),stock=n===2?2:4;
  const s={g:'forgia',n,names:names.slice(0,n),hands:Array.from({length:n},()=>[]),cur:0,rd:1,R,log:[],ev:[],evn:0,over:null,
   pl:names.slice(0,n).map((_,i)=>({o:startGold[i],s:0,l:0,g:0,dice:START.map(d=>d.slice()),bin:[],isle:-1,forged:0})),
   pool:POOLS.map(([c,f])=>({c,f,n:stock})),stk:FEATS.map(f=>({id:f.id,left:n})),acts:0,max:1,mode:null,off:[],used:[],last:[],opts:{x:opts.x||'',giri:opts.giri||0}};
  L(s,'La gara dura '+R+' giri: forgiate i dadi e compite le imprese');blessAll(s);L(s,'Giro 1: tocca a '+s.names[0]);return s},
 act(st,a){if(st.over)return{err:'Partita finita'};const s=clone(st);s.ev=[];const p=s.cur,r=s.pl[p],nm=s.names[p];const ok=()=>{s.evn=(s.evn||0)+1;return{s}};
  if(a.t==='rin'){if(s.acts)return{err:'I rinforzi si usano prima dell’azione'};const i=a.i,id=Number.isInteger(i)?s.hands[p][i]:null;if(!id)return{err:'Scegli una carta'};const F=FE[id];
   if(F.k!=='r')return{err:'Questa carta non è un rinforzo'};if(s.used.includes(i))return{err:'L’hai già usata in questo turno'};
   if(F.e.pay&&!canPay(r,F.e.pay))return{err:'Per usarla servono '+payTxt(F.e.pay)};
   if(F.e.pay)take(r,F.e.pay);const res=give(s,p,F.e.gain);s.used.push(i);E(s,{t:'rin',p,id,got:res.got});
   L(s,nm+' usa '+F.nm+(F.e.pay?' (paga '+payTxt(F.e.pay)+')':'')+': '+gainTxt(res.got));return ok()}
  if(a.t==='forge'){const pi=a.p,pool=Number.isInteger(pi)?s.pool[pi]:null;if(!pool)return{err:'Scegli un tempio'};const d=a.d,f=a.f;if(!(Number.isInteger(d)&&Number.isInteger(f)&&d>=0&&d<2&&f>=0&&f<6))return{err:'Scegli la faccia da sostituire'};
   const why=canBuy(s,pi,p);if(why)return{err:why};
   if(s.mode!=='off'){s.acts++;s.mode='off';s.off=[]}
   r.o-=pool.c;const old=r.dice[d][f];r.dice[d][f]=pool.f;r.bin.push(old);pool.n--;r.forged++;s.off.push(pi);
   E(s,{t:'forge',p,pool:pi,d,f,old,face:pool.f,c:pool.c});L(s,nm+' forgia '+faceTxt(pool.f)+' sul '+DADI[d].toLowerCase()+' ('+pool.c+' oro)');return ok()}
  if(a.t==='feat'){const i=a.i,why=Number.isInteger(i)?canFeat(s,i,p):'Scegli una carta impresa';if(why)return{err:why};if(s.acts>=s.max)return{err:'Hai già fatto le azioni del turno'};
   const st2=s.stk[i],F=FE[st2.id];s.acts++;s.mode='feat';s.off=[];take(r,{s:F.c.s,l:F.c.l});st2.left--;s.hands[p].push(F.id);
   let oust=null;for(let q=0;q<s.n;q++)if(q!==p&&s.pl[q].isle===F.i){oust=q;s.pl[q].isle=-1}r.isle=F.i;
   E(s,{t:'feat',p,id:F.id,isle:F.i,oust});L(s,nm+' compie l’impresa «'+F.nm+'» ('+ISLES[F.i]+')');
   if(F.k==='i'){const res=give(s,p,F.e.gain);if(Object.keys(res.got).length)L(s,nm+' prende '+gainTxt(res.got))}
   if(oust!=null){L(s,s.names[oust]+' è scacciato dall’approdo e riceve una benedizione');if(!s.last[oust])s.last[oust]=[];const rec=bless(s,oust,'scacciato');L(s,s.names[oust]+' tira: '+gainTxt(rec.got))}
   return ok()}
  if(a.t==='extra'){if(s.max>1)return{err:'L’azione extra l’hai già usata'};if(s.acts<1)return{err:'Prima fai la tua azione'};if(r.s<2)return{err:'Servono 2 sole'};
   r.s-=2;s.max=2;s.mode=null;s.off=[];E(s,{t:'extra',p});L(s,nm+' paga 2 sole per un’azione extra');return ok()}
  if(a.t==='end'){E(s,{t:'end-turn',p});endTurn(s);return ok()}
  return{err:'Azione sconosciuta'}},
 setRnd:f=>{RND=f}};
})();
if(typeof module!=='undefined')module.exports=FORG;
