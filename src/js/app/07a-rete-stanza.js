/* ---- rete ---- */
// R.net: 'prova' mentre si cerca la rete (può durare ~20 s), poi 'ok' o 'off'; la Taverna lo mostra e, se è 'off', permette di riprovare
async function netInit(){if(R.tried)return;try{await netInit0()}finally{R.net=R.on?'ok':'off'}}
/* Il trasporto delle stanze è UNO: il Realtime Database (R.mode='rt'). Se non risponde si riprova con calma (3 tentativi) e poi si resta
   «Offline» con il pulsante per riprovare (e un nuovo tentativo da solo quando torna la rete). */
async function netInit0(){R.tried=true;
 ME.dev=ST('rg-dev')||(VOLO.on?VOLO.dev():'d'+rid()+rid());ST('rg-dev',ME.dev);
 for(let k=0;k<3;k++){
  if(await RT.prova(k?8000:12000)){R.mode='rt';R.db=RT;R.on=true;return}
  if(navigator.onLine===false)break;
  await new Promise(r=>setTimeout(r,1500*(k+1)))}}
function retryNet(){R.tried=false;R.on=false;R.mode=null;R.net='prova';ui.err='';return enterHub()}
/* tornata la rete (o l'app in primo piano) mentre si è Offline fuori partita: si riprova da soli */
{const auto=()=>{if(R.net==='off'&&!R.on&&ui.screen!=='game'&&!document.hidden&&navigator.onLine!==false)retryNet()};
 addEventListener('online',auto);document.addEventListener('visibilitychange',auto)}
function unsubAll(){R.un.forEach(f=>{try{f()}catch(e){ERR.n(e)}});R.un=[]}
// R.hub = l'ingresso in corso (rete + stanza generale): chi cambia la rete della stanza (partite a distanza) aspetta che finisca
function enterHub(){return R.hub=enterHub0()}
async function enterHub0(){setTimeout(()=>FB.start(),1500);if(!R.tried)R.net='prova';ui.screen='room';ui.err='';R.mine.name=ME.name;render();await netInit();if(R.mode==='fs')return;
 if(!R.on){try{const o=JSON.parse(ST('rg-off')||'null');if(o&&o.mine)R.mine={...o.mine,name:ME.name}}catch(e){ERR.n(e)}render();return}
 try{let code=ST('rg-room');
  code=GENROOM;
  if(INV&&INV!==GENROOM){try{if((await R.db.doc('rooms/'+INV).get()).exists)code=INV;else ui.err='Non trovo il falò '+INV}catch(e){ERR.n(e)}}
  const sn=await R.db.doc('rooms/'+code).get();if(!sn.exists)await R.db.doc('rooms/'+code).set({host:ME.dev,t:Date.now(),phase:'lobby',game:null,opts:{},seats:[],s:null,rev:0});
  await joinRoom(code)}catch(e){ui.err=netErr(e);render()}}
const netErr=e=>e&&e.code==='PERMISSION_DENIED'?'Il database rifiuta la scrittura: le regole non sono pubblicate o non sono aggiornate.':e&&e.code==='conflitto'?'Un altro telefono ha mosso un attimo prima: riprova.':e&&e.code==='invalid_argument'?'Non hai il permesso di scrivere in questa pagina: chiedi al proprietario di condividerla come Contributor.':'Errore di rete: '+(e&&(e.message||e.code)||e);
async function createRoom(){for(let i=0;i<6;i++){const c=newCode(),ref=R.db.doc('rooms/'+c);const sn=await ref.get();if(!sn.exists){await ref.set({host:ME.dev,t:Date.now(),phase:'lobby',game:null,opts:{},seats:[],s:null,rev:0});return c}}throw new Error('nessun codice libero')}
async function joinRoom(code,spett){const old=R.code;unsubAll();
 if(old&&old!==code){try{await R.db.doc('rooms/'+old+'/members/'+ME.dev).delete()}catch(e){ERR.n(e)}}
 R.code=code;R.ref=R.db.doc('rooms/'+code);R.rev=0;R.grev=null;R.doc=null;R.members=[];R.msig="";R.pos={};R.chat=[];G=null;fxDone=null;
 if(spett){subscribe();return}
 const meRef=R.db.doc('rooms/'+code+'/members/'+ME.dev),ex=await meRef.get(),pv=ex.exists?ex.data():null;
 R.mine={name:ME.name,uid:FB.uid||null,t:pv?pv.t:Date.now(),guests:pv?pv.guests||[]:R.mine.guests||[],votes:pv?pv.votes||{}:{}};{const av=(pv&&pv.av)||R.mine.av||(()=>{try{return JSON.parse(ST('rg-av')||'null')}catch(e){return null}})();if(av)R.mine.av=av}if(VOLO.on){VOLO.doppio(pv);R.mine.cid=VOLO.cid}await meRef.set(R.mine);ST('rg-room',code);if(INV&&code===INV)try{history.replaceState(null,'',location.pathname)}catch(e){ERR.n(e)}subscribe()}
