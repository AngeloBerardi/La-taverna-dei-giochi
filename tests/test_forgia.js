// La Forgia dei Dadi: benedizione e tetti, Triplo, forgiatura (facce diverse, scorte), azione extra, rinforzi, imprese con approdo e
// scacciati, punteggio a mano, giri 9/10/9, conservazione di facce e carte, errori, bot che forgia bene contro un bot casuale.
const F=require('../src/js/motori/39-forgia.js'),carica=require('./carica.js'),assert=require('assert');
const R=carica.rng(2024);F.setRnd(R);
const nuova=(n,o)=>F.newGame(n,['Ada','Bea','Carlo','Dino'].slice(0,n),o);
const ok=(s,a)=>{const r=F.act(s,a);assert(!r.err,JSON.stringify(a)+' → '+r.err);return r.s};
const no=(s,a,msg)=>{const r=F.act(s,a);assert(r.err,msg||('doveva fallire '+JSON.stringify(a)));return r.err};
// --- facce e benedizione ---
assert.deepStrictEqual(F.faceGain('o1','s1'),{o:1,s:1},'due facce si sommano');
assert.deepStrictEqual(F.faceGain('x3','o3'),{o:9},'Triplo: l’altra faccia ×3');
assert.deepStrictEqual(F.faceGain('g2','x3'),{g:6},'Triplo anche sulla gloria');
assert.deepStrictEqual(F.faceGain('x3','x3'),{},'due Triplo si annullano');
assert.deepStrictEqual(F.START[0].filter(f=>f==='o1').length+F.START[1].filter(f=>f==='o1').length,9,'9 facce da 1 oro all’inizio');
// --- preparazione: giri, scorte, oro, benedizione ---
for(const[n,giri,scorta]of[[2,9,2],[3,10,4],[4,9,4]]){const s=nuova(n);
 assert.strictEqual(s.R,giri,'giri con '+n);assert(s.pool.every(x=>x.n===scorta),'scorta dei templi con '+n);assert(s.stk.every(x=>x.left===n),'carte per pila con '+n);
 assert.strictEqual(s.pool.length,10);assert.strictEqual(s.stk.length,15);
 assert.deepStrictEqual(s.pl.map(r=>r.o>=[3,2,1,0][0]-3).every(Boolean),true);
 s.last.forEach(l=>assert.strictEqual(l.length,n===2?2:1,'tiri di benedizione con '+n+' giocatori'));
 assert.strictEqual(s.hands.length,n);assert(s.log.length>0);}
{const s=nuova(2,{giri:3});assert.strictEqual(s.R,3,'giri a scelta');assert.strictEqual(nuova(3,{x:'breve'}).R,6);assert.strictEqual(nuova(2,{x:'breve'}).R,5);}
{F.setRnd(()=>0);const s=nuova(4);F.setRnd(R); // con il tiro a 0 escono le prime facce: +1 oro e +1 oro
 assert.deepStrictEqual(s.pl.map(r=>r.o),[5,4,3,2],'oro iniziale 3/2/1/0 più il primo tiro');}
// --- tetti: il di più si perde ---
{let s=nuova(3);s.pl[1].dice=[Array(6).fill('o3'),Array(6).fill('o3')];s.pl[1].o=10;s.pl[1].s=6;s.pl[1].dice[0][0]='s1';
 F.setRnd(()=>0);s=ok(s,{t:'end'});F.setRnd(R);assert.strictEqual(s.pl[1].o,12,'oro al massimo 12');assert.strictEqual(s.pl[1].s,6,'sole al massimo 6');
 const ev=s.ev.find(e=>e.t==='roll'&&e.p===1);assert(ev.lost.o>0&&ev.lost.s>0,'si registra il perso');}