function subscribe(){
 R.un.push(R.ref.onSnapshot(sn=>{if(!sn.exists){ST('rg-room','');R.code='';unsubAll();if(ui.tv){ui.screen='tv';ui.err='Il tavolo non c’è più';G=null;render();setTimeout(()=>TV.avvia(),6000);return}if(R.mode==='fs'){say('La partita è stata eliminata',3000);Dist.esci();return}enterHub();return}
  const d=sn.data();R.doc=d;const seated=d.phase==='play'&&!!d.s&&(ui.tv||(d.seats||[]).some(x=>x.dev===ME.dev)),was=ui.screen;
  ui.screen=ui.screen==='name'?'name':seated?'game':ui.tv?'tv':'room';
  if(seated){if(d.rev>=R.rev){const ch=d.rev>R.rev;R.rev=d.rev;if(ch){ui.sel=[];ui.tsel=[]}if(was!=='game'){fxDone=null;G=null;ui.shown=-1}pushState(d.s,false,d.rev||0);return}}
  else{R.rev=Math.max(R.rev,d.rev||0);if(was==='game'){G=null;ui.anim=false}}
  render()},e=>{ui.err='Connessione persa ('+e.code+')';render()}));
 R.un.push(R.db.collection('rooms/'+R.code+'/members').onSnapshot(q=>{R.members=q.docs.map(d=>({id:d.id,...d.data(),...(R.pos[d.id]?{pos3:R.pos[d.id]}:{})})).sort((a,b)=>a.t-b.t||(a.id<b.id?-1:1));const sg=JSON.stringify(R.members,(k,v)=>k==='pos3'?undefined:v);if(sg===R.msig)return;R.msig=sg; /* ridisegna solo se i membri sono cambiati davvero (le posizioni non contano) */
  if(ui.screen==='room'){render();tvLater()}else if(ui.screen==='tv')render()},()=>{}));
 /* posizioni dei pupazzi: nodo a parte, si aggiornano sul posto e rimuovono la pagina da ridisegnare solo per il 3D */
 if(R.mode==='rt')R.un.push(R.db.collection('rooms/'+R.code+'/pos').onSnapshot(q=>{R.pos={};q.docs.forEach(d=>{R.pos[d.id]=d.data()});
  for(const m of R.members){if(R.pos[m.id])m.pos3=R.pos[m.id];else delete m.pos3}L3D.sync()},()=>{}));
 R.un.push(R.db.collection('rooms/'+R.code+'/chat').onSnapshot(q=>{const n0=R.chat.length;R.chat=q.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>a.t-b.t);if(ui.screen==='room'){render();tvLater();const l=$('#chatlog');if(l)l.scrollTop=l.scrollHeight}else if(R.chat.length>n0&&ui.screen==='game'){const l=R.chat[R.chat.length-1];if(ui.cd){render();const lg=$('#chatlog');if(lg)lg.scrollTop=lg.scrollHeight}else if(l&&l.dev!==ME.dev){ui.unread=(ui.unread||0)+1;say(l.name+': '+(l.text.length>60?l.text.slice(0,59)+'…':l.text));render()}}},()=>{}))}
async function saveMine(){if(!R.on){ST('rg-off',JSON.stringify({mine:R.mine,game:G&&ui.screen==='game'?{G,seats:R.offSeats}:null}));render();return}
 try{await R.db.doc('rooms/'+R.code+'/members/'+ME.dev).set(R.mine)}catch(e){ui.err=netErr(e)}render()}
/* solo la posizione (pupazzo che cammina): scrive il documento del membro senza ridisegnare la pagina */
async function savePos(){if(!R.on||!R.code||R.mode==='fs'||ui.tv)return;
 try{if(R.mode==='rt'){if(R.mine.pos3)await R.db.doc('rooms/'+R.code+'/pos/'+ME.dev).set(R.mine.pos3)}
  else await R.db.doc('rooms/'+R.code+'/members/'+ME.dev).set(R.mine)}catch(e){ERR.n(e)}}
function saveOff(s){if(!R.on)ST('rg-off',JSON.stringify({mine:R.mine,game:s?{G:s,seats:R.offSeats}:null}))}