// --- forgiatura ---
{let s=nuova(2);s.pl[0].o=5;s.pl[0].s=0;const old=s.pl[0].dice[0][2];
 s=ok(s,{t:'forge',p:0,d:0,f:2});const r=s.pl[0];assert.strictEqual(r.o,3,'costa 2 oro');assert.strictEqual(r.dice[0][2],'o3');assert.strictEqual(r.bin[0],old,'la faccia tolta va nello scarto');
 assert.strictEqual(s.pool[0].n,1,'scorta scesa');assert.strictEqual(s.acts,1);assert.strictEqual(r.forged,1);
 no(s,{t:'forge',p:0,d:1,f:0},'stessa faccia due volte nella stessa offerta');
 s=ok(s,{t:'forge',p:1,d:1,f:0});assert.strictEqual(s.acts,1,'la stessa offerta è una sola azione');assert.strictEqual(s.pl[0].o,1);
 no(s,{t:'forge',p:2,d:1,f:1},'oro insufficiente');
 no(s,{t:'extra'},'senza sole non c’è azione extra');
 no(s,{t:'rin',i:0},'i rinforzi vanno prima dell’azione');
 s.pl[0].s=2;s=ok(s,{t:'extra'});assert.strictEqual(s.pl[0].s,0,'paga 2 sole');assert.strictEqual(s.max,2);
 s.pl[0].o=9;s=ok(s,{t:'forge',p:0,d:1,f:1});assert.strictEqual(s.acts,2,'seconda azione: nuova offerta, la stessa faccia si può ricomprare');
 assert.strictEqual(s.pool[0].n,0);no(s,{t:'forge',p:0,d:1,f:2},'tempio vuoto o facce uguali');
 s.pl[0].o=12;s.pl[0].l=1;no(s,{t:'feat',i:0},'terza azione');s=ok(s,{t:'forge',p:3,d:0,f:0});assert.strictEqual(s.acts,2,'altre facce nella stessa offerta restano una sola azione');no(s,{t:'extra'},'una sola azione extra');
 no(s,{t:'forge',p:9,d:0,f:0},'tempio inesistente');no(s,{t:'forge',p:3,d:2,f:0},'dado inesistente');no(s,{t:'forge',p:3,d:0,f:6},'faccia inesistente');}
{let s=nuova(2);no(s,{t:'extra'},'extra prima di ogni azione');s.pl[0].o=12;s.pool[9].n=1;s=ok(s,{t:'forge',p:9,d:0,f:0});assert.strictEqual(s.pl[0].o,0,'Triplo costa 12');}
// --- rinforzi ---
{let s=nuova(3);s.hands[0]=['sirena','sirena','corno','banco'];s.pl[0].o=0;
 s=ok(s,{t:'rin',i:0});assert.strictEqual(s.pl[0].o,2);no(s,{t:'rin',i:0},'già usata');s=ok(s,{t:'rin',i:1});assert.strictEqual(s.pl[0].o,4,'due copie, due usi');
 no(s,{t:'rin',i:2},'una carta «subito» non è un rinforzo');
 s.pl[0].o=1;no(s,{t:'rin',i:3},'senza oro per pagare');s.pl[0].o=2;s.pl[0].s=0;s=ok(s,{t:'rin',i:3});assert.strictEqual(s.pl[0].o,0);assert.strictEqual(s.pl[0].s,1,'banco: 2 oro → 1 sole');
 no(s,{t:'rin',i:9},'carta inesistente');
 s.used=[];s.pl[0].s=6;s.hands[0]=['forziere'];s.pl[0].o=11;s=ok(s,{t:'rin',i:0});assert.strictEqual(s.pl[0].s,5,'forziere: paga 1 sole');assert.strictEqual(s.pl[0].o,12,'oro oltre il massimo perso');
 s.hands[0]=['sirena'];s.used=[];s=ok(s,{t:'end'});assert.deepStrictEqual(s.used,[],'a fine turno i rinforzi tornano disponibili');}
// --- imprese: costo, approdo, scacciati ---
{let s=nuova(3);s.pl[0].l=0;no(s,{t:'feat',i:0},'servono luna');s.pl[0].l=1;const o0=s.pl[0].o;
 s=ok(s,{t:'feat',i:0});const r=s.pl[0];assert.strictEqual(r.l,0);assert.strictEqual(r.o,o0+3,'corno: +3 oro');assert.deepStrictEqual(s.hands[0],['corno']);assert.strictEqual(r.isle,0,'eroe sull’approdo');
 assert.strictEqual(s.stk[0].left,2,'pila scesa');assert.strictEqual(s.acts,1);no(s,{t:'feat',i:0},'seconda azione senza extra');
 s.pl[0].s=2;s=ok(s,{t:'extra'});s.pl[0].l=1;s.stk[0].left=0;no(s,{t:'feat',i:0},'pila finita');s.stk[0].left=1;
 s.pl[1].isle=0;const n1=s.last[1].length;s=ok(s,{t:'feat',i:0});assert.strictEqual(s.pl[1].isle,-1,'scacciato dall’approdo');assert.strictEqual(s.pl[0].isle,0);
 assert.strictEqual(s.last[1].length,n1+1,'lo scacciato riceve una benedizione');assert(s.ev.some(e=>e.t==='roll'&&e.p===1&&e.why==='scacciato'));
 assert(s.ev.some(e=>e.t==='feat'&&e.oust===1));assert.strictEqual(s.hands[0].length,2,'due carte uguali si possono avere');}
{let s=nuova(2);s.pl[0].s=3;s.pl[0].l=3;s=ok(s,{t:'feat',i:8});assert.strictEqual(s.pl[0].s+s.pl[0].l,0,'serpente: 3 sole e 3 luna');
 let t=nuova(2);t.pl[0].s=5;t.pl[0].l=0;no(t,{t:'feat',i:3+0*1+8},'costi insufficienti');no(t,{t:'feat',i:99},'carta inesistente');}
// --- punteggio a mano ---
{const s=nuova(2);s.pl[0].g=10;s.pl[0].forged=5;s.hands[0]=['corno','serpente','maglio','incudine'];
 // corno 2 + serpente 26 + maglio 4 + incudine 4 = 36; maglio: 1×5 forgiate; incudine: 2×4 carte
 assert.deepStrictEqual(F.score(s,0),{g:10,c:36,f:13,tot:59},'punteggio: gloria + carte + finali');
 s.pl[1].g=59;s.hands[1]=[];}
// --- fine partita: giri esatti e pareggio ---
{for(const n of[2,3,4]){let s=nuova(n),turni=0;while(!s.over){s=ok(s,{t:'end'});turni++}
 assert.strictEqual(turni,n*s.R,'turni totali con '+n+' giocatori');assert(s.over.scores.length===n);assert(s.over.winners.length>=1);no(s,{t:'end'},'partita finita');}
 let s=nuova(2,{giri:1});s=ok(s,{t:'end'});s=ok(s,{t:'end'});assert(s.over,'un giro e basta');assert(s.over.win==null||Number.isInteger(s.over.win));
 const t=nuova(2,{giri:1});t.pl[0].g=5;t.pl[1].g=5;t.pl[0].dice=[Array(6).fill('o1'),Array(6).fill('o1')];t.pl[1].dice=t.pl[0].dice;t.cur=1;t.rd=1;
 const u=ok(t,{t:'end'});assert.deepStrictEqual(u.over.winners,[0,1],'pareggio condiviso');assert.strictEqual(u.over.win,null);}
// --- errori generici ---
{const s=nuova(3);no(s,{t:'zzz'},'azione sconosciuta');no(s,{},'azione vuota');no(s,{t:'feat'},'carta mancante');no(s,{t:'forge'},'forgia senza scelte');}
console.log('casi a mano: ok');
// ---------------- bot ----------------
const W={o:1,s:2.2,l:2.2,g:1.4},val=g=>F.RES.reduce((a,k)=>a+(g[k]||0)*W[k],0);
const fval=id=>F.FACES[id].x?0:val(F.FACES[id]);
const davg=(r,d)=>r.dice[d].reduce((a,id)=>a+fval(id),0)/6;
const slotV=(r,d,i)=>F.FACES[r.dice[d][i]].x?2*davg(r,1-d):fval(r.dice[d][i]);
const newV=(r,d,id)=>F.FACES[id].x?2*davg(r,1-d):fval(id);
const mancano=s=>(s.R-s.rd+1)*s.n*(s.n===2?2:1);
function bestForge(s){const p=s.cur,r=s.pl[p],T=mancano(s);let b=null;
 s.pool.forEach((pl,pi)=>{if(F.canBuy(s,pi,p))return;for(let d=0;d<2;d++)for(let i=0;i<6;i++){const sc=T/6*(newV(r,d,pl.f)-slotV(r,d,i))-pl.c*.7;if(sc>0&&(!b||sc>b.sc))b={sc,a:{t:'forge',p:pi,d,f:i}}}});return b}
function featV(s,i){const p=s.cur,f=F.FE[s.stk[i].id],r=s.pl[p],uso=Math.max(0,s.R-s.rd);let v=f.pt-(f.c.s|0)*.6-(f.c.l|0)*.6;
 if(f.k==='i')v+=val(f.e.gain);else if(f.k==='r')v+=uso*(val(f.e.gain)-(f.e.pay?val(f.e.pay):0))*.8;
 else v+=f.e.n*(f.e.per==='forge'?r.forged+uso:s.hands[p].length+3);return v}
function bestFeat(s){let b=null;for(let i=0;i<s.stk.length;i++){if(F.canFeat(s,i))continue;const v=featV(s,i);if(!b||v>b.sc)b={sc:v,a:{t:'feat',i}}}return b}
function smart(s){const p=s.cur;
 s.hands[p].forEach((id,i)=>{const f=F.FE[id];if(f.k!=='r'||s.used.includes(i)||s.acts)return;
  if(f.e.pay&&(!F.canPay(s.pl[p],f.e.pay)||val(f.e.gain)<=val(f.e.pay)))return;s=ok(s,{t:'rin',i})});
 for(let k=0;k<2;k++){let q=s;if(k===1){if(s.pl[p].s<2||s.acts<1)break;q=ok(s,{t:'extra'})}
  const ft=bestFeat(q),fg=bestForge(q);let pick=null;
  if(ft&&ft.sc>=3&&(!fg||ft.sc>=fg.sc))pick=ft;else if(fg)pick=fg;else if(ft&&ft.sc>=3)pick=ft;
  if(!pick||(k===1&&pick.sc<4))break;
  s=ok(q,pick.a);
  if(pick.a.t==='forge')for(let g=0;g<6;g++){const b=bestForge(s);if(!b)break;s=ok(s,b.a)}}
 return ok(s,{t:'end'})}
function casuale(s,Rr){const pick=a=>a[Math.floor(Rr()*a.length)];let g=0;
 while(!s.over&&g++<12){const p=s.cur,tipi=['end'];
  if(!s.acts)s.hands[p].forEach((id,i)=>{if(F.FE[id].k==='r'&&!s.used.includes(i)&&(!F.FE[id].e.pay||F.canPay(s.pl[p],F.FE[id].e.pay)))tipi.push('rin')});
  if(s.pool.some((_,pi)=>!F.canBuy(s,pi)))tipi.push('forge');
  if(s.acts<s.max&&s.stk.some((_,i)=>!F.canFeat(s,i)))tipi.push('feat');if(s.acts===1&&s.max===1&&s.pl[p].s>=2)tipi.push('extra');
  const t=pick(tipi);
  if(t==='end')break;
  if(t==='rin'){const l=[];s.hands[p].forEach((id,i)=>{if(F.FE[id].k==='r'&&!s.used.includes(i)&&(!F.FE[id].e.pay||F.canPay(s.pl[p],F.FE[id].e.pay)))l.push(i)});s=ok(s,{t:'rin',i:pick(l)})}
  else if(t==='forge')s=ok(s,{t:'forge',p:pick(s.pool.map((_,pi)=>pi).filter(pi=>!F.canBuy(s,pi))),d:Math.floor(Rr()*2),f:Math.floor(Rr()*6)});
  else if(t==='feat')s=ok(s,{t:'feat',i:pick(s.stk.map((_,i)=>i).filter(i=>!F.canFeat(s,i)))});
  else s=ok(s,{t:'extra'})}
 return s.over?s:ok(s,{t:'end'})}
// --- conservazione ---
const FACCE0=n=>10*(n===2?2:4);
function controlla(s,n){let facce=s.pool.reduce((a,x)=>a+x.n,0),comprate=0;
 s.pl.forEach(r=>{assert.strictEqual(r.dice[0].length,6);assert.strictEqual(r.dice[1].length,6,'sempre 6 facce per dado');assert.strictEqual(r.bin.length,r.forged,'facce tolte = facce forgiate');comprate+=r.forged;
  r.dice.concat([r.bin]).forEach(d=>d.forEach(f=>assert(F.FACES[f],'faccia sconosciuta '+f)));
  assert(r.o>=0&&r.o<=12&&r.s>=0&&r.s<=6&&r.l>=0&&r.l<=6&&r.g>=0,'risorse nei limiti')});
 assert.strictEqual(facce+comprate,FACCE0(n),'facce dei templi + forgiate = scorte iniziali');
 const carte=s.stk.reduce((a,x)=>a+x.left,0)+s.hands.reduce((a,h)=>a+h.length,0);assert.strictEqual(carte,15*n,'carte impresa conservate');
 s.stk.forEach(x=>assert(x.left>=0));s.pl.forEach(r=>assert(r.isle>=-1&&r.isle<7));
 const isole=s.pl.map(r=>r.isle).filter(i=>i>=0);assert.strictEqual(new Set(isole).size,isole.length,'un solo eroe per approdo')}
function partita(n,chi){F.setRnd(R);let s=nuova(n),k=0;controlla(s,n);
 while(!s.over&&k++<200){s=s.cur===chi?smart(s):casuale(s,R);controlla(s,n)}
 if(!s.over)throw new Error('senza fine');return s}
let tutto=true;
for(const n of[2,3,4]){let v=0,N=10,tot=0,rnd=0;
 for(let g=0;g<N;g++){const s=partita(n,g%n),sc=s.over.scores;if(s.over.winners.includes(g%n)&&s.over.winners.length===1)v++;tot+=sc[g%n];rnd+=sc.filter((_,i)=>i!==g%n).reduce((a,b)=>a+b,0)/(n-1)}
 console.log('Forgia',n,'giocatori: il bot che forgia vince',Math.round(v/N*100)+'%, in media',Math.round(tot/N),'punti contro',Math.round(rnd/N),'del casuale');
 if(v/N<.9)tutto=false}
// il bot casuale perde anche con due bravi contro uno solo
{let l=0,N=8;for(let g=0;g<N;g++){F.setRnd(R);let s=nuova(3),k=0;while(!s.over&&k++<200)s=s.cur===2?casuale(s,R):smart(s);if(!s.over.winners.includes(2))l++}
 console.log('Forgia 3 giocatori: il casuale perde contro due bravi',l+'/'+N);if(l<N)tutto=false}
console.log(tutto?'ALL OK':'FALLITO');process.exit(tutto?0:1)
