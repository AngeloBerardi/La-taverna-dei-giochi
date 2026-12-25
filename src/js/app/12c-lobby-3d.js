/* ---- La Taverna 3D: un solo mondo, cortile e sala (home e lobby) ----
   Solo aspetto e interazioni della lobby: legge stanza, membri, ospiti, chat ed emote dallo stato dell'app
   e usa le sue azioni (setname, addguest, join, copy, chatsend, emo, rules…) e startGame per avviare le partite.
   Motori, viste dei giochi e rete non sono toccati. Senza WebGL o se il 3D è troppo lento si torna al falò (modalità semplice).
   Generato da tools/taverna3d/mk.py (python3 tools/taverna3d/mk.py): le parti 3D vengono da lì. */
window.__L3D=(()=>{
 const A={
  R:()=>R,ME:()=>ME,ui:()=>ui,members:()=>members(),seats:()=>lobbySeats(),games:()=>GAMES,
  info:g=>tvInfo(g),box:id=>(typeof TVB!=='undefined'&&TVB[id])||null,cat:k=>TVC[k],avc:()=>AVC,avs:()=>AVS,
  ST:(k,v)=>ST(k,v),Snd:()=>Snd,inv:()=>INV,defOpts:id=>defOpts(id),
  busy:()=>!!(R.on&&R.doc&&R.doc.phase==='play'),
  canResume:()=>{if(R.on)return false;try{return!!(JSON.parse(ST('rg-off')||'null')||{}).game}catch(e){return false}},
  save:()=>saveMine(),savePos:()=>savePos(),start:(id,o)=>startGame(id,null,o),
  ic:(n,k)=>ic(n,k),daFuori:()=>{const d=ui.daFuori;ui.daFuori=false;return!!d},
  act:(a,v)=>{const b=document.createElement('button');b.type='button';b.hidden=true;b.dataset.a=a;if(v!=null)b.dataset.v=v;(A.root||document.body).appendChild(b);b.click();b.remove()},
  duck:v=>{if(Snd.duck)Snd.duck(v)},audioKick:()=>{if(Snd.mus)Snd.start()},
  fallback:msg=>{state='fail';ui.lobby='iso';ST('rg-lb','iso');ui.err=msg;hide();render()}
 };
 let E=null,state='idle',wrap=null;
 // La sonda crea un contesto vero: va fatta una volta sola e chiusa subito. Ripetuta a ogni ridisegno accumula contesti e il telefono,
 // superato il suo limite, toglie il più vecchio: dopo un po' era quello della scena in uso.
 let glOk=null,glT=0;const hasGL=()=>{if(glOk)return true;const ora=Date.now();if(glOk===false&&ora-glT<4000)return false;glT=ora;
  try{const c=document.createElement('canvas'),x=window.WebGLRenderingContext&&(c.getContext('webgl')||c.getContext('experimental-webgl'));glOk=!!x;
   if(x){const e=x.getExtension('WEBGL_lose_context');if(e)e.loseContext()}}catch(e){glOk=false}return glOk};
 function boot(){
  if(state!=='idle')return state==='ready';
  if(!window.THREE||!hasGL()){state='fail';return false}
  try{
   wrap=document.createElement('div');wrap.id='l3d';wrap.innerHTML=`<div id="l3dapp">
  <div id="stage"></div>
  <div class="vig"></div>
  <div id="tags"></div>
  <div class="hudr"><button type="button" class="hb" data-a="mus" aria-label="Musica sì/no">♪</button><button type="button" class="hb" data-a="cfg" aria-label="Impostazioni">⚙</button></div>
  <div class="panel" id="login">
    <label for="myname" id="lq">Benvenuto! Come ti chiami?</label>
    <input id="myname" maxlength="14" placeholder="Il tuo nome" autocomplete="nickname" autocapitalize="words" spellcheck="false">
    <button class="btn" id="enter" type="button">Siediti</button>
  </div>
  <div id="chat"><div id="clog" aria-live="polite"></div><div id="cemo"><button type="button" data-a="emo" data-v="😀|m">😀</button><button type="button" data-a="emo" data-v="😂|m">😂</button><button type="button" data-a="emo" data-v="😍|m">😍</button><button type="button" data-a="emo" data-v="👍|m">👍</button><button type="button" data-a="emo" data-v="🎉|m">🎉</button><button type="button" data-a="emo" data-v="🍻|m">🍻</button><button type="button" data-a="emo" data-v="😡|m">😡</button><button type="button" data-a="emo" data-v="🔥|m">🔥</button></div><div id="cbar"><input id="cin" maxlength="120" placeholder="Scrivi alla stanza" autocomplete="off" aria-label="Messaggio"><button class="btn" id="csend" type="button">Invia</button></div></div>
  <div id="sbar"><span id="sinfo"></span><button class="btn ghost" id="rtog" type="button" aria-label="La stanza: persone, ospiti, inviti">🚪</button><button class="btn ghost" id="ctog" type="button" aria-label="Apri la chat">💬</button><button class="btn" id="open" type="button">Giochi</button></div>
  <div id="sim"><span>Ospiti al tavolo<b id="simn">0</b></span><button type="button" id="sim-m" aria-label="Togli un ospite">−</button><button type="button" id="sim-p" aria-label="Aggiungi un ospite">+</button></div>
  <div class="ov" id="glist" aria-hidden="true"><div class="hd"><b>Lo scaffale</b><button class="x" id="gl-x" type="button">Chiudi</button></div><input id="glq" placeholder="Cerca un gioco" autocomplete="off" aria-label="Cerca un gioco"><div id="gl-grid"></div></div>
  <div id="zpg"></div>
  <div class="ov" id="gpage" aria-hidden="true"><div class="hd"><b id="gp-k"></b><button class="x" id="gp-x" type="button">Torna nella locanda</button></div>
    <div class="gp"><img id="gp-img" alt=""><h2 id="gp-t"></h2><div class="meta" id="gp-m"></div><p id="gp-d"></p><div id="gp-o"></div>
    <div class="row"><button class="btn ghost" id="gp-v" type="button">Regole</button><button class="btn" id="gp-go" type="button">Proponi al tavolo</button></div></div></div>
  <div id="zbar"></div>
  <div id="vote" role="dialog" aria-label="Proposta di gioco"></div>
  <div class="ov" id="roomp" aria-hidden="true"><div class="rp"><div class="rph"><h3>La stanza</h3><button class="x" id="rp-x" type="button">Chiudi</button></div><div id="rp-body"></div></div></div>
  <div class="panel" id="juke" role="dialog" aria-label="Jukebox"></div>
  <div class="panel" id="cust" role="dialog" aria-label="Personalizza il pupazzo"></div>
  <div id="l3dtoast"></div>
  <div id="fade"></div>
</div>`;document.body.appendChild(wrap);A.root=wrap.querySelector('#l3dapp');
   E=(function(A){
'use strict';
var T=window.THREE;
var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
var R=mulberry32(7);
var mk=function(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;return c};
var $=function(id){return document.getElementById(id)};
var app=A.root,stage=$('stage');
var renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));
renderer.outputEncoding=T.sRGBEncoding;
renderer.toneMapping=T.LinearToneMapping; // colori pieni, come quelli del mondo
renderer.toneMappingExposure=1.0;
renderer.shadowMap.enabled=false; // le ombre del mondo sono già calcolate (mondo/cuoci.py); i pupazzi hanno la loro macchia d'ombra
renderer.shadowMap.type=T.PCFSoftShadowMap;
stage.appendChild(renderer.domElement);
var scene=new T.Scene();
scene.background=new T.Color(0x07060d);
scene.fog=new T.FogExp2(0x07060d,0);
var camera=new T.PerspectiveCamera(30,1,4,300);
var ANIS=Math.min(8,renderer.capabilities.getMaxAnisotropy());

/* ---------- texture procedurali ---------- */
function grain(g,w,h,amt){var d=g.getImageData(0,0,w,h),a=d.data;for(var i=0;i<a.length;i+=4){var n=(R()-.5)*amt;a[i]+=n;a[i+1]+=n;a[i+2]+=n}g.putImageData(d,0,0)}
function tex(c,rx,ry,srgb){var t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx||1,ry||1);t.anisotropy=ANIS;if(srgb!==false)t.encoding=T.sRGBEncoding;return t}
function wood(w,h,base,o){
  o=o||{};var c=mk(w,h),g=c.getContext('2d');
  g.fillStyle=base;g.fillRect(0,0,w,h);
  var pw=o.plank||0,i,y,x;
  if(pw){for(y=0;y<h;y+=pw){g.fillStyle=R()<.5?'rgba(0,0,0,'+(R()*.16)+')':'rgba(255,200,140,'+(R()*.08)+')';g.fillRect(0,y,w,pw)}}
  for(i=0;i<(o.lines||320);i++){
    var yy=R()*h,amp=R()*3+.6,fr=R()*.012+.002,ph=R()*6,al=R()*.2+.04;
    g.strokeStyle=R()<.62?'rgba(18,8,2,'+al+')':'rgba(255,205,150,'+(al*.45)+')';
    g.lineWidth=R()*2.2+.4;g.beginPath();
    for(x=0;x<=w;x+=16){var v=yy+Math.sin(x*fr+ph)*amp;if(x)g.lineTo(x,v);else g.moveTo(x,v)}
    g.stroke();
  }
  for(i=0;i<(o.knots||4);i++){
    var kx=R()*w,ky=R()*h,kr=6+R()*10;
    for(var r=kr;r>1;r-=2.2){g.strokeStyle='rgba(20,9,3,'+(.1+R()*.25)+')';g.lineWidth=1.3;g.beginPath();g.ellipse(kx,ky,r*2.6,r,0,0,7);g.stroke()}
  }
  if(pw){for(y=0;y<h;y+=pw){g.fillStyle='rgba(0,0,0,.7)';g.fillRect(0,y,w,2.5);g.fillStyle='rgba(255,210,160,.12)';g.fillRect(0,y+3,w,1.5)}}
  grain(g,w,h,16);return c;
}
function feltCanvas(){
  var S=512,c=mk(S,S),g=c.getContext('2d');
  g.fillStyle='#21704c';g.fillRect(0,0,S,S);
  for(var i=0;i<9000;i++){var a=R()*6.28,l=2+R()*7,x=R()*S,y=R()*S;g.strokeStyle=R()<.5?'rgba(120,200,150,'+(R()*.1)+')':'rgba(0,25,12,'+(R()*.16)+')';g.lineWidth=1;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}
  for(i=0;i<26;i++){var wx=R()*S,wy=R()*S,wr=18+R()*50,gr=g.createRadialGradient(wx,wy,0,wx,wy,wr);gr.addColorStop(0,'rgba(150,230,180,.025)');gr.addColorStop(1,'rgba(150,230,180,0)');g.fillStyle=gr;g.fillRect(wx-wr,wy-wr,wr*2,wr*2)}
  grain(g,S,S,20);return c;
}
function rugCanvas(){
  var S=1024,c=mk(S,S),g=c.getContext('2d'),cx=S/2;
  g.fillStyle='#4e1520';g.beginPath();g.arc(cx,cx,cx,0,7);g.fill();
  var rings=[[500,'#b88a3a',10],[470,'#1c0c10',26],[430,'#7c2431',44],[380,'#b88a3a',6],[360,'#3b1019',40],[300,'#7c2431',38],[250,'#b88a3a',6]],i,k;
  rings.forEach(function(r){g.strokeStyle=r[1];g.lineWidth=r[2];g.beginPath();g.arc(cx,cx,r[0]-r[2]/2,0,7);g.stroke()});
  for(k=0;k<36;k++){g.save();g.translate(cx,cx);g.rotate(k/36*6.283);g.fillStyle='#d8b062';g.beginPath();g.moveTo(0,-410);g.lineTo(11,-396);g.lineTo(0,-382);g.lineTo(-11,-396);g.closePath();g.fill();g.restore()}
  for(k=0;k<12;k++){g.save();g.translate(cx,cx);g.rotate(k/12*6.283);g.fillStyle='rgba(216,176,98,.85)';g.beginPath();g.moveTo(0,-230);g.lineTo(26,-170);g.lineTo(0,-110);g.lineTo(-26,-170);g.closePath();g.fill();g.fillStyle='#4e1520';g.beginPath();g.arc(0,-170,9,0,7);g.fill();g.restore()}
  g.fillStyle='#b88a3a';g.beginPath();g.arc(cx,cx,70,0,7);g.fill();g.fillStyle='#4e1520';g.beginPath();g.arc(cx,cx,48,0,7);g.fill();
  var d=g.getImageData(0,0,S,S),a=d.data;for(i=0;i<a.length;i+=4){var n=(R()-.5)*30;a[i]+=n;a[i+1]+=n*.8;a[i+2]+=n*.8}g.putImageData(d,0,0);
  for(i=0;i<5000;i++){var x=R()*S,y=R()*S;g.fillStyle='rgba(0,0,0,'+R()*.12+')';g.fillRect(x,y,1,1+R()*3)}
  return c;
}
function stoneCanvas(){
  var W=512,H=512,c=mk(W,H),g=c.getContext('2d'),y=0,row=0;
  g.fillStyle='#3c3836';g.fillRect(0,0,W,H);
  while(y<H){var h=56+R()*22,x=row%2?-40:0;while(x<W){var w=90+R()*70,v=70+R()*50;g.fillStyle='rgb('+v+','+(v-4)+','+(v-10)+')';g.fillRect(x+3,y+3,w-6,h-6);var gr=g.createLinearGradient(x,y,x,y+h);gr.addColorStop(0,'rgba(255,255,255,.1)');gr.addColorStop(1,'rgba(0,0,0,.25)');g.fillStyle=gr;g.fillRect(x+3,y+3,w-6,h-6);x+=w}y+=h;row++}
  grain(g,W,H,30);return c;
}
function spriteCanvas(stops){var c=mk(128,128),g=c.getContext('2d'),gr=g.createRadialGradient(64,64,0,64,64,64);stops.forEach(function(s){gr.addColorStop(s[0],s[1])});g.fillStyle=gr;g.fillRect(0,0,128,128);return c}

/* ---------- materiali ---------- */
var floorTex=tex(wood(1024,1024,'#4b2f1c',{plank:128,lines:420,knots:6}),5,5);
var wallTex=tex(wood(1024,1024,'#2c1a10',{plank:170,lines:300,knots:3}),7,3);
var tableWood=tex(wood(1024,256,'#5a3820',{lines:240,knots:2}),4,1);
var darkWood=tex(wood(512,512,'#2d1a0f',{lines:200,knots:2}),1,1);
var feltT=tex(feltCanvas(),5,5);
var rugT=tex(rugCanvas(),1,1);
var stoneT=tex(stoneCanvas(),2,2);
var envTex=(function(){
  var es=new T.Scene(),m;
  es.background=new T.Color(0x0a0810);
  m=new T.Mesh(new T.BoxGeometry(14,2,14),new T.MeshBasicMaterial({color:new T.Color(1.3,.9,.45)}));m.position.set(0,12,0);es.add(m);
  m=new T.Mesh(new T.BoxGeometry(2,12,16),new T.MeshBasicMaterial({color:new T.Color(1.1,.55,.2)}));m.position.set(-20,4,0);es.add(m);
  m=new T.Mesh(new T.BoxGeometry(14,10,2),new T.MeshBasicMaterial({color:new T.Color(.12,.17,.4)}));m.position.set(8,6,-20);es.add(m);
  var p=new T.PMREMGenerator(renderer);var t=p.fromScene(es).texture;p.dispose();return t;
})();
function std(o){return new T.MeshStandardMaterial(o)}
var M={
  floor:std({map:floorTex,bumpMap:floorTex,bumpScale:.8,roughness:.62}),
  wall:std({map:wallTex,bumpMap:wallTex,bumpScale:.9,roughness:.85}),
  tableEdge:std({map:tableWood,bumpMap:tableWood,bumpScale:.5,roughness:.55,envMap:envTex,envMapIntensity:.35}),
  dark:std({map:darkWood,bumpMap:darkWood,bumpScale:.5,roughness:.7}),
  felt:std({map:feltT,bumpMap:feltT,bumpScale:.35,roughness:1}),
  leather:std({color:0x4a2a1a,roughness:.5,metalness:0,envMap:envTex,envMapIntensity:.5}),
  rug:std({map:rugT,roughness:1}),
  stone:std({map:stoneT,bumpMap:stoneT,bumpScale:1.4,roughness:.95}),
  iron:std({color:0x1b1a1d,roughness:.45,metalness:.85,envMap:envTex,envMapIntensity:.8}),
  gold:std({color:0xe2b13c,roughness:.32,metalness:.9,envMap:envTex,envMapIntensity:1}),
  glass:std({color:0x10301f,roughness:.12,metalness:.1,envMap:envTex,envMapIntensity:1.2}),
  glass2:std({color:0x3a1d0e,roughness:.12,metalness:.1,envMap:envTex,envMapIntensity:1.2}),
  pewter:std({color:0x8d8f94,roughness:.35,metalness:.85,envMap:envTex,envMapIntensity:.9}),
  paper:std({color:0xe9dcc0,roughness:.9})
};
function mesh(geo,mat,x,y,z,cast,recv){var m=new T.Mesh(geo,mat);m.position.set(x||0,y||0,z||0);m.castShadow=cast!==false;m.receiveShadow=recv!==false;return m}

function cylBetween(a,b,r,mat){var d=b.clone().sub(a),len=d.length(),m=new T.Mesh(GEO('cyl'+r+'|'+len.toFixed(3),function(){return new T.CylinderGeometry(r,r*.88,len,10)}),mat);m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());m.castShadow=true;return m}
var gold2=new T.MeshStandardMaterial({color:new T.Color(0xf0b63c).convertSRGBToLinear(),metalness:.25,roughness:.4});
var steel=new T.MeshStandardMaterial({color:new T.Color(0xb4bcc8).convertSRGBToLinear(),metalness:.25,roughness:.38});
var MATC={};function mc(c,r,mt){var k=c+'|'+(r||.8)+'|'+(mt||0);return MATC[k]||(MATC[k]=new T.MeshStandardMaterial({color:new T.Color(c).convertSRGBToLinear(),roughness:r||.8,metalness:mt||0}))}
/* cache geometrie: ogni forma viene creata una volta sola */
var GEOC={};function GEO(k,f){return GEOC[k]||(GEOC[k]=f())}
function gS(r,w,h,a,b,c,d){return GEO('s'+[r,w,h,a,b,c,d].join(','),function(){return new T.SphereGeometry(r,w,h,a,b,c,d)})}
function gC(rt,rb,h,s,o,ts,tl){return GEO('c'+[rt,rb,h,s,o,ts,tl].join(','),function(){return new T.CylinderGeometry(rt,rb,h,s,1,o,ts,tl)})}
function gT(r,t,rs,ts,arc){return GEO('t'+[r,t,rs,ts,arc].join(','),function(){return new T.TorusGeometry(r,t,rs,ts,arc)})}
function gB(w,h,d){return GEO('b'+[w,h,d].join(','),function(){return new T.BoxGeometry(w,h,d)})}
function gK(r,h,s){return GEO('k'+[r,h,s].join(','),function(){return new T.ConeGeometry(r,h,s)})}
function gL(k,pts){return GEO('l'+k,function(){return new T.LatheGeometry(pts.map(function(p){return new T.Vector2(p[0],p[1])}),26)})}
function pm(geo,mat,x,y,z,cast){var m=new T.Mesh(geo,mat);m.position.set(x||0,y||0,z||0);m.castShadow=cast!==false;m.receiveShadow=true;return m}
/* proporzioni (unità del pupazzo, alto circa 5,6 senza cappello): testa grande, corpo a pera, braccia e gambe separate per poterle muovere.
   I pezzi della testa (capelli, barba, viso, copricapo) sono disegnati attorno a (0,5.05,.08) e ingranditi dal gruppo HI. */
var BODYP={veste:[[0,.72],[1.0,.72],[1.24,.88],[1.3,1.3],[1.2,1.9],[1.0,2.5],[.74,3.0],[.42,3.3],[0,3.36]],
  abito:[[0,.12],[1.5,.12],[1.62,.26],[1.46,.9],[1.24,1.6],[1.02,2.4],[.74,3.0],[.42,3.3],[0,3.36]],
  tunica:[[0,.95],[1.06,.95],[1.22,1.08],[1.22,1.5],[1.14,2.0],[.98,2.5],[.74,3.0],[.42,3.3],[0,3.36]]};
/* sagome: raggio in più a ogni altezza (pancia, spalle), così ogni corporatura ha un profilo suo */
var SAGOME={normale:function(){return 1},snello:function(y){return .84},robusto:function(y){return 1.13+.1*Math.exp(-(y-1.7)*(y-1.7))},botte:function(y){return 1+.42*Math.exp(-(y-1.55)*(y-1.55)/.7)},stecco:function(y){return y>2.6?.74:.62+.1*Math.max(0,1.2-y)},gobbo:function(y){return 1.02+.08*Math.exp(-(y-2.6)*(y-2.6))}};
var BODYS={snello:[1,1.02],normale:[1,1],robusto:[1,1],botte:[1.02,.94],stecco:[1,1.14],gobbo:[1,.92]},HEIGHTS={basso:.86,medio:1,alto:1.12};
var HK=2.02,HY=4.32,HN=3.25;
/* pupazzo: tutte le opzioni (default tra parentesi)
   corpo: body snello|(normale)|robusto, height basso|(medio)|alto, skin
   viso: eyes (tondi)|grandi|felici|assonnati|stelle, brows nessuna|(sottili)|folte|arrabbiate, mouth (sorriso)|neutra|stupita|ghigno|lingua,
         nose piccolo|(tondo)|lungo, ears (normali)|elfo|grandi, blush, freckles, glasses (none)|tondi|monocolo|benda, jewel (none)|orecchini|collana
   capelli: hair short|long|bun|bald|coda|cresta|ricci, hairc, beard (none)|baffi|corta|lunga|pizzetto
   abiti: outfit (veste)|abito|tunica|grembiule|armatura, robe, collar gorgiera|sciarpa|none, collarc, beltc, cape (none)|mantello, capec
   accessori: head none|brim|hood|beret|top|bandana|crown|elmo|fiori, hatc, prop none|pipa|fiore|liuto|boccale|libro|spada|lanterna
   compatibilità: o.hat = brim|hood|bald.  own:true → materiali propri, modificabili al volo con updateFigure */
function normFig(o){o=Object.assign({},o);
  if(o.hat&&!o.head){if(o.hat==='bald'){o.head='none';o.hair='short';o.hairc=o.hairc||o.hatc}else{o.head=o.hat;o.hair='bald'}}
  var D={hair:'bald',head:'none',collar:'gorgiera',beard:'none',prop:'none',body:'normale',height:'medio',eyes:'tondi',brows:'sottili',mouth:'sorriso',nose:'tondo',ears:'normali',glasses:'none',jewel:'none',outfit:'veste',cape:'none',pet:'none',fant:'stoffa',calze:'righe'};
  Object.keys(D).forEach(function(k){if(o[k]==null)o[k]=D[k]});if(o.glasses===true)o.glasses='tondi';if(o.glasses===false)o.glasses='none';
  // chi non ha mai scelto la testa ne ha una sua, sempre la stessa, ricavata dai suoi colori
  if(!o.testa){var h=((o.robe||0)*7+(o.skin||0)*13+(o.hatc||0)*3)%997,K=Object.keys(TESTE);o.testa=K[h%K.length];if(o.nose==='tondo')o.nose=['tondo','aquilino','lungo','tondo','maialino'][h%5];if(o.ears==='normali')o.ears=['grandi','normali','grandi'][h%3]}
  if(!TESTE[o.testa])o.testa='uovo';return o}
/* il soprannome lo decide la faccia */
function soprannome(o){o=normFig(o);var L=[];function se(c,n){if(c)L.push(n)}
  se(o.head==='gallina','Testa di Gallina');se(o.head==='pentola','il Pentolaio');se(o.nose==='lungo','Nasolungo');se(o.mouth==='sdentato','Tredenti');se(o.ears==='asino','Orecchie d’Asino');se(o.eyes==='sporgenti','Occhi di Rana');se(o.testa==='mento','Mezzaluna');se(o.mouth==='zanne','l’Orco Gentile');se(o.testa==='pera','il Pero');se(o.body==='gobbo','Gobbalesta');se(o.eyes==='strabici','Vedidoppio');se(o.pet==='topo','Amico dei Topi');se(o.nose==='maialino','Grufolone');se(o.testa==='zucca','Zuccapiatta');se(o.beard==='lunga','Barbalunga');se(o.mouth==='dentoni','Rosicchio');se(o.body==='stecco','Stecchino');se(o.body==='botte','Pancia Piena');se(o.testa==='lungo','lo Spilungone');se(o.testa==='patata','Patatone');se(o.testa==='mattone','Testadura');L.push('del Boccale');return L[0]}
/* ---- texture disegnate al volo: venature del legno, trama della stoffa, cuoio, fantasie dei vestiti ---- */
var TXC={};function fTex(k,rx,ry){var id=k+rx+'|'+ry;if(TXC[id])return TXC[id];var N=256,c=mk(N,N),x=c.getContext('2d'),r=mulberry32(k.length*91+7),i,j;x.fillStyle='#fff';x.fillRect(0,0,N,N);
  if(k==='legno'){for(i=0;i<70;i++){var y0=i/70*N+r()*3,am=2+r()*5,ph=r()*6;x.strokeStyle='rgba(70,30,10,'+(.03+r()*.10)+')';x.lineWidth=.6+r()*2.0;x.beginPath();for(j=0;j<=N;j+=8)x.lineTo(j,y0+Math.sin(j/N*PI*2+ph)*am);x.stroke()}for(i=0;i<3;i++){var kx=r()*N,ky=r()*N;for(j=1;j<6;j++){x.strokeStyle='rgba(80,35,12,'+(.30-j*.04)+')';x.lineWidth=1.4;x.beginPath();x.ellipse(kx,ky,j*4.2,j*2.2,0,0,7);x.stroke()}}}
  else if(k==='cuoio'){for(i=0;i<900;i++){x.fillStyle='rgba(30,12,4,'+r()*.16+')';x.beginPath();x.arc(r()*N,r()*N,1+r()*5,0,7);x.fill()}for(i=0;i<26;i++){x.strokeStyle='rgba(255,235,200,.22)';x.lineWidth=.8;x.beginPath();x.moveTo(r()*N,r()*N);x.lineTo(r()*N,r()*N);x.stroke()}}
  else if(k==='lana'){for(i=0;i<16;i++)for(j=0;j<16;j++){var X0=i*16,Y0=j*16;[[-1,4],[1,12]].forEach(function(q){x.strokeStyle='rgba(40,18,8,.30)';x.lineWidth=5.5;x.beginPath();x.moveTo(X0+q[1]-q[0]*3,Y0+1);x.lineTo(X0+q[1]+q[0]*3-q[0]*3,Y0+15);x.stroke();x.strokeStyle='rgba(255,255,255,.8)';x.lineWidth=2.6;x.stroke()})}}
  else{ // stoffa, sotto a tutte le fantasie
    if(k==='righe'){for(i=0;i<4;i++){x.fillStyle='rgba(255,236,190,1)';x.fillRect(i*64,0,64,N);x.fillStyle='rgba(120,74,52,1)';x.fillRect(i*64,0,30,N)}}
    else if(k==='quadri'){x.fillStyle='rgba(60,20,20,.45)';for(i=0;i<4;i++){x.fillRect(i*64,0,26,N);x.fillRect(0,i*64,N,26)}x.fillStyle='rgba(255,225,130,.75)';for(i=0;i<4;i++){x.fillRect(i*64+42,0,4,N);x.fillRect(0,i*64+42,N,4)}}
    else if(k==='rombi'){for(i=0;i<4;i++)for(j=0;j<4;j++){x.fillStyle=(i+j)%2?'#ffd98a':'#9a5f52';x.beginPath();x.moveTo(i*64+32,j*64);x.lineTo(i*64+64,j*64+32);x.lineTo(i*64+32,j*64+64);x.lineTo(i*64,j*64+32);x.fill();x.fillStyle='rgba(60,20,10,.7)';x.beginPath();x.arc(i*64+32,j*64+32,4,0,7);x.fill()}}
    else if(k==='toppe'){[[30,40,'#e8a04a'],[150,20,'#8fb8a0'],[96,140,'#d8705a'],[200,170,'#e6cf86'],[14,196,'#8a9ac8']].forEach(function(q,n){x.save();x.translate(q[0]+24,q[1]+24);x.rotate((n%3-1)*.22);x.fillStyle=q[2];x.fillRect(-26,-24,52,48);x.strokeStyle='rgba(40,16,8,.9)';x.lineWidth=2.4;x.setLineDash([6,5]);x.strokeRect(-22,-20,44,40);x.restore()})}
    else if(k==='pois'){x.fillStyle='#fff0c0';x.fillRect(0,0,N,N);x.fillStyle='#b8806a';x.fillRect(0,0,N,N);x.fillStyle='#fff6da';for(i=0;i<4;i++)for(j=0;j<4;j++){x.beginPath();x.arc(i*64+(j%2?48:16),j*64+32,13,0,7);x.fill()}}
    for(i=0;i<N;i+=4){x.fillStyle='rgba(40,16,8,.12)';x.fillRect(i,0,1.6,N);x.fillRect(0,i,N,1.6)}for(i=0;i<500;i++){x.fillStyle=i%2?'rgba(255,255,255,.10)':'rgba(30,10,4,.10)';x.fillRect(r()*N,r()*N,2+r()*9,1.4)}}
  var t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);if(k==='legno'){t.center.set(.5,.5);t.rotation=PI/2}t.anisotropy=ANIS;t.encoding=T.sRGBEncoding;return TXC[id]=t}
var TM={};function mt(kind,c,r,own){var k=kind+c+r;if(!own&&TM[k])return TM[k];var q={legno:[2,1,.022],cuoio:[2,1,.05],lana:[4,3,.09]}[kind]||[3,1.6,.035],t=fTex(kind,q[0],q[1]),m=new T.MeshStandardMaterial({color:new T.Color(c).convertSRGBToLinear(),roughness:r||.8,map:t,bumpMap:t,bumpScale:q[2]});if(!own)TM[k]=m;return m}
/* ---- teste scolpite: una sfera fitta spinta e tirata da `colpi` [direzione, spinta, larghezza]; ogni forma è una caricatura ---- */
var TESTE={ // sc: proporzioni; oy: occhi, ny: naso, by: bocca, dx: distanza degli occhi; colpi: [dx,dy,dz, px,py,pz, larghezza]
  uovo:{sc:[1,1.02,.96],oy:5.12,ny:4.96,by:4.79,dx:.205,colpi:[[.75,-.35,.6,.05,-.01,.05,.4],[-.75,-.35,.6,-.05,-.01,.05,.4],[0,-.8,.6,0,-.03,.07,.3]]},
  patata:{sc:[1.08,.98,1],oy:5.14,ny:4.95,by:4.74,dx:.21,colpi:[[.8,-.4,.5,.13,-.02,.06,.42],[-.85,-.55,.4,-.10,-.06,.05,.38],[.5,.8,.2,.09,.05,0,.34],[-.4,.7,-.4,-.05,.09,0,.4],[0,-.85,.5,.05,-.07,.08,.33],[-.9,.3,.2,-.05,0,0,.3]]},
  pera:{sc:[.86,1.06,.9],oy:5.26,ny:5.05,by:4.76,dx:.165,colpi:[[.8,-.6,.35,.27,-.05,.10,.52],[-.8,-.6,.35,-.27,-.05,.10,.52],[0,-.7,.7,0,-.05,.18,.45]]},
  mento:{sc:[.92,1.05,.92],oy:5.24,ny:5.06,by:4.84,dx:.18,colpi:[[0,-.86,.52,0,-.30,.34,.30],[0,-.5,.85,0,.0,.05,.3],[0,.85,.45,0,.05,.06,.4],[.7,-.2,.65,.05,0,.04,.3],[-.7,-.2,.65,-.05,0,.04,.3]]},
  zucca:{sc:[1.26,.86,1.06],oy:5.08,ny:4.94,by:4.80,dx:.25,colpi:[[.9,-.3,.35,.08,-.02,.03,.35],[-.9,-.3,.35,-.08,-.02,.03,.35],[0,-.8,.55,0,-.02,.05,.4]]},
  lungo:{sc:[.80,1.30,.84],oy:5.26,ny:5.04,by:4.72,dx:.165,colpi:[[0,-.9,.4,0,-.09,.09,.28],[.7,-.1,.7,.05,.01,.04,.22],[-.7,-.1,.7,-.05,.01,.04,.22]]},
  mattone:{sc:[1.02,1,.94],q:1,oy:5.14,ny:4.98,by:4.78,dx:.22,colpi:[[0,-.8,.6,0,-.05,.13,.42],[0,.25,.97,0,.02,.06,.42]]}};
function testaGeo(k){return GEO('testa'+k,function(){var D=TESTE[k]||TESTE.uovo,g=new T.SphereGeometry(1,56,42),p=g.attributes.position,v=new T.Vector3();
  D.colpi.forEach(function(c){var l=Math.hypot(c[0],c[1],c[2]);c.u=[c[0]/l,c[1]/l,c[2]/l]});
  for(var i=0;i<p.count;i++){v.fromBufferAttribute(p,i);var n=[v.x,v.y,v.z],R0=.545;if(D.q){var e=5.5,m=Math.pow(Math.pow(Math.abs(v.x),e)+Math.pow(Math.abs(v.y),e)+Math.pow(Math.abs(v.z),e),-1/e);R0*=1+(m-1)*.62}
    var x=v.x*R0*D.sc[0],y=v.y*R0*D.sc[1],z=v.z*R0*D.sc[2];
    D.colpi.forEach(function(c){var d=(n[0]-c.u[0])*(n[0]-c.u[0])+(n[1]-c.u[1])*(n[1]-c.u[1])+(n[2]-c.u[2])*(n[2]-c.u[2]),f=Math.exp(-d/(2*c[6]*c[6]));x+=c[3]*f;y+=c[4]*f;z+=c[5]*f});
    // orbite: due conche morbide dove stanno gli occhi, e l'arcata sopra
    [-1,1].forEach(function(s){var a=x-s*D.dx,b=y+5.05-D.oy,f=z>0?Math.exp(-(a*a+b*b)/.011):0;z-=f*.045;var h=z>0?Math.exp(-(a*a*.5+(b-.15)*(b-.15))/.007):0;z+=h*.03});
    p.setXYZ(i,x,y,z)}
  g.computeVertexNormals();
  // la cucitura della sfera: stesse normali ai due bordi
  var no=g.attributes.normal,W=57;for(i=0;i<43;i++){var a=i*W,b=a+56,nx=no.getX(a)+no.getX(b),ny=no.getY(a)+no.getY(b),nz=no.getZ(a)+no.getZ(b),L=Math.hypot(nx,ny,nz)||1;no.setXYZ(a,nx/L,ny/L,nz/L);no.setXYZ(b,nx/L,ny/L,nz/L)}return g})}
/* profondità del viso in un punto: così naso, bocca e occhi si appoggiano su qualunque testa */
var ZF={};function zf(k,x,y){var id=k+x.toFixed(2)+y.toFixed(2);if(ZF[id]!=null)return ZF[id];var p=testaGeo(k).attributes.position,w=0,z=0;for(var i=0;i<p.count;i++){if(p.getZ(i)<=0)continue;var a=p.getX(i)-x,b=p.getY(i)+5.05-y,d=a*a+b*b;if(d<.012){var q=1/(d+.0004);w+=q;z+=q*p.getZ(i)}}return ZF[id]=(w?z/w:.3)+.04}
/* tubo morbido lungo una curva, con un raggio diverso per ogni punto: nasi, orecchie, baffi, code, lingue */
function tubo(k,pts,rr,n,sq){return GEO('tb'+k,function(){n=n||14;var c=new T.CatmullRomCurve3(pts.map(function(p){return new T.Vector3(p[0],p[1],p[2])})),M=pts.length*5,P=[],U=[],I=[],t=new T.Vector3(),up=new T.Vector3(0,1,0),a=new T.Vector3(),b=new T.Vector3(),o=new T.Vector3();
  for(var i=0;i<=M;i++){var u=i/M;c.getPoint(u,o);c.getTangent(u,t);a.crossVectors(Math.abs(t.y)>.92?new T.Vector3(1,0,0):up,t).normalize();b.crossVectors(t,a);var q=u*(rr.length-1),e=Math.min(rr.length-2,Math.floor(q)),r=rr[e]+(rr[e+1]-rr[e])*(q-e)*(1);if(i===0||i===M)r*=.05;
    for(var j=0;j<=n;j++){var an=j/n*PI*2;P.push(o.x+(a.x*Math.cos(an)*r+b.x*Math.sin(an)*r*(sq||1)),o.y+(a.y*Math.cos(an)*r+b.y*Math.sin(an)*r*(sq||1)),o.z+(a.z*Math.cos(an)*r+b.z*Math.sin(an)*r*(sq||1)));U.push(j/n,u*2)}}
  for(i=0;i<M;i++)for(j=0;j<n;j++){var f=i*(n+1)+j;I.push(f,f+1,f+n+1,f+1,f+n+2,f+n+1)}
  var g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g})}
var DARK=mc(0x140a06,.5),WHITE=mc(0xf6f2ea,.4),BRILLO=new T.MeshBasicMaterial({color:0xffffff});
var rame=new T.MeshStandardMaterial({color:new T.Color(0xc8703a).convertSRGBToLinear(),metalness:.3,roughness:.35}),ALM=null;function ALONE(){return ALM||(ALM=new T.SpriteMaterial({map:new T.CanvasTexture(spriteCanvas([[0,'rgba(255,220,150,.9)'],[.3,'rgba(255,170,80,.35)'],[1,'rgba(255,140,40,0)']])),blending:T.AdditiveBlending,transparent:true,depthWrite:false}))}
var OCCHIO=mc(0xfaf3df,.22),TAGLIO=mc(0x4a2410,.9),PIT0=new T.MeshStandardMaterial({color:0xd8563a,roughness:.7,transparent:true,opacity:.38,depthWrite:false}),PIT1=new T.MeshStandardMaterial({color:0xd8281e,roughness:.6,transparent:true,opacity:.85,depthWrite:false}),VETRO=new T.MeshStandardMaterial({color:0xcfe8f0,roughness:.05,transparent:true,opacity:.24,depthWrite:false});
function gallo(c,x,y,z,k){var q=new T.Group();q.position.set(x,y,z);q.scale.setScalar(k);c.add(q);var B=mt('lana',0xf4ecdc,.95),R1=mc(0xd8281e,.5),G1=mc(0xf0a030,.5);function a(geo,m,X,Y,Z,sx,sy,sz){var w=pm(geo,m,X,Y,Z);if(sx)w.scale.set(sx,sy,sz);q.add(w);return w}
  a(gS(.36,18,14),B,0,.34,-.05,.92,.85,1.15);[-1,1].forEach(function(s){a(gS(.24,14,10),B,s*.3,.38,-.1,.4,.75,1.2)});[-.12,0,.12].forEach(function(u,n){var p=a(gS(.13,10,8),B,u,.6,-.44,.4,1.5,.7);p.rotation.x=-.5});a(gC(.12,.2,.36,12),B,0,.66,.24);a(gS(.17,16,12),B,0,.88,.28);
  [[0,.06],[.0,-.04],[0,-.13]].forEach(function(p,n){a(gS(.07-n*.008,10,8),R1,0,1.06-n*.02,.32+p[1],.5,1.2,1)});var bk=a(gK(.065,.18,8),G1,0,.87,.5);bk.rotation.x=PI/2;a(gS(.05,8,6),R1,0,.76,.44,.7,1.5,.7);[-1,1].forEach(function(s){a(gS(.05,10,8),OCCHIO,s*.12,.93,.37);a(gS(.028,8,6),DARK,s*.145,.93,.4)});return q}
var FIGPART={
  outfit:function(o,X){var g=new T.Group(),k=o.outfit==='abito'?'abito':o.outfit==='tunica'?'tunica':'veste',Z=.84,sg=SAGOME[o.body]||SAGOME.normale;
    function rg(y){return sg(y)} // quanto è largo a quell'altezza rispetto alla sagoma normale
    var body=pm(gL('n'+k+o.body,BODYP[k].map(function(p){return[p[0]*rg(p[1]),p[1]]})),X.robe);body.scale.set(1,1,Z);g.add(body);
    var hy=k==='abito'?.3:k==='tunica'?1.1:.95,hr=(k==='abito'?1.56:1.2)*rg(hy);for(var n=0;n<18;n++){var a=n/18*PI*2,sm=pm(gS(.17,10,8),X.collar,Math.sin(a)*hr,hy-.03,Math.cos(a)*hr*Z);sm.scale.set(1.1,.75,1.1);g.add(sm)}
    var bw=1.27*rg(1.62),belt=pm(gC(bw,bw*1.02,.27,30),X.belt,0,1.62,0);belt.scale.set(1,1,Z);g.add(belt);var bz=bw*Z;g.add(pm(gT(.21,.05,8,16),gold2,0,1.62,bz+.03));g.add(pm(gB(.05,.3,.05),gold2,.02,1.62,bz+.07));
    if(o.outfit!=='armatura'&&o.outfit!=='grembiule')[2.05,2.42,2.76].forEach(function(y,q){var b=pm(gC(.1,.1,.07,12),gold2,(q-1)*.03,y,[.99,.88,.74][q]*rg(y)+.02);b.rotation.x=PI/2-.35;g.add(b)});
    if(o.outfit==='veste'){var bo=pm(gS(.3,14,10),mt('cuoio',0x7a4a26,.7),-1.0*rg(1.4),1.32,.62);bo.scale.set(1,1.05,.7);g.add(bo);g.add(pm(gS(.06,8,6),gold2,-1.1*rg(1.4),1.38,.84))}
    if(o.outfit==='grembiule'){var A0=mt('stoffa',0xf1e6cc,.95),q=rg(1.4);var ap=pm(gC(1.33*q,1.37*q,1.05,20,true,-.72,1.44),A0,0,1.25,0);ap.scale.set(1,1,Z+.02);g.add(ap);var pt=pm(gC(.92*rg(2.6),1.24*q,.95,20,true,-.5,1.0),A0,0,2.2,0);pt.scale.set(1.02,1,Z+.03);g.add(pt);var ta=pm(gB(.62,.36,.05),mt('toppe',0xdccba4,.95),0,1.2,1.17*q);g.add(ta);[[.3,1.0],[-.4,.86],[.1,2.3]].forEach(function(p){var u=pm(gS(.1,8,6),mc(0x8a3a1a,.9),p[0],p[1],1.15*rg(p[1])-(p[1]>2?.12:0));u.scale.set(1.3,.8,.12);g.add(u)})}
    if(o.outfit==='armatura'){var pl=pm(gL('coraz'+o.body,[[1.24,1.72],[1.2,2.1],[1.04,2.55],[.78,3.04],[.5,3.3]].map(function(p){return[p[0]*rg(p[1]),p[1]]})),steel);pl.scale.set(1.05,1,Z+.06);g.add(pl);g.add(pm(gS(.14,12,8),gold2,0,2.45,.98*rg(2.45)));[-1,1].forEach(function(q){var pa=pm(gS(.54,16,10,0,PI*2,0,PI*.55),steel,q*.98*rg(2.8),2.84,0);pa.rotation.z=-q*.45;g.add(pa);for(var n=0;n<4;n++)g.add(pm(gS(.05,6,5),gold2,q*(.72+n*.17)*rg(2.8),2.96-n*.13,.42))});var am=pm(gS(.16,10,8),mc(0x3a4048,.6),.42,2.1,1.0*rg(2.1));am.scale.z=.25;g.add(am)}
    if(o.body==='gobbo'){var go=pm(gS(.78,20,14),X.robe,.18,2.75,-.62);go.scale.set(1.05,1,.85);g.add(go);var tp=pm(gB(.5,.42,.05),mt('toppe',0xc89a5a,.9),.2,3.0,-1.2);tp.rotation.x=.5;g.add(tp)}
    return g},
  cape:function(o,X){var g=new T.Group();if(o.cape==='none')return g;var c=pm(gC(.86,1.75,2.75,24,true,PI*.6,PI*.8),X.cape,0,1.9,-.1);c.scale.set(1,1,.86);g.add(c);[-1,1].forEach(function(q){g.add(pm(gS(.13,10,8),gold2,q*.62,3.05,.42))});return g},
  hair:function(o,X){var g=new T.Group(),H=X.hair;
    if(o.hair!=='bald'&&o.hair!=='cresta'){var ca=pm(gS(.6,24,16,0,PI*2,0,PI*.5),H,0,5.1,-.02);ca.rotation.x=-.36;g.add(ca);[-.3,-.06,.2].forEach(function(x,q){var c=pm(gS(.17,10,8),H,x,5.46-Math.abs(x)*.25,.36);c.scale.set(1.25,.75,.8);c.rotation.z=-.3+q*.25;g.add(c)})}
    if(o.hair==='long'){[-1,1].forEach(function(q){var l=pm(gS(.27,12,10),H,q*.45,4.75,-.08);l.scale.set(.75,1.7,1);g.add(l)});var r=pm(gS(.5,16,12),H,0,4.78,-.24);r.scale.set(1.05,1.05,.75);g.add(r)}
    if(o.hair==='bun')g.add(pm(gS(.24,12,10),H,0,5.68,-.22));
    if(o.hair==='coda'){g.add(pm(gS(.16,10,8),H,0,5.35,-.56));var tl=pm(gK(.18,1.0,10),H,0,4.85,-.66);tl.rotation.x=PI+.25;g.add(tl)}
    if(o.hair==='cresta')for(var k=0;k<5;k++){var cn=pm(gK(.12,.5,6),H,0,5.42+Math.sin(k/4*PI)*.18,.38-k*.22);cn.rotation.x=-.3+k*.18;g.add(cn)}
    if(o.hair==='ricci')for(k=0;k<14;k++){var a=k/14*PI*2,yy=5.2+(k%2)*.15;g.add(pm(gS(.17,8,6),H,Math.cos(a)*.5,yy,Math.sin(a)*.5-.05))}
    return g},
  beard:function(o,X){var g=new T.Group(),H=X.hair;
    if(o.beard==='baffi')[-1,1].forEach(function(s){var b=pm(gS(.1,8,6),H,s*.12,4.9,.52,false);b.scale.set(1.6,.6,.7);g.add(b)});
    else if(o.beard==='corta'||o.beard==='lunga'){[[-.36,4.86,.22,.19],[-.26,4.68,.36,.2],[0,4.62,.42,.22],[.26,4.68,.36,.2],[.36,4.86,.22,.19]].forEach(function(b){g.add(pm(gS(b[3],12,10),H,b[0],b[1],b[2]))});[-1,1].forEach(function(q){var m=pm(gS(.12,10,8),H,q*.13,4.885,.53);m.scale.set(1.35,.55,.6);m.rotation.z=-q*.25;g.add(m)});
      if(o.beard==='lunga')[[0,4.4,.44,.25],[-.14,4.5,.4,.2],[.14,4.5,.4,.2],[0,4.18,.46,.17]].forEach(function(b){g.add(pm(gS(b[3],12,10),H,b[0],b[1],b[2]))})}
    else if(o.beard==='pizzetto'){var pz=pm(gK(.1,.3,8),H,0,4.62,.44,false);pz.rotation.x=PI+.4;g.add(pz)}
    return g},
  face:function(o,X){var g=new T.Group(),sk=X.skin,E=o.eyes,D=TESTE[o.testa]||TESTE.uovo,K=o.testa,lab=X.labbra;function Z(x,y){return zf(K,x,y)}
    [-1,1].forEach(function(s){var gr=(s>0?1.12:.94)*(E==='grandi'?1.28:1),x=s*D.dx,y=D.oy+(s>0?.012:-.008),ey=new T.Group();ey.position.set(x,y,Z(x,y)+.012);ey.rotation.y=s*.16;ey.scale.setScalar(gr);g.add(ey);var vv=new T.Group();ey.add(vv);g.userData['o'+(s>0?1:0)]=vv;
      function palp(giu,mat){var l=pm(gS(.158,20,12,0,PI*2,0,PI/2),mat||sk,0,0,0,false);l.rotation.x=giu;ey.add(l);return l}
      if(E==='felici'){ey.add(pm(tubo('fel',[[-.11,-.03,.05],[-.05,.05,.075],[.05,.05,.075],[.11,-.03,.05]],[.03,.036,.036,.03],8),DARK,0,0,0,false))}
      else if(E==='bottoni'){var bt=pm(gC(.135,.135,.05,20),mt('legno',s>0?0xb0342c:0x2f6f86,.5),0,0,.06,false);bt.rotation.x=PI/2;ey.add(bt);[[1,1],[-1,1],[1,-1],[-1,-1]].forEach(function(q){ey.add(pm(gS(.02,6,5),DARK,q[0]*.035,q[1]*.035,.088,false))});[.78,-.78].forEach(function(r){var f=pm(gB(.12,.014,.014),WHITE,0,0,.094,false);f.rotation.z=r;ey.add(f)})}
      else{var sp=E==='sporgenti'?.13:0,w=pm(gS(.148,20,16),OCCHIO,0,0,sp,false);ey.add(w);if(sp){var pe=pm(gC(.09,.12,.2,12),sk,0,0,.03,false);pe.rotation.x=PI/2;ey.add(pe)}
        var px=E==='strabici'?-s*.062:s>0?-.012:.008,py=E==='strabici'?s*.03:-.006,pr=E==='strabici'?(s>0?.05:.066):E==='sporgenti'?.045:.074;
        var ir=pm(gS(pr*1.42,16,12),mc(X.iride,.35),px*.92,py,sp+.078,false);ir.scale.z=.72;vv.add(ir);
        if(E==='stelle'){for(var k5=0;k5<2;k5++){var st=pm(gK(.105,.03,3),mc(0xffd24a,.4),0,0,.15+k5*.004,false);st.rotation.x=PI/2;st.rotation.y=k5*PI;vv.add(st)}}
        else{var pu=pm(gS(pr,14,10),DARK,px,py,sp+.112,false);pu.scale.z=.62;vv.add(pu);var lu=pm(gS(.02,8,6),BRILLO,px+.028,py+.036,sp+.158,false);vv.add(lu)}
        if(E!=='sporgenti')palp(E==='assonnati'?.62:E==='stelle'||E==='grandi'?-.75:-.16);
        // borsa sotto l'occhio
        if(E!=='grandi')ey.add(pm(tubo('borsa',[[-.13,-.07,.05],[-.05,-.135,.085],[.05,-.135,.085],[.13,-.07,.05]],[.016,.03,.03,.016],8),sk,0,0,0,false))}
      if(o.brows!=='nessuna'){var fo=o.brows==='folte',bx=s*(D.dx+.01),by=D.oy+(E==='grandi'?.25:.205),bg=new T.Group();bg.position.set(bx,by,Z(bx,by)+.05);bg.rotation.y=s*.3;bg.rotation.z=(o.brows==='arrabbiate'?-s*.42:s*.14)+(s>0?.09:0);g.add(bg);
        bg.add(pm(tubo('ciglio'+(fo?1:0),[[-.16,-.02,0],[-.04,.035,.02],[.08,.03,.015],[.18,-.03,-.03]],fo?[.035,.066,.06,.022]:[.018,.032,.028,.012],8),X.hair,0,0,0,false));if(fo)[-.1,0,.1].forEach(function(u){var c=pm(gK(.03,.13,5),X.hair,u,.075,.0,false);c.rotation.z=-u*3;bg.add(c)})}
      // orecchie: padiglione scavato, ognuna diversa
      var ex=s*(.53*D.sc[0]),ea=new T.Group();ea.position.set(ex,D.oy-.12,.02);g.add(ea);ea.scale.x=s;g.userData['r'+(s>0?1:0)]=ea;
      if(o.ears==='elfo'||o.ears==='asino'){var as=o.ears==='asino',eg=as?tubo('asino',[[0,0,0],[.1,.22,0],[.16,.5,-.02],[.12,.82,-.06]],[.07,.15,.15,.02],12,.45):tubo('elfo',[[-.03,0,0],[.2,.05,0],[.42,.14,-.05],[.66,.27,-.12]],[.1,.15,.09,.01],12,.4);var e1=pm(eg,as?mt('lana',0x8f8178,.95):sk);ea.add(e1);var e2=pm(eg,X.dentro,.02,.015,.035,false);e2.scale.set(.86,.86,.72);ea.add(e2)}
      else{var gg=o.ears==='grandi',r=gg?.25:.145,e3=pm(gS(r,18,14),sk,gg?.14:.05,gg?.04:0,0);e3.scale.set(.8,1.12,.36);e3.rotation.y=-.5;ea.add(e3);var e4=pm(gS(r*.68,14,10),X.dentro,gg?.16:.06,gg?.03:0,r*.17,false);e4.scale.set(.75,1.1,.3);e4.rotation.y=-.5;ea.add(e4)}
      if(o.jewel==='orecchini')ea.add(pm(gT(.075,.02,8,16),gold2,.09,-.24,.02,false));
      // guance dipinte: due dischi di pittura, come sui burattini
      {var gx=s*(D.dx+.13),gy=D.oy-.19,gu=pm(gC(.1,.1,.012,20),o.blush?PIT1:PIT0,gx,gy,Z(gx,gy)+.004,false);gu.rotation.set(PI/2,0,0);gu.rotation.order='YXZ';gu.rotation.y=s*.62;if(o.blush||(o.skin>>16)>0xd0)g.add(gu)}
      if(o.freckles)for(var q=0;q<4;q++){var fx=s*(D.dx-.04+q*.055),fy=D.oy-.17-(q%2)*.05;g.add(pm(gS(.017,5,4),mc(0x8a4a2a,.8),fx,fy,Z(fx,fy)+.004,false))}
      // il taglio della mascella, dal lato della bocca al mento: è un burattino
      if(o.beard==='none'||o.beard==='baffi'){var jx=s*.155,j0=D.by-.05,pp=[0,1,2,3].map(function(u){var yy=j0-u*.075;return[jx,yy,Z(jx,yy)-.004]});g.add(pm(tubo('masc'+K+s,pp,[.009,.011,.011,.008],6),TAGLIO,0,0,0,false))}
    });
    // naso
    var ny=D.ny,nz=Z(0,ny),N=new T.Group();N.position.set(0,ny,nz-.03);g.add(N);g.userData.naso=N;var n0=o.nose;
    if(n0==='lungo'){N.add(pm(tubo('nl',[[0,0,0],[.01,.02,.2],[-.01,.05,.42],[.015,.03,.64],[0,.04,.8]],[.1,.085,.07,.062,.05],14),sk));[.24,.46].forEach(function(z,q){var an=pm(gT(.078-q*.012,.012,6,16),TAGLIO,0,.03,z,false);N.add(an)});var fg=pm(tubo('foglia',[[0,.08,.6],[.02,.17,.62],[.09,.22,.63]],[.01,.035,.008],8,.4),mc(0x5f9a3e,.8));N.add(fg)}
    else if(n0==='aquilino'){N.add(pm(tubo('aq',[[0,.2,-.02],[0,.14,.13],[0,.02,.24],[0,-.1,.22],[0,-.13,.13]],[.045,.075,.085,.075,.045],14),sk));[-1,1].forEach(function(s){N.add(pm(gS(.055,10,8),sk,s*.065,-.045,.09))})}
    else if(n0==='maialino'){var gr=pm(gC(.125,.15,.17,20),sk,0,0,.1);gr.rotation.x=PI/2;N.add(gr);N.add(pm(gT(.112,.028,8,20),sk,0,0,.18));[-1,1].forEach(function(s){var b=pm(gS(.034,8,6),DARK,s*.048,0,.18,false);b.scale.set(.8,1.3,.4);N.add(b)})}
    else if(n0==='rosso'){N.add(pm(gS(.18,20,16),mt('legno',0xd8261e,.35),0,.01,.13));var hl=pm(gS(.03,8,6),BRILLO,-.05,.08,.285,false);N.add(hl)}
    else if(n0==='piccolo'){N.add(pm(tubo('np',[[0,.05,-.02],[0,.03,.07],[0,.05,.13]],[.05,.055,.045],12),sk))}
    else{N.add(pm(gS(.155,20,16),sk,.012,-.01,.09));[-1,1].forEach(function(s){N.add(pm(gS(.085,12,10),sk,s*.115,-.045,.05));N.add(pm(gS(.026,8,6),DARK,s*.07,-.115,.12,false))});N.add(pm(gS(.036,8,6),sk,.1,.06,.17));var pe=pm(gC(.004,.004,.09,4),DARK,.12,.11,.2,false);pe.rotation.z=-.6;N.add(pe)}
    // bocca: una fessura vera, con labbra, denti e lingua
    var M0=o.mouth,by=D.by,bz=Z(0,by),B=new T.Group();B.position.set(0,by,bz);g.add(B);g.userData.bocca=B;var W1=mt('legno',0xf3e6c0,.5),LI=mt('legno',0xd4566a,.5);
    function labbro(id,p,r){B.add(pm(tubo(id,p,r,8),lab,0,0,0,false))}
    function buca(w,h,x,y){var m=pm(gS(1,18,12),DARK,x||0,y||0,-.025,false);m.scale.set(w,h,.055);B.add(m)}
    function dente(x,y,w,h,r){var d=pm(gB(w,h,.05),W1,x,y,.028,false);d.rotation.z=r||0;B.add(d)}
    if(M0==='neutra')labbro('ln',[[-.13,.01,-.02],[-.04,-.005,.012],[.05,.004,.012],[.14,-.015,-.02]],[.012,.022,.022,.012]);
    else if(M0==='stupita'){buca(.085,.11);B.add(pm(gT(.09,.024,8,20),lab,0,0,.01,false));B.children[B.children.length-1].scale.y=1.25;dente(0,.075,.07,.045)}
    else if(M0==='ghigno'){labbro('lg',[[-.13,-.05,-.03],[-.02,-.05,.02],[.1,.0,.01],[.2,.095,-.07]],[.012,.024,.026,.014]);dente(.09,-.025,.045,.06,.3)}
    else if(M0==='dentoni'){buca(.15,.06);labbro('ld',[[-.17,.045,-.06],[-.08,.055,.02],[.08,.055,.02],[.17,.045,-.06]],[.014,.024,.024,.014]);dente(-.045,-.03,.082,.15,.03);dente(.045,-.026,.08,.14,-.05)}
    else if(M0==='sdentato'){buca(.19,.095,0,-.01);labbro('ls1',[[-.21,.05,-.08],[-.09,.075,.01],[.09,.075,.01],[.21,.05,-.08]],[.014,.024,.024,.014]);labbro('ls2',[[-.21,.045,-.08],[-.1,-.1,.01],[.1,-.1,.01],[.21,.045,-.08]],[.014,.026,.026,.014]);dente(-.1,.03,.06,.07,.12);dente(.07,.035,.05,.06,-.1);dente(-.01,-.065,.055,.06,.08)}
    else if(M0==='zanne'){labbro('lz',[[-.18,-.03,-.06],[-.07,-.055,.02],[.07,-.055,.02],[.18,-.03,-.06]],[.016,.034,.034,.016]);[-1,1].forEach(function(s){var z=pm(tubo('zanna',[[0,0,0],[.012,.08,.02],[.0,.17,.0]],[.036,.03,.004],8),W1,s*.115,-.04,.01,false);z.scale.x=s;B.add(z)})}
    else if(M0==='lingua'){buca(.13,.075);labbro('ll',[[-.15,.04,-.04],[-.07,.06,.02],[.07,.06,.02],[.15,.04,-.04]],[.012,.022,.022,.012]);B.add(pm(tubo('lin',[[0,-.02,-.02],[.02,-.05,.07],[.04,-.14,.09],[.05,-.21,.065]],[.05,.07,.07,.03],10,.42),LI,0,0,0,false))}
    else{buca(.16,.06,0,-.005);labbro('l1',[[-.19,.07,-.07],[-.09,.028,.02],[.09,.028,.02],[.19,.07,-.07]],[.012,.02,.02,.012]);labbro('l2',[[-.19,.066,-.07],[-.1,-.055,.015],[.1,-.055,.015],[.19,.066,-.07]],[.012,.026,.026,.012]);dente(-.03,.012,.07,.05,.04);dente(.05,.014,.065,.045,-.03)}
    // occhiali
    var oz=Z(D.dx,D.oy)+.17;
    if(o.glasses==='tondi'){[-1,1].forEach(function(s){g.add(pm(gT(.185,.024,8,24),gold2,s*(D.dx+.01),D.oy,oz,false));var v=pm(GEO('lente',function(){return new T.CircleGeometry(.18,24)}),VETRO,s*(D.dx+.01),D.oy,oz-.004,false);g.add(v)});g.add(pm(gB(Math.max(.03,D.dx*2-.34),.026,.026),gold2,0,D.oy+.03,oz,false))}
    else if(o.glasses==='monocolo'){g.add(pm(gT(.19,.024,8,24),gold2,D.dx,D.oy,oz,false));g.add(pm(GEO('lente',function(){return new T.CircleGeometry(.18,24)}),VETRO,D.dx,D.oy,oz-.004,false));g.add(pm(tubo('cat',[[.38,5.0,.4],[.45,4.8,.42],[.4,4.55,.45]],[.01,.01,.01],5),gold2,0,0,0,false))}
    else if(o.glasses==='benda'){var bn=pm(gS(.185,16,12),mt('cuoio',0x3a2a22,.6),D.dx,D.oy,oz-.13,false);bn.scale.set(1,1,.62);g.add(bn);var bd=pm(gT(.565,.022,6,32),mt('cuoio',0x3a2a22,.6),0,D.oy+.1,.03,false);bd.scale.set(D.sc[0],D.sc[2],1);bd.rotation.set(PI/2,.22,0);g.add(bd)}
    return g},
  pet:function(o,X){var g=new T.Group(),v=o.pet;if(v==='none')return g;var c=new T.Group();c.position.set(1.32,3.12,-.05);c.scale.setScalar(1.15);c.rotation.y=.25;g.add(c);g.userData.c=c;function a(geo,m,x,y,z,sx,sy,sz){var q=pm(geo,m,x,y,z);if(sx)q.scale.set(sx,sy,sz);c.add(q);return q}
    function oc(x,y,z,r){[-1,1].forEach(function(s){a(gS(r,10,8),OCCHIO,s*x,y,z);a(gS(r*.55,8,6),DARK,s*x,y,z+r*.62)})}
    if(v==='topo'){var P=mt('lana',0x9a8f8a,.95),R1=mc(0xe8a0a0,.7);a(gS(.3,16,12),P,0,.26,0,1,.9,1.15);a(gS(.21,16,12),P,0,.56,.16,1,.95,1.15);[-1,1].forEach(function(s){a(gS(.14,12,10),P,s*.18,.74,.08,1,1,.35);a(gS(.09,10,8),R1,s*.18,.74,.12,1,1,.3)});a(gS(.045,8,6),R1,0,.54,.42);oc(.09,.62,.33,.045);a(tubo('codat',[[0,.16,-.3],[.2,.1,-.5],[.42,.25,-.5],[.45,.45,-.42]],[.035,.03,.022,.01],8),R1,0,0,0);a(gK(.16,.16,3),mc(0xffcf4a,.6),0,.32,.38)}
    else if(v==='rana'){var V=mt('cuoio',0x5fae3e,.45);a(gS(.32,18,14),V,0,.24,0,1.15,.8,1);[-1,1].forEach(function(s){a(gS(.14,12,10),V,s*.17,.5,.1);a(gS(.13,10,8),V,s*.32,.1,.12,.9,.6,1.5)});oc(.17,.53,.2,.075);a(tubo('brana',[[-.22,.3,.24],[-.1,.23,.32],[.1,.23,.32],[.22,.3,.24]],[.012,.018,.018,.012],6),DARK,0,0,0);var cr=a(gC(.13,.1,.12,8),gold2,0,.55,-.05)}
    else if(v==='gufo'){var G=mt('lana',0x8a5a36,.95),G2=mt('lana',0xe0c090,.95);a(gS(.32,18,14),G,0,.36,0,.95,1.25,.9);a(gS(.22,14,10),G2,0,.28,.14,.9,1.2,.7);[-1,1].forEach(function(s){a(gS(.13,14,10),G2,s*.13,.58,.2,1,1,.5);var w=a(gS(.2,12,10),G,s*.3,.36,-.02,.4,1.25,.9);var k=a(gK(.07,.18,6),G,s*.17,.82,.04);k.rotation.z=-s*.4});oc(.13,.58,.25,.085);var bk=a(gK(.05,.13,6),mc(0xf0a030,.5),0,.5,.3);bk.rotation.x=PI*.8}
    else gallo(c,0,.02,0,.8);
    return g},
  head:function(o,X){var g=new T.Group(),h=X.hat;
    if(o.head==='brim'){var te=pm(GEO('tesa',function(){var q=new T.CylinderGeometry(.98,.98,.06,48,1),p=q.attributes.position;for(var i=0;i<p.count;i++){var a=Math.atan2(p.getX(i),p.getZ(i)),r=Math.hypot(p.getX(i),p.getZ(i));p.setY(i,p.getY(i)+(Math.cos(a*2+.5)*-.13+Math.sin(a*3)*.05)*r)}q.computeVertexNormals();return q}),h,0,5.5,.02);g.add(te);var ca=pm(gL('calotta',[[.6,0],[.58,.25],[.5,.62],[.36,.7],[0,.62]]),h,0,5.48,.02);ca.rotation.z=.07;g.add(ca);var na=pm(gC(.6,.61,.13,26),mt('cuoio',0x8a5a2a,.6),0,5.6,.02);g.add(na);g.add(pm(gT(.09,.025,6,14),gold2,.0,5.6,.62));var f=pm(gK(.07,.9,6),mc(0xe8dcc0,.7),.5,6.0,.1);f.rotation.z=-.5;g.add(f)}
    else if(o.head==='hood'){var hd=pm(gS(.68,26,18,0,PI*2,0,PI*.64),h,0,5.1,-.02);hd.rotation.x=-.86;hd.scale.set(1,1.08,1.05);g.add(hd);}
    else if(o.head==='beret'){var be=pm(gS(.62,20,10),h,.08,5.52,-.02);be.scale.set(1,.32,1);be.rotation.z=-.18;g.add(be);g.add(pm(gC(.04,.04,.14,6),h,.06,5.74,0))}
    else if(o.head==='top'){g.add(pm(gC(.8,.8,.06,28),h,0,5.48,.02));g.add(pm(gC(.46,.46,1.05,22),h,0,6.02,.02));g.add(pm(gC(.47,.47,.16,22),mc(0x8a1a1a,.6),0,5.6,.02))}
    else if(o.head==='bandana'){g.add(pm(gS(.58,20,12,0,PI*2,0,PI*.42),h,0,5.1,-.03));g.add(pm(gS(.12,8,6),h,0,5.2,-.6))}
    else if(o.head==='crown'){var cr=new T.Group();cr.position.set(0,5.52,.02);g.add(cr);cr.add(pm(gC(.46,.46,.22,20,true),gold2,0,0,0));
      for(var k=0;k<6;k++){var a=k/6*PI*2;cr.add(pm(gK(.09,.3,4),gold2,Math.cos(a)*.44,.24,Math.sin(a)*.44));cr.add(pm(gS(.05,6,4),mc(k%2?0xc82a2a:0x2a6ac8,.3),Math.cos(a)*.47,0,Math.sin(a)*.47,false))}}
    else if(o.head==='elmo'){g.add(pm(gS(.6,20,12,0,PI*2,0,PI*.5),steel,0,5.12,-.02));g.add(pm(gB(.08,.5,.08),steel,0,5.05,.6));var cr2=pm(gB(.06,.3,1.0),h,0,5.75,-.05);g.add(cr2)}
    else if(o.head==='pentola'){var pe=new T.Group();pe.position.set(0,5.42,0);pe.rotation.z=.16;g.add(pe);pe.add(pm(gC(.62,.58,.56,28),rame,0,.24,0));pe.add(pm(gT(.62,.035,8,28),rame,0,-.03,0));pe.children[1].rotation.x=PI/2;var ma=pm(gC(.05,.06,.8,10),mt('legno',0x6a3e20,.7),1.0,.26,0);ma.rotation.z=PI/2-.12;pe.add(ma);pe.add(pm(gS(.2,12,8),mc(0x3a1a10,.9),-.2,.3,.5));pe.children[3].scale.set(1,.7,.35);g.userData.balla=pe}
    else if(o.head==='gallina'){var ne=pm(gT(.4,.15,10,22),mt('lana',0xc89a4a,.95),0,5.6,0);ne.rotation.x=PI/2;g.add(ne);for(var pq=0;pq<9;pq++){var pa=pm(gC(.012,.012,.36,4),mc(0xe0b860,.9),Math.cos(pq*.7)*.48,5.6,Math.sin(pq*.7)*.48);pa.rotation.set(pq,0,1.1);g.add(pa)}g.userData.balla=gallo(g,0,5.55,0,1)}
    else if(o.head==='candela'){var cd=new T.Group();cd.position.set(0,5.55,0);g.add(cd);cd.add(pm(gC(.34,.4,.08,20),gold2,0,0,0));cd.add(pm(gC(.17,.19,.55,14),mc(0xf6ecd0,.6),0,.3,0));[[.17,.42],[-.15,.32],[.05,.38]].forEach(function(p,n){var gc=pm(gS(.05,8,6),mc(0xf6ecd0,.6),p[0],p[1],n===2?.17:.05);gc.scale.y=2.4;cd.add(gc)});var fi=pm(gS(.09,12,10),new T.MeshBasicMaterial({color:0xffc24a}),0,.72,0,false);fi.scale.set(.8,1.7,.8);cd.add(fi);var al=new T.Sprite(ALONE());al.position.y=.72;al.scale.set(1.5,1.5,1);cd.add(al);g.userData.balla=cd;g.userData.fiamma=fi}
    else if(o.head==='fungo'){g.add(pm(gC(.4,.44,.2,18),mt('legno',0xf3e6c8,.8),0,5.5,0));var fu=pm(gL('cfungo',[[0,-.06],[.86,-.1],[1.0,.0],[.95,.2],[.66,.52],[.3,.68],[0,.7]]),h,0,5.6,0);fu.rotation.z=-.1;g.add(fu);[[0,.62,.42,.15],[.55,.4,.5,.12],[-.58,.42,.42,.16],[-.25,.56,-.4,.13],[.62,.44,-.25,.13],[.1,.28,.86,.1]].forEach(function(p){var po=pm(gS(p[3],12,8),mc(0xfff4da,.8),p[0],5.6+p[1],p[2]);po.scale.y=.5;g.add(po)});g.userData.balla=fu}
    else if(o.head==='pesce'){var ps=new T.Group();ps.position.set(0,5.72,0);ps.rotation.y=.5;g.add(ps);var Q=mt('cuoio',0x6f9ab0,.3);var co=pm(gS(.34,20,14),Q,0,0,.1);co.scale.set(.6,.8,2.2);ps.add(co);var cu=pm(gK(.34,.42,4),Q,0,.05,-.82);cu.rotation.x=PI/2;cu.scale.x=.3;ps.add(cu);var pn=pm(gK(.2,.35,4),Q,0,.32,0);pn.scale.x=.25;ps.add(pn);[-1,1].forEach(function(s){ps.add(pm(gS(.09,10,8),OCCHIO,s*.13,.09,.6));ps.add(pm(gS(.045,8,6),DARK,s*.19,.09,.64))});ps.add(pm(gT(.09,.03,6,12),mc(0xe07a6a,.6),0,-.04,.85));g.userData.balla=ps}
    else if(o.head==='giullare'){[[-1,0xc8302a],[1,0x2f6f86],[0,0xe0a030]].forEach(function(q){var s=q[0],b=pm(tubo('giu'+s,s?[[s*.12,5.35,.05],[s*.45,5.85,.05],[s*.95,5.85,.1],[s*1.15,5.4,.18]]:[[0,5.35,-.1],[0,5.95,-.2],[0,5.95,-.75],[0,5.5,-1.0]],[.42,.36,.2,.06],16),mt('stoffa',q[1],.85));g.add(b);g.add(pm(gS(.11,12,10),gold2,s*1.17,s?5.32:5.42,s?.19:-1.03))});var fa=pm(gT(.55,.1,8,28),mt('stoffa',0xe0a030,.85),0,5.34,0);fa.rotation.x=PI/2;g.add(fa)}
    else if(o.head==='fiori'){var tr=pm(gT(.52,.06,6,24),mc(0x3a7a2a,.8),0,5.42,0);tr.rotation.x=PI/2;g.add(tr);for(var q=0;q<8;q++){var b=q/8*PI*2;g.add(pm(gS(.09,8,6),mc([0xe84a7a,0xf2d04a,0xf2f2ee,0xb88ae0][q%4],.6),Math.cos(b)*.52,5.47,Math.sin(b)*.52,false))}}
    return g},
  collar:function(o,X){var g=new T.Group();
    if(o.collar==='gorgiera')for(var k=0;k<14;k++){var a=k/14*PI*2,b=pm(gS(.24,10,8),X.collar,Math.sin(a)*.72,3.2,Math.cos(a)*.62);b.scale.set(1,.62,1);g.add(b)}
    else if(o.collar==='sciarpa'){var s=pm(gT(.66,.25,12,28),X.collar,0,3.22,0);s.rotation.x=PI/2;s.scale.y=.9;g.add(s);var tl=pm(gS(.24,10,10),X.collar,.42,2.6,.88);tl.scale.set(1,2.3,.5);tl.rotation.set(-.3,0,.14);g.add(tl)}
    if(o.jewel==='collana'){var nk=pm(gT(.78,.05,8,28),gold2,0,2.85,.12);nk.rotation.x=PI/2-.4;g.add(nk);g.add(pm(gS(.14,10,8),mc(0xd8303f,.25,.2),0,2.5,.95))}
    return g},
  /* gli oggetti stanno in una mano (o in bocca, o in braccio): `userData.in` dice a quale parte del corpo agganciarli */
  prop:function(o,X){var g=new T.Group(),LM=mc(0x6a3e20,.7),v=o.prop;g.userData.in=v==='pipa'?'HI':v==='fiore'||v==='liuto'?'B':v==='libro'||v==='lanterna'?'A0':'A1';
    if(v==='pipa'){var st=pm(gC(.022,.022,.34,6),LM,.2,4.83,.62);st.rotation.set(.5,0,PI/2.3);g.add(st);g.add(pm(gC(.075,.055,.15,10),LM,.36,4.86,.72))}
    else if(v==='fiore'){for(var k=0;k<6;k++)g.add(pm(gS(.11,8,6),mc(0xf0567f,.7),-.66+Math.cos(k*1.047)*.15,2.72+Math.sin(k*1.047)*.15,.82));g.add(pm(gS(.1,8,6),mc(0xffd24a,.6),-.66,2.72,.9))}
    else if(v==='liuto'){var lu=new T.Group();lu.position.set(-.1,1.95,1.32);lu.rotation.z=1.0;g.add(lu);var lb=pm(gS(.72,18,12),mc(0xc8853a,.6),0,0,0);lb.scale.set(1,1.2,.42);lu.add(lb);lu.add(pm(gB(.2,1.7,.13),LM,0,1.45,0));lu.add(pm(gB(.36,.4,.13),LM,0,2.35,-.05));lu.add(pm(GEO('lucirc',function(){return new T.CircleGeometry(.2,18)}),DARK,0,.15,.31))}
    else if(v==='boccale'){g.add(pm(gC(.3,.33,.66,16),mc(0xb8793c,.7),0,.2,.12));[.02,.4].forEach(function(y){var t=pm(gT(.325,.035,6,18),steel,0,y,.12);t.rotation.x=PI/2;g.add(t)});[[0,0],[.16,.07],[-.15,.05],[.02,-.14]].forEach(function(p){g.add(pm(gS(.17,10,8),mc(0xfff4da,.9),p[0],.56,.12+p[1]))});var mn=pm(gT(.19,.05,6,14),LM,.42,.2,.12);g.add(mn)}
    else if(v==='libro'){var bb=new T.Group();bb.position.set(0,.18,.3);bb.rotation.set(-.5,.25,0);g.add(bb);bb.add(pm(gB(.95,.74,.1),mc(0x9a2a3a,.8),0,0,0));bb.add(pm(gB(.85,.66,.16),mc(0xf6ecd2,.95),.02,0,.03));bb.add(pm(gB(.95,.74,.05),mc(0x9a2a3a,.8),0,0,.13))}
    else if(v==='spada'){var sw=new T.Group();sw.rotation.x=1.15;g.add(sw);sw.add(pm(gB(.2,2.1,.06),steel,0,1.35,0));var pu=pm(gK(.14,.3,4),steel,0,2.52,0);pu.rotation.y=PI/4;sw.add(pu);sw.add(pm(gB(.8,.14,.18),gold2,0,.28,0));sw.add(pm(gS(.12,10,8),gold2,0,-.32,0));sw.add(pm(gC(.07,.07,.5,8),LM,0,0,0))}
    else if(v==='lanterna'){var ln=new T.Group();ln.position.set(0,-.6,.12);g.add(ln);ln.add(pm(gC(.27,.3,.08,6),DARK,0,-.3,0));ln.add(pm(gC(.24,.26,.52,6),new T.MeshBasicMaterial({color:0xffcf6a}),0,0,0));ln.add(pm(gK(.32,.24,6),DARK,0,.36,0));ln.add(pm(gT(.14,.025,6,12,PI),DARK,0,.46,0))}
    return g}
};
/* braccio e gamba: gruppi con il perno su spalla e anca */
function braccio(q,X,o){var a=new T.Group(),sx=(SAGOME[o.body]||SAGOME.normale)(2.75);a.position.set(q*.93*sx,2.78,0);a.add(pm(gS(.35,16,12),X.robe,0,0,0));
  var b=pm(tubo('man'+q,[[0,0,0],[q*.16,-.38,.0],[q*.36,-.78,.03]],[.3,.27,.33],14),X.robe);a.add(b);var p=pm(gT(.28,.085,8,18),X.collar,q*.37,-.8,.03);p.rotation.set(PI/2,q*.36,0);a.add(p);
  // polso di legno col perno, mano grande con tre dita e il pollice
  a.add(pm(gC(.13,.13,.24,12),X.skin,q*.41,-.94,.04));a.add(pm(gS(.055,8,6),TAGLIO,q*.41,-.92,.17));var m=pm(gS(.27,18,14),X.skin,q*.45,-1.2,.05);m.scale.set(.86,1,.8);a.add(m);
  [-1,0,1].forEach(function(k){a.add(pm(tubo('dito'+k+q,[[q*.45+k*.13,-1.3,.07],[q*.46+k*.16,-1.48,.13],[q*.45+k*.14,-1.58,.22]],[.095,.1,.07],10),X.skin))});a.add(pm(tubo('poll'+q,[[q*.32,-1.12,.12],[q*.2,-1.2,.25],[q*.2,-1.31,.31]],[.09,.1,.07],10),X.skin));
  var h=new T.Group();h.position.set(q*.45,-1.32,.18);h.rotation.x=1.05;a.add(h);a.userData.mano=h;return a}
function gamba(q,X,o){var l=new T.Group();l.position.set(q*.48,1.05,0);var C=o.calze==='tinta'?mt('lana',0x7a4a3a,.95):CALZE(),B=mt('cuoio',0x7a4826,.55);l.add(pm(gC(.21,.19,.95,14),C,0,-.35,0));
  l.add(pm(gC(.27,.25,.24,16),B,0,-.66,0));var r=pm(gT(.26,.06,8,18),mt('cuoio',0xa8703c,.6),0,-.55,0);r.rotation.x=PI/2;l.add(r);
  l.add(pm(tubo('scarpa',[[0,-.82,-.24],[0,-.78,.08],[0,-.8,.45],[0,-.7,.74],[0,-.5,.82]],[.22,.29,.29,.17,.06],16,.82),B));l.add(pm(gS(.085,10,8),gold2,0,-.44,.84));var u=pm(gB(.44,.08,.95),mc(0x2c1a10,.9),0,-1.0,.14);l.add(u);var fb=pm(gB(.26,.2,.05),gold2,0,-.62,.42);fb.rotation.x=-1.0;l.add(fb);return l}
var CZM=null;function CALZE(){if(CZM)return CZM;var c=mk(8,64),x=c.getContext('2d');for(var i=0;i<8;i++){x.fillStyle=i%2?'#f3e4c0':'#b8322a';x.fillRect(0,i*8,8,8)}var t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return CZM=new T.MeshStandardMaterial({map:t,roughness:.95})}
var FIGKEYS={hair:['hair'],beard:['beard'],eyes:['face'],brows:['face'],mouth:['face'],nose:['face'],ears:['face'],blush:['face'],freckles:['face'],glasses:['face'],jewel:['face','collar'],pet:['pet'],head:['head'],collar:['collar'],prop:['prop'],outfit:['outfit'],cape:['cape']};
var FIGCOL={robe:'robe',skin:'skin',hairc:'hair',hatc:'hat',collarc:'collar',beltc:'belt',capec:'cape'};
/* fuori dal guardaroba i ~150 pezzi di un pupazzo si fondono: una sola geometria per materiale e per parte che si muove (da ~150 a ~40 disegni) */
var MODIF=false;
function compatta(g){var F=g.userData.fig,fa=F.P.face.userData,he=F.P.head.userData,pe=F.P.pet.userData,AN=[g,F.root,F.B,F.H,fa.o0,fa.o1,fa.r0,fa.r1,fa.naso,fa.bocca,he.balla,he.fiamma,pe.c].concat(F.A,F.L).filter(Boolean),S={},inv=new T.Matrix4(),rel=new T.Matrix4(),via=[];
  g.updateMatrixWorld(true);
  g.traverse(function(m){if(!m.isMesh||AN.indexOf(m)>=0||m.material.transparent)return;var a=m;while(AN.indexOf(a)<0)a=a.parent;var k=AN.indexOf(a)+'|'+m.material.uuid;(S[k]||(S[k]={a:a,m:m.material,l:[]})).l.push(m)});
  Object.keys(S).forEach(function(k){var q=S[k];if(q.l.length<2)return;var P=[],N=[],U=[],I=[],b=0,v=new T.Vector3(),nm=new T.Matrix3();inv.copy(q.a.matrixWorld).invert();
    q.l.forEach(function(m){rel.multiplyMatrices(inv,m.matrixWorld);nm.getNormalMatrix(rel);var G=m.geometry,p=G.attributes.position,n=G.attributes.normal,u=G.attributes.uv,x=G.index,gi=rel.determinant()<0,i;
      for(i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(rel);P.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();N.push(v.x,v.y,v.z);U.push(u?u.getX(i):0,u?u.getY(i):0)}
      var c=x?x.count:p.count;for(i=0;i<c;i+=3){var A=x?x.getX(i):i,B=x?x.getX(i+1):i+1,C=x?x.getX(i+2):i+2;I.push(b+A,b+(gi?C:B),b+(gi?B:C))}b+=p.count;via.push(m)});
    var R0=new T.BufferGeometry();R0.setAttribute('position',new T.Float32BufferAttribute(P,3));R0.setAttribute('normal',new T.Float32BufferAttribute(N,3));R0.setAttribute('uv',new T.Float32BufferAttribute(U,2));R0.setIndex(I);q.a.add(new T.Mesh(R0,q.m))});
  via.forEach(function(m){m.parent.remove(m)});F.unito=true}
/* capelli, barbe e cappelli sono disegnati per la testa rotonda: qui si adattano alla forma scelta */
function vesteTesta(F,k){var D=TESTE[F.o.testa]||TESTE.uovo,p=F.P[k];if(k==='hair'||k==='head'){var sx=(D.sc[0]+(F.o.testa==='mattone'?.1:0)),sz=D.sc[2]/.96,dy=(D.sc[1]-1)*.545+(F.o.testa==='patata'?.03:0);p.scale.set(sx,1,sz);p.position.y=dy;if(k==='hair'&&F.o.head!=='none'&&F.o.head!=='fiori'&&F.o.head!=='crown'&&F.o.head!=='giullare')p.scale.y=1}
  else if(k==='beard'){p.scale.set(F.o.testa==='pera'?1.28:D.sc[0],1,1);p.position.set(0,D.by-4.80+(F.o.testa==='mento'?-.06:0),zf(F.o.testa,0,D.by-.08)-.50)}}
function figScale(F){var b=BODYS[F.o.body]||BODYS.normale,h=HEIGHTS[F.o.height]||1;F.root.scale.set(b[0],h*b[1],b[0])}
function figure(o,own){
  o=normFig(o);
  function MM(c,r){return own?new T.MeshStandardMaterial({color:new T.Color(c).convertSRGBToLinear(),roughness:r}):mc(c,r)}
  function MT(k,c,r){return mt(k,c,r,own)}
  var sc=new T.Color(o.skin),X={robe:MT(o.fant,o.robe,.9),skin:MT('legno',o.skin,.5),hair:MT('lana',o.hairc||0x2a1a10,.95),hat:MT('stoffa',o.hatc||0x2a1a10,.85),collar:MT('stoffa',o.collarc||0xcfc2a2,.9),belt:MT('cuoio',o.beltc||0x1a0f09,.6),
    labbra:MT('legno',sc.clone().multiply(new T.Color(.80,.50,.46)).getHex(),.5),dentro:MT('legno',sc.clone().multiply(new T.Color(.86,.58,.54)).getHex(),.7),iride:[0x4a7a3a,0x3a6a9a,0x7a4a1e,0x8a6a1e][((o.robe||0)+(o.skin||0))%4],cape:new T.MeshStandardMaterial({color:new T.Color(o.capec||0x6a1a2a).convertSRGBToLinear(),roughness:.85,side:T.DoubleSide})};
  var g=new T.Group(),r=new T.Group(),B=new T.Group(),H=new T.Group(),HI=new T.Group();g.add(r);r.add(B);H.position.y=HN;B.add(H);HI.scale.setScalar(HK);HI.position.set(0,HY-HN-5.05*HK,-.08*HK);H.add(HI);
  var head=pm(testaGeo(o.testa),X.skin,0,5.05,.04);HI.add(head);
  H.add(pm(gC(.24,.3,.5,14),X.skin,0,-.02,0)); // il collo di legno
  var A=[-1,1].map(function(q){var a=braccio(q,X,o);B.add(a);return a}),L=[-1,1].map(function(q){var l=gamba(q,X,o);r.add(l);return l}),P={};
  var F=g.userData.fig={o:o,X:X,P:P,own:!!own,root:r,B:B,H:H,A:A,L:L,ph:Math.random()*9,su:0};
  F.dove=function(k,p){return k==='prop'?(p.userData.in==='A0'?A[0].userData.mano:p.userData.in==='A1'?A[1].userData.mano:p.userData.in==='HI'?HI:B):k==='hair'||k==='beard'||k==='face'||k==='head'?HI:B};
  Object.keys(FIGPART).forEach(function(k){P[k]=FIGPART[k](o,X);F.dove(k,P[k]).add(P[k]);vesteTesta(F,k)});
  if(o.body==='gobbo'){H.position.set(0,HN-.28,.42)}var ts={piccola:.82,normale:1,enorme:1.24}[o.tsize]||1;H.scale.setScalar(ts);
  figScale(F);anima(g,0,0,{fermo:1});if(!MODIF)compatta(g);return g;
}
/* vita del pupazzo: passo, respiro, battito di ciglia, saluto. st: {va, siede, su (braccio destro alzato), saluta, fermo} */
function anima(g,t,dt,st){var F=g.userData.fig;if(!F)return;t+=F.ph;var o=F.o,A=F.A,L=F.L,k=st.fermo?1:Math.min(1,dt*12),w=Math.sin(t*11.5),b=Math.sin(t*1.9);
  function v(ob,ax,x){ob.rotation[ax]+=(x-ob.rotation[ax])*k}
  var cor=o.outfit==='abito'?.35:1,dx=o.prop==='boccale'||o.prop==='spada'||st.su?-1.05:null,sx=o.prop==='libro'||o.prop==='lanterna'?-1.05:null;if(o.prop==='liuto'){dx=-.75;sx=-.95}
  v(L[0],'x',st.siede?-1.45:st.va?w*.85*cor:0);v(L[1],'x',st.siede?-1.45:st.va?-w*.85*cor:0);
  v(A[0],'x',sx!=null?sx+b*.03:st.siede?-.75:st.va?-w*.75:b*.04);v(A[1],'x',dx!=null?dx+b*.03:st.siede?-.75:st.va?w*.75:-b*.04);
  v(A[0],'z',o.prop==='liuto'?.35:-.06-b*.02);v(A[1],'z',st.saluta>0?2.5+Math.sin(t*13)*.35:o.prop==='liuto'?-.3:.06+b*.02);
  var tic=Math.max(0,Math.sin(t*.37+F.ph*3)-.965)*28; // ogni tanto un tic: naso, orecchie, cappello
  F.B.position.y=st.va?Math.abs(Math.cos(t*11.5))*.1:b*.025;F.B.rotation.x=st.va?.07:0;F.B.rotation.z=st.va?w*.075:Math.sin(t*.9)*.018;var sq=st.va?1+Math.abs(w)*.035:1+b*.012;F.B.scale.set(2-sq,sq,2-sq);F.H.rotation.y=st.va?0:Math.sin(t*.55)*.24+Math.sin(t*22)*tic*.05;F.H.rotation.z=st.va?-w*.03:b*.02;F.H.rotation.x=st.va?-.05:Math.sin(t*.8)*.03-(st.guarda?.34:0);
  var fa=F.P.face.userData,gz=Math.sin(t*.43)>.35?Math.sin(t*.81)*.03:0;
  if(fa.o0){fa.o0.scale.y=(t%3.7)<.13?.08:1;fa.o1.scale.y=((t+.06)%3.7)<.13?.08:1;fa.o0.position.x=fa.o1.position.x=gz}
  if(fa.naso){fa.naso.rotation.x=(st.va?w*.05:0)+Math.sin(t*26)*tic*.09;fa.naso.rotation.y=Math.sin(t*19)*tic*.12}if(fa.r0){fa.r0.rotation.z=(st.va?w*.16:b*.03)+Math.sin(t*24)*tic*.2;fa.r1.rotation.z=-(st.va?w*.16:b*.03)+Math.sin(t*24)*tic*.2}
  if(fa.bocca){var pa=st.parla>0?Math.abs(Math.sin(t*15)):0;fa.bocca.scale.y=1+pa*.7;fa.bocca.position.y+=((TESTE[o.testa]||TESTE.uovo).by-pa*.035-fa.bocca.position.y)*k}
  var ba=F.P.head.userData;if(ba.balla){ba.balla.rotation.x=(st.va?Math.sin(t*11.5+1)*.10:b*.025)}if(ba.fiamma)ba.fiamma.scale.set(.8,1.7+Math.sin(t*17)*.25+Math.sin(t*29)*.12,.8);
  var pt=F.P.pet&&F.P.pet.userData.c;if(pt){pt.position.y=3.12+(st.va?Math.abs(w)*.12:Math.max(0,Math.sin(t*1.3+2)-.9)*2);pt.rotation.y=.25+Math.sin(t*.7)*.35}}
/* cambia un solo attributo senza ricostruire il pupazzo */
function updateFigure(g,field,val){
  var F=g.userData.fig;if(!F||F.unito)return false;F.o[field]=val;
  if(['body','testa','tsize','fant','calze'].indexOf(field)>=0)return false;
  if(field==='height'){figScale(F);return true}
  if(FIGCOL[field]){if(!F.own)return false;F.X[FIGCOL[field]].color.setHex(val).convertSRGBToLinear();return true}
  (FIGKEYS[field]||[]).forEach(function(k){var old=F.P[k],nw=FIGPART[k](F.o,F.X);if(old.parent)old.parent.remove(old);F.dove(k,nw).add(nw);F.P[k]=nw;vesteTesta(F,k)});
  return true;
}


/* ================= FUOCO: ceppi, braci, fiamme, fumo (riusabile) ================= */
var FIRETX=null;
function fireTextures(){
  if(FIRETX)return FIRETX;
  function cv(w,h,f){var c=mk(w,h),g=c.getContext('2d');f(g,w,h);return c}
  var bark=cv(128,256,function(g,w,h){g.fillStyle='#3a2414';g.fillRect(0,0,w,h);
    for(var i=0;i<46;i++){var x=Math.random()*w,wd=1+Math.random()*3;g.strokeStyle='rgba(12,6,2,'+(.5+Math.random()*.4)+')';g.lineWidth=wd;g.beginPath();g.moveTo(x,0);for(var y=0;y<=h;y+=16)g.lineTo(x+Math.sin(y*.05+i)*3,y);g.stroke()}
    for(i=0;i<30;i++){var x2=Math.random()*w;g.strokeStyle='rgba(140,100,60,'+(.15+Math.random()*.2)+')';g.lineWidth=1;g.beginPath();g.moveTo(x2,Math.random()*h);g.lineTo(x2+2,Math.random()*h);g.stroke()}
    grain(g,w,h,26)});
  var crack=cv(128,256,function(g,w,h){g.fillStyle='#000';g.fillRect(0,0,w,h);
    for(var i=0;i<34;i++){var x=Math.random()*w,y0=Math.random()*h,l=20+Math.random()*80;g.strokeStyle='rgba(255,'+(90+Math.random()*90|0)+',20,'+(.5+Math.random()*.5)+')';g.lineWidth=1+Math.random()*2.5;g.beginPath();g.moveTo(x,y0);for(var y=0;y<l;y+=8)g.lineTo(x+Math.sin(y*.2+i)*3,y0+y);g.stroke()}
    var gr=g.createLinearGradient(0,0,w,0);gr.addColorStop(0,'rgba(255,120,30,.25)');gr.addColorStop(.5,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(255,120,30,.25)');g.fillStyle=gr;g.fillRect(0,0,w,h)});
  var end=cv(128,128,function(g,w,h){var gr=g.createRadialGradient(64,64,2,64,64,64);gr.addColorStop(0,'#d8aa70');gr.addColorStop(.75,'#a8763e');gr.addColorStop(.86,'#3a2414');gr.addColorStop(1,'#1a0e06');g.fillStyle=gr;g.fillRect(0,0,w,h);
    for(var r=6;r<54;r+=4+Math.random()*3){g.strokeStyle='rgba(90,55,25,'+(.3+Math.random()*.3)+')';g.lineWidth=1;g.beginPath();g.arc(64+Math.random()*2,64+Math.random()*2,r,0,7);g.stroke()}
    g.strokeStyle='rgba(40,20,8,.6)';g.lineWidth=2;g.beginPath();g.moveTo(64,64);g.lineTo(108,40);g.stroke();grain(g,w,h,18)});
  var endHot=cv(128,128,function(g,w,h){g.fillStyle='#000';g.fillRect(0,0,w,h);var gr=g.createRadialGradient(64,64,4,64,64,60);gr.addColorStop(0,'rgba(255,200,90,1)');gr.addColorStop(.5,'rgba(255,110,20,.9)');gr.addColorStop(.85,'rgba(120,20,0,.4)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)});
  var embers=cv(256,256,function(g,w,h){g.fillStyle='#000';g.fillRect(0,0,w,h);
    for(var i=0;i<420;i++){var x=Math.random()*w,y=Math.random()*h,r=1+Math.random()*4,d=Math.hypot(x-128,y-128)/128;if(d>1)continue;var a=(1-d)*(.4+Math.random()*.6);g.fillStyle='rgba(255,'+(70+Math.random()*120|0)+',10,'+a+')';g.beginPath();g.arc(x,y,r,0,7);g.fill()}});
  var ash=cv(256,256,function(g,w,h){var gr=g.createRadialGradient(128,128,10,128,128,128);gr.addColorStop(0,'#2a1a10');gr.addColorStop(.7,'#1a120c');gr.addColorStop(1,'rgba(20,14,10,0)');g.fillStyle=gr;g.fillRect(0,0,w,h);
    for(var i=0;i<600;i++){var x=Math.random()*w,y=Math.random()*h;if(Math.hypot(x-128,y-128)>118)continue;g.fillStyle='rgba('+(60+Math.random()*60|0)+','+(55+Math.random()*50|0)+',50,.5)';g.fillRect(x,y,2,2)}});
  function tongue(core){return cv(128,256,function(g,w,h){
    g.save();g.beginPath();g.moveTo(64,250);g.bezierCurveTo(-6,230,6,140,40,96);g.bezierCurveTo(56,70,60,40,64,4);g.bezierCurveTo(68,40,72,70,88,96);g.bezierCurveTo(122,140,134,230,64,250);g.closePath();g.clip();
    var gr=g.createRadialGradient(64,200,4,64,170,150);
    if(core){gr.addColorStop(0,'rgba(255,255,235,1)');gr.addColorStop(.35,'rgba(255,230,140,.95)');gr.addColorStop(.7,'rgba(255,170,60,.5)');gr.addColorStop(1,'rgba(255,120,20,0)')}
    else{gr.addColorStop(0,'rgba(255,200,90,.95)');gr.addColorStop(.4,'rgba(255,120,30,.8)');gr.addColorStop(.75,'rgba(200,50,10,.45)');gr.addColorStop(1,'rgba(120,20,0,0)')}
    g.fillStyle=gr;g.fillRect(0,0,w,h);g.restore();
    var fd=g.createLinearGradient(0,0,0,h);fd.addColorStop(0,'rgba(0,0,0,1)');fd.addColorStop(.25,'rgba(0,0,0,0)');g.globalCompositeOperation='destination-out';g.fillStyle=fd;g.fillRect(0,0,w,h)})}
  var smoke=cv(128,128,function(g,w,h){for(var i=0;i<14;i++){var x=40+Math.random()*48,y=40+Math.random()*48,r=18+Math.random()*26,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(190,190,200,.28)');gr.addColorStop(1,'rgba(190,190,200,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)}});
  function T2(c,s){var t=new T.CanvasTexture(c);if(s!==false)t.encoding=T.sRGBEncoding;t.wrapS=t.wrapT=T.RepeatWrapping;return t}
  var bt=T2(bark);bt.repeat.set(1,1.5);var ct=T2(crack);ct.repeat.set(1,1.5);
  FIRETX={
    bark:new T.MeshStandardMaterial({map:bt,bumpMap:bt,bumpScale:1.2,roughness:.95}),
    end:new T.MeshStandardMaterial({map:T2(end),roughness:.9}),
    burnt:new T.MeshStandardMaterial({color:0x2a1c14,map:bt,bumpMap:bt,bumpScale:1.4,roughness:1,emissive:0xff6a1a,emissiveMap:ct,emissiveIntensity:1.6}),
    burntEnd:new T.MeshStandardMaterial({color:0x1a0e08,roughness:1,emissive:0xff6a1a,emissiveMap:T2(endHot),emissiveIntensity:.8}),
    embers:new T.MeshStandardMaterial({color:0x140a06,roughness:1,emissive:0xff6a1a,emissiveMap:T2(embers),emissiveIntensity:1.8,transparent:true,depthWrite:false}),
    ash:new T.MeshStandardMaterial({map:T2(ash),roughness:1,transparent:true,depthWrite:false}),
    tOuter:T2(tongue(false)),tCore:T2(tongue(true)),smoke:T2(smoke)
  };
  return FIRETX;
}
/* ceppo con corteccia e anelli; hot = carbonizzato con crepe incandescenti */
var LOGG={};
function logMesh(r,len,hot){var X=fireTextures(),k=r+'|'+len;var gq=LOGG[k]||(LOGG[k]=new T.CylinderGeometry(r,r*1.04,len,12,1));
  var m=new T.Mesh(gq,hot?[X.burnt,X.burntEnd,X.burntEnd]:[X.bark,X.end,X.end]);m.castShadow=true;m.receiveShadow=true;return m}
/* makeFire(S, x,y,z, scala, {kind:'teepee'|'stack', smoke:bool}) — y = quota del piano su cui poggia */
function makeFire(S,x,y,z,sc,o){
  o=o||{};var X=fireTextures(),g=new T.Group();g.position.set(x,y,z);g.scale.setScalar(sc||1);S.g.add(g);
  var ash=new T.Mesh(new T.CircleGeometry(1.3,24),X.ash);ash.rotation.x=-PI/2;ash.position.y=.02;ash.renderOrder=1;g.add(ash);
  var emb=new T.Mesh(new T.CircleGeometry(.95,24),X.embers);emb.rotation.x=-PI/2;emb.position.y=.05;emb.renderOrder=2;g.add(emb);
  for(var i=0;i<9;i++){var ch=new T.Mesh(GEO('chunk',function(){return new T.DodecahedronGeometry(.13,0)}),X.burnt);ch.position.set((Math.random()-.5)*1.2,.08,(Math.random()-.5)*1.2);ch.scale.set(1,.6,1.3);ch.rotation.y=Math.random()*6;g.add(ch)}
  if(o.kind==='stack'){
    [[0,.2,-.25,.1],[0,.2,.3,-.12],[0,.55,.03,.05]].forEach(function(p,k){var l=logMesh(.2,2.4,true);l.rotation.z=PI/2;l.rotation.y=p[3];l.position.set(p[0],p[1],p[2]);g.add(l)});
    // alari di ferro
    [-1,1].forEach(function(s){g.add(box(.08,.5,.08,M.iron,.6*s,.25,-.62));g.add(box(.08,.5,.08,M.iron,.6*s,.25,.62));g.add(box(.08,.06,1.3,M.iron,.6*s,.08,0))});
  }else{
    for(var k=0;k<5;k++){var a=k/5*PI*2,q=new T.Group();q.rotation.y=-a;q.position.set(Math.cos(a)*.6,0,Math.sin(a)*.6);var lg=logMesh(.13,1.9,true);lg.position.set(-.45,.8,0);lg.rotation.z=.55;q.add(lg);g.add(q)}
  }
  var light=plight(S,x,y+1.4*sc,z,0xff8a3a,o.int||1.6,o.dist||18,0);
  var tongues=[],N=o.kind==='stack'?14:12;
  for(i=0;i<N;i++){var core=i%3===0,sp=new T.Sprite(new T.SpriteMaterial({map:core?X.tCore:X.tOuter,blending:T.AdditiveBlending,depthWrite:false,transparent:true,fog:false}));
    var bx=(Math.random()-.5)*(o.kind==='stack'?1.7:.9),bz=(Math.random()-.5)*(o.kind==='stack'?.5:.9);
    sp.userData={bx:bx,bz:bz,ph:Math.random(),sp:core?.9+Math.random()*.4:.6+Math.random()*.5,w:core?.45:.7+Math.random()*.35,h:core?1.0:1.5+Math.random()*.7,core:core};g.add(sp);tongues.push(sp)}
  var smokes=[];
  if(o.smoke)for(i=0;i<14;i++){var sm=new T.Sprite(new T.SpriteMaterial({map:X.smoke,transparent:true,depthWrite:false,opacity:0,color:0x9a9aa6}));sm.userData={ph:i/14,dx:(Math.random()-.5)*.6};g.add(sm);smokes.push(sm)}
  var sparks=[];
  S.fx=S.fx||[];
  var F={g:g,light:light,boost:0,dim:1};
  F.burst=function(n){for(var q=0;q<(n||30);q++){var s=new T.Mesh(GEO('spark',function(){return new T.SphereGeometry(.05,4,3)}),new T.MeshBasicMaterial({color:0xffb050,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));s.position.set((Math.random()-.5)*.8,.6,(Math.random()-.5)*.8);g.add(s);sparks.push({m:s,v:new T.Vector3((Math.random()-.5)*1.2,2.4+Math.random()*3,(Math.random()-.5)*1.2),t:0})}F.boost=1.4};
  S.fx.push(function(t,dt){
    var B=1+F.boost*.8;F.boost=Math.max(0,F.boost-dt);
    tongues.forEach(function(s){var u=s.userData,p=(t*u.sp+u.ph)%1,life=Math.sin(p*PI);
      s.position.set(u.bx+Math.sin(t*3+u.ph*9)*.08,.15+p*u.h*.9*B,u.bz);
      s.scale.set(u.w*(1.05-p*.5)*B,u.h*(.7+life*.5)*B,1);s.material.opacity=(u.core?.85:.55)*life*F.dim});
    light.intensity=(o.int||1.6)*B*(.85+.15*Math.sin(t*17)+.08*Math.sin(t*7.3))*F.dim;
    X.burnt.emissiveIntensity=1.3+Math.sin(t*2.1)*.3;X.embers.emissiveIntensity=1.6+Math.sin(t*1.7)*.4;
    smokes.forEach(function(s){var u=s.userData,p=(t*.08+u.ph)%1;s.position.set(u.dx+Math.sin(t*.4+u.ph*8)*.6*p+p*1.2,2+p*8,Math.cos(t*.3+u.ph*5)*.5*p);var k=.8+p*3.4;s.scale.set(k,k,1);s.material.opacity=.55*Math.sin(p*PI)*(p<.08?p/.08:1)});
    if(Math.random()<dt*1.5)F.burst(2);
    for(var q=sparks.length-1;q>=0;q--){var sk=sparks[q];sk.t+=dt;sk.v.y-=1.4*dt;sk.m.position.addScaledVector(sk.v,dt);sk.m.material.opacity=1-sk.t/1.5;if(sk.t>1.5){g.remove(sk.m);sk.m.material.dispose();sparks.splice(q,1)}}
  });
  return F;
}
/* fonde i mesh statici di un gruppo in un mesh per materiale (per copie leggere) */
function mergeStatic(grp){
  grp.updateMatrixWorld(true);var inv=new T.Matrix4().copy(grp.matrixWorld).invert(),buckets={};
  grp.traverse(function(o){if(!o.isMesh||o.userData.noMerge||(o.material&&o.material.visible===false)||Array.isArray(o.material))return;
    var gm=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();var m=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld);gm.applyMatrix4(m);
    if(!gm.attributes.normal)gm.computeVertexNormals();
    var n=gm.attributes.position.count;if(!gm.attributes.uv)gm.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(n*2),2));
    var k=o.material.uuid;(buckets[k]=buckets[k]||{mat:o.material,list:[]}).list.push(gm)});
  var out=new T.Group();
  Object.keys(buckets).forEach(function(k){var B=buckets[k],tot=0;B.list.forEach(function(g){tot+=g.attributes.position.count});
    var P=new Float32Array(tot*3),N=new Float32Array(tot*3),U=new Float32Array(tot*2),o=0;
    B.list.forEach(function(g){P.set(g.attributes.position.array,o*3);N.set(g.attributes.normal.array,o*3);U.set(g.attributes.uv.array.subarray(0,g.attributes.position.count*2),o*2);o+=g.attributes.position.count;g.dispose()});
    var bg=new T.BufferGeometry();bg.setAttribute('position',new T.BufferAttribute(P,3));bg.setAttribute('normal',new T.BufferAttribute(N,3));bg.setAttribute('uv',new T.BufferAttribute(U,2));
    var me=new T.Mesh(bg,B.mat);me.receiveShadow=true;me.castShadow=true;out.add(me)});
  return out;
}

var TABLE_R=3.4,TABLE_Y=2.53,ROOM='K7QM';

/* ================= utilità condivise ================= */
var PI=Math.PI;
function rep(t,x,y){var c=t.clone();c.needsUpdate=true;c.repeat.set(x,y);return c}
function box(w,h,d,m,x,y,z,cast){return mesh(new T.BoxGeometry(w,h,d),m,x,y,z,cast)}
function lathe(p,seg){return new T.LatheGeometry(p.map(function(a){return new T.Vector2(a[0],a[1])}),seg||24)}
var glowT=new T.CanvasTexture(spriteCanvas([[0,'rgba(255,230,170,1)'],[.25,'rgba(255,190,100,.55)'],[1,'rgba(255,160,60,0)']]));
function newS(){return {g:new T.Group(),hit:[],tags:[],flick:[],items:[],fires:[],bg:0x07060d,fog:.016,exp:1,cam:{az:PI/4,el:.7,tx:0,ty:2,tz:0,fitW:16},tick:null}}
function glowSpr(S,x,y,z,s,op){var sp=new T.Sprite(new T.SpriteMaterial({map:glowT,blending:T.AdditiveBlending,depthWrite:false,transparent:true,fog:false,opacity:op==null?1:op}));sp.position.set(x,y,z);sp.scale.set(s,s,1);S.g.add(sp);return sp}
function plight(S,x,y,z,col,int,dist,fl){var l=new T.PointLight(col,int,dist,1.6);l.position.set(x,y,z);S.g.add(l);if(fl!==0)S.flick.push({l:l,b:int,p:Math.random()*6,a:fl||.08});return l}
function addTag(S,pos,html,cls){var d=document.createElement('div');d.className='tag'+(cls?' '+cls:'');d.innerHTML=html;$('tags').appendChild(d);var o={pos:pos.clone(),el:d};S.tags.push(o);return o}
function signTex(lines,w,h,o){
  o=o||{};var c=mk(w,h),g=c.getContext('2d'),n=lines.length;
  g.drawImage(wood(w,h,o.bg||'#3a2314',{lines:140,knots:1}),0,0);
  g.strokeStyle=o.bd||'#9a6a3a';g.lineWidth=h*.035;g.strokeRect(h*.05,h*.05,w-h*.1,h-h*.1);
  g.textAlign='center';g.textBaseline='middle';
  lines.forEach(function(s,i){var fs=(o.fs||h/(n+.9))*(i?(o.f2||.6):1);g.font='700 '+fs+'px "Alegreya SC",Georgia,serif';g.shadowColor='rgba(0,0,0,.7)';g.shadowBlur=5;g.shadowOffsetY=3;g.fillStyle=i?(o.fg2||'#e8d8b0'):(o.fg||'#ffb23e');g.fillText(s,w/2,h*(i+1)/(n+1))});
  return tex(c,1,1);
}
var FIG=[
  {robe:0x1c2f4d,hat:'brim',hatc:0x121c30,skin:0xf0c4a0},{robe:0x3d1a17,hat:'hood',hatc:0x24130c,skin:0xd9a374},
  {robe:0x23402e,hat:'bald',hatc:0x2a1a10,skin:0xe3b48c},{robe:0x4a3a1c,hat:'brim',hatc:0x2a2010,skin:0xc98f64},
  {robe:0x3a2a48,hat:'hood',hatc:0x1e1428,skin:0xf0c4a0},{robe:0x5a2a1a,hat:'bald',hatc:0x1a1008,skin:0xd9a374},
  {robe:0x9a3a1c,head:'brim',hatc:0x4a2410,skin:0xf0c4a0,hair:'short',hairc:0x3a2414,beard:'none',glasses:'none',blush:false,freckles:false,collar:'gorgiera',collarc:0xcfc2a2,beltc:0x1a0f09,prop:'none',body:'normale',height:'medio',eyes:'tondi',brows:'sottili',mouth:'sorriso',nose:'tondo',ears:'normali',jewel:'none',outfit:'veste',cape:'none',capec:0x6a1a2a}
];
function person(S,i,x,y,z,face,sc){var f=figure(FIG[i===6?6:((i%6)+6)%6],i===6);if(i===6){var rg=mesh(new T.TorusGeometry(1.7,.09,8,40),std({color:0x000000,emissive:0xffb23e,emissiveIntensity:1.8}),0,.05,0,false,false);rg.rotation.x=PI/2;f.add(rg)}ombra(f);f.position.set(x,y,z);f.rotation.y=face;f.scale.setScalar(sc);S.g.add(f);return f}
var ombraT=null;function ombra(f){if(!ombraT)ombraT=new T.CanvasTexture(spriteCanvas([[0,'rgba(20,10,30,.62)'],[.5,'rgba(20,10,30,.42)'],[1,'rgba(20,10,30,0)']]));var o=new T.Mesh(GEO('ombra',function(){return new T.PlaneGeometry(6,5)}),new T.MeshBasicMaterial({map:ombraT,transparent:true,depthWrite:false,fog:false}));o.rotation.x=-PI/2;o.position.y=.3;o.renderOrder=1;f.add(o)}
function faceTo(x,z,tx,tz){return Math.atan2(tx-x,tz-z)}

/* stanza ad angolo: pavimento + due pareti (a -x e -z) */
function hall(S,W,D,H){
  var ft=rep(floorTex,W/16,D/16);
  var fl=S.floor=mesh(new T.PlaneGeometry(W,D),std({map:ft,bumpMap:ft,bumpScale:.8,roughness:.62}),0,0,0,false,true);fl.rotation.x=-PI/2;S.g.add(fl);
  var t1=rep(wallTex,W/8.5,H/6);S.g.add(mesh(new T.PlaneGeometry(W,H),std({map:t1,bumpMap:t1,bumpScale:.9,roughness:.85}),0,H/2,-D/2,false,true));
  var t2=rep(wallTex,D/8.5,H/6),wb=mesh(new T.PlaneGeometry(D,H),std({map:t2,bumpMap:t2,bumpScale:.9,roughness:.85}),-W/2,H/2,0,false,true);wb.rotation.y=PI/2;S.g.add(wb);
  S.g.add(box(W,.7,.35,M.dark,0,.35,-D/2+.17));S.g.add(box(.35,.7,D,M.dark,-W/2+.17,.35,0));
  var hm=new T.HemisphereLight(0x2b3a72,0x1a0f08,.5);S.g.add(hm);
  var moon=new T.DirectionalLight(0x7b8fe0,.4);moon.position.set(8,14,6);S.g.add(moon);
}
function fireplace(S,W,fz){
  var wx=-W/2,g=S.g;
  // nessuna faccia complanare: pilastri dentro la cappa, cappa sporgente, mensola staccata dal muro
  g.add(box(1.7,6.3,1.9,M.stone,wx+.97,3.15,fz-2.6));g.add(box(1.7,6.3,1.9,M.stone,wx+.97,3.15,fz+2.6));
  g.add(box(1.84,1.8,7.34,M.stone,wx+1.02,5.68,fz));g.add(box(2.4,.45,8.2,M.dark,wx+1.33,6.86,fz));g.add(box(2.3,.33,7.5,M.stone,wx+1.2,.165,fz));
  var back=mesh(new T.PlaneGeometry(3.4,4.6),std({color:0x0c0705,roughness:1}),wx+.14,2.4,fz,false,true);back.rotation.y=PI/2;g.add(back);
  S.hearth=makeFire(S,wx+1.25,.33,fz,1.15,{kind:'stack',int:1.0,dist:16});
  plight(S,wx+2.2,2.2,fz,0xff8a3a,1.2,22,.1);
}
var barrelG=lathe([[0,0],[1.1,0],[1.35,.7],[1.5,1.6],[1.35,2.5],[1.1,3.2],[0,3.2]],22);
function barrel(S,x,z,sc){var b=mesh(barrelG,M.dark,x,0,z);b.scale.setScalar(sc);S.g.add(b);[.5,1.0,2.5,2.9].forEach(function(h,k){var r=[1.18,1.42,1.38,1.16][k]*sc;var t=mesh(new T.TorusGeometry(r,.05*sc,8,40),M.iron,x,h*sc,z,true,false);t.rotation.x=PI/2;S.g.add(t)});return b}
var bottleG=lathe([[0,0],[.34,0],[.36,.2],[.36,1.0],[.3,1.35],[.14,1.6],[.13,2.0],[.16,2.05],[.16,2.2],[0,2.2]],16);
function shelfBottles(S,x,y,z,n,w){
  S.g.add(box(w,.3,1.2,M.dark,x,y,z));
  for(var i=0;i<n;i++){var bt=mesh(bottleG,i%2?M.glass2:M.glass,x-w/2+.8+i*(w-1.6)/Math.max(1,n-1),y+.15,z);bt.scale.setScalar(.85+Math.random()*.3);S.g.add(bt)}
}
var shadeG=lathe([[.12,0],[.5,-.15],[1.2,-.9],[1.5,-1.2],[1.5,-1.28],[1.4,-1.28],[1.1,-1.0],[.4,-.28],[.12,-.2]],24);
function pendant(S,x,y,z,sc,col,int,dist){
  var g=new T.Group();g.position.set(x,y,z);g.scale.setScalar(sc);S.g.add(g);
  g.add(mesh(new T.CylinderGeometry(.04,.04,14,6),M.iron,0,7,0,false,false));
  g.add(mesh(shadeG,std({color:0x1d3a2c,roughness:.4,metalness:.5,envMap:envTex,envMapIntensity:.6,side:T.DoubleSide}),0,0,0,false,false));
  var bl=new T.Mesh(new T.SphereGeometry(.34,14,10),new T.MeshBasicMaterial({color:new T.Color(3,2.2,1.2)}));bl.position.y=-.65;g.add(bl);
  var gs=glowSpr(S,x,y-.7*sc,z,5.2*sc,.9);
  var l=plight(S,x,y-1.6*sc,z,col||0xffc477,int||1.3,dist||15,.04);l.userData.g=g;l.userData.s=gs;return l;
}
var feltCache={};
function feltMat(hex){
  if(feltCache[hex])return feltCache[hex];
  var c=mk(256,256),g=c.getContext('2d');g.fillStyle=hex;g.fillRect(0,0,256,256);
  for(var i=0;i<3000;i++){var a=Math.random()*6.28,l=2+Math.random()*6,x=Math.random()*256,y=Math.random()*256;g.strokeStyle=Math.random()<.5?'rgba(255,255,255,'+Math.random()*.07+')':'rgba(0,0,0,'+Math.random()*.16+')';g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}
  grain(g,256,256,18);var t=tex(c,4,4);
  return feltCache[hex]=std({map:t,bumpMap:t,bumpScale:.3,roughness:1});
}
var pedG=lathe([[0,0],[1.7,0],[1.75,.18],[1.2,.3],[.7,.55],[.55,.9],[.78,1.3],[.62,1.7],[.6,2.2],[1.4,2.3],[0,2.3]],28);
var cardBackM=std({color:0x7a1f2b,roughness:.7});
function chair(g,phi,r){
  var o=new T.Vector3(Math.cos(phi),0,Math.sin(phi)),c=new T.Group();c.position.copy(o).multiplyScalar(r);c.rotation.y=Math.atan2(-o.x,-o.z);
  c.add(box(1.4,.16,1.4,M.dark,0,1.45,0));c.add(box(1.4,1.7,.16,M.dark,0,2.35,-.7));
  [[-.6,-.6],[.6,-.6],[-.6,.6],[.6,.6]].forEach(function(p){c.add(box(.14,1.4,.14,M.dark,p[0],.7,p[1]))});
  g.add(c);
}
/* tavolo completo con seduti: x,z posizione, sc scala, o:{felt,seats:[idx|-1],base} */
function cluster(S,x,z,sc,o){
  var g=new T.Group();g.position.set(x,0,z);g.scale.setScalar(sc);S.g.add(g);
  g.add(mesh(pedG,M.dark,0,0,0));
  var top=mesh(new T.CylinderGeometry(TABLE_R,TABLE_R,.26,56),M.tableEdge,0,TABLE_Y-.14,0);g.add(top);
  var fm=feltMat(o.felt||'#21704c');
  var felt=mesh(new T.CircleGeometry(TABLE_R-.5,56),fm,0,TABLE_Y,0,false,true);felt.rotation.x=-PI/2;g.add(felt);
  var rim=mesh(new T.TorusGeometry(TABLE_R-.3,.3,14,72),M.leather,0,TABLE_Y+.04,0);rim.rotation.x=PI/2;rim.scale.z=.7;g.add(rim);
  var ring=mesh(new T.TorusGeometry(TABLE_R-.52,.022,8,72),M.gold,0,TABLE_Y+.03,0,false,false);ring.rotation.x=PI/2;g.add(ring);
  // carte sul feltro
  for(var k=0;k<(o.cards===false?0:4);k++){var cd=box(.8,.03,1.25,cardBackM,(k-1.5)*.62,TABLE_Y+.03+k*.045,(k%2?.5:-.4)+Math.random()*.2);cd.rotation.y=Math.random()*1.2-.6;g.add(cd)}
  var seats=o.seats||[0,-1,1,-1],n=seats.length,base=o.base==null?PI/2:o.base;
  seats.forEach(function(s,i){
    var phi=base+i*2*PI/n;
    if(s<0){chair(g,phi,TABLE_R+1.5);return}
    var out=new T.Vector3(Math.cos(phi),0,Math.sin(phi)),f=figure(FIG[s%6]);f.position.copy(out).multiplyScalar(TABLE_R+1.5);f.rotation.y=Math.atan2(-out.x,-out.z);g.add(f);
  });
  // anello di selezione
  var sel=mesh(new T.TorusGeometry(TABLE_R+3.6,.1,8,64),std({color:0x000000,emissive:0xffb23e,emissiveIntensity:1.6}),0,.06,0,false,false);sel.rotation.x=PI/2;sel.visible=false;g.add(sel);
  top.userData.sel=sel;felt.userData.sel=sel;
  return {g:g,top:top,felt:felt,sel:sel};
}

/* pianta in vaso per riempire gli angoli */
var potG=lathe([[0,0],[.55,0],[.62,.12],[.7,1.1],[.8,1.2],[.8,1.32],[.66,1.32],[.6,1.2],[0,1.2]],18);
var leafMs=[0x2f6a2a,0x3a7a30,0x26582a].map(function(c){return std({color:c,roughness:.75,flatShading:true,side:T.DoubleSide})});
function plant(S,x,z,sc){
  var p=new T.Group();p.position.set(x,0,z);p.scale.setScalar(sc||1);S.g.add(p);
  p.add(mesh(potG,std({color:0xa8572e,roughness:.85}),0,0,0));
  var soil=mesh(new T.CircleGeometry(.62,16),std({color:0x2a1a0e,roughness:1}),0,1.22,0,false,true);soil.rotation.x=-PI/2;p.add(soil);
  var lg=new T.SphereGeometry(.5,8,6);
  for(var i=0;i<14;i++){var a=i/14*PI*2+(i%3)*.3,t=.4+(i%4)*.18,l=mesh(lg,leafMs[i%3],Math.cos(a)*.35,1.6+t*1.2,Math.sin(a)*.35);
    l.scale.set(.32,.09,1.25);l.rotation.y=-a+PI/2;l.rotation.x=-.9+t*.6;l.position.x+=Math.cos(a)*.5;l.position.z+=Math.sin(a)*.5;p.add(l)}
  for(i=0;i<5;i++){var a2=i/5*PI*2,st=mesh(new T.CylinderGeometry(.03,.04,1.8,5),leafMs[1],Math.cos(a2)*.18,2.1,Math.sin(a2)*.18);st.rotation.z=Math.cos(a2)*.25;st.rotation.x=Math.sin(a2)*.25;p.add(st);
    var top=mesh(lg,leafMs[(i+1)%3],Math.cos(a2)*.5,3.0,Math.sin(a2)*.5);top.scale.set(.3,.08,1.0);top.rotation.y=-a2;top.rotation.x=-.5;p.add(top)}
  return p;
}


/* ================= INGRESSO ================= */
var NAME='';
function liveTex(w,h){var c=mk(w,h),t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=ANIS;return {c:c,t:t}}
function lantern(S,x,y,z,int){
  S.g.add(box(.14,.14,1.1,M.iron,x,y+.7,z-.45));
  S.g.add(box(.55,.9,.55,M.iron,x,y,z));
  S.g.add(mesh(new T.BoxGeometry(.4,.7,.4),new T.MeshBasicMaterial({color:new T.Color(3,1.9,.8)}),x,y,z,false,false));
  glowSpr(S,x,y,z,3.4,.8);
  return plight(S,x,y,z+.4,0xffb060,int||1.2,13,.12);
}



/* ================= catalogo: i giochi veri dell'app ================= */
// nella locanda gli scaffali sono tre (il quarto posto è del bersaglio): cooperativi e giochi da festa stanno insieme in «Compagnia»
var CATN={classici:'Classici',strategia:'Strategia',squadra:'Compagnia'},C3D={festa:'squadra'};
var ICON={regicide:0,rlegacy:0,regix:0,briscola:1,burraco:2,gang:3,saboteur:4,azul:5,island:6,machiavelli:7,scopa:9,mind:10,mindx:11,harvest:12,valle:13,accordi:13,discesa:14,scoundrel:15,uno:16,pets:17,catan:18,kittens:19,perudo:20};
function lum(h){var n=parseInt(h.slice(1),16);return(.3*(n>>16&255)+.59*(n>>8&255)+.11*(n&255))/255}
var GAMES=A.games().map(function(g){var I=A.info(g),b=A.box(g.id);var c=b?b.c[0]:'#5a3a24';if(lum(c)>.62)c=b?b.c[1]:'#5a3a24';if(lum(c)>.62)c='#5a3a24';
  return{id:g.id,g:g,t:g.name,l:I[1].length>13?I[1].slice(0,13):I[1],s:g.desc,r:g.range,k:CATN[C3D[I[0]]||I[0]]||I[0],ck:C3D[I[0]]||I[0],c:c,v:0,m:ICON[g.id]!=null?ICON[g.id]:(g.id.length%16)}});
var CATS=[];['classici','strategia','squadra'].concat(GAMES.map(function(G){return G.ck}).filter(function(k,i,a){return!CATN[k]&&a.indexOf(k)===i})).forEach(function(k){
  if(GAMES.some(function(G){return G.ck===k}))CATS.push({k:CATN[k]||k,c:(A.cat(k)||{f:'#e8b83a'}).f})});
function boxTex0(i){
  var c=mk(256,256),g=c.getContext('2d'),G=GAMES[i];i=G.m;
  g.fillStyle=G.c;g.fillRect(0,0,256,256);
  var gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,'rgba(255,255,255,.18)');gr.addColorStop(1,'rgba(0,0,0,.35)');g.fillStyle=gr;g.fillRect(0,0,256,256);
  grain(g,256,256,22);
  g.strokeStyle='#d8b062';g.lineWidth=8;g.strokeRect(12,12,232,232);g.lineWidth=2;g.strokeRect(24,24,208,208);
  g.fillStyle='#d8b062';g.strokeStyle='#d8b062';g.lineWidth=7;
  var cx=128,cy=110,k,a,b;
  if(i===0){g.beginPath();g.moveTo(80,150);g.lineTo(80,80);g.lineTo(104,110);g.lineTo(128,66);g.lineTo(152,110);g.lineTo(176,80);g.lineTo(176,150);g.closePath();g.fill()}
  else if(i===1){g.beginPath();g.arc(cx,cy,42,0,7);g.stroke();g.beginPath();g.arc(cx,cy,24,0,7);g.fill()}
  else if(i===2){g.save();g.translate(cx,cy);g.rotate(-.25);g.strokeRect(-48,-30,50,70);g.rotate(.5);g.strokeRect(-2,-34,50,70);g.restore()}
  else if(i===3){for(k=0;k<5;k++){g.beginPath();g.arc(70+k*29,cy,13,0,7);g.fill()}}
  else if(i===4){g.beginPath();g.moveTo(88,150);g.lineTo(168,70);g.stroke();g.beginPath();g.moveTo(140,62);g.quadraticCurveTo(190,70,184,118);g.stroke()}
  else if(i===5){for(a=0;a<3;a++)for(b=0;b<3;b++){g.fillStyle=(a+b)%2?'#d8b062':'rgba(216,176,98,.35)';g.fillRect(84+a*32,64+b*32,28,28)}}
  else if(i===6){g.beginPath();g.ellipse(cx,cy+10,54,30,0,0,7);g.fill();g.beginPath();g.moveTo(60,150);g.quadraticCurveTo(90,136,128,150);g.quadraticCurveTo(166,164,196,150);g.stroke()}
  else if(i===7){for(var q=0;q<4;q++){g.strokeRect(58+q*36,86,30,46)}}
  else if(i===9){for(var q2=0;q2<3;q2++){g.save();g.translate(cx-40+q2*40,cy);g.rotate((q2-1)*.3);g.strokeRect(-18,-30,36,60);g.restore()}}
  else if(i===10||i===11){g.font='700 46px "Alegreya SC",Georgia,serif';g.textAlign='center';g.fillStyle=i===11?'#ff8a7a':'#d8b062';g.fillText('1 · 2 · 3',cx,cy+14)}
  else if(i===12){g.beginPath();g.arc(cx,cy-10,26,0,7);g.fill();for(var w=0;w<5;w++){g.beginPath();g.moveTo(70+w*30,160);g.lineTo(76+w*30,112);g.stroke()}}
  else if(i===13||i===18){g.beginPath();for(var h=0;h<6;h++){var an=h*Math.PI/3+(i===18?Math.PI/6:0);g.lineTo(cx+44*Math.cos(an),cy+44*Math.sin(an))}g.closePath();g.stroke();g.beginPath();g.arc(cx,cy,12,0,7);g.fill()}
  else if(i===14||i===20){g.strokeRect(cx-38,cy-38,76,76);[[-18,-18],[18,18],[0,0],[18,-18],[-18,18]].forEach(function(p){g.beginPath();g.arc(cx+p[0],cy+p[1],7,0,7);g.fill()})}
  else if(i===15){g.beginPath();g.moveTo(cx,cy-52);g.lineTo(cx+9,cy+18);g.lineTo(cx-9,cy+18);g.closePath();g.fill();g.fillRect(cx-28,cy+18,56,9);g.fillRect(cx-5,cy+27,10,24)}
  else if(i===16){g.save();g.translate(cx,cy);g.rotate(-.5);g.beginPath();g.ellipse(0,0,52,30,0,0,7);g.stroke();g.font='700 34px "Alegreya SC",Georgia,serif';g.textAlign='center';g.fillText('1',0,12);g.restore()}
  else if(i===17||i===19){g.beginPath();g.arc(cx,cy+8,34,0,7);g.fill();g.beginPath();g.moveTo(cx-30,cy-10);g.lineTo(cx-22,cy-48);g.lineTo(cx-6,cy-24);g.moveTo(cx+30,cy-10);g.lineTo(cx+22,cy-48);g.lineTo(cx+6,cy-24);g.fill()}
  else{g.beginPath();g.arc(cx,cy,40,0,7);g.stroke()}
  g.fillStyle='#f6e8c4';g.textAlign='center';g.font='700 38px "Alegreya SC",Georgia,serif';g.shadowColor='rgba(0,0,0,.7)';g.shadowBlur=5;g.fillText((G.l||G.t).toUpperCase(),128,206,200);
  return tex(c,1,1);
}

/* ---- copertine illustrate (assets/copertine/<id>.webp): texture della scatola con cornice, targa in ottone e riflesso; senza immagine resta il disegno a codice ---- */
var COPS=typeof COPIMG!=='undefined'?COPIMG:[],BX=[],BXW=384,BXH=512;
function copUrl(i){return COPS.indexOf(GAMES[i].id)>=0?'/assets/copertine/'+GAMES[i].id+'.webp':''}
function paintBox(i,g,img){
  var G=GAMES[i],W=BXW,H=BXH,gr;
  g.save();g.fillStyle=G.c;g.fillRect(0,0,W,H);
  if(img.width===img.height){g.drawImage(img,0,(H-W)/2,W,W)}else g.drawImage(img,0,0,W,H);
  if(copUrl(i)){
    gr=g.createRadialGradient(W/2,H*.42,H*.25,W/2,H*.5,H*.72);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(10,5,0,.5)');g.fillStyle=gr;g.fillRect(0,0,W,H);
    gr=g.createLinearGradient(0,H*.62,0,H);gr.addColorStop(0,'rgba(10,5,0,0)');gr.addColorStop(1,'rgba(10,5,0,.78)');g.fillStyle=gr;g.fillRect(0,H*.62,W,H*.38);
    // targa col titolo: legno scuro, filo d'ottone
    var px=26,py=H-112,pw=W-52,ph=82;
    g.shadowColor='rgba(0,0,0,.65)';g.shadowBlur=14;g.shadowOffsetY=4;g.fillStyle='#2a1a0f';g.fillRect(px,py,pw,ph);g.shadowColor='transparent';
    var wg=g.createLinearGradient(0,py,0,py+ph);wg.addColorStop(0,'#4a2f1a');wg.addColorStop(1,'#25160c');g.fillStyle=wg;g.fillRect(px,py,pw,ph);
    g.strokeStyle='#d8b062';g.lineWidth=3;g.strokeRect(px+1.5,py+1.5,pw-3,ph-3);g.lineWidth=1;g.strokeRect(px+7,py+7,pw-14,ph-14);
    [[px+7,py+7],[px+pw-7,py+7],[px+7,py+ph-7],[px+pw-7,py+ph-7]].forEach(function(q){g.fillStyle='#e9c878';g.beginPath();g.arc(q[0],q[1],3.2,0,7);g.fill()});
    g.fillStyle='#f6e8c4';g.textAlign='center';g.textBaseline='middle';g.shadowColor='rgba(0,0,0,.8)';g.shadowBlur=4;
    var t=G.t.toUpperCase(),fs=40;g.font='700 '+fs+'px "Alegreya SC",Georgia,serif';while(g.measureText(t).width>pw-44&&fs>18){fs-=2;g.font='700 '+fs+'px "Alegreya SC",Georgia,serif'}
    g.fillText(t,W/2,py+ph/2-6);g.shadowBlur=0;g.font='700 15px "Alegreya SC",Georgia,serif';g.fillStyle='#d8b062';g.fillText(G.r+(G.r==='1'?' giocatore':' giocatori'),W/2,py+ph-18);
  }
  // bordo del coperchio e riflesso sul cartone
  g.strokeStyle='rgba(255,236,190,.55)';g.lineWidth=5;g.strokeRect(2.5,2.5,W-5,H-5);g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=2;g.strokeRect(8,8,W-16,H-16);
  gr=g.createLinearGradient(0,0,W,H);gr.addColorStop(0,'rgba(255,255,255,.2)');gr.addColorStop(.38,'rgba(255,255,255,0)');gr.addColorStop(1,'rgba(0,0,0,.12)');g.fillStyle=gr;g.fillRect(0,0,W,H);
  g.restore();
}
function boxTex(i){
  if(BX[i])return BX[i];
  var t0=boxTex0(i),c=mk(BXW,BXH),g=c.getContext('2d'),t=tex(c,1,1);BX[i]=t;
  paintBox(i,g,t0.image);
  var u=copUrl(i);
  if(u){var im=new Image();im.onload=function(){paintBox(i,g,im);t.needsUpdate=true;GREYUP(i)};im.src=u}
  return t;
}
function boxSide(i){var G=GAMES[i];if(G._sd)return G._sd;
  var c=mk(96,512),g=c.getContext('2d'),gr=g.createLinearGradient(0,0,96,0);gr.addColorStop(0,G.c);gr.addColorStop(1,G.c);g.fillStyle=G.c;g.fillRect(0,0,96,512);
  gr=g.createLinearGradient(0,0,96,0);gr.addColorStop(0,'rgba(255,255,255,.18)');gr.addColorStop(.5,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.3)');g.fillStyle=gr;g.fillRect(0,0,96,512);
  grain(g,96,512,26);
  g.fillStyle='rgba(0,0,0,.28)';g.fillRect(0,0,96,70);g.fillStyle='rgba(255,236,190,.55)';g.fillRect(0,70,96,3);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,73,96,3);
  g.fillStyle='#d8b062';g.fillRect(0,498,96,3);
  G._sd=tex(c,1,1);return G._sd}

/* ================= IL MONDO: cortile + taverna in un'unica scena (assets/mondo/mondo.bin, modellato e illuminato da mondo/cuoci.py) =================
   Ogni vertice porta tre luci già calcolate (sole, cielo, lampade): qui si mescolano secondo l'ora vera, la stagione e il fuoco. */
/* sempre fine giornata: il sole è appena andato giù, le lanterne sono accese. (Prove: localStorage 'mondo-luce' = 'giorno') */
var LUCE={sera:{s:[.34,.165,.15],c:[.10,.092,.205],l:1,b:[.19,.13,.25]},giorno:{s:[1.42,1.24,.94],c:[.64,.80,1.0],l:.22,b:[.50,.78,.86]}};
var MONDO=(function(){
  var U={uT:{value:0},uS:{value:new T.Color()},uC:{value:new T.Color()},uL:{value:1},uF:{value:1},uB:{value:new T.Color()},uFoglia:{value:new T.Vector3(1,1,1)},uSat:{value:1.04}};
  /* dettaglio dei materiali, disegnato una volta: R legno, G pietra, B intonaco e tegole, A erba e foglie */
  function dettagli(){var N=512,d=new Uint8Array(N*N*4),G={},r=mulberry32(33);function gr(p,k){var q=G[p+'|'+k];if(!q){q=G[p+'|'+k]=new Float32Array(p*p);for(var i=0;i<p*p;i++)q[i]=r()}return q}
    function n(x,y,p,k){var g=gr(p,k),X=x*p,Y=y*p,i=Math.floor(X),j=Math.floor(Y),a=X-i,b=Y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);var i1=(i+1)%p,j1=(j+1)%p;i%=p;j%=p;return(g[j*p+i]*(1-a)+g[j*p+i1]*a)*(1-b)+(g[j1*p+i]*(1-a)+g[j1*p+i1]*a)*b}
    var C=[];for(var q=0;q<64;q++)C.push([(q%8+.15+r()*.7)/8,(Math.floor(q/8)+.15+r()*.7)/8]);
    for(var y=0;y<N;y++)for(var x=0;x<N;x++){var u=x/N,v=y/N,o=(y*N+x)*4,m=n(u,v,4,1)*.5+n(u,v,16,2)*.3+n(u,v,64,3)*.2;
      var w=(v+Math.sin(u*PI*2)*.012+n(u,v,4,4)*.045+1)%1,fi=.5+.5*Math.sin(w*PI*2*13+n(u,v,8,5)*4),ve=n(u*1,w,128,6);d[o]=255*Math.min(1,.30+fi*.34+ve*.26+m*.22-(n(u,w,32,7)>.86?.3:0));
      var a=9,b=9,cx=Math.floor(u*8),cy=Math.floor(v*8);for(var dy=-1;dy<2;dy++)for(var dx=-1;dx<2;dx++){var c=C[((cy+dy+8)%8)*8+(cx+dx+8)%8],ux=c[0]+(cx+dx<0?-1:cx+dx>7?1:0)-u,uy=c[1]+(cy+dy<0?-1:cy+dy>7?1:0)-v,l=Math.hypot(ux,uy);if(l<a){b=a;a=l}else if(l<b)b=l}
      d[o+1]=255*Math.min(1,.32+Math.min(1,(b-a)*34)*.22+m*.62-n(u,v,128,8)*.12);d[o+2]=255*Math.min(1,.25+m*.62+n(u,v,128,9)*.24+(n(u,v,32,10)>.8?-.16:0));
      var s=n(u,(v+n(u,v,8,11)*.06)%1,8,12)*.35+n((u*1+v*.0)%1,v,64,13)*.4+n(u,v,128,14)*.25;d[o+3]=255*Math.min(1,.12+s*1.05)}
    var t=new T.DataTexture(d,N,N,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=ANIS;t.needsUpdate=true;return t}
  U.uD={value:dettagli()};U.uDet={value:1};
  var VS='attribute vec4 col;attribute vec4 luce;uniform float uT;uniform vec3 uFoglia;uniform float uGiu;varying vec3 vC;varying vec3 vL;varying float vK;varying float vR;varying vec3 vP;varying vec3 vNo;varying float vM;'+
   'void main(){vec3 p=position;vec3 n=normal;float k=floor(col.a*255.+.5);vK=k;vec3 c=pow(col.rgb,vec3(2.2));vec4 w=modelMatrix*vec4(p,1.);'+
   'if(k>95.&&k<105.){float a=min(1.,p.y*.18);w.x+=sin(uT*1.3+w.x*.35+w.z*.2)*.12*a;w.z+=cos(uT*1.1+w.z*.4)*.08*a;c*=uFoglia;}'+
   ''+
   'vP=(modelMatrix*vec4(position,0.)).xyz;vNo=n;vM=floor(luce.a*255.+.5);vC=c;vL=luce.rgb*luce.rgb*vec3(1.3,1.1,3.2);if(k>195.&&k<205.)vR=.75+.22*sin(uT*.9+w.x*2.+w.z*3.);else vR=length(w.xz-vec2(10.,10.));gl_Position=projectionMatrix*viewMatrix*w;}';
  var FS='varying vec3 vP;varying vec3 vNo;varying float vM;uniform sampler2D uD;uniform float uDet;'+
   'vec4 leggi(vec2 q){return texture2D(uD,q);}'+
   'float trama(float m,vec3 n,out float ril){vec3 a=abs(n);float as=floor(m/16.);float t=m-as*16.;vec3 p=vP;vec2 q=a.y>.62?p.xz:(a.x>a.z?p.zy:p.xy);ril=0.;'+
   'if(t<.5||t>6.5)return .5;'+
   'if(t<1.5){float g=as<.5?p.x:as<1.5?p.y:p.z;float c=as<.5?(a.y>a.z?p.z:p.y):as<1.5?(a.x>a.z?p.z:p.x):(a.y>a.x?p.x:p.y);vec2 w=vec2(g*.055+floor(c*.9)*.37,c*.21);float h=leggi(w).r;ril=h-leggi(w+vec2(0.,.007)).r;return h;}'+
   'if(t<2.5){vec2 w=q*.16;float h=leggi(w).g;ril=h-leggi(w+vec2(.006,-.006)).g;return h;}if(t<3.5){vec2 w=q*.11;float h=leggi(w).b;ril=(h-leggi(w+vec2(.005,-.005)).b)*.8;return h;}'+
   'if(t<4.5){vec2 w=q*.27;float h=leggi(w).b;ril=h-leggi(w+vec2(.006,-.006)).b;return h;}if(t<5.5){vec2 w=p.xz*.12;float h=leggi(w).a*.6+leggi(p.xz*.031).b*.4;ril=leggi(w).a-leggi(w+vec2(.004,.004)).a;return h;}'+
   'vec2 w=q*.2;float h=leggi(w).a;ril=(h-leggi(w+vec2(.008,-.008)).a)*1.2;return h;}'+
   'uniform vec3 uS;uniform vec3 uC;uniform vec3 uB;uniform float uL;uniform float uF;uniform float uSat;uniform float uGiu;varying vec3 vC;varying vec3 vL;varying float vK;varying float vR;'+
   'void main(){vec3 c=vC;vec3 o;float q=vL.b;vec3 no=normalize(vNo);float ril;float tr=trama(vM,no,ril);float lu=0.;if(vK<145.){float mt=mod(vM,16.);bool le=mt>.5&&mt<1.5;c*=mix(1.,(le?.66+tr*.62:.42+tr*1.12)*(1.+ril*(le?1.3:2.6)),uDet);if(mt>1.5&&mt<2.5)lu=smoothstep(.62,.95,tr)*max(0.,no.y)*.5;else if(mt>.5&&mt<1.5&&vK<45.)lu=smoothstep(.55,.95,tr)*max(0.,no.y)*.28;else if(mt>6.5)lu=.45*pow(abs(dot(no,normalize(vec3(.4,.8,.45)))),12.);}'+
   'if(vK>245.)o=uB*1.5;else if(vK>195.)o=vC*(.5+vR*1.6);else if(vK>145.)o=vC*(.55+1.25*uL*uF);'+
   'else{if(vK>45.)q*=2.6;else q=pow(q,1.5)*.82;q=q/(1.+q*.62);o=c*(uS*vL.r+uC*vL.g+vec3(1.55,.93,.50)*q*uL*uF)+vec3(1.,.72,.42)*lu*q*uL*uF;}'+
   'if(vK<145.&&vK>45.)o=mix(o,uB*uB,smoothstep(40.,54.,vR));'+
   'o*=1.25;o=o*(1.+o*.18)/(1.+o*.62);float g=dot(o,vec3(.3,.59,.11));o=max(vec3(0.),mix(vec3(g),o,uSat));gl_FragColor=vec4(pow(o,vec3(1./2.2)),1.);}';
  var mat=new T.ShaderMaterial({uniforms:Object.assign(U,{uGiu:{value:0}}),vertexShader:VS,fragmentShader:FS});
  var W={U:U,mat:mat,gruppi:{},pronto:null,testa:null,ap:0,apv:0,bg:new T.Color(),fase:0,stagione:'',notte:1};
  function apri(buf){var n=new DataView(buf).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n)));W.testa=h;var o0=4+n;
    Object.keys(h.gruppi).forEach(function(k){var q=h.gruppi[k],o=o0+q.da,g=new T.BufferGeometry(),v=q.v;
      function at(C,b,it,nm){var a=new T.InterleavedBuffer(new C(buf,o,v*4),4);o+=v*4*b;return new T.InterleavedBufferAttribute(a,it,0,nm)}
      g.setAttribute('position',at(Uint16Array,2,3,true));g.setAttribute('normal',at(Int8Array,1,3,true));g.setAttribute('col',at(Uint8Array,1,4,true));g.setAttribute('luce',at(Uint8Array,1,4,true));
      g.setIndex(new T.BufferAttribute(new Uint32Array(buf,o,q.i),1));
      // posizioni compresse a 16 bit: la scala vera sta nella geometria (attributo riportato in unità con lo shader della matrice)
      var m=new T.Mesh(g,mat);m.scale.set(q.hi[0]-q.lo[0],q.hi[1]-q.lo[1],q.hi[2]-q.lo[2]);m.position.set(q.lo[0],q.lo[1],q.lo[2]);m.frustumCulled=false;m.matrixAutoUpdate=true;m.userData={x:q.lo[0],y:q.lo[1],z:q.lo[2]};W.gruppi[k]=m});
    return W}
  W.carica=function(url){if(W.pronto)return W.pronto;return W.pronto=fetch(url).then(function(r){if(!r.ok)throw new Error('mondo '+r.status);return r.arrayBuffer()}).then(function(b){var x=new Uint8Array(b,0,2);
      if(x[0]!==31||x[1]!==139)return b;return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}).then(apri)};
  W.cielo=function(){var o=LUCE[A.ST('mondo-luce')]||LUCE.sera;U.uS.value.fromArray(o.s);U.uC.value.fromArray(o.c);U.uB.value.fromArray(o.b);W.lampade=U.uL.value=o.l;W.bg.copy(U.uB.value).multiply(U.uB.value);U.uFoglia.value.set(1.22,.94,.68)};
  /* k da 0 (chiusa) a 1 (aperta): il tetto salta via come un coperchio, i muri davanti scendono nel terreno */
  W.apri=function(k){var t=W.gruppi.tetto,m=W.gruppi.muri;if(!t)return;var a=Math.min(1,k*1.25),b=Math.max(0,Math.min(1,(k-.12)*1.35)),e=a<.18?-Math.sin(a/.18*PI)*.5:Math.pow((a-.18)/.82,2.2)*62;
    t.position.y=t.userData.y+e;t.visible=a<1;t.rotation.z=a>.18?(a-.18)*.12:0;var c=b*b*(3-2*b);m.position.y=m.userData.y-c*11.5;m.visible=b<1};
  W.tick=function(t){U.uT.value=t%1000;U.uF.value=1+(Math.sin(t*9.1)*.5+Math.sin(t*14.7+1)*.3+Math.sin(t*23+2)*.2)*.045};
  return W})();

/* ================= RESA FINALE: bagliori, raggi di luce ed effetto diorama =================
   Si copia il fotogramma già disegnato (con il suo antialias) e si lavora a un quarto di risoluzione: costa poco anche sul telefono. */
var POST=(function(){var P={on:true},L=null,W=0,H=0,cop=null,a=null,b=null,c=null,cam2=new T.OrthographicCamera(-1,1,1,-1,0,1),sc=new T.Scene(),quad=new T.Mesh(new T.PlaneGeometry(2,2),null);quad.frustumCulled=false;sc.add(quad);
  var V='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
  function M(f,u,o){return new T.ShaderMaterial(Object.assign({uniforms:u,vertexShader:V,fragmentShader:'varying vec2 v;'+f,depthTest:false,depthWrite:false},o||{}))}
  var giu=M('uniform sampler2D t;uniform vec2 p;void main(){vec3 c=texture2D(t,v+p*vec2(-1.,-1.)).rgb+texture2D(t,v+p*vec2(1.,-1.)).rgb+texture2D(t,v+p*vec2(-1.,1.)).rgb+texture2D(t,v+p).rgb;gl_FragColor=vec4(c*.25,1.);}',{t:{value:null},p:{value:new T.Vector2()}});
  var sf=M('uniform sampler2D t;uniform vec2 p;void main(){vec3 c=texture2D(t,v).rgb*.227;c+=(texture2D(t,v+p*1.385).rgb+texture2D(t,v-p*1.385).rgb)*.316;c+=(texture2D(t,v+p*3.23).rgb+texture2D(t,v-p*3.23).rgb)*.0703;gl_FragColor=vec4(c,1.);}',{t:{value:null},p:{value:new T.Vector2()}});
  // raggi: la luce forte (finestre, lanterne, fuoco) si allunga lontano dalla sorgente
  var rg=M('uniform sampler2D t;uniform vec2 s;void main(){vec2 d=(v-s)*.030;vec2 q=v;vec3 o=vec3(0.);float k=1.;for(int i=0;i<14;i++){vec3 c=texture2D(t,q).rgb;o+=max(vec3(0.),c-vec3(.70,.60,.42))*k;q-=d;k*=.90;}gl_FragColor=vec4(o*.20,1.);}',{t:{value:null},s:{value:new T.Vector2(.5,1)}});
  var fin=M('uniform sampler2D t;uniform sampler2D r;uniform float dio;uniform float bl;uniform float fa;uniform float T0;uniform vec2 o;uniform float asp;'+
   'float h(float x){return fract(sin(x*127.1)*43758.5);}float n(float x){float i=floor(x);float f=fract(x);f=f*f*(3.-2.*f);return mix(h(i),h(i+1.),f);}'+
   'void main(){vec3 c=texture2D(t,v).rgb;vec3 g=max(vec3(0.),c-vec3(.60,.48,.34));vec3 b=g*bl*vec3(1.,.80,.55)+texture2D(r,v).rgb*vec3(1.,.74,.46)*.95;'+
   // fasci di sole basso, come polvere d'oro nell'aria
   'vec2 d=(v-o)*vec2(asp,1.);float an=atan(d.x,-d.y);float l=length(d);float f=n(an*9.+T0*.05)*.6+n(an*23.-T0*.07)*.4;f=smoothstep(.46,.92,f)*smoothstep(1.75,.25,l)*smoothstep(.0,.25,l);b+=vec3(1.,.66,.30)*f*fa;'+
   'float m=dio*smoothstep(.30,.52,abs(v.y-.53));float vi=smoothstep(.42,1.05,length((v-.5)*vec2(1.05,.95)))*.62;'+
   'gl_FragColor=vec4((c*m+b)*(1.-vi)+vec3(.05,.01,.03)*vi,1.-(1.-m)*(1.-vi));}',{t:{value:null},r:{value:null},dio:{value:.8},bl:{value:.7},fa:{value:.2},T0:{value:0},o:{value:new T.Vector2(-.1,1.2)},asp:{value:1}},{transparent:true,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor});
  function rt(w,h){return new T.WebGLRenderTarget(w,h,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,format:T.RGBAFormat,depthBuffer:false,stencilBuffer:false})}
  function misura(w,h){W=w;H=h;[a,b,c].forEach(function(x){if(x)x.dispose()});if(cop)cop.dispose();cop=new T.DataTexture(null,w,h,T.RGBFormat);cop.minFilter=cop.magFilter=T.LinearFilter;cop.generateMipmaps=false;var q=Math.max(1,w>>2),z=Math.max(1,h>>2);a=rt(q,z);b=rt(q,z);c=rt(q,z)}
  function passa(m,dove){quad.material=m;renderer.setRenderTarget(dove);renderer.render(sc,cam2)}
  var zero=new T.Vector2(0,0),pr=new T.Vector3();
  /* o: {sole: punto del mondo da cui partono i raggi, fascio: forza dei fasci, dio: sfocatura ai bordi, ox, oy: origine dei fasci sullo schermo} */
  P.disegna=function(cam,t,o){if(!P.on)return;var e=renderer.domElement,w=e.width,h=e.height;if(w!==W||h!==H)misura(w,h);
    var ac=renderer.autoClear,tm=renderer.toneMapping;renderer.autoClear=false;renderer.toneMapping=T.NoToneMapping;renderer.copyFramebufferToTexture(zero,cop);
    giu.uniforms.t.value=cop;giu.uniforms.p.value.set(1/w,1/h);passa(giu,a);
    for(var i=0;i<2;i++){sf.uniforms.t.value=a.texture;sf.uniforms.p.value.set((i?2.2:1)/(w>>2),0);passa(sf,b);sf.uniforms.t.value=b.texture;sf.uniforms.p.value.set(0,(i?2.2:1)/(h>>2));passa(sf,a)}
    pr.set(o.sole[0],o.sole[1],o.sole[2]).project(cam);rg.uniforms.t.value=a.texture;rg.uniforms.s.value.set(pr.x*.5+.5,pr.y*.5+.5);passa(rg,c);
    var u=fin.uniforms;u.t.value=a.texture;u.r.value=c.texture;u.dio.value=o.dio;u.fa.value=o.fascio;u.T0.value=t%1000;u.o.value.set(o.ox,o.oy);u.asp.value=w/h;passa(fin,null);
    renderer.autoClear=ac;renderer.toneMapping=tm};
  return P})();

/* ================= IL CORTILE: posti toccabili, stagno, falò, tempo atmosferico, cielo; e il passaggio fuori/dentro =================
   Modi della scena (MODO): nome (chi entra la prima volta), casa (home dell'app), dentro (sala con gli altri), fuori (a spasso nel cortile). */
var MODO='',PRIMO=false;
var POSTI={giochi:[27.4,9.6],taverna:[16.4,7],bacheca:[18.6,13.4],solo:[17.7,23.6],piccionaia:[30.4,18.4],teatro:[25.4,.2],amici:[9.2,20.4],piazza:[20.6,16.2]};
var STAGNO={x:-3.5,z:26.5,r:5.2},FALO={x:6.5,z:21};
function fuoriScena(S,W,D){
  var g=S.g,e=new T.Group();S.est=e;g.add(e);S.ap=MODO==='dentro'?1:0;S.path=[];S.rings=[];S.siede=null;
  function hit(x,y,z,w,h,d,item,ry){var m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({visible:false}));m.position.set(x,y,z);m.rotation.y=ry||0;m.userData.item=item;e.add(m);S.hit.push(m);return m}
  S.floor=new T.Mesh(new T.PlaneGeometry(300,300),new T.MeshBasicMaterial({visible:false}));S.floor.rotation.x=-PI/2;g.add(S.floor);
  // luci per i pupazzi e gli oggetti che si muovono (il resto è già illuminato)
  S.hemi=new T.HemisphereLight(0xffffff,0x806040,.6);S.sole=new T.DirectionalLight(0xffffff,.6);S.sole.position.set(12,19,8.5);g.add(S.hemi,S.sole);
  var aloni=[];
  MONDO.carica('/assets/mondo/mondo.bin?v=3e318499').then(function(){Object.keys(MONDO.gruppi).forEach(function(k){g.add(MONDO.gruppi[k])});MONDO.testa.aloni.forEach(function(a){var s=glowSpr(S,a[0],a[1],a[2],a[3],.5);aloni.push(s)});S.mondo=true;MONDO.cielo(S.ap);MONDO.apri(S.ap);S.colora();E.mondoPronto()},function(er){console.error('Mondo',er);A.fallback('Non riesco a caricare la taverna: passo a quella semplice.')});
  // insegne vere, col nome
  S.ins=new T.Group();g.add(S.ins);
  var tv=signTex(['La Taverna','dei Giochi'],1024,330,{fs:150,f2:.72}),bm=new T.MeshBasicMaterial({map:tv});S.insM=bm;
  function ins(x,y,z,ry,w){var q=new T.Group();q.position.set(x,y,z);q.rotation.y=ry;q.add(new T.Mesh(new T.BoxGeometry(w+.5,w*.33+.5,.2),new T.MeshBasicMaterial({color:0x2a160a})));var p=new T.Mesh(new T.PlaneGeometry(w,w*.323),bm);p.position.z=.13;q.add(p);S.ins.add(q)}
  ins(14.95,8.75,2.0,PI/2,6.2);ins(-1.2,8.6,11.75,0,6.4);
  // stagno
  var wt=waterTex();wt.repeat.set(2.4,2.4);var wm=new T.MeshBasicMaterial({map:wt,transparent:true,opacity:.92}),wa=new T.Mesh(new T.CircleGeometry(STAGNO.r*1.02,40),wm);wa.rotation.x=-PI/2;wa.position.set(STAGNO.x,-.22,STAGNO.z);wa.userData.item='water';e.add(wa);S.hit.push(wa);
  var padM=std({color:0x4a9a3e,roughness:.7,side:T.DoubleSide}),pads=[];[[-1.8,.6],[-.4,2.0],[1.5,-1.2],[-2.2,-1.9],[2.3,1.1]].forEach(function(q){var p=new T.Mesh(new T.CircleGeometry(.62,16,.3,5.8),padM);p.rotation.x=-PI/2;p.position.set(STAGNO.x+q[0],-.14,STAGNO.z+q[1]);e.add(p);pads.push(p.position.clone())});
  var frog=new T.Group();frog.position.copy(pads[1]);e.add(frog);var fm=std({color:0x5cc044,roughness:.6}),fb=mesh(new T.SphereGeometry(.36,14,10),fm,0,.22,0);fb.scale.set(1,.72,1.1);frog.add(fb);
  [-1,1].forEach(function(s){frog.add(mesh(new T.SphereGeometry(.13,8,6),fm,s*.17,.46,.16));frog.add(mesh(new T.SphereGeometry(.065,6,4),std({color:0x111111}),s*.18,.5,.26))});fb.userData.item='frog';S.hit.push(fb);frog.userData={pad:1,j:0};
  var rod0=mesh(new T.CylinderGeometry(.03,.05,3.4,6),M.dark,3.2,1.4,26.6);rod0.rotation.z=.5;e.add(rod0);hit(2.9,.8,26.8,1.8,2.4,1.8,'fish');
  // falò
  var camp=makeFire(S,FALO.x,.05,FALO.z,1,{kind:'teepee',smoke:false,int:0,dist:1});hit(FALO.x,1.1,FALO.z,2.4,2.4,2.4,'camp');
  var SED=[.4,2.3,4.2].map(function(a,k){hit(FALO.x+Math.cos(a)*2.9,.5,FALO.z+Math.sin(a)*2.9,1.3,1.1,1.3,'seat'+k);return{x:FALO.x+Math.cos(a)*3.0,z:FALO.z+Math.sin(a)*3.0,f:faceTo(Math.cos(a),Math.sin(a),0,0)}});
  [[19.4,21.6],[27.5,12.6],[10.2,25.6],[3,32],[1,18],[24.6,24]].forEach(function(p){hit(p[0]+.1,.6,p[1]+.3,1.8,1.5,1.8,'shroom')});
  hit(29.8,2.6,7,5.4,5.6,3.6,'p:giochi',-PI/4+.15);hit(24.2,3,-3.2,6,7,3,'p:teatro',.62);hit(17.1,2,11.7,3,4,1.2,'p:bacheca',PI/4);hit(32.4,3.2,18.7,2.4,6.6,2.4,'p:piccionaia',PI/4);hit(16,.8,25.2,3.8,1.9,3.8,'p:solo');hit(14.6,2.8,7,1.6,5.6,3.6,'porta');hit(11,1.8,15.2,2.6,3.8,2.6,'pozzo');
  // fumo del comignolo
  var X=fireTextures(),fumi=[];for(var i=0;i<16;i++){var sp=new T.Sprite(new T.SpriteMaterial({map:X.smoke,transparent:true,depthWrite:false,opacity:0,fog:false}));sp.userData.ph=(i%8)/8;sp.userData.c=i<8?[-7.6,27.8,-3.1]:[8,26.4,-4.2];e.add(sp);fumi.push(sp)}
  // lucciole: una nuvola di punti che segue la vista
  var PN=80,pp=new Float32Array(PN*3),pb=[],pg=new T.BufferGeometry();for(i=0;i<PN;i++)pb.push([Math.random(),Math.random(),Math.random(),Math.random()*6.28]);pg.setAttribute('position',new T.BufferAttribute(pp,3));
  var tondo=new T.CanvasTexture(spriteCanvas([[0,'rgba(255,255,255,1)'],[.45,'rgba(255,255,255,.95)'],[.6,'rgba(255,255,255,0)'],[1,'rgba(255,255,255,0)']])),pm=new T.PointsMaterial({map:tondo,size:7,sizeAttenuation:false,transparent:true,depthWrite:false,depthTest:false,fog:false}),punti=new T.Points(pg,pm);punti.frustumCulled=false;punti.renderOrder=9;g.add(punti);
  /* colori di pupazzi e oggetti mobili secondo ora e luogo */
  S.colora=function(){var U=MONDO.U,k=S.ap,n=MONDO.lampade;S.sole.color.copy(U.uS.value);S.sole.intensity=(.46+n*.5)*(1-k*.75);S.hemi.color.copy(U.uC.value).multiplyScalar(1.25).lerp(new T.Color(1.5,1.04,.66),Math.max(k*.9,n*.52));S.hemi.groundColor.set(0x8a6a48).multiplyScalar(.5+k*.5);S.hemi.intensity=.50+n*.16+k*.10;
    aloni.forEach(function(s){var p=s.position,muro=p.x<17.6&&p.z<15.2&&p.y>3.2;s.material.opacity=.62*n*n*(muro?Math.max(0,1-k*4):1);s.visible=s.material.opacity>.01});var b=[MONDO.bg.r,MONDO.bg.g,MONDO.bg.b].map(function(c){var o=c*1.25;return Math.pow(o*(1+o*.18)/(1+o*.62),1/2.2)});scene.background=new T.Color(b[0],b[1],b[2]);insSky(b);
    bm.color.setScalar(.72+.28*(1-n)+n*.28);wm.color.setRGB(.62,.58,.72);pm.color.set(0xffdf8a);pm.size=8*Math.min(2,window.devicePixelRatio||1)*.72};
  function insSky(b){app.style.setProperty('--cielo','rgb('+b.map(function(c){return Math.round(c*255)}).join(',')+')')}
  function say(t,ms){S.dice(S.me,t,ms)}
  function ring(p){var r=mesh(GEO('ripple',function(){return new T.TorusGeometry(.3,.04,6,24)}),new T.MeshBasicMaterial({color:0xe8f6ff,transparent:true,opacity:.8}),p.x,-.12,p.z);r.rotation.x=PI/2;e.add(r);S.rings.push({m:r,t:0})}
  var canna=null,stecco=null;
  function inMano(o,f){if(!o){o=f();S.me.add(o)}else if(o.parent!==S.me)S.me.add(o);o.visible=true;return o}
  Object.assign(S.attiF={},{
    fish:function(){S.me.rotation.y=faceTo(S.pos.x,S.pos.z,STAGNO.x,STAGNO.z);canna=inMano(canna,function(){var c=mesh(new T.CylinderGeometry(.04,.05,4.4,6),M.dark,1.42,3.3,2.7);c.rotation.x=1.1;return c});rod0.visible=false;say('Silenzio, pesco…',2200);
      setTimeout(function(){var c=['una trota!','una scarpa vecchia','un pesce gatto','solo alghe…','un anello d’oro!','un granchio arrabbiato'][Math.floor(Math.random()*6)];say('Ho preso '+c,3000);chatPush('',(NAME||'Tu')+' ha pescato '+c,'sys');ring(new T.Vector3(1,0,26.4));setTimeout(function(){canna.visible=false;rod0.visible=true},2500)},2600)},
    water:function(){var c=new T.Vector3(STAGNO.x,0,STAGNO.z),n=1+Math.floor(Math.random()*6);S.me.rotation.y=faceTo(S.pos.x,S.pos.z,c.x,c.z);var a=S.pos.clone();a.y=1.4;var dir=c.clone().sub(S.pos);dir.y=0;var L=dir.length();dir.normalize();var st=mesh(GEO('pebble',function(){return new T.SphereGeometry(.16,8,6)}),std({color:0x8a8a96}),0,0,0);st.scale.y=.5;g.add(st);
      (function hop(k){if(k>=n){g.remove(st);say(n===1?'Plof. Affondato.':n+' rimbalzi!');if(n>=5)chatPush('',(NAME||'Tu')+' fa '+n+' rimbalzi sullo stagno!','sys');return}var b=S.pos.clone().addScaledVector(dir,L-3.2+k*1.15);b.y=-.1;S.fly.push({m:st,a:a.clone(),b:b,h:k?.6:.9,d:k?.32:.45,t:0,spin:1,tieni:true,done:function(){ring(b);a=b;hop(k+1)}})})(0)},
    shroom:function(){say(['Meglio di no…','Profuma di guai','Questo brilla al buio?','Lo porto all’oste'][Math.floor(Math.random()*4)])},
    pozzo:function(){say(['Eco! …eco …eco','Ho espresso un desiderio','C’è una moneta sul fondo'][Math.floor(Math.random()*3)])},
    camp:function(){S.me.rotation.y=faceTo(S.pos.x,S.pos.z,FALO.x,FALO.z);stecco=inMano(stecco,function(){var q=new T.Group(),sk=mesh(new T.CylinderGeometry(.03,.03,3.2,5),M.dark,0,0,0);sk.rotation.x=PI/2;q.add(sk);var mm=mesh(new T.CylinderGeometry(.18,.18,.34,10),new T.MeshStandardMaterial({color:0xfff6ea}),0,0,1.7);mm.rotation.x=PI/2;q.add(mm);q.userData.m=mm.material;q.position.set(1.42,2.9,2.1);q.rotation.x=.35;return q});
      stecco.userData.m.color.setHex(0xfff6ea);camp.burst(20);say('Arrostisco un marshmallow…',2200);setTimeout(function(){var r=Math.random(),w=r<.45?['Dorato e perfetto!',0xd8a050]:r<.8?['Un po’ bruciacchiato',0x8a5a2a]:['Carbonizzato! Pfff',0x1a1210];stecco.userData.m.color.setHex(w[1]);say(w[0],2600);setTimeout(function(){stecco.visible=false},2600)},2300)},
    porta:function(){if(MODO==='casa')A.act('pl','entra');else{MODO='dentro';uiFor();S.entra()}}
  });
  [0,1,2].forEach(function(k){S.attiF['seat'+k]=function(){S.siede=SED[k];say(['Che tepore…','Si sta bene qui','Raccontiamo storie?'][k],2200)}});
  S.metaF=function(item,p){if(item==='fish')return new T.Vector3(3.6,0,27.4);if(item==='camp')return new T.Vector3(FALO.x+1.9,0,FALO.z+1.9);if(item==='pozzo')return new T.Vector3(12.6,0,16.6);if(item==='porta')return new T.Vector3(16.4,0,7);if(/^seat/.test(item||'')){var s=SED[+item.slice(4)];return new T.Vector3(s.x,0,s.z)}
    p=p.clone();p.y=0;var dx=p.x-6,dz=p.z-6,r=Math.hypot(dx,dz);if(r>36){p.x=6+dx/r*36;p.z=6+dz/r*36}if(item==='shroom'){p.x+=1.2;p.z+=1}
    var a=S.pos.x-STAGNO.x,b=S.pos.z-STAGNO.z,d=Math.hypot(p.x-STAGNO.x,p.z-STAGNO.z);if(d<STAGNO.r+1){var q=item==='water'?[a,b]:[p.x-STAGNO.x,p.z-STAGNO.z],l=Math.hypot(q[0],q[1])||1;p.x=STAGNO.x+q[0]/l*(STAGNO.r+1.1);p.z=STAGNO.z+q[1]/l*(STAGNO.r+1.1)}
    if(p.x>-W/2-1.2&&p.x<W/2+1.4&&p.z>-D/2-1.2&&p.z<D/2+1.4){if(W/2+1.4-p.x<D/2+1.4-p.z)p.x=W/2+1.6;else p.z=D/2+1.6}return p};
  function inCasa(p){return p.x<W/2+.4&&p.z<D/2+.4&&p.x>-W/2-1&&p.z>-D/2-1}
  /* strada: si passa sempre dalla porta, e fuori si gira attorno allo spigolo della torretta */
  S.strada=function(d){var o=[],i=inCasa(S.pos),j=inCasa(d),c=S.pos;if(i&&!j){o.push(new T.Vector3(12.4,0,7),new T.Vector3(17,0,7));c=o[1]}
    var m=j&&!i?new T.Vector3(17,0,7):d;if(!(i&&j)&&((c.x<15.5&&m.x>17.2&&m.z<13)||(m.x<15.5&&c.x>17.2&&c.z<13)||(m.x<17.3&&m.z<10&&c.x<19.5&&c.z>12)))o.push(new T.Vector3(19,0,15.6));
    if(j&&!i)o.push(new T.Vector3(17,0,7),new T.Vector3(12.4,0,7));o.push(d.clone());S.siede=null;S.path=o;S.goal=S.path.shift()};
  S.entra=function(){S.pend='floor';S.arrivo=null;S.strada(new T.Vector3(6.4,0,8.6));S.saluto=true};
  S.esci=function(){MODO='fuori';uiFor();S.pend=null;S.arrivo=null;S.strada(new T.Vector3(19.5,0,12));chatPush('','Sei nel cortile: tocca la porta per rientrare','sys')};
  S.torna=function(){S.pend=null;S.arrivo=null;S.strada(new T.Vector3(POSTI.piazza[0],0,POSTI.piazza[1]))};
  S.vai=function(n,cb){var p=POSTI[n];if(!p)return cb();S.pend=null;S.arrivo=cb;S.strada(new T.Vector3(p[0],0,p[1]))};
  S.salta=0;S.saluta=0;
  /* mare di piccole cose: a ogni fotogramma */
  var cT=0,apPrec=-1;
  /* fuori il pupazzo è più grande (si deve vedere da lontano), sulla porta torna alla misura della sala */
  S.mis=.78;S.fuoriTick=function(t,dt){var mm=S.cust||inCasa(S.pos)||S.pos.x<17.2&&S.pos.z<9?.55:.92;S.mis+=(mm-S.mis)*Math.min(1,dt*5);S.me.scale.setScalar(S.mis);if(S.tu)S.tu.pos.y=S.mis*7.1;
    var mira=MODO==='dentro'&&(S.ap>.02||S.pos.x<17.6)?1:0;if(RM)S.ap=mira;else{var v=dt*(mira?.85:1.15);S.ap+=Math.max(-v,Math.min(v,mira-S.ap))}
    MONDO.tick(t);cT-=dt;if(S.mondo&&(cT<=0||Math.abs(S.ap-apPrec)>.004)){cT=5;apPrec=S.ap;MONDO.cielo(S.ap);MONDO.apri(S.ap);S.colora();var mu=MONDO.gruppi.muri;S.ins.position.y=mu.position.y-mu.userData.y;S.ins.visible=mu.visible;S.dentroV(S.ap>.001)}
    fumi.forEach(function(s){var c=s.userData.c,p=(t*.06+s.userData.ph)%1;s.position.set(c[0]+p*3.4+Math.sin(t*.5+p*6)*.5*p,c[1]+p*8+(MONDO.gruppi.tetto?MONDO.gruppi.tetto.position.y-MONDO.gruppi.tetto.userData.y:0),c[2]);var k=1.3+p*4;s.scale.set(k,k,1);s.material.opacity=S.ap>.02?0:.42*Math.sin(p*PI);s.visible=S.ap<.02});
    // lucciole nel cortile, pulviscolo nella luce della sala
    for(var i=0;i<PN;i++){var b=pb[i],x=S.cam.tx+(b[0]-.5)*46+Math.sin(t*.5+b[3])*1.2,y=.5+b[1]*3.6+Math.sin(t*.9+b[3]*2)*.4,z=S.cam.tz+(b[2]-.5)*46+Math.cos(t*.4+b[3])*1.2;if(S.ap>.5&&x<W/2&&z<D/2&&x>-W/2&&z>-D/2&&i%3)y=-50;pp[i*3]=x;pp[i*3+1]=y;pp[i*3+2]=z}
    pg.attributes.position.needsUpdate=true;
    wt.offset.x=t*.02;wt.offset.y=t*.013;
    var fu=frog.userData;if(fu.j>0){fu.j=Math.min(1,fu.j+dt*1.6);frog.position.lerpVectors(fu.a,fu.b,fu.j);frog.position.y+=Math.sin(fu.j*PI)*1.3;if(fu.j>=1)fu.j=0}
    for(i=S.rings.length-1;i>=0;i--){var r=S.rings[i];r.t+=dt;r.m.scale.setScalar(1+r.t*4);r.m.material.opacity=.8*(1-r.t/.9);if(r.t>.9){e.remove(r.m);S.rings.splice(i,1)}}
    if(!inCasa(S.pos)){var a=S.pos.x-STAGNO.x,c=S.pos.z-STAGNO.z,d=Math.hypot(a,c);if(d<STAGNO.r+.7){S.pos.x=STAGNO.x+a/d*(STAGNO.r+.7);S.pos.z=STAGNO.z+c/d*(STAGNO.r+.7)}}
  };
  S.regge=function(){return !!(canna&&canna.visible||stecco&&stecco.visible)};
  S.rana=function(){var fu=frog.userData;if(fu.j)return;var n=(fu.pad+1+Math.floor(Math.random()*(pads.length-1)))%pads.length;fu.a=frog.position.clone();fu.b=pads[n].clone();fu.pad=n;fu.j=.001;S.dice(frog,'Cra!',1400)};
  /* inquadrature */
  S.inquadra=function(dt){var c=S.cam,o;
    if(MODO==='casa')o={x:18.4,y:3.6,z:11.8,w:26.5,h:34};else if(MODO==='nome')o={x:S.pos.x,y:3.1,z:S.pos.z,w:13,h:17};
    else if(MODO==='dentro'&&S.ap>.05)o={x:S.pos.x*.35+.6,y:3.2,z:S.pos.z*.35+.4,w:17.5,h:28};else o={x:S.pos.x,y:2,z:S.pos.z+.5,w:20,h:24};
    var k=S.camOk&&!RM?1-Math.exp(-dt*(MODO==='dentro'?2.4:2.8)):1;S.camOk=true;c.tx+=(o.x-c.tx)*k;c.ty+=(o.y-c.ty)*k;c.tz+=(o.z-c.tz)*k;c.fitW+=(o.w-c.fitW)*k;c.fitH=(c.fitH||o.h)+(o.h-(c.fitH||o.h))*k;
    var su=MODO==='casa'?60:0,giu=MODO==='casa'?E.menuH():MODO==='nome'?250:0;c.su=(c.su||0)+(su-(c.su||0))*k;c.giu=(c.giu||0)+(giu-(c.giu||0))*k};
  // segnaposti sui luoghi, solo nella home
  S.pin=[['giochi',[29.4,7.4,7.2],'dado'],['teatro',[24.2,8.4,-3],'tv'],['bacheca',[17.1,4.9,11.7],'chiave'],['piccionaia',[32.4,8.4,18.7],'globo'],['solo',[16,2.7,25.2],'utente'],['amici',[FALO.x,3.6,FALO.z],'amici'],['taverna',[16,8.0,7],'casa']].map(function(q){var o=addTag(S,new T.Vector3(q[1][0],q[1][1],q[1][2]),'<button type="button" data-luogo="'+q[0]+'" aria-label="Vai: '+q[0]+'">'+A.ic(q[2],20)+'</button>','luogo');return o});
  return S;
}
function waterTex(){
  var N=256,c=mk(N,N),g=c.getContext('2d');g.fillStyle='#1b4560';g.fillRect(0,0,N,N);
  for(var i=0;i<260;i++){var x=Math.random()*N,y=Math.random()*N,l=10+Math.random()*30;g.strokeStyle='rgba(170,220,255,'+(.08+Math.random()*.22)+')';g.lineWidth=1+Math.random()*1.5;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+l/2,y+(Math.random()-.5)*6,x+l,y);g.stroke()}
  var t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.encoding=T.sRGBEncoding;return t;
}


/* ================= LOCANDA v2: scaffali per categoria, cose buffe, chat ================= */
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function openList(){
  var gr=$('gl-grid');
  if(!gr.children.length)CATS.forEach(function(C){
    var h=document.createElement('div');h.style.cssText='grid-column:1/-1;margin-top:8px;font:700 15px "Alegreya SC",Georgia,serif;letter-spacing:.08em;color:'+C.c;h.textContent=C.k.toUpperCase();gr.appendChild(h);
    GAMES.forEach(function(G,i){if(G.k!==C.k)return;var b=document.createElement('button');b.type='button';b.dataset.i=i;b.innerHTML='<img alt="" src="'+cover(i)+'"><span>'+esc(G.t)+'</span><small>'+G.r+(G.r==='1'?' giocatore':' giocatori')+'</small>';b.onclick=function(){openPage(i)};gr.appendChild(b)});
  });
  [].forEach.call(gr.querySelectorAll('button[data-i]'),function(b){var ok=okG(+b.dataset.i);b.style.opacity=ok?1:.42;b.querySelector('img').style.filter=ok?'':'grayscale(1)'});
  $('glist').classList.add('on');$('glist').setAttribute('aria-hidden','false');
}
/* ---- chat ---- */
var GREY=[],GREYC=[];function greyPaint(i){var c=GREYC[i],x=c.getContext('2d');x.clearRect(0,0,BXW,BXH);x.filter='grayscale(1) brightness(.55)';x.drawImage(boxTex(i).image,0,0);if(x.filter!=='grayscale(1) brightness(.55)'){x.fillStyle='rgba(60,60,60,.65)';x.fillRect(0,0,BXW,BXH)}}
function greyTex(i){if(!GREY[i]){GREYC[i]=mk(BXW,BXH);greyPaint(i);GREY[i]=tex(GREYC[i],1,1)}return GREY[i]}
function GREYUP(i){if(GREY[i]){greyPaint(i);GREY[i].needsUpdate=true}}
function curN(){return A.seats().length}
function chatPush(name,text,cls){
  var d=document.createElement('div');d.className='cm'+(cls?' '+cls:'');d.innerHTML=(name?'<b>'+esc(name)+'</b>':'')+esc(text);
  var L=$('clog');L.appendChild(d);while(L.children.length>40)L.removeChild(L.firstChild);
  L.scrollTop=L.scrollHeight;setTimeout(function(){d.classList.add('old')},9000);
}
$('ctog').onclick=function(){var c=$('chat');c.classList.toggle('open');if(c.classList.contains('open'))setTimeout(function(){$('cin').focus()},50);else $('cin').blur()};
function chatSend(){var v=$('cin').value.trim();if(!v)return;$('cin').value='';E.sendChat(v)}
$('csend').onclick=chatSend;
$('cin').addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();chatSend()}});

var CHATTER=['Chi ha finito la birra?','Stasera a Briscola vi distruggo','Oste! Un altro giro!','Il gatto mi sta fissando','Qualcuno ha visto il mio cappello?','Marco bara, lo sanno tutti','Proviamo La Mente?','Passami il formaggio','Questa panca traballa','In miniera? Non mi fido di nessuno'];
var REPLY=['Ahah, vero!','Ma che dici','Concordo','Seee, figurati','Giusto!','Dopo questo giro','Ci sto!'];
var OUCH=['Ehi!','Me la paghi!','Ma sei matto?','Buona però…','Questa era alla crema'];

function sceneMondo(){
  var S=newS(),g=S.g,W=28,D=22,me;
  S.ortho=true;S.fog=0;S.cam={az:PI/4,el:.62,tx:15.4,ty:4.6,tz:11.4,fitW:31};S.exp=1;M.dark.color.setRGB(2.5,2.0,1.6);M.tableEdge.color.setRGB(1.9,1.6,1.35);S.fly=[];fuoriScena(S,W,D);var primaDi=g.children.length;
  S.hearth=makeFire(S,-W/2+1.25,.33,1.2,1.15,{kind:'stack',int:.35,dist:12});plight(S,-W/2+2.2,2.2,1.2,0xff8a3a,.5,16,.1);S.fireL=S.flick[S.flick.length-1];
  var fireHit=new T.Mesh(new T.BoxGeometry(2.4,6.6,7.6),new T.MeshBasicMaterial({visible:false}));fireHit.position.set(-W/2+1.2,3.3,1.2);fireHit.userData.item='fire';S.g.add(fireHit);
  var fx=-W/2,bz=-D/2+1.7;
  // ---- bancone, spina, cibo, campanello
  var ho=(Object.assign(FIG[3],{outfit:'grembiule',testa:'zucca',body:'botte',beard:'baffi',nose:'tondo',mouth:'sorriso',ears:'grandi',hairc:0x4a2a14}),person)(S,3,8.6,0,-D/2+.7,0,.55);ho.position.y=.75;S.oste=ho;
  var roomSign=mesh(new T.PlaneGeometry(3.0,1.5),std({map:signTex(['STANZA',ROOM],512,256,{fs:96,f2:.8}),roughness:.7}),8,8.25,-D/2+.34,false,true);g.add(roomSign);
  S.setRoomSign=function(code){var m=roomSign.material,old=m.map;m.map=signTex(['STANZA',code],512,256,{fs:96,f2:.8});m.needsUpdate=true;if(old)old.dispose()};
  var keg=new T.Group();keg.position.set(5.0,2.62,bz);g.add(keg);
  var kb=mesh(barrelG,M.dark,0,.62,0);kb.scale.setScalar(.4);kb.rotation.z=PI/2;kb.position.x=.64;keg.add(kb);
  var tap=mesh(new T.CylinderGeometry(.08,.08,.5,8),M.gold,0,.55,.0);tap.rotation.x=PI/2;tap.position.set(-.05,.62,.7);keg.add(tap);
  var food=new T.Group();food.position.set(10.6,2.62,bz+.1);g.add(food);
  food.add(mesh(new T.CylinderGeometry(.75,.68,.08,20),M.pewter,0,.04,0));
  var roast=new T.Group();food.add(roast);
  var rm=mesh(new T.SphereGeometry(.42,14,10),std({color:0x7a3a14,roughness:.55}),0,.38,0);rm.scale.set(1.3,.85,1);roast.add(rm);
  var bone=mesh(new T.CylinderGeometry(.06,.06,.6,8),std({color:0xf0e6cc,roughness:.6}),.62,.42,0);bone.rotation.z=PI/2;roast.add(bone);
  food.add(mesh(new T.SphereGeometry(.3,12,8),std({color:0xc89a52,roughness:.8}),-.75,.22,.45));
  var bell=mesh(new T.SphereGeometry(.32,16,10,0,PI*2,0,PI/2),M.gold,7.2,2.62,bz+.55);g.add(bell);
  // ---- freccette
  var dc=mk(256,256),dg=dc.getContext('2d');[['#1a1a1a',128],['#e8d8b0',112],['#1a1a1a',96],['#b02a2a',80],['#e8d8b0',64],['#1a1a1a',48],['#2a7a3a',30],['#b02a2a',12]].forEach(function(r){dg.fillStyle=r[0];dg.beginPath();dg.arc(128,128,r[1],0,7);dg.fill()});
  var board=new T.Group();board.position.set(13.1,6.2,-D/2+.1);g.add(board);
  board.add(box(2.6,2.6,.12,M.dark,0,0,0));
  var face=mesh(new T.CircleGeometry(1.1,40),std({map:tex(dc,1,1),roughness:.9}),0,0,.08,false,true);board.add(face);
  // ---- porta del bagno
  var dsh=new T.Shape();dsh.moveTo(-1.1,0);dsh.lineTo(1.1,0);dsh.lineTo(1.1,3.4);dsh.absarc(0,3.4,1.1,0,PI,false);dsh.lineTo(-1.1,0);
  var dfr=new T.Mesh(new T.ShapeGeometry(dsh),new T.MeshBasicMaterial({color:0x0a0604}));dfr.position.set(1.9,0,-D/2+.06);g.add(dfr);
  var dleafG=new T.ExtrudeGeometry(dsh,{depth:.16,bevelEnabled:false});dleafG.translate(1.1,0,0);
  var bdoor=new T.Group();bdoor.position.set(.8,0,-D/2+.12);g.add(bdoor);
  var dl=mesh(dleafG,std({map:rep(darkWood,.5,.5),color:0xb08a68,roughness:.7}),0,0,0);bdoor.add(dl);
  bdoor.add(mesh(new T.CircleGeometry(.22,20,-.6,4.2),std({color:0x000000,emissive:0xffd890,emissiveIntensity:1.3}),1.1,3.2,.17,false,false));
  bdoor.add(mesh(new T.TorusGeometry(.14,.035,8,14),M.gold,1.9,1.8,.2,false,false));
  g.add(mesh(new T.PlaneGeometry(2.2,.6),std({map:signTex(['BAGNO'],512,128,{fs:70}),roughness:.8}),1.9,5.3,-D/2+.08,false,false));
  [-1,1].forEach(function(sd){g.add(box(.3,4.6,.3,M.dark,1.9+sd*1.25,2.3,-D/2+.15))});
  dl.userData.item='bath';S.hit.push(dl);
  // ---- muretti bassi sui bordi aperti e porta d'uscita
  var exitG=new T.Group();exitG.position.set(W/2+.1,0,7);g.add(exitG);
  var ep=[box(.5,4.8,.5,M.dark,0,2.4,-1.6),box(.5,4.8,.5,M.dark,0,2.4,1.6),box(.6,.5,3.8,M.dark,0,4.9,0)];ep.forEach(function(m){exitG.add(m)});
  var eleaf=new T.Group();eleaf.position.set(0,0,-1.4);eleaf.rotation.y=-1.1;exitG.add(eleaf);
  var el2=box(.14,4.4,2.8,std({map:rep(darkWood,.5,.5),color:0x9a7458,roughness:.7}),0,2.25,1.4);eleaf.add(el2);ep.push(el2);
  var esg=mesh(new T.PlaneGeometry(2.8,.6),std({map:signTex(['CORTILE'],512,128,{fs:66}),roughness:.8}),.36,5.6,0,false,false);esg.rotation.y=PI/2;exitG.add(esg);
  var eglow=mesh(new T.PlaneGeometry(3.0,4.4),new T.MeshBasicMaterial({color:new T.Color(.25,.4,.9),transparent:true,opacity:.35,blending:T.AdditiveBlending,depthWrite:false}),.05,2.2,0,false,false);eglow.rotation.y=PI/2;exitG.add(eglow);
  var exHit=new T.Mesh(new T.BoxGeometry(1.2,4.6,3.4),new T.MeshBasicMaterial({visible:false}));exHit.position.set(0,2.3,0);exitG.add(exHit);
  ep.concat([exHit]).forEach(function(m){m.userData.item='exit';S.hit.push(m)});
  // ---- jukebox
  var jb=new T.Group();jb.position.set(12.9,0,-4.4);jb.rotation.y=-PI/2;g.add(jb);
  var jw=std({map:rep(tableWood,.5,1),color:0xb07a50,roughness:.45,envMap:envTex,envMapIntensity:.4});
  jb.add(box(2.2,3.0,1.2,jw,0,1.5,0));
  var arch=mesh(new T.CylinderGeometry(1.1,1.1,1.2,24,1,false,-PI/2,PI),jw,0,3.0,0);arch.rotation.x=PI/2;arch.rotation.z=0;jb.add(arch);
  arch.rotation.set(PI/2,0,0);arch.rotation.order='XYZ';
  var jgl=std({color:0x000000,emissive:0xff8a2a,emissiveIntensity:1.4,roughness:.3});
  var tube=mesh(new T.TorusGeometry(.95,.09,8,30,PI),jgl,0,3.0,.62,false,false);jb.add(tube);
  jb.add(mesh(new T.PlaneGeometry(1.5,1.0),std({color:0x1a0f08,emissive:0x3a2a10,emissiveIntensity:.6,roughness:.2,metalness:.4}),0,2.5,.61,false,false));
  var disc=mesh(new T.CylinderGeometry(.42,.42,.03,24),std({color:0x111111,roughness:.25,metalness:.4}),0,2.5,.66,false,false);disc.rotation.x=PI/2;jb.add(disc);
  jb.add(mesh(new T.CircleGeometry(.13,16),std({color:0xc8302a,roughness:.6}),0,2.5,.69,false,false));
  var bubbles=[];for(var q=0;q<6;q++){var bm=std({color:0x000000,emissive:[0xff4a4a,0xffc84a,0x4aff8a,0x4ac8ff,0xc84aff,0xff8a2a][q],emissiveIntensity:1.2});var bu=mesh(new T.CylinderGeometry(.1,.1,.6,10),bm,-.75+q*.3,1.2,.62,false,false);jb.add(bu);bubbles.push(bm)}
  jb.add(box(1.8,.4,.1,M.gold,0,.55,.62,false));
  var jlight=new T.PointLight(0xff9a4a,0,7,1.6);jlight.position.set(0,2.6,1.6);jb.add(jlight);
  jb.children.forEach(function(m){if(m.isMesh){m.userData.item='juke';S.hit.push(m)}});
  S.jbFx={disc:disc,bubbles:bubbles,light:jlight,tube:jgl,notes:[],jb:jb,nT:0};
  // ---- guardaroba
  var ward=new T.Group();ward.position.set(12.95,0,.4);ward.rotation.y=-PI/2;g.add(ward);
  ward.add(box(2.8,5.4,1.4,M.dark,0,2.7,0));ward.add(box(3.1,.35,1.6,M.tableEdge,0,5.55,0));ward.add(box(3.0,.3,1.55,M.tableEdge,0,.15,0));
  ward.add(box(2.4,4.6,.1,std({color:0x150b06}),0,2.8,.66));
  [[0xb03a2a,-.7],[0x2a4a8a,-.2],[0x3a7a3a,.3],[0x8a6a2a,.75]].forEach(function(c){ward.add(box(.38,2.6,.9,std({color:c[0],roughness:.9}),c[1],3.2,.05))});
  ward.add(box(2.3,.06,.06,M.iron,0,4.55,.1));
  var wdoors=[-1,1].map(function(sd){var pv=new T.Group();pv.position.set(sd*1.3,0,.72);ward.add(pv);var dd=box(1.3,4.8,.12,std({map:rep(darkWood,.5,.5),color:0x9a7458,roughness:.7}),-sd*.65,2.8,0);pv.add(dd);pv.add(mesh(new T.SphereGeometry(.09,8,6),M.gold,-sd*1.15,2.8,.1,false,false));dd.userData.item='ward';S.hit.push(dd);pv.userData.sd=sd;return pv});
  ward.children.forEach(function(m){if(m.isMesh){m.userData.item='ward';S.hit.push(m)}});
  // ---- gatto davanti al camino
  var cat=new T.Group();cat.position.set(fx+4.3,0,4.6);cat.rotation.y=2.2;g.add(cat);
  var fur=std({color:0xd9822b,roughness:.9});
  var cbody=mesh(new T.SphereGeometry(.55,16,12),fur,0,.42,0);cbody.scale.set(1,.68,1.45);cat.add(cbody);
  var chd=mesh(new T.SphereGeometry(.35,14,10),fur,0,.55,.78);cat.add(chd);
  [-1,1].forEach(function(s){cat.add(mesh(new T.ConeGeometry(.11,.26,6),fur,s*.17,.88,.8));cat.add(mesh(new T.SphereGeometry(.04,6,4),std({color:0x111111}),s*.13,.6,1.08,false,false))});
  var tail=mesh(new T.TorusGeometry(.5,.08,6,16,PI*1.1),fur,.1,.18,-.55);tail.rotation.x=PI/2;cat.add(tail);
  // ---- gallina
  var hen=new T.Group();hen.position.set(9,0,7);g.add(hen);
  var wht=std({color:0xf2ede0,roughness:.85});
  var hb=mesh(new T.SphereGeometry(.42,14,10),wht,0,.62,0);hb.scale.set(.85,.8,1.15);hen.add(hb);
  hen.add(mesh(new T.SphereGeometry(.22,12,8),wht,0,1.02,.36));
  hen.add(mesh(new T.ConeGeometry(.07,.2,6),std({color:0xe8962a}),0,1.0,.6).rotateX(PI/2));
  hen.add(mesh(new T.BoxGeometry(.06,.16,.2),std({color:0xc82a2a}),0,1.25,.36));
  [-1,1].forEach(function(s){hen.add(mesh(new T.CylinderGeometry(.03,.03,.32,5),std({color:0xe8962a}),s*.13,.16,0))});
  hen.userData={tx:9,tz:7,sp:1.4,wait:2};

  // ---- scaffali per categoria
  S.dest={};S.boxes=[];
  var coinG=new T.CylinderGeometry(.2,.2,.08,12);
  S.cases=[];
  function bookcase(C,cols,rows,px,pz,ry){
    var cw=2.4,ch=2.8,bc=new T.Group();bc.position.set(px,0,pz);bc.rotation.y=ry;g.add(bc);
    var Wd=cols*cw,zb=.95,Hh=rows*ch,per=cols*rows;
    var list=[];GAMES.forEach(function(G,i){if(G.k===C.k)list.push(i)});
    var sw=Math.min(Wd,5.6);
    var sg=mesh(new T.PlaneGeometry(sw,1.0),std({map:signTex([C.k.toUpperCase()+' · '+list.length],512,128,{fs:58,fg:C.c,bd:C.c}),roughness:.7}),0,Hh+1.25,zb-.6,false,true);bc.add(sg);
    bc.add(box(sw+.3,1.2,.18,M.dark,0,Hh+1.25,zb-.72));
    bc.updateMatrixWorld(true);
    var ci=S.cases.length,pages=Math.max(1,Math.ceil(list.length/per));
    function slot(q){var col=q%cols,row=rows-1-Math.floor(q/cols);return {x:-Wd/2+cw*(col+.5)-.18,y:.3+row*ch+.15}}
    var decor=new T.Group();bc.add(decor);
    for(var q=list.length%per||per;q<per;q++){var sp=slot(q),d=q%3;
      if(d===0){for(var k=0;k<3;k++){var bk=box(.3,1.3+k*.12,1.0,std({color:[0x6a2a1a,0x2a3a5a,0x4a5a2a][k],roughness:.8}),sp.x-.4+k*.34,sp.y+.65+k*.06,zb);decor.add(bk)}}
      else if(d===1){[[0,0],[.45,.1]].forEach(function(p){var dd=box(.36,.36,.36,std({color:0xf2ede0,roughness:.5}),sp.x+p[0],sp.y+.18,zb+p[1]);dd.rotation.y=p[0]*2;decor.add(dd)})}
      else{var bt=mesh(bottleG,M.glass2,sp.x,sp.y,zb);bt.scale.setScalar(.6);decor.add(bt)}}
    var bxs=[];
    list.forEach(function(i,k){
      var G=GAMES[i],sd=std({color:G.c,roughness:.8}),sx=std({map:boxSide(i),roughness:.75}),b=new T.Mesh(new T.BoxGeometry(1.36,1.8,.62),[sx,sx,sd,sd,std({map:boxTex(i),roughness:.55}),sd]);b.rotation.y=((k*7+i)%5-2)*.025;
      b.castShadow=true;b.receiveShadow=true;b.userData={item:i,z0:zb,tz:zb,mat:b.material,cs:ci,pg:Math.floor(k/per),
        gm:null};Object.defineProperty(b.userData,'gm',{get:function(){return this._gm||(this._gm=[0,1,2,3,4,5].map(function(q){return std({color:q===4?0xffffff:0x4a4a4a,map:q===4?greyTex(i):null,roughness:.8})}))}});
      var sp=slot(k%per);b.position.set(sp.x,sp.y+.9,zb);bc.add(b);S.hit.push(b);S.boxes[i]=b;bxs.push(b);
      S.dest[i]=bc.localToWorld(new T.Vector3(sp.x,0,zb+3.2));
    });
    var CS={k:C.k,c:C.c,bc:bc,Wd:Wd,Hh:Hh,zb:zb,page:0,pages:pages,n:list.length,front:bc.localToWorld(new T.Vector3(0,0,zb+3.2))};
    CS.show=function(p){CS.page=(p+pages)%pages;bxs.forEach(function(b){b.visible=b.userData.pg===CS.page});decor.visible=CS.page===pages-1};
    CS.show(0);S.cases.push(CS);
  }
  // pareti-libreria: le categorie occupano gli slot liberi, ogni scaffale pagina i giochi
  var SLOTS=[[2,2,-9.3,-D/2+.05,0],[2,2,-3.4,-D/2+.05,0],[2,2,fx+.05,-6.0,PI/2],[2,2,fx+.05,8.25,PI/2],[2,2,-7.6,-2.2,0]];
  CATS.forEach(function(C,k){var sl=SLOTS[k%SLOTS.length];bookcase(C,sl[0],sl[1],sl[2],sl[3],sl[4])});
  // ---- bersaglio delle freccette: prende il posto del vecchio scaffale dei solitari
  function darts(px,pz,ry){
    var d=new T.Group();d.position.set(px,0,pz);d.rotation.y=ry;g.add(d);
    var c=mk(512,512),x=c.getContext('2d'),cx=256;
    x.fillStyle='#17120e';x.fillRect(0,0,512,512);
    var rings=[[250,1],[230,0],[150,1],[130,0]];
    rings.forEach(function(R){for(var i=0;i<20;i++){var a0=(i-.5)*PI/10-PI/2;
      x.beginPath();x.moveTo(cx,cx);x.arc(cx,cx,R[0],a0,a0+PI/10);x.closePath();
      x.fillStyle=R[1]?(i%2?'#b3261e':'#2f7a3a'):(i%2?'#1b1712':'#efe3c8');x.fill()}});
    x.beginPath();x.arc(cx,cx,30,0,PI*2);x.fillStyle='#2f7a3a';x.fill();
    x.beginPath();x.arc(cx,cx,12,0,PI*2);x.fillStyle='#b3261e';x.fill();
    x.strokeStyle='rgba(190,190,200,.55)';x.lineWidth=2;
    [250,230,150,130,30].forEach(function(r){x.beginPath();x.arc(cx,cx,r,0,PI*2);x.stroke()});
    d.add(box(2.7,2.7,.2,M.dark,0,5.0,.1));
    var cab=mesh(new T.CylinderGeometry(1.18,1.18,.26,40),M.tableEdge,0,5.0,.33,true,true);cab.rotation.x=PI/2;d.add(cab);
    d.add(mesh(new T.CircleGeometry(1.0,48),std({map:tex(c,1,1),roughness:.85}),0,5.0,.47,false,true));
    [[.25,.35,0xd8402f],[-.3,.1,0x2a63b8],[.05,-.45,0xe3ac1f]].forEach(function(q){
      var br=mesh(new T.CylinderGeometry(.03,.03,.55,6),std({color:0xb8b8c0,metalness:.6,roughness:.4}),5.0*0+q[0],5.0+q[1],.47+.27);br.rotation.x=PI/2;d.add(br);
      d.add(box(.22,.22,.02,std({color:q[2],roughness:.7}),q[0],5.0+q[1],.47+.56))});
    d.add(mesh(new T.PlaneGeometry(2.4,.6),std({map:signTex(['FRECCETTE'],512,128,{fs:58}),roughness:.7}),0,6.7,.3,false,true));
    d.add(box(2.2,.03,.12,std({color:0xefe3c8,roughness:.8}),0,.02,2.8));
    d.updateMatrixWorld(true);var w=d.localToWorld(new T.Vector3(0,0,3));
  }
  darts(SLOTS[3][2],SLOTS[3][3],SLOTS[3][4]);
  S.unpop=function(){S.boxes.forEach(function(b){if(b)b.userData.tz=b.userData.z0})};

  // ---- il tavolo lungo
  var TX=1.5,TZ=4.2,TD=2.7,TH=1.5;
  var tg=new T.Group();tg.position.set(TX,0,TZ);g.add(tg);
  var top=box(1,.24,TD,M.tableEdge,0,TH,0);tg.add(top);
  var apr=box(1,.32,TD-.3,M.dark,0,TH-.27,0);tg.add(apr);
  var benches=[1,-1].map(function(s){var b=box(1,.16,.7,M.dark,0,.86,s*(TD/2+.8));tg.add(b);return b});
  var legs=[];[-1,1].forEach(function(e){[-1,1].forEach(function(s){var l=box(.24,TH-.1,.24,M.dark,0,(TH-.1)/2,s*(TD/2-.3));l.userData.e=e;tg.add(l);legs.push(l);var bl=box(.18,.8,.5,M.dark,0,.42,s*(TD/2+.8));bl.userData.e=e;bl.userData.b=1;tg.add(bl);legs.push(bl)})});
  var head=new T.Group();tg.add(head);head.add(box(1.1,.14,1.1,M.dark,0,1.0,0));head.add(box(.14,1.4,1.1,M.dark,.55,1.6,0));
  [[-.45,-.45],[.45,-.45],[-.45,.45],[.45,.45]].forEach(function(p){head.add(box(.12,1,.12,M.dark,p[0],.5,p[1]))});
  var freeR=mesh(new T.TorusGeometry(.95,.07,8,40),std({color:0x000000,emissive:0xffb23e,emissiveIntensity:1.7}),0,.05,0,false,false);freeR.rotation.x=PI/2;head.add(freeR);
  [top,apr].concat(benches).forEach(function(m){m.userData.item='T'});S.hit.push(top,benches[0],benches[1]);
  var gbox=new T.Mesh(new T.BoxGeometry(1.36,.4,1.8),std({color:0x333333}));gbox.position.set(0,TH+.32,0);gbox.visible=false;gbox.castShadow=true;tg.add(gbox);
  S.setGame=function(i,by){var sd=std({color:GAMES[i].c,roughness:.8});var sx=std({map:boxSide(i),roughness:.75});gbox.material=[sx,sx,std({map:boxTex(i),roughness:.55}),sd,sx,sx];gbox.visible=true;S.gpop=0;};
  var lamps=[0,1,2].map(function(){return pendant(S,TX,6.0,TZ,.38,0xffc477,.3,11)});

  // ---- persone
  S.L=4.6;S.Lt=4.6;S.M=1;S.npc=[];
  function seat(i,L){var col=Math.floor(i/2),side=i%2?-1:1;return {x:TX-L/2+1.25+col*2.1,z:TZ+side*(TD/2+.8),f:side>0?PI:0}}
  function lenFor(M){return Math.max(2,Math.ceil((M-1)/2))*2.1+.4}
  S.peopleInit=false;
  S.setPeople=function(list){
    S.Lt=Math.max(2,Math.ceil(list.length/2))*2.1+.4;
    var keep={};list.forEach(function(e,idx){keep[e.id+e.sig]=idx});
    S.npc.forEach(function(n){var k=n.id+n.sig;if(keep[k]==null){if(!n.out){n.out=true;if(n.tag){n.tag.el.remove();var ti=S.tags.indexOf(n.tag);if(ti>=0)S.tags.splice(ti,1)}if(S.peopleInit&&!list.some(function(e){return e.id===n.id}))chatPush('',n.name+' lascia il tavolo','sys')}}else{n.i=keep[k];delete keep[k]}});
    Object.keys(keep).forEach(function(k){var idx=keep[k],e=list[idx],f=figure(e.o),s0=seat(idx,S.L);f.position.set(s0.x,0,s0.z);f.rotation.y=s0.f;f.scale.setScalar(.01);g.add(f);
      var mg=mesh(new T.CylinderGeometry(.22,.19,.45,14),M.pewter,0,0,0);mg.scale.setScalar(.01);tg.add(mg);
      var n={f:f,i:idx,s:0,out:false,mug:mg,name:e.name,guest:e.guest,lift:0,id:e.id,sig:e.sig};
      n.tag=addTag(S,new T.Vector3(0,4.2,0),esc(e.name)+(e.guest?'<small>ospite</small>':''),'');n.tag.follow=f;
      var hp=new T.Mesh(new T.CylinderGeometry(1.4,1.4,6.6,8),new T.MeshBasicMaterial({visible:false}));hp.position.y=3.3;hp.userData={item:'npc',n:n};f.add(hp);S.hit.push(hp);n.hp=hp;
      S.npc.push(n);if(S.peopleInit&&!S.npc.some(function(x){return x!==n&&x.id===e.id}))chatPush('',e.name+(e.guest?' (ospite di '+(e.owner||'?')+')':'')+' si siede al tavolo','sys')});
    S.peopleInit=true;
  };
  S.npc=S.npc||[];
  // ---- avatar
  var P0=MODO==='dentro'?[6,9]:MODO==='nome'?[21,15.6]:[27,31];me=person(S,6,P0[0],0,P0[1],MODO==='nome'?PI/4:PI+.6,.55);S.me=me;S.pos=new T.Vector3(P0[0],0,P0[1]);S.goal=null;S.pend=null;S.sit=false;
  var tu=addTag(S,new T.Vector3(0,4.3,0),'Tu','');tu.follow=me;
  var hmug=mesh(new T.CylinderGeometry(.34,.3,.7,14),mc(0xb8793c,.7),1.42,2.85,1.3,false,false);hmug.visible=false;me.add(hmug);
  var hfoam=mesh(new T.CylinderGeometry(.3,.3,.12,14),std({color:0xf1e6c8}),0,.38,0,false,false);hmug.add(hfoam);

  // ---- utilità buffe
  S.parts=[];S.drunk=0;S.darts=[];S.hicT=0;S.chatT=6;S.catJ=0;S.drink=0;
  function say(f,text,ms){if(f===me)S.parla=1.1;var o=addTag(S,new T.Vector3(0,f===cat||f===hen?1.9:4.6,0),esc(text),'bub sm');o.follow=f;setTimeout(function(){o.el.remove();var k=S.tags.indexOf(o);if(k>=0)S.tags.splice(k,1)},ms||2600);return o}
  S.dice=say;S.tu=tu;
  function headPos(f){return new T.Vector3(f.position.x,f.position.y+4.3*f.scale.x,f.position.z)}
  function crumbs(p,col,n){for(var i=0;i<n;i++){var m=mesh(new T.BoxGeometry(.09,.09,.09),std({color:col}),p.x,p.y,p.z,false,false);g.add(m);S.parts.push({m:m,v:new T.Vector3((Math.random()-.5)*3,2+Math.random()*2,(Math.random()-.5)*3),t:0})}}
  function fly(m,a,b,h,dur,spin,done){g.add(m);m.position.copy(a);S.fly.push({m:m,a:a.clone(),b:b.clone(),h:h,d:dur,t:0,spin:spin,done:done})}
  function pie(){var p=new T.Group();p.add(mesh(new T.CylinderGeometry(.34,.28,.14,14),std({color:0xc8964a}),0,0,0,false,false));p.add(mesh(new T.CylinderGeometry(.3,.3,.06,14),std({color:0xfff4e0}),0,.09,0,false,false));return p}
  function splat(f){var s=mesh(new T.SphereGeometry(.85,14,10),std({color:0xfff4e0,roughness:.4}),0,4.3,.95,false,false);s.scale.set(1.1,.9,.35);f.add(s);setTimeout(function(){f.remove(s)},6000)}
  function throwPie(n,back){
    if(!n||n.out)return;
    var from=back?headPos(n.f):headPos(me),to=back?headPos(me):headPos(n.f);
    if(!back){me.rotation.y=faceTo(S.pos.x,S.pos.z,n.f.position.x,n.f.position.z)}
    fly(pie(),from,to,2.2,.75,8,function(){
      if(back){splat(me);say(me,'Pfff!');chatPush(n.name,'Tiè! Torta!')}
      else{splat(n.f);var w=OUCH[Math.floor(Math.random()*OUCH.length)];say(n.f,w);chatPush(n.name,w);
        if(Math.random()<.5)setTimeout(function(){throwPie(n,true)},1500)}
    });
  }
  S.acts={
    beer:function(){hmug.visible=true;S.drink=1.2;S.drunk+=1;say(me,S.drunk>=3?'Hic! Glu glu…':'Glu glu…');if(S.drunk===3)chatPush('',(NAME||'Tu')+' comincia a barcollare','sys')},
    food:function(){var p=food.localToWorld(new T.Vector3(0,.5,0));crumbs(p,0x8a4a1c,10);roast.scale.multiplyScalar(.82);if(roast.scale.x<.35)roast.scale.setScalar(.35);say(me,'Gnam!')},
    bell:function(){say(ho,'Un giro per tutti!');chatPush('Oste','Un giro per tutti, offre '+(NAME||'Tu')+'!');
      S.npc.forEach(function(n,k){setTimeout(function(){if(n.out)return;n.lift=1.4;say(n.f,'Salute!',1600)},300+k*260)})},
    dart:function(){
      me.rotation.y=faceTo(S.pos.x,S.pos.z,board.position.x,board.position.z+2);
      var a=Math.random()*6.28,r=Math.pow(Math.random(),.8)*1.35,tp=new T.Vector3(board.position.x+Math.cos(a)*r,board.position.y+Math.sin(a)*r,board.position.z+.25);
      var dm=new T.Group();var sh=mesh(new T.CylinderGeometry(.03,.03,.6,6),M.iron,0,0,0,false,false);sh.rotation.x=PI/2;dm.add(sh);dm.add(mesh(new T.BoxGeometry(.02,.22,.2),std({color:0xc82a2a}),0,0,.3,false,false));
      fly(dm,headPos(me),tp,.4,.45,0,function(){S.darts.push(dm);if(S.darts.length>3)g.remove(S.darts.shift());
        var w=r<.14?'Centro! 50':r<.5?'20 punti':r<1.1?'5 punti':'Hai preso il muro…';say(me,w);if(r<.14)chatPush('',(NAME||'Tu')+' fa centro!','sys')});
    },
    cat:function(){var rr=Math.random();if(rr<.35){say(cat,'Miao!');S.catJ=1}else if(rr<.6){say(cat,'Ffff!');S.catRun=new T.Vector3(fx+2.5+Math.random()*4,0,2+Math.random()*6)}else say(cat,'Purrr…')}
  };
  S.hit.push(fireHit);S.acts.juke=function(){openJuke()};
  S.acts.fire=function(){S.fireZoom()};
  var ACTD={fire:new T.Vector3(-9.4,0,1.2),beer:new T.Vector3(5.0,0,bz+2.6),food:new T.Vector3(10.6,0,bz+2.6),bell:new T.Vector3(7.2,0,bz+2.6),dart:new T.Vector3(11.0,0,-7.4),ward:new T.Vector3(10.6,0,.4),juke:new T.Vector3(10.7,0,-4.4),exit:new T.Vector3(12.6,0,7),bath:new T.Vector3(1.9,0,-D/2+3.4)};
  [kb,tap].forEach(function(m){m.userData.item='beer';S.hit.push(m)});
  food.children.concat(roast.children).forEach(function(m){if(m.isMesh){m.userData.item='food';S.hit.push(m)}});
  bell.userData.item='bell';S.hit.push(bell);face.userData.item='dart';S.hit.push(face);
  [cbody,chd].forEach(function(m){m.userData.item='cat';S.hit.push(m)});
  var henHit=new T.Mesh(new T.SphereGeometry(.9,8,6),new T.MeshBasicMaterial({visible:false}));henHit.position.y=.7;henHit.userData.item='hen';hen.add(henHit);S.hit.push(henHit);

  Object.assign(S.acts,S.attiF);
  S.walkTo=function(p,item,obj){
    if(S.cust||MODO==='nome')return;
    // nel cortile: tutto ciò che non è un mobile della sala
    if(MODO!=='dentro'){if(item==='frog')return S.rana();var pi=/^p:/.test(item||'')?item.slice(2):null;S.sit=false;
      if(pi){if(MODO==='casa')return E.luogo(pi);item=null;p=new T.Vector3(POSTI[pi][0],0,POSTI[pi][1])}
      if(item!=null&&!S.attiF[item])item=null;S.arrivo=null;var m=S.metaF(item,p);S.pend=item;S.strada(m);E.movedTo(m,false);return}
    if(item!=null&&(S.attiF[item]||/^p:/.test(item))){if(p.x>W/2||p.z>D/2)item='exit';else item=null}else if(item==null&&(p.x>W/2+1||p.z>D/2+1))item='exit';S.path=[];
    if(S.zoomFire)return;
    if(S.zoom>=0){if(typeof item==='number'){var bz2=S.boxes[item];S.unpop();bz2.userData.tz=bz2.userData.z0+.9;setTimeout(function(){openPage(item)},250)}return}
    if(item==='npc'){throwPie(obj.userData.n);return}
    if(item==='hen'){say(hen,'Coccodè!');var a=Math.random()*6.28;hen.userData.tx=Math.max(-W/2+3,Math.min(W/2-2,hen.position.x+Math.cos(a)*7));hen.userData.tz=Math.max(-D/2+5,Math.min(D/2-1.5,hen.position.z+Math.sin(a)*7));hen.userData.sp=7;hen.userData.wait=0;return}
    S.sit=false;hmug.visible=hmug.visible&&S.drink>0;
    if(typeof item==='number'&&S.dest[item])p=S.dest[item].clone();
    else if(item==='T')p=new T.Vector3(TX+S.L/2+1.0,0,TZ);
    else if(item==='cat')p=new T.Vector3(cat.position.x+1.8,0,cat.position.z+1.2);
    else if(ACTD[item])p=ACTD[item].clone();
    else{p=p.clone();p.x=Math.max(-W/2+3.4,Math.min(W/2-2,p.x));p.z=Math.max(-D/2+4,Math.min(D/2-1.5,p.z))}
    p.y=0;S.goal=p;S.pend=item==null?'floor':item;S.unpop();E.movedTo(p,item==='T');
  };
  S.mySay=function(v){chatPush(NAME||'Tu',v,'me');say(me,v,3500);
    if(0){var n=S.npc[Math.floor(Math.random()*S.npc.length)];setTimeout(function(){if(n.out)return;var w=REPLY[Math.floor(Math.random()*REPLY.length)];say(n.f,w);chatPush(n.name,w)},1400)}};
  function pushOut(){
    var hx=S.L/2+.9,hz=TD/2+1.35,dx=S.pos.x-TX,dz=S.pos.z-TZ;
    if(Math.abs(dx)<hx&&Math.abs(dz)<hz){var ox=hx-Math.abs(dx),oz=hz-Math.abs(dz);if(ox<oz)S.pos.x=TX+Math.sign(dx||1)*hx;else S.pos.z=TZ+Math.sign(dz||1)*hz}
  }
  S.tick=function(t,dt){
    var k,a=Math.min(1,dt*3.5);
    S.L+=(S.Lt-S.L)*a;
    top.scale.x=S.L;apr.scale.x=S.L-.3;benches.forEach(function(b){b.scale.x=S.L-.3});
    legs.forEach(function(l){l.position.x=l.userData.e*(S.L/2-(l.userData.b?.35:.3))});
    head.position.x=S.L/2+1.0;freeR.visible=!S.sit;
    lamps.forEach(function(l,k){var x=TX+(k-1)*S.L/3.2;l.position.x=x;l.userData.g.position.x=x;l.userData.s.position.x=x});
    for(k=S.npc.length-1;k>=0;k--){var n=S.npc[k],s=seat(n.i,S.L);
      n.s+=((n.out?0:1)-n.s)*Math.min(1,dt*5);n.lift=Math.max(0,n.lift-dt);
      n.f.position.x+=(s.x-n.f.position.x)*a;n.f.position.z=s.z;n.f.position.y=.42*n.s;n.f.scale.setScalar(Math.max(.01,.55*n.s));
      n.mug.position.set(s.x-TX,TH+.35+(n.lift>0?Math.sin(Math.min(1,n.lift)*PI)*1.2:0),(s.z-TZ)*(n.lift>0?.75:.62));n.mug.scale.setScalar(Math.max(.01,n.s));
      if(n.out&&n.s<.03){g.remove(n.f);tg.remove(n.mug);var hi=S.hit.indexOf(n.hp);if(hi>=0)S.hit.splice(hi,1);S.npc.splice(k,1)}}
    if(gbox.visible&&S.gpop<1){S.gpop=Math.min(1,S.gpop+dt*2.5);gbox.position.y=TH+.32+Math.sin(S.gpop*PI)*.8}
    S.boxes.forEach(function(b){if(b)b.position.z+=(b.userData.tz-b.position.z)*.15});
    // proiettili e briciole
    for(k=S.fly.length-1;k>=0;k--){var f=S.fly[k];f.t+=dt/f.d;var e=Math.min(1,f.t);f.m.position.lerpVectors(f.a,f.b,e);f.m.position.y+=Math.sin(e*PI)*f.h;if(f.spin)f.m.rotation.x+=dt*f.spin;else f.m.lookAt(f.b);
      if(e>=1){S.fly.splice(k,1);if(f.spin&&!f.tieni)g.remove(f.m);f.done&&f.done()}}
    for(k=S.parts.length-1;k>=0;k--){var pp=S.parts[k];pp.t+=dt;pp.v.y-=9*dt;pp.m.position.addScaledVector(pp.v,dt);if(pp.m.position.y<0||pp.t>1.4){g.remove(pp.m);S.parts.splice(k,1)}}
    if(roast.scale.x<1)roast.scale.setScalar(Math.min(1,roast.scale.x+dt*.02));
    // gatto
    cbody.scale.y=.68+Math.sin(t*2)*.03;
    if(S.catJ>0){S.catJ=Math.max(0,S.catJ-dt*1.8);cat.position.y=Math.sin((1-S.catJ)*PI)*1.2}
    if(S.catRun){var cd=S.catRun.clone().sub(cat.position);cd.y=0;var cl=cd.length();if(cl<.1)S.catRun=null;else{cat.rotation.y=Math.atan2(cd.x,cd.z);cat.position.addScaledVector(cd,Math.min(1,6*dt/cl))}}
    // gallina
    var hu=hen.userData;hu.wait-=dt;
    if(hu.wait<=0){var hd=new T.Vector3(hu.tx-hen.position.x,0,hu.tz-hen.position.z),hl=hd.length();
      if(hl<.1){hu.wait=1.5+Math.random()*3;hu.sp=1.4;var a2=Math.random()*6.28;hu.tx=Math.max(-W/2+4,Math.min(W/2-2,hen.position.x+Math.cos(a2)*4));hu.tz=Math.max(-D/2+5,Math.min(D/2-1.5,hen.position.z+Math.sin(a2)*4));
        if(Math.abs(hu.tx-TX)<S.L/2+1.5&&Math.abs(hu.tz-TZ)<TD/2+1.6)hu.tz=TZ+TD/2+2.5}
      else{hen.rotation.y=Math.atan2(hd.x,hd.z);hen.position.addScaledVector(hd,Math.min(1,hu.sp*dt/hl));hen.position.y=Math.abs(Math.sin(t*16))*.08*(hu.sp>3?3:1)}}
    else hb.rotation.x=Math.sin(t*6)*.1;
    // avatar
    var moving=false;
    if(S.sit){var hx=TX+S.L/2+1.0;S.pos.x+=(hx-S.pos.x)*a;S.pos.z=TZ;me.rotation.y=-PI/2}
    else if(S.goal){
      var d=S.goal.clone().sub(S.pos);d.y=0;var L=d.length();
      if(L<.06&&S.path.length)S.goal=S.path.shift();
      else if(L<.06){S.goal=null;var it=S.pend;S.pend=null;if(S.saluto){S.saluto=false;S.saluta=1.4;say(me,['Permesso!','C’è nessuno?','Che profumino…','Eccomi!'][Math.floor(Math.random()*4)],1800);it='-'}if(S.arrivo){var ar=S.arrivo;S.arrivo=null;ar();it='-'}
        
        if(it==='T'){S.sit=true;toast('Ti siedi a capotavola')}
        else if(typeof it==='number'&&S.boxes[it]){var b=S.boxes[it];S.cases[b.userData.cs].show(b.userData.pg);S.enterZoom(b.userData.cs);b.userData.tz=b.userData.z0+.9}
        else if(it==='ward'||it==='bath'){S.openCust(it)}
        else if(it==='exit'){me.rotation.y=PI/2;S.esci()}
        else if(it==null||it==='floor'){if(MODO==='dentro'&&Math.hypot(S.pos.x+9.6,S.pos.z-1.2)<2.6)S.fireZoom()}
        else if(S.acts[it]){if(it==='juke')me.rotation.y=PI/2;else if(it!=='dart'&&it!=='cat')me.rotation.y=PI;S.acts[it]()}}
      else{moving=true;var st=Math.min(L,(MODO==='casa'||S.path.length?11:7.5)*dt);S.pos.add(d.multiplyScalar(st/L));if(!(S.pend==='T'&&L<1.4)&&S.pos.x<W/2)pushOut();
        var ty=Math.atan2(d.x,d.z),dy=ty-me.rotation.y;dy=Math.atan2(Math.sin(dy),Math.cos(dy));me.rotation.y+=dy*Math.min(1,dt*14)}
    }
    if(S.siede&&!S.goal){S.pos.x+=(S.siede.x-S.pos.x)*a;S.pos.z+=(S.siede.z-S.pos.z)*a;me.rotation.y=S.siede.f}
    if(!moving&&!S.sit&&!S.siede&&(MODO==='casa'||MODO==='nome')&&!S.cust){var dv=PI/4-me.rotation.y;dv=Math.atan2(Math.sin(dv),Math.cos(dv));me.rotation.y+=dv*Math.min(1,dt*4)}
    if(S.salta>0)S.salta=Math.max(0,S.salta-dt*1.7);
    if(S.drink>0){S.drink-=dt;hmug.rotation.x=-Math.sin(Math.min(1,(1.2-S.drink)/1.2)*PI)*1.2;if(S.drink<=0)setTimeout(function(){if(S.drink<=0)hmug.visible=false},4000)}
    S.drunk=Math.max(0,S.drunk-dt*.04);
    var wob=S.drunk>2.5?Math.sin(t*2.3)*.14:0;
    if(S.drunk>2.5){S.hicT-=dt;if(S.hicT<=0){S.hicT=4+Math.random()*3;say(me,'Hic!',1200)}}
    me.position.set(S.pos.x,moving?0:(S.sit?.5:S.siede&&!S.goal?.4:Math.sin(S.salta*PI)*1.3),S.pos.z);me.rotation.z=wob;if(S.saluta>0)S.saluta-=dt;anima(me,t,dt,{va:moving,siede:S.sit||(S.siede&&!S.goal),su:hmug.visible||S.regge&&S.regge(),saluta:S.saluta,parla:S.parla,guarda:!S.cust&&!S.sit&&!moving&&MODO!=='dentro'});if(S.parla>0)S.parla-=dt;anima(ho,t,dt,{});S.npc.forEach(function(n){anima(n.f,t,dt,{siede:1,su:n.lift>0})});
    // chiacchiere
    if(0){S.chatT=7+Math.random()*7;var live=S.npc.filter(function(n){return !n.out});if(live.length){var n2=live[Math.floor(Math.random()*live.length)],w=CHATTER[Math.floor(Math.random()*CHATTER.length)];say(n2.f,w,3000);chatPush(n2.name,w)}}
    if(S.hearth)S.hearth.dim=S.zoomFire?.75:1;
    if(S.stoke>0){S.stoke=Math.max(0,S.stoke-dt);S.fireL.l.intensity=S.fireL.b*(1+S.stoke*1.6)}
    if(S.spinT>0){S.spinT=Math.max(0,S.spinT-dt/1.1);var su=1-S.spinT,se=su<.5?2*su*su:1-Math.pow(-2*su+2,2)/2;me.rotation.y=S.spinT>0?S.spinA0+se*PI*2:S.spinA0}
    S.tick2(t,dt);
    (function(F){var on=MUS.cur>=0;F.light.intensity+=((on?1.4:0)-F.light.intensity)*Math.min(1,dt*4);F.tube.emissiveIntensity=on?1.2+Math.sin(t*4)*.5:.5;
      F.bubbles.forEach(function(b,k){b.emissiveIntensity=on?.7+Math.sin(t*3+k)*.6:.35});if(on)F.disc.rotation.y+=dt*5;
      if(on){F.nT-=dt;if(F.nT<=0){F.nT=.7;var nc=mk(64,64),nx=nc.getContext('2d');nx.fillStyle='#ffd27a';nx.font='700 52px Georgia';nx.textAlign='center';nx.fillText(Math.random()<.5?'♪':'♫',32,50);
        var sp=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(nc),transparent:true,depthWrite:false,fog:false}));var p=F.jb.localToWorld(new T.Vector3((Math.random()-.5)*1.2,4.2,.4));sp.position.copy(p);sp.scale.set(.6,.6,1);g.add(sp);F.notes.push({s:sp,t:0,x:p.x})}}
      for(var k=F.notes.length-1;k>=0;k--){var n=F.notes[k];n.t+=dt;n.s.position.y+=dt*1.1;n.s.position.x=n.x+Math.sin(n.t*3)*.3;n.s.material.opacity=1-n.t/2.4;if(n.t>2.4){g.remove(n.s);F.notes.splice(k,1)}}
    })(S.jbFx);
    S.fuoriTick(t,dt);S.inquadra(dt);tu.el.style.display=(MODO==='dentro'||MODO==='fuori')&&!S.cust?'':'none';
    wdoors.forEach(function(pv){var tgt=S.cust==='ward'?pv.userData.sd*1.9:0;pv.rotation.y+=(tgt-pv.rotation.y)*Math.min(1,dt*5)});
    bdoor.rotation.y+=((S.cust==='bath'?-1.2:0)-bdoor.rotation.y)*Math.min(1,dt*5);
  };
  /* ---- zoom in prima persona sugli scaffali ---- */
  S.zoom=-1;S.view=null;
  S.nearCase=function(){var best=-1,bd=3.4;S.cases.forEach(function(c,k){var d=Math.hypot(c.front.x-S.pos.x,c.front.z-S.pos.z);if(d<bd){bd=d;best=k}});return best};
  function caseView(k){
    var c=S.cases[k],asp=(app.clientWidth||390)/(app.clientHeight||844),vh=Math.tan(25*PI/180),hh=vh*asp;
    var d=Math.max((c.Wd/2+1.5)/hh,(c.Hh/2+2.2)/vh);
    var cy=c.Hh/2+.9;
    return {pos:c.bc.localToWorld(new T.Vector3(0,cy+d*.12,c.zb+d)),look:c.bc.localToWorld(new T.Vector3(0,cy,c.zb))};
  }
  S.pageStep=function(d){if(S.zoom<0)return;var C=S.cases[S.zoom];if(C.pages<2)return;S.unpop();C.show(C.page+d);S.enterZoom(S.zoom)};
  S.fireZoom=function(){
    S.zoomFire=true;S.view={pos:new T.Vector3(-1.2,4.6,1.2),look:new T.Vector3(-13.4,2.9,1.2),exp:.9};S.vp=null;me.visible=false;tu.el.style.visibility='hidden';flashFade();
    var zb=$('zbar');zb.innerHTML='<button type="button" class="on" style="--cc:#e8742c">Il camino</button><button type="button" id="stoke" style="--cc:#e8742c">Attizza il fuoco</button><button type="button" class="x">Esci</button>';
    zb.children[1].onclick=function(){S.stoke=1.4;if(S.hearth)S.hearth.burst(40)};
    zb.children[2].onclick=function(){S.exitFire()};zb.classList.add('show');$('sim').classList.remove('show');
  };
  S.exitFire=function(){if(!S.zoomFire)return;S.zoomFire=false;S.view=null;S.vp=null;me.visible=true;tu.el.style.visibility='';$('zbar').classList.remove('show');$('sim').classList.add('show');flashFade()};
  S.enterZoom=function(k){
    var first=S.zoom<0;S.zoom=k;S.view=caseView(k);if(first){S.vp=null;me.visible=false;flashFade()}
    var zb=$('zbar');zb.innerHTML='';
    S.cases.forEach(function(c,j){var b=document.createElement('button');b.type='button';b.textContent=c.k;b.className=j===k?'on':'';b.style.setProperty('--cc',c.c);b.onclick=function(){S.enterZoom(j)};zb.appendChild(b)});
    var x=document.createElement('button');x.type='button';x.className='x';x.textContent='Esci';x.onclick=function(){S.exitZoom()};zb.appendChild(x);
    var C=S.cases[k],pg=$('zpg');if(C.pages>1){pg.innerHTML='<button type="button" aria-label="Pagina precedente">‹</button><span>'+C.k+' · pagina '+(C.page+1)+' di '+C.pages+'</span><button type="button" aria-label="Pagina successiva">›</button>';pg.children[0].onclick=function(){S.pageStep(-1)};pg.children[2].onclick=function(){S.pageStep(1)};pg.classList.add('show')}else pg.classList.remove('show');
    tu.el.style.visibility='hidden';
    zb.classList.add('show');$('sim').classList.remove('show');
  };
  S.exitZoom=function(){if(S.zoom<0)return;$('zpg').classList.remove('show');tu.el.style.visibility='';S.zoom=-1;S.view=null;S.vp=null;me.visible=true;S.unpop();$('zbar').classList.remove('show');$('sim').classList.add('show');flashFade()};
  function flashFade(){var f=$('fade');f.style.transition='none';f.style.opacity=.85;requestAnimationFrame(function(){f.style.transition='opacity .45s';f.style.opacity=0})}

  S.clearGame=function(){gbox.visible=false};
  S.propose=function(i){E.propose(i)};
  S.tick2=function(t,dt){E.voteTick(dt)};
  /* ---- guardaroba e bagno: personalizza il pupazzo ---- */
  var OPT={
    skin:[0xf6d7bd,0xf0c4a0,0xe0aa80,0xc48a5e,0x9a6440,0x6a4028,0x9ad0a0,0xa8b8e8],
    body:[['normale','Normale'],['botte','Botte'],['stecco','Stecco'],['gobbo','Gobbo'],['robusto','Robusto'],['snello','Snello']],
    height:[['basso','Basso'],['medio','Medio'],['alto','Alto']],
    eyes:[['tondi','Svegli'],['grandi','Spalancati'],['assonnati','Assonnati'],['strabici','Strabici'],['sporgenti','A palla'],['bottoni','Bottoni'],['felici','Felici'],['stelle','Stelle']],
    brows:[['nessuna','Nessuna'],['sottili','Sottili'],['folte','Folte'],['arrabbiate','Arrabbiate']],
    mouth:[['sorriso','Sorriso'],['dentoni','Dentoni'],['sdentato','Sdentato'],['zanne','Zanne'],['ghigno','Ghigno'],['lingua','Linguaccia'],['stupita','Stupita'],['neutra','Seria']],
    nose:[['tondo','Patata'],['lungo','Bugiardo'],['aquilino','Aquilino'],['maialino','Maialino'],['rosso','Pagliaccio'],['piccolo','Piccolo']],
    ears:[['normali','Normali'],['grandi','A sventola'],['elfo','Folletto'],['asino','Asino']],
    blush:[[false,'No'],[true,'Guance rosse']],freckles:[[false,'No'],[true,'Lentiggini']],
    glasses:[['none','Niente'],['tondi','Occhiali'],['monocolo','Monocolo'],['benda','Benda da pirata']],
    hair:[['short','Corti'],['long','Lunghi'],['bun','Chignon'],['coda','Coda'],['ricci','Ricci'],['cresta','Cresta'],['bald','Calvo']],
    hairc:[0x1a1210,0x3a2414,0x6a3a1c,0xc8902a,0xe8c87a,0xb04a1a,0x9a9a9a,0xf2f2ee,0x3a6ac8,0xc84a8a],
    beard:[['none','Nessuna'],['baffi','Baffi'],['pizzetto','Pizzetto'],['corta','Corta'],['lunga','Lunga']],
    outfit:[['veste','Veste'],['tunica','Tunica'],['abito','Abito lungo'],['grembiule','Grembiule'],['armatura','Armatura']],
    robe:[0x9a3a1c,0x1c2f4d,0x23402e,0x3a2a48,0x5a2a1a,0x2a2a2a,0x8a6a2a,0x6a1a3a,0x2a6a6a,0xd8c8a8],
    collar:[['gorgiera','Gorgiera'],['sciarpa','Sciarpa'],['none','Nessuno']],
    collarc:[0xcfc2a2,0xf2ede0,0xb03a2a,0x2a4a8a,0x3a6a2a,0x111111],
    beltc:[0x1a0f09,0x6a3a1c,0x8a2424,0x2a2a2a],
    cape:[['none','Niente'],['mantello','Mantello']],capec:[0x6a1a2a,0x1c2f4d,0x23402e,0x2a2a2a,0x8a6a2a],
    head:[['none','Niente'],['brim','Cappello'],['pentola','Pentola'],['gallina','Gallina'],['candela','Candela'],['fungo','Fungo'],['pesce','Pesce'],['giullare','Giullare'],['hood','Cappuccio'],['beret','Basco'],['top','Cilindro'],['bandana','Bandana'],['elmo','Elmo'],['fiori','Fiori'],['crown','Corona']],
    hatc:[0x4a2410,0x121c30,0x2a1a10,0x6b5a3a,0x8a2424,0x111111,0x2a5a3a,0xd8c8a8],
    prop:[['none','Niente'],['boccale','Boccale'],['libro','Libro'],['spada','Spada'],['lanterna','Lanterna'],['liuto','Liuto'],['pipa','Pipa'],['fiore','Fiore']],
    testa:[['uovo','Uovo'],['mento','Mezzaluna'],['pera','Pera'],['patata','Patata'],['zucca','Zucca'],['lungo','Lunga'],['mattone','Mattone']],
    tsize:[['normale','Normale'],['enorme','Enorme'],['piccola','Piccola']],
    fant:[['stoffa','Tinta unita'],['toppe','Toppe'],['righe','Righe'],['quadri','Quadri'],['rombi','Rombi'],['pois','Pois']],
    calze:[['righe','A righe'],['tinta','Di lana']],
    pet:[['none','Nessuno'],['topo','Topo'],['rana','Rana'],['gufo','Gufo'],['gallina','Gallina']],
    jewel:[['none','Niente'],['orecchini','Orecchini'],['collana','Collana']]
  };
  var TABS=[['corpo','Corpo','',[['Forma della testa','testa'],['Testa','tsize'],['Corporatura','body'],['Altezza','height'],['Colore del legno','skin']]],
    ['viso','Viso','',[['Occhi','eyes'],['Sopracciglia','brows'],['Bocca','mouth'],['Naso','nose'],['Orecchie','ears'],['Guance','blush'],['Lentiggini','freckles'],['Occhiali','glasses']]],
    ['capelli','Capelli','',[['Taglio','hair'],['Colore','hairc'],['Barba','beard']]],
    ['abiti','Abiti','',[['Vestito','outfit'],['Colore','robe'],['Fantasia','fant'],['Calze','calze'],['Colletto','collar'],['Colore colletto','collarc'],['Cintura','beltc'],['Mantello','cape'],['Colore mantello','capec']]],
    ['extra','Accessori','',[['In testa','head'],['Colore','hatc'],['In mano','prop'],['Sulla spalla','pet'],['Gioielli','jewel']]]];
  function hex(c){return '#'+('00000'+c.toString(16)).slice(-6)}
  function rebuildMe(){
    var old=me,nm=person(S,6,old.position.x,old.position.y,old.position.z,old.rotation.y,.55);
    g.remove(old);old.remove(hmug);nm.add(hmug);me=nm;S.me=nm;nm.scale.setScalar(S.mis||.55);tu.follow=nm;nm.visible=old.visible;
  }
  function row(label,f){var F=FIG[6],L=OPT[f],col=typeof L[0]==='number';
    return '<div class="crow"><span>'+label+'</span><div>'+L.map(function(v,k){var val=col?v:v[0],on=val===F[f]||(!col&&F[f]==null&&k===0);
      return '<button type="button" class="sw'+(on?' on':'')+(col?'':' tx')+'" data-f="'+f+'" data-k="'+k+'"'+(col?' style="background:'+hex(v)+'" aria-label="'+label+' '+(k+1)+'"':'')+'>'+(col?'':v[1])+'</button>'}).join('')+'</div></div>'}
  S.ctab='corpo';
  S.sopr=function(){var e=$('sopr');if(e)e.textContent=(NAME||'Tu')+', detto «'+soprannome(FIG[6])+'»'};
  function renderCust(){
    var el=$('cust'),bath=S.cust==='bath',nu=S.cust==='nuovo',MY=TABS.filter(function(t){return nu?true:bath?['corpo','viso','capelli'].indexOf(t[0])>=0:['abiti','extra'].indexOf(t[0])>=0});if(!MY.some(function(t){return t[0]===S.ctab}))S.ctab=MY[0][0];var tab=MY.filter(function(t){return t[0]===S.ctab})[0];
    var oldSc=el.querySelector('.cscroll'),keepY=oldSc&&renderCust.last===S.ctab?oldSc.scrollTop:0;renderCust.last=S.ctab;
    el.innerHTML='<div class="ch"><h3>'+(nu?'Crea il tuo personaggio':bath?'Lo specchio':'Il guardaroba')+'</h3><div><button type="button" class="x" id="crnd">Sorprendimi</button><button type="button" class="x" id="cspin">Gira</button></div></div>'+
      '<p class="sopr" id="sopr"></p>'+'<div class="ctabs">'+MY.map(function(t){return '<button type="button" data-t="'+t[0]+'" class="'+(t[0]===S.ctab?'on':'')+'">'+t[1]+'</button>'}).join('')+'</div>'+
      '<div class="cscroll">'+tab[3].map(function(r){return row(r[0],r[1])}).join('')+(S.ctab==='viso'&&S.cust==='bath'?'<button type="button" class="btn ghost" id="wash">Lavati la faccia</button>':'')+'</div><div class="cfoot"><button type="button" class="btn ghost" id="ccancel">'+(nu?'Dopo':'Annulla')+'</button><button type="button" class="btn" id="cdone">'+(nu?'Eccomi!':'Salva ed esci')+'</button></div>';
    var nsc=el.querySelector('.cscroll');if(nsc&&keepY)nsc.scrollTop=keepY;
    [].forEach.call(el.querySelectorAll('.ctabs button'),function(b){b.onclick=function(){S.ctab=b.dataset.t;renderCust()}});
    [].forEach.call(el.querySelectorAll('.sw'),function(b){b.onclick=function(){var f=b.dataset.f,v=OPT[f][+b.dataset.k],val=typeof v==='number'?v:v[0];FIG[6][f]=val;if(!updateFigure(me,f,val))rebuildMe();S.sopr();[].forEach.call(b.parentNode.children,function(x){x.classList.toggle('on',x===b)})}});
    S.sopr();
    $('cspin').onclick=function(){if(S.spinT>0)return;S.spinA0=me.rotation.y;S.spinT=1};
    $('crnd').onclick=function(){var FS=[];MY.forEach(function(t){t[3].forEach(function(r){FS.push(r[1])})});FS.forEach(function(f){var L=OPT[f],v=L[Math.floor(Math.random()*L.length)];FIG[6][f]=typeof v==='number'?v:v[0]});FIG[6].hat=null;if(Math.random()<.8)FIG[6].skin=OPT.skin[Math.floor(Math.random()*6)];rebuildMe();S.salta=1;renderCust()};
    var w=$('wash');if(w)w.onclick=function(){rebuildMe();say(me,'Splash! Pulito.')};
    $('cdone').onclick=function(){S.closeCust(true)};$('ccancel').onclick=function(){S.closeCust(false)};
  }
  /* chiude lo specchio/guardaroba: salva il look oppure torna a quello di quando si è aperto */
  S.closeCust=function(save){
    if(!S.cust)return;var el=$('cust'),kd=S.cust;
    document.body.classList.remove('cust-open');if(S.spinT>0){S.spinT=0;me.rotation.y=S.spinA0}
    if(save)E.saveLook();else if(S.custSnap)FIG[6]=Object.assign({},S.custSnap);MODIF=false;rebuildMe();
    S.cust=null;S.view=null;S.vp=null;tu.el.style.visibility='';el.classList.remove('show');uiFor();if(kd==='nuovo'){S.salta=1;S.torna();return}
    if(save)chatPush('',(NAME||'Tu')+' esce dal '+(kd==='bath'?'bagno':'guardaroba')+' con un look nuovo','sys');else toast('Look di prima ripristinato');
  };
  S.openCust=function(kind){if(S.cust)return;if(kind==='nuovo'){Object.keys(OPT).forEach(function(f){var L=OPT[f],v=L[Math.floor(Math.random()*L.length)];FIG[6][f]=typeof v==='number'?v:v[0]});FIG[6].skin=OPT.skin[Math.floor(Math.random()*6)];FIG[6].hat=null}MODIF=true;rebuildMe();closeJuke(false);S.custSnap=Object.assign({},FIG[6]);S.spinT=0;S.cust=kind;S.ctab=kind==='nuovo'?'corpo':kind==='bath'?'viso':'abiti';
    var dir=new T.Vector3(-S.pos.x,0,-S.pos.z).normalize(),cp;if(kind==='nuovo'){S.pos.set(23.4,0,20.2);me.position.copy(S.pos);dir.set(.62,0,.78)}cp=S.pos.clone().addScaledVector(dir,11.2);cp.y=3.4;
    me.rotation.y=faceTo(S.pos.x,S.pos.z,cp.x,cp.z);S.view={pos:cp,look:new T.Vector3(S.pos.x,innerWidth>=760?1.9:-.85,S.pos.z)};document.body.classList.add('cust-open');S.vp=null;tu.el.style.visibility='hidden';$('sim').classList.remove('show');renderCust();$('cust').classList.add('show');$('sbar').classList.remove('show');$('chat').classList.remove('show')};

  // la parte interna si disegna solo quando il tetto è aperto (le luci restano: cambiarne il numero ricompila i materiali)
  var interni=g.children.slice(primaDi).filter(function(o){return !o.isLight&&o!==me&&!o.isPoints});
  S.dentroV=function(v){if(S.dv===v)return;S.dv=v;interni.forEach(function(o){if(o.parent)o.visible=v});S.npc.forEach(function(n){n.f.visible=v});S.tags.forEach(function(o){if(S.npc.some(function(n){return n.tag===o}))o.el.style.visibility=v?'':'hidden'})};S.dentroV(S.ap>.001);
  S.enter=function(done){S.salta=1;S.saluta=1;say(me,'Piacere, '+NAME+'!',1600);setTimeout(done,900)};
  return S;
}


/* ================= JUKEBOX: musica procedurale con WebAudio ================= */
var TRACKS=[
  {n:'Ballata della locanda',k:'pluck',sp:.29,bar:6,arp:1,drum:'frame3',
   mel:[69,0,67,69,71,72, 74,0,72,71,69,0, 67,0,65,67,69,67, 65,64,62,0,0,0, 69,0,67,69,71,72, 74,0,76,74,72,71, 69,0,71,69,67,65, 62,0,0,0,0,0],
   bass:[50,50,48,50,50,45,43,50],bassAt:[0,3],ch:[[62,65,69],[62,65,69],[60,64,67],[62,65,69],[62,65,69],[57,60,64],[55,59,62],[62,65,69]]},
  {n:'Il boccale vuoto',k:'fiddle',sp:.19,bar:6,arp:1,drum:'jig',
   mel:[69,71,72,74,72,71, 69,0,76,74,72,71, 72,74,76,79,76,74, 76,0,74,72,71,0, 69,71,72,74,72,71, 69,0,76,78,79,76, 74,72,71,72,71,69, 69,0,0,69,0,0],
   bass:[45,45,48,52,45,50,43,45],bassAt:[0,3],ch:[[57,60,64],[57,60,64],[60,64,67],[52,55,59],[57,60,64],[50,54,57],[55,59,62],[57,60,64]]},
  {n:'La canzone del viandante',k:'flute',sp:.36,bar:6,arp:1,
   mel:[71,0,0,69,71,72, 71,0,69,67,0,0, 67,0,69,71,0,74, 76,0,0,0,0,0, 76,0,74,72,0,71, 69,0,71,72,71,69, 67,0,66,64,0,66, 64,0,0,0,0,0],
   bass:[40,38,43,48,45,45,47,40],bassAt:[0],ch:[[52,55,59],[50,54,57],[55,59,62],[48,52,55],[57,60,64],[57,60,64],[59,62,66],[52,55,59]]},
  {n:'Danza del fuoco',k:'fiddle',sp:.16,bar:8,arp:1,drum:'reel',
   mel:[74,72,69,72,74,76,74,72, 69,67,66,67,69,72,69,67, 66,69,74,69,72,69,67,64, 62,64,66,67,69,0,69,0, 74,72,69,72,74,76,78,76, 74,72,69,72,71,69,67,66, 67,69,71,72,74,72,69,67, 66,64,62,0,62,0,0,0],
   bass:[50,48,50,57,50,48,43,50],bassAt:[0,4],ch:[[62,66,69],[60,64,67],[62,66,69],[57,61,64],[62,66,69],[60,64,67],[55,59,62],[62,66,69]]},
  {n:'Brindisi all’oste',k:'pluck',sp:.24,bar:6,arp:1,drum:'frame3',lead2:'flute',
   mel:[67,0,71,74,0,71, 72,0,76,74,0,72, 71,0,67,69,71,72, 74,0,0,0,0,0, 76,0,74,72,0,71, 72,0,71,69,0,67, 69,0,71,69,66,69, 67,0,0,0,0,0],
   bass:[43,48,43,50,48,45,50,43],bassAt:[0,3],ch:[[55,59,62],[60,64,67],[55,59,62],[57,62,66],[60,64,67],[57,60,64],[57,62,66],[55,59,62]]},
  {n:'Notturno al camino',k:'bell',sp:.82,bar:4,
   mel:[76,0,74,72, 71,0,0,0, 72,0,71,69, 68,0,0,0, 69,0,72,76, 74,0,72,71, 72,71,69,68, 69,0,0,0],
   bass:[45,40,45,40,41,38,40,45],bassAt:[0],ch:[[57,60,64],[56,59,64],[57,60,64],[56,59,64],[53,57,60],[50,53,57],[52,56,59],[57,60,64]]},
  {n:'Il lamento del menestrello',k:'flute',sp:.42,bar:6,arp:1,
   mel:[64,0,67,69,0,71, 72,0,71,69,0,67, 69,0,0,0,67,64, 62,0,0,0,0,0, 64,0,67,69,0,71, 72,0,74,76,0,74, 72,71,69,67,0,62, 64,0,0,0,0,0],
   bass:[45,48,43,50,45,41,43,45],bassAt:[0],ch:[[57,60,64],[60,64,67],[55,59,62],[50,53,57],[57,60,64],[53,57,60],[55,59,62],[57,60,64]]},
  {n:'Giga del boccale',k:'reed',sp:.2,bar:6,drum:'jig',
   mel:[74,71,74,79,74,71, 72,69,72,76,72,69, 71,67,71,74,71,67, 69,71,72,74,72,69, 74,71,74,79,78,79, 76,74,72,71,69,67, 69,72,71,69,67,66, 67,0,74,67,0,0],
   bass:[43,48,43,50,43,48,50,43],bassAt:[0,3],ch:[[55,59,62],[60,64,67],[55,59,62],[57,62,66],[55,59,62],[60,64,67],[57,62,66],[55,59,62]]}
];
var MUS={ctx:null,cur:-1,vol:.55,step:0,next:0,timer:null};
try{var sv=parseFloat(A.ST('rg-jvol'));if(sv>=0&&sv<=1)MUS.vol=sv}catch(e){}/* volume scelto e salvato dal jukebox */
function mtof(m){return 440*Math.pow(2,(m-69)/12)}
function musInit(){
  if(MUS.ctx)return true;var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;
  var c=MUS.ctx=new AC();MUS.master=c.createGain();MUS.master.gain.value=MUS.mute?0:MUS.vol*.5;
  var dl=c.createDelay(1),fb=c.createGain(),wet=c.createGain();dl.delayTime.value=.27;fb.gain.value=.28;wet.gain.value=.22;
  MUS.bus=c.createGain();MUS.bus.connect(MUS.master);MUS.bus.connect(dl);dl.connect(fb);fb.connect(dl);dl.connect(wet);wet.connect(MUS.master);
  MUS.master.connect(c.destination);
  var nb=c.createBuffer(1,c.sampleRate*.5,c.sampleRate),d=nb.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=Math.random()*2-1;MUS.noise=nb;
  return true;
}
function voice(type,f,t,dur,gain){
  var c=MUS.ctx,g=c.createGain(),o=c.createOscillator(),lp=c.createBiquadFilter();lp.type='lowpass';
  if(type==='pluck'){o.type='triangle';lp.frequency.setValueAtTime(f*6,t);lp.frequency.exponentialRampToValueAtTime(f*1.5,t+.4);var o2=c.createOscillator();o2.type='sawtooth';o2.frequency.value=f*1.003;var g2=c.createGain();g2.gain.value=.25;o2.connect(g2);g2.connect(lp);o2.start(t);o2.stop(t+dur+.1)}
  else if(type==='reed'){o.type='square';lp.frequency.value=f*3.2}
  else if(type==='fiddle'||type==='flute'){o.type=type==='fiddle'?'sawtooth':'triangle';lp.frequency.value=type==='fiddle'?f*3.5:f*5;lp.Q.value=type==='fiddle'?2:.7;
    var lfo=c.createOscillator(),lg=c.createGain();lfo.frequency.value=type==='fiddle'?5.6:4.8;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(f*(type==='fiddle'?.007:.004),t+.18);lfo.connect(lg);lg.connect(o.frequency);lfo.start(t);lfo.stop(t+dur+.1);
    if(type==='flute'){var o4=c.createOscillator();o4.type='sine';o4.frequency.value=f;var g4=c.createGain();g4.gain.value=.8;o4.connect(g4);g4.connect(lp);o4.start(t);o4.stop(t+dur+.1)}}
  else if(type==='bell'){o.type='sine';lp.frequency.value=8000;var o3=c.createOscillator();o3.type='sine';o3.frequency.value=f*2.01;var g3=c.createGain();g3.gain.setValueAtTime(.3,t);g3.gain.exponentialRampToValueAtTime(.001,t+dur*.6);o3.connect(g3);g3.connect(g);o3.start(t);o3.stop(t+dur+.1)}
  else if(type==='pad'){o.type='sine';lp.frequency.value=1800}
  else{o.type='triangle';lp.frequency.value=700}
  o.frequency.value=f;o.connect(lp);lp.connect(g);g.connect(MUS.bus);
  var a=type==='pad'?.35:type==='fiddle'?.035:type==='flute'?.06:.008;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(gain,t+a);
  if(type==='pad'||type==='fiddle'||type==='flute'){g.gain.setValueAtTime(gain,t+Math.max(a+.01,dur-.12));g.gain.exponentialRampToValueAtTime(.0001,t+dur)}
  else g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.start(t);o.stop(t+dur+.05);
}
function drum(kind,t){
  var c=MUS.ctx,g=c.createGain();g.connect(MUS.bus);
  if(kind==='frame'||kind==='frameL'){var fo=c.createOscillator();fo.type='sine';fo.frequency.setValueAtTime(kind==='frame'?95:150,t);fo.frequency.exponentialRampToValueAtTime(kind==='frame'?52:90,t+.16);g.gain.setValueAtTime(kind==='frame'?.45:.18,t);g.gain.exponentialRampToValueAtTime(.001,t+.22);fo.connect(g);fo.start(t);fo.stop(t+.24);
    var ns=c.createBufferSource(),bp=c.createBiquadFilter(),ng=c.createGain();ns.buffer=MUS.noise;bp.type='bandpass';bp.frequency.value=900;ng.gain.setValueAtTime(.06,t);ng.gain.exponentialRampToValueAtTime(.001,t+.05);ns.connect(bp);bp.connect(ng);ng.connect(MUS.bus);ns.start(t);ns.stop(t+.06);return}
  if(kind==='kick'){var o=c.createOscillator();o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(42,t+.14);g.gain.setValueAtTime(.5,t);g.gain.exponentialRampToValueAtTime(.001,t+.2);o.connect(g);o.start(t);o.stop(t+.22);return}
  var s=c.createBufferSource(),hp=c.createBiquadFilter();s.buffer=MUS.noise;hp.type='highpass';hp.frequency.value=kind==='hat'?7000:1500;s.connect(hp);hp.connect(g);
  var L=kind==='hat'?.03:.12;g.gain.setValueAtTime(kind==='hat'?.08:.22,t);g.gain.exponentialRampToValueAtTime(.001,t+L);s.start(t);s.stop(t+L+.02);
}
function musTick(){
  var c=MUS.ctx,Tk=TRACKS[MUS.cur];if(!Tk)return;
  if(MUS.next<c.currentTime-.4)MUS.next=c.currentTime+.05;
  while(MUS.next<c.currentTime+.15){
    var s=MUS.step%Tk.mel.length,t=MUS.next,bar=Math.floor(s/Tk.bar),inb=s%Tk.bar,nb=Tk.ch.length,bi=bar%nb;
    var m=Tk.mel[s];if(m){var hold=1;while(hold<4&&Tk.mel[(s+hold)%Tk.mel.length]===0)hold++;
      var dur=Tk.k==='bell'?Tk.sp*2.2:Tk.k==='reed'?Tk.sp*.9:(Tk.k==='fiddle'||Tk.k==='flute')?Tk.sp*hold*.95:Tk.sp*2.4;
      voice(Tk.k,mtof(m),t,dur,Tk.k==='reed'?.07:Tk.k==='fiddle'?.06:Tk.k==='flute'?.12:.16);
      if(Tk.lead2&&bar%4>=2)voice(Tk.lead2,mtof(m+12),t,Tk.sp*hold*.9,.05)}
    if(Tk.arp){var cd=Tk.ch[bi];voice('pluck',mtof(cd[inb%3]-12+(inb%Tk.bar===Tk.bar-1?12:0)),t,Tk.sp*2,.06)}
    if(Tk.bassAt.indexOf(inb)>=0)voice('bass',mtof(Tk.bass[bi%Tk.bass.length]),t,Tk.sp*(Tk.bar/Tk.bassAt.length)*.9,.22);
    if(inb===0)Tk.ch[bi].forEach(function(n){voice('pad',mtof(n),t,Tk.sp*Tk.bar,.035)});
    if(Tk.drum==='march'){if(inb%4===0)drum('kick',t);if(inb%4===2)drum('snare',t);drum('hat',t)}
    if(Tk.drum==='jig'){if(inb===0||inb===3)drum('frame',t);else if(inb===2||inb===5)drum('frameL',t)}
    if(Tk.drum==='reel'){if(inb%4===0)drum('frame',t);else if(inb%2===0)drum('frameL',t)}
    if(Tk.drum==='frame3'){if(inb===0)drum('frame',t);else if(inb===2||inb===4)drum('frameL',t)}
    if(Tk.drum==='giga'){if(inb===0||inb===3)drum('kick',t);if(inb===2||inb===5)drum('hat',t)}
    MUS.step++;MUS.next+=Tk.sp*((Tk.drum==='jig'||Tk.drum==='giga')&&inb%3===0?1.08:(Tk.drum==='jig'||Tk.drum==='giga')&&inb%3===1?.94:1);
  }
}
function musPlay(i){
  if(!musInit())return false;
  if(MUS.ctx.state==='suspended'){try{MUS.ctx.resume()}catch(e){}if(!MUS.rs){MUS.rs=1;document.addEventListener('pointerdown',function(){MUS.rs=0;if(MUS.ctx&&MUS.ctx.state==='suspended'){try{MUS.ctx.resume()}catch(e){}}},{once:true})}}/* il browser blocca l'audio finché non c'è un tocco */
  MUS.cur=i;MUS.step=0;MUS.next=MUS.ctx.currentTime+.08;clearInterval(MUS.timer);
  if(i>=0)MUS.timer=setInterval(musTick,30);return true;
}
function musVol(v){MUS.vol=v;if(MUS.master)MUS.master.gain.setTargetAtTime(MUS.mute?0:v*.5,MUS.ctx.currentTime,.05)}
/* Jukebox: i brani si provano subito; «Salva e chiudi» li conferma (e li condivide con la stanza), «Annulla» torna a come era */
var JK=null;
function jukeName(i){return i>=0&&TRACKS[i]?TRACKS[i].n:'Silenzio'}
function jukeMark(){[].forEach.call($('juke').querySelectorAll('.jt'),function(b){var on=+b.dataset.i===MUS.cur;b.classList.toggle('on',on);b.firstChild.textContent=on?(MUS.cur<0?'■':'♫'):(+b.dataset.i<0?'■':'♪')})}
function closeJuke(commit){
  var el=$('juke');if(!el.classList.contains('show')){JK=null;return}
  var st=JK;JK=null;
  if(st){
    if(commit){if(MUS.cur!==st.cur||MUS.vol!==st.vol){E.setJuke(MUS.cur,MUS.cur===st.cur)}toast('Jukebox salvato: '+jukeName(MUS.cur))}
    else{if(MUS.cur!==st.cur)musPlay(st.cur);musVol(st.vol)}
  }
  el.classList.remove('show');$('sbar').classList.add('show');$('chat').classList.add('show');
}
function openJuke(){
  var el=$('juke');if($('cust').classList.contains('show')||el.classList.contains('show'))return;
  JK={cur:MUS.cur,vol:MUS.vol};
  el.innerHTML='<h3>Il jukebox</h3>'+(MUS.mute?'<p class="jh">La musica è disattivata: riaccendila con il tasto ♪ in alto.</p>':'')+'<div class="jl">'+TRACKS.map(function(t,i){return '<button type="button" class="jt" data-i="'+i+'"><span>♪</span>'+esc(t.n)+'</button>'}).join('')+
    '<button type="button" class="jt" data-i="-1"><span>■</span>Silenzio</button></div>'+
    '<label class="jv">Volume <input type="range" min="0" max="100" value="'+Math.round(MUS.vol*100)+'" id="jvol"></label><div class="jfoot"><button type="button" class="btn ghost" id="jc">Annulla</button><button type="button" class="btn" id="jx">Salva e chiudi</button></div>';
  [].forEach.call(el.querySelectorAll('.jt'),function(b){b.onclick=function(){var i=+b.dataset.i;if(i!==MUS.cur)musPlay(i);jukeMark()}});
  jukeMark();
  $('jvol').oninput=function(){musVol(this.value/100)};
  $('jx').onclick=function(){closeJuke(true)};$('jc').onclick=function(){closeJuke(false)};
  el.classList.add('show');$('sbar').classList.remove('show');$('chat').classList.remove('show');
}


/* ================= pagina del gioco: tipo di partita, opzioni reali dell'app, regole ================= */
var PENDSEL='',PAGE=-1,COVERS=[];
function cover(i){if(!COVERS[i])COVERS[i]=copUrl(i)||boxTex(i).image.toDataURL();return COVERS[i]}
function okG(i,N){return GAMES[i].g.ok(N==null?curN():N)}
function optOf(i){var g=GAMES[i].g;if(!g.opts)return null;var u=A.ui();return (u.opts&&u.opts[g.id])||g.opts.vals[0][0]}
function selSummary(i){var G=GAMES[i],N=curN(),out=[G.g.ok(N)?G.g.mode(N):(G.r+' giocatori')];var o=G.g.opts,v=optOf(i);if(o)o.vals.forEach(function(x){if(x[0]===v)out.push(x[1])});return out.join(' · ')}
function isExp(o){return /edizion|espansion|avventur/i.test(o.label)}
function openPage(i){
  var G=GAMES[i],N=curN(),ok=okG(i,N);PAGE=i;
  $('gp-k').textContent=G.k;$('gp-img').src=cover(i);$('gp-img').alt='Scatola di '+G.t;$('gp-img').style.filter=ok?'':'grayscale(1) brightness(.6)';$('gp-t').textContent=G.t;
  $('gp-m').innerHTML='<span>'+esc(G.r)+(G.r==='1'?' giocatore':' giocatori')+'</span><span>'+esc(G.k)+'</span>'+(ok?'':'<span style="border-color:#c8434a;color:#ff9a8a">Non disponibile in '+N+'</span>');
  $('gp-d').textContent=G.s;
  var o=G.g.opts,h='<div class="gopt"><div class="gol"><span>Tipo di partita</span><b>'+esc(ok?G.g.mode(N):'Servono '+G.r+' giocatori')+'</b></div>';
  if(o){var cur=optOf(i);h+='<div class="gol"><span>'+(isExp(o)?'Espansione · ':'')+esc(o.label)+'</span><div class="gch">'+o.vals.map(function(v){return '<button type="button" data-k="'+o.k+'" data-v="'+esc(v[0])+'" class="'+(v[0]===cur?'on':'')+'">'+esc(v[1])+'</button>'}).join('')+'</div></div>'}
  if(!o||!isExp(o))h+='<div class="gol"><span>Espansione</span><b class="mut">Nessuna espansione disponibile</b></div>';
  $('gp-o').innerHTML=h+'</div>';
  [].forEach.call($('gp-o').querySelectorAll('.gch button'),function(b){b.onclick=function(){var u=A.ui();u.opts=u.opts||{};u.opts[G.id]=b.dataset.v;[].forEach.call(b.parentNode.children,function(x){x.classList.toggle('on',x===b)})}});
  $('gp-v').style.display='';$('gp-v').textContent='Regole';
  var busy=A.busy();
  $('gp-go').disabled=!ok||!!busy;$('gp-go').style.opacity=ok&&!busy?1:.4;$('gp-go').textContent=busy?'Partita in corso':ok?'Proponi al tavolo':'Servono '+G.r;
  $('gpage').classList.add('on');$('gpage').setAttribute('aria-hidden','false');$('gpage').scrollTop=0;
}
function closePage(){$('gpage').classList.remove('on');$('gpage').setAttribute('aria-hidden','true');if(cur&&cur.unpop)cur.unpop();PAGE=-1}
function closeList(){$('glist').classList.remove('on');$('glist').setAttribute('aria-hidden','true')}
$('gl-x').onclick=closeList;$('gp-x').onclick=closePage;
$('gp-v').onclick=function(){if(PAGE>=0)A.act('rules',GAMES[PAGE].id)};
$('gp-go').onclick=function(){if(PAGE<0)return;var i=PAGE;if(!okG(i)||A.busy())return;PENDSEL=selSummary(i);closePage();closeList();E.propose(i);PENDSEL=''};
$('glq').addEventListener('input',function(){var q=this.value.trim().toLowerCase();[].forEach.call($('gl-grid').children,function(el){if(el.dataset.i!=null)el.style.display=!q||GAMES[+el.dataset.i].t.toLowerCase().indexOf(q)>=0?'':'none';else el.style.display=q?'none':''})});

$('open').onclick=function(){openList()};


/* ================= motore: collega la scena 3D ai dati veri dell'app ================= */
var E={};
var ocam=new T.OrthographicCamera(-1,1,1,-1,1,400),cam=ocam;
var cur=null,area=null,busy=false,CACHE={};
function toast(s){var t=$('l3dtoast');t.textContent=s;t.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(function(){t.classList.remove('on')},1900)}
function rid(){return Math.random().toString(36).slice(2,10)}
var NAME=A.ME().name||'';
/* ---- aspetto: av3 (pupazzo 3D) <-> av (pupazzetto a pixel delle altre lobby) ---- */
var HEADS=['beret','crown','hood','elmo','none','top'];
function hx(c){return parseInt(String(c).slice(1),16)}
function avTo3(av,av3,i){if(av3&&typeof av3==='object')return normFig(av3);var a=av||{},C=A.avc(),S0=A.avs();
  var H=C[(a.h!=null?a.h:i)%C.length],Cc=C[(a.c!=null?a.c:i+3)%C.length],sk=S0[(a.s||0)%S0.length],hd=HEADS[(a.t||0)%HEADS.length];
  return normFig({robe:hx(Cc[0]),skin:hx(sk),head:hd,hatc:hx(H[0]),hair:hd==='none'?'short':'bald',hairc:hx(H[1]||H[0])})}
function near(list,c){var best=0,bd=1e9;list.forEach(function(x,k){var v=hx(Array.isArray(x)?x[0]:x),d=Math.abs((v>>16)-(c>>16))+Math.abs((v>>8&255)-(c>>8&255))+Math.abs((v&255)-(c&255));if(d<bd){bd=d;best=k}});return best}
function pixFrom3(o){var t={beret:0,crown:1,hood:2,elmo:3,none:4,top:5,brim:5,bandana:0,fiori:4}[o.head];return{t:t==null?4:t,h:near(A.avc(),o.head==='none'?o.hairc:o.hatc),c:near(A.avc(),o.robe),s:near(A.avs(),o.skin)}}
function myLook(){var m=A.R().mine;if(m.av3)return normFig(m.av3);var s=null;try{s=JSON.parse(A.ST('rg-av3')||'null')}catch(e){ERR.n(e)}if(s)return normFig(s);return avTo3(m.av,null,0)}
E.saveLook=function(){var o=Object.assign({},FIG[6]);delete o.hat;var m=A.R().mine;m.av3=o;m.av=pixFrom3(o);A.ST('rg-av3',JSON.stringify(o));A.ST('rg-av',JSON.stringify(m.av));A.save()};
/* ---- aree ---- */
function build(n){ROOM=A.R().on?A.R().code||'…':'—';FIG[6]=myLook();return sceneMondo()}
function uiFor(){closeJuke(false);document.body.classList.remove('cust-open');var st=MODO==='dentro'||MODO==='fuori';$('login').classList.toggle('show',MODO==='nome');$('sbar').classList.toggle('show',st);$('chat').classList.toggle('show',st);$('sim').classList.toggle('show',MODO==='dentro');
  app.parentNode.classList.toggle('casa',MODO==='casa');document.documentElement.classList.toggle('casa3',MODO==='casa'&&!!E.on);app.classList.toggle('m-casa',MODO==='casa');
  ['zbar','vote','cust','zpg','juke'].forEach(function(x){$(x).classList.remove('show')});closePage();closeList();closeRooms();$('chat').classList.remove('open')}
/* cambio di vista: la scena è sempre la stessa, cambiano meta del pupazzo, tetto, telecamera e pannelli */
function cambia(m){if(m===MODO)return sync();var da=MODO;if(da==='fuori'&&m==='dentro')return sync();if(cur&&cur.cust&&m!=='casa')cur.closeCust(true);if(cur&&cur.zoom>=0)cur.exitZoom();if(cur&&cur.zoomFire)cur.exitFire();
  MODO=m;uiFor();var S=cur;S.sit=false;S.siede=null;sync();if(!da)return;
  if(m==='dentro'){A.daFuori();S.entra()}else if(m==='casa'){if(PRIMO){PRIMO=false;S.goal=null;S.path=[];S.openCust('nuovo')}else S.torna()}}
E.menuH=function(){var x=document.querySelector('.hm-cro');return (x?x.offsetHeight+8:0)+(document.documentElement.classList.contains('has-pl')?64:0)};
/* un posto toccato nel mondo o nel menu: si cammina fin lì, poi l'azione vera dell'app */
var inCammino=null;
E.vai=function(n,cb){if(!cur||!cur.vai||RM||!E.on)return cb();if(inCammino){var c0=inCammino;inCammino=null;clearTimeout(c0.t);cur.arrivo=null;return cb()}
  var q=inCammino={},fine=function(){if(inCammino!==q)return;inCammino=null;clearTimeout(q.t);cb()};if(n==='taverna'){cur.vai(n,fine);q.t=setTimeout(fine,2600)}else{cur.vai(n,fine);q.t=setTimeout(fine,1500)}};
E.luogo=function(n){var b=document.querySelector(n==='amici'?'#plancia [data-v="amici"]':'.hm [data-luogo-m="'+n+'"]');if(n==='amici'){E.vai('amici',function(){if(b)b.click()});return}if(b&&!b.disabled)b.click();else toast('Serve il collegamento alla taverna')};
$('tags').addEventListener('click',function(e){var b=e.target.closest('[data-luogo]');if(b){e.stopPropagation();E.luogo(b.dataset.luogo)}});
var mondoRes=[],mondoOk=false;E.mondoPronto=function(){mondoOk=true;app.classList.add('pronto');mondoRes.splice(0).forEach(function(r){r(true)})};
/* pupazzi remoti: vanno tolti dalla scena a cui appartengono (le scene restano in cache), altrimenti al ritorno ne compare uno fermo accanto a quello che cammina */
function clearWalkers(){Object.keys(walk).forEach(function(id){var W=walk[id],S0=W.S||cur;try{(S0?S0.g:W.f.parent).remove(W.f)}catch(e){ERR.n(e)}if(W.tag){W.tag.el.remove();if(S0){var k=S0.tags.indexOf(W.tag);if(k>=0)S0.tags.splice(k,1)}}});walk={};peopleSig=''}
function disposeScene(S0){if(!S0)return;var keys=['map','normalMap','roughnessMap','metalnessMap','emissiveMap','alphaMap','bumpMap','aoMap'];
  S0.g.traverse(function(o){if(o.geometry&&o.geometry.dispose)o.geometry.dispose();var m=o.material;if(m)(Array.isArray(m)?m:[m]).forEach(function(mm){keys.forEach(function(k){if(mm[k]&&mm[k].dispose)mm[k].dispose()});if(mm.dispose)mm.dispose()})});
  S0.tags.forEach(function(t){t.el.remove()});S0.tags.length=0}
function setArea(n,instant){
  var doit=function(){
    clearWalkers();
    if(cur){scene.remove(cur.g);cur.tags.forEach(function(t){t.el.dataset.d=t.el.style.display;t.el.style.display='none'})}
    var S=CACHE[n]||(CACHE[n]=build(n));cur=S;area=n;
    S.tags.forEach(function(t){t.el.style.display=t.el.dataset.d||''});
    cam=S.ortho?ocam:camera;scene.add(S.g);scene.background=new T.Color(S.bg);scene.fog.color.set(S.bg);scene.fog.density=S.fog;renderer.toneMappingExposure=S.exp;
    if(S.onEnter)S.onEnter();peopleSig='';walk={};sync();
    if(MODO!=='casa')E.movedTo(S.pos,false,true);
    requestAnimationFrame(function(){$('fade').style.opacity=0;busy=false});
  };
  if(instant){doit();return}
  busy=true;$('fade').style.opacity=1;setTimeout(doit,500);
}
/* ---- ingresso: nome e seduta ---- */
$('myname').value=NAME;
[['[data-a=mus]','nota'],['[data-a=cfg]','ingr'],['#rtog','amici'],['#ctog','chat']].forEach(function(q){var b=app.querySelector(q[0]);if(b)b.innerHTML=A.ic(q[1],20)});
$('myname').addEventListener('input',function(){NAME=this.value});
$('myname').addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();e.stopPropagation();$('enter').click()}},true);
$('enter').onclick=function(){
  if(busy)return;NAME=$('myname').value.trim().slice(0,14);if(!NAME){toast('Scrivi il tuo nome nel modulo');$('myname').focus();return}
  $('myname').blur();busy=true;
  var fin=function(){busy=false;PRIMO=!A.inv()&&!A.ST('rg-av3');A.act('setname')};
  if(cur&&cur.enter)cur.enter(fin);else fin();
};
/* ---- persone: ospiti seduti al tavolo, altri telefoni liberi di camminare ---- */
var peopleSig='',walk={},seenChat={},chatInit=false,seenEmo={},jukeT=0;
function figKey(dev,k){return dev+'|'+k}
function sync(){
  if(!cur)return;
  var R0=A.R(),me=A.ME(),M0=A.members(),seats=A.seats(),list=[],walkers=[];
  var seenSeat={};
  seats.forEach(function(s,i){if(s.dev===me.dev&&s.k==='m')return;if(seenSeat[figKey(s.dev,s.k)])return;seenSeat[figKey(s.dev,s.k)]=1;var m=M0.find(function(x){return x.id===s.dev})||{},gu=s.k==='m'?m:((m.guests||[]).find(function(x){return x.k===s.k})||{});
    var o=avTo3(gu.av,gu.av3,i+1),p=s.k==='m'&&m.pos3;
    var e={id:figKey(s.dev,s.k),name:s.name,o:o,guest:s.k!=='m',owner:m.name,sig:s.name+JSON.stringify(o)};
    if(p&&!p.sit&&s.dev!==me.dev)walkers.push({e:e,p:p});else list.push(e)});
  if(cur.setPeople){var sg=list.map(function(x){return x.id+x.sig}).join('|');if(sg!==peopleSig){peopleSig=sg;cur.setPeople(list)}}
  // camminatori remoti nell'area corrente
  var live={};walkers.forEach(function(w){if(w.p.a!==area)return;live[w.e.id]=1;var W=walk[w.e.id];
    if(!W||W.sig!==w.e.sig){if(W){cur.g.remove(W.f);W.tag.el.remove();cur.tags.splice(cur.tags.indexOf(W.tag),1)}
      var f=figure(w.e.o);ombra(f);f.scale.setScalar(.55);f.position.set(w.p.x,0,w.p.z);cur.g.add(f);var tg=addTag(cur,new T.Vector3(0,4.3,0),esc(w.e.name),'');tg.follow=f;W=walk[w.e.id]={f:f,tag:tg,sig:w.e.sig,x:w.p.x,z:w.p.z,S:cur}}
    W.tx=w.p.x;W.tz=w.p.z});
  Object.keys(walk).forEach(function(id){if(!live[id]){var W=walk[id];cur.g.remove(W.f);W.tag.el.remove();var k=cur.tags.indexOf(W.tag);if(k>=0)cur.tags.splice(k,1);delete walk[id]}});
  // info in basso
  var N=seats.length,gs=(R0.mine.guests||[]).length;
  $('sinfo').textContent=(R0.on?R0.code:'Su questo telefono')+' · '+N+(N===1?' giocatore':' giocatori');$('simn').textContent=gs;
  if(cur.boxes)cur.boxes.forEach(function(b,i){if(b)b.material=okG(i,N)?b.userData.mat:b.userData.gm});
  // chat vera della stanza
  (R0.chat||[]).forEach(function(x){if(seenChat[x.id])return;seenChat[x.id]=1;if(!chatInit&&Date.now()-x.t>20000)return;
    chatPush(x.name,x.text,x.dev===me.dev?'me':'');bubbleFor(figKey(x.dev,x.k||'m'),x.text.length>40?x.text.slice(0,39)+'…':x.text)});chatInit=true;
  // emote
  M0.forEach(function(m){Object.keys(m.emo||{}).forEach(function(k){var em=m.emo[k];if(!em||seenEmo[m.id+k]===em.t)return;seenEmo[m.id+k]=em.t;if(Date.now()-em.t<6000)bubbleFor(figKey(m.id,k),em.e)})});
  // jukebox condiviso: vince l'ultimo che ha scelto
  var J=null,Jby='';M0.forEach(function(m){if(m.juke&&(!J||m.juke.t>J.t)){J=m.juke;Jby=m.name}});
  if(J&&J.t!==jukeT){var first=!jukeT;jukeT=J.t;if(J.i!==MUS.cur){musPlay(J.i);if(!first)chatPush('',(Jby||'Qualcuno')+(J.i>=0?' mette su «'+TRACKS[J.i].n+'»':' spegne il jukebox'),'sys')}}
  MUS.mute=!A.Snd().mus;musVol(MUS.vol);A.duck(MUS.cur>=0&&!MUS.mute);
  // errori dell'app
  var er=A.ui().err;if(er&&er!==E.lastErr)toast(er);E.lastErr=er;
  if(ROOM!==roomLabel())roomChanged();
  if($('roomp').classList.contains('on'))renderRooms();
}
function bubbleFor(id,text){var me=A.ME(),f=null;if(id===figKey(me.dev,'m'))f=cur.me;else if(walk[id])f=walk[id].f;else if(cur.npc){var n=cur.npc.find(function(x){return x.id===id&&!x.out});if(n)f=n.f}
  if(!f)return;var o=addTag(cur,new T.Vector3(0,4.9,0),esc(text),'bub sm');o.follow=f;setTimeout(function(){o.el.remove();var k=cur.tags.indexOf(o);if(k>=0)cur.tags.splice(k,1)},4200)}
function roomLabel(){var R0=A.R();return R0.on?R0.code||'…':'—'}
function roomChanged(){var now=roomLabel(),soft=ROOM.length<2||now.length<2||ROOM==='…'||ROOM==='—'||now==='…'||now==='—';
  if(soft&&cur&&cur.setRoomSign){ROOM=now;cur.setRoomSign(now);return}
  if(cur&&cur.setRoomSign){clearWalkers();if(cur.setPeople){cur.peopleInit=false;cur.setPeople([]);peopleSig=''}ROOM=now;cur.setRoomSign(now);seenChat={};chatInit=false;$('clog').innerHTML='';return}
  clearWalkers();var old=[CACHE.loc];delete CACHE.loc;seenChat={};chatInit=false;$('clog').innerHTML='';
  setArea('loc');setTimeout(function(){old.forEach(function(S0){if(S0&&S0!==cur)disposeScene(S0)})},900)}
E.sendChat=function(v){var R0=A.R();if(!R0.on){toast('La chat funziona nelle stanze online');return}A.ui().cm=v;A.act('chatsend')};
/* ---- posizione: la mando agli altri telefoni (al massimo ogni ~0,6 s) ---- */
var posT=0;
E.movedTo=function(p,sit,quiet){var R0=A.R();if(!R0.on)return;var q=(!sit&&cur&&cur.pos)?cur.pos:p;sendPos(q.x,q.z,!!sit,quiet)};
var ps={x:1e9,z:1e9,t:0};
function sendPos(x,z,sit,quiet){var R0=A.R();if(!R0.on)return;ps.x=x;ps.z=z;ps.t=performance.now();R0.mine.pos3={a:area,x:+x.toFixed(2),z:+z.toFixed(2),sit:!!sit,t:Date.now()};
  clearTimeout(posT);posT=setTimeout(function(){A.savePos()},quiet?400:0)}
/* mentre cammino mando la posizione vera ogni ~0,45 s (e un ultimo assestamento quando mi fermo): gli altri telefoni seguono lo stesso percorso */
function posStream(S,now){if(MODO==='nome'||MODO==='casa'||!S.pos||S.sit||!A.R().on)return;var d=Math.hypot(S.pos.x-ps.x,S.pos.z-ps.z);
  if(d>.4&&now-ps.t>450)sendPos(S.pos.x,S.pos.z,false);else if(d>.03&&now-ps.t>1000)sendPos(S.pos.x,S.pos.z,false)}
function walkersTick(dt){Object.keys(walk).forEach(function(id){var W=walk[id];W.f.scale.setScalar(W.x<14.4&&W.z<11.4?.55:.92);var dx=W.tx-W.x,dz=W.tz-W.z,L0=Math.hypot(dx,dz),f=W.f;
  if(L0>.05){var st=Math.min(L0,Math.max(6.5,L0*2.6)*dt);W.x+=dx/L0*st;W.z+=dz/L0*st;f.rotation.y=Math.atan2(dx,dz);f.position.y=0}anima(f,performance.now()/1000,dt,{va:L0>.05});
  if(L0>40){W.x=W.tx;W.z=W.tz}f.position.x=W.x;f.position.z=W.z})}
/* ---- proposta di gioco condivisa: 30 secondi, ✓/✗ visibili a tutti ---- */
var seenProp={},doneProp={},lastVoteSig='';
function activeProp(){var best=null,now=Date.now();A.members().forEach(function(m){var P=m.prop;if(!P||!P.id||P.k==='stop'||doneProp[P.id])return;if(!seenProp[P.id]){if(now-P.t>90000)return;seenProp[P.id]=now}
  if(now-seenProp[P.id]>34000)return;if(!best||P.t>best.t)best=Object.assign({dev:m.id},P)});return best}
E.propose=function(i){var G=GAMES[i],R0=A.R(),me=A.ME();if(!okG(i))return;if(A.busy()){toast('C’è già una partita in corso');return}
  var o=A.defOpts(G.id),sel=PENDSEL||selSummary(i);
  if(!R0.on||A.members().length<2){cur.setGame&&cur.setGame(i,NAME);toast('Si gioca a '+G.t+'!');setTimeout(function(){A.start(G.id,o)},1100);return}
  if(activeProp()){toast('C’è già una proposta in corso');return}
  var id=rid();R0.mine.prop={id:id,g:G.id,o:o,sel:sel,t:Date.now(),by:R0.mine.name||me.name};R0.mine.pv={id:id,a:true};A.save();
};
function myAnswer(v){var P=activeProp();if(!P)return;var R0=A.R();R0.mine.pv={id:P.id,a:v};A.save()}
var VRES=null;
E.voteTick=function(dt){
  var P=activeProp(),el=$('vote'),me=A.ME();
  if(!P){if(VRES&&Date.now()-VRES.t<3200)return;if(VRES&&!VRES.ok&&cur.clearGame)cur.clearGame();VRES=null;if(el.classList.contains('show')){el.classList.remove('show');lastVoteSig=''}return}
  var gi=GAMES.findIndex(function(G){return G.id===P.g});if(gi<0)return;
  if(cur.shownProp!==P.id){cur.shownProp=P.id;cur.setGame&&cur.setGame(gi,P.by);chatPush('',P.by+' propone '+GAMES[gi].t+' ('+(P.sel||'')+'): 30 secondi per votare','sys')}
  var ppl=A.members().map(function(m){var a=m.pv&&m.pv.id===P.id?m.pv.a:null,ng=(m.guests||[]).length;return{n:(m.name||'?')+(ng?' +'+ng:''),a:a,me:m.id===me.dev}});
  var left=Math.max(0,30-(Date.now()-seenProp[P.id])/1000),ok=ppl.every(function(p){return p.a===true}),no=ppl.some(function(p){return p.a===false}),end=ok||no||left<=0;
  if(end){doneProp[P.id]=1;VRES={t:Date.now(),ok:ok};
    if(ok)chatPush('','Tutti d’accordo: si gioca a '+GAMES[gi].t+'!','sys');else chatPush('','Proposta bocciata: '+ppl.filter(function(p){return p.a!==true}).map(function(p){return p.n}).join(', ')+(left<=0&&!no?' non ha risposto':' non ci sta'),'sys');
    renderVote(P,gi,ppl,0,true,ok);
    if(P.dev===me.dev){var R0=A.R();R0.mine.prop=null;R0.mine.pv=null;if(ok){A.save();setTimeout(function(){A.start(P.g,P.o)},700)}else A.save()}
    return}
  var mine=(ppl.find(function(p){return p.me})||{}).a,sig=P.id+JSON.stringify(ppl)+mine;
  if(sig!==lastVoteSig){lastVoteSig=sig;renderVote(P,gi,ppl,left,false,false,mine)}
  else{var vt=el.querySelector('.vt'),vb=el.querySelector('.vbar i');if(vt){vt.textContent=Math.ceil(left)+'s';vb.style.width=(left/30*100)+'%'}}
};
function renderVote(P,gi,ppl,left,end,ok,mine){var el=$('vote'),G=GAMES[gi],gs=(A.R().mine.guests||[]).length;
  el.innerHTML='<div class="vh"><img alt="" src="'+cover(gi)+'"><div><small>'+esc(P.by)+' propone</small><b>'+esc(G.t)+'</b><em>'+esc(P.sel||'')+'</em></div><span class="vt">'+(end?'':Math.ceil(left)+'s')+'</span></div>'+
    '<div class="vbar"><i style="width:'+(end?0:left/30*100)+'%"></i></div>'+
    '<div class="vp">'+ppl.map(function(p){var c=p.a===true?'y':p.a===false?'n':'w';return '<span class="'+c+'">'+(p.a===true?'✓':p.a===false?'✗':'…')+' '+esc(p.n)+'</span>'}).join('')+'</div>'+
    (end?'<div class="vres '+(ok?'y':'n')+'">'+(ok?'Si gioca a '+esc(G.t)+'!':'Proposta bocciata')+'</div>':
     (mine==null?'<div class="vbtn"><button type="button" class="btn ghost" data-v="0">✗ Rifiuto</button><button type="button" class="btn" data-v="1">✓ Accetto</button></div>':'<div class="vwait">Hai votato '+(mine?'✓':'✗')+(gs?' anche per i tuoi ospiti':'')+'. Si aspetta il resto del tavolo…</div>'));
  el.classList.add('show');[].forEach.call(el.querySelectorAll('[data-v]'),function(b){b.onclick=function(){myAnswer(b.dataset.v==='1')}})}
/* ---- jukebox condiviso ---- */
/* brano e volume si salvano sempre: online nel documento del membro (lo sente tutta la stanza), da soli nella memoria del telefono */
E.setJuke=function(i,quiet){if(MUS.cur!==i)musPlay(i);var R0=A.R();R0.mine.juke={i:i,t:Date.now()};jukeT=R0.mine.juke.t;A.ST('rg-jvol',String(MUS.vol));if(!quiet)chatPush('',(NAME||'Tu')+(i>=0?' mette su «'+TRACKS[i].n+'»':' spegne il jukebox'),'sys');A.save()};
/* ---- la stanza: persone, ospiti, inviti, cambio stanza ---- */
function openRooms(focus){renderRooms(true);$('roomp').classList.add('on');$('roomp').setAttribute('aria-hidden','false');if(focus)setTimeout(function(){var i=$(focus);if(i)i.focus()},60)}
function closeRooms(){$('roomp').classList.remove('on');$('roomp').setAttribute('aria-hidden','true')}
function renderRooms(full){var R0=A.R(),me=A.ME(),M0=A.members(),rp=$('rp-body');
  var ppl=M0.map(function(m){return '<div class="rpm"><b>'+esc(m.name||'?')+(m.id===me.dev?' (tu)':'')+'</b>'+(m.id!==me.dev&&R0.on?'<button type="button" class="rx" data-a="rmmember" data-v="'+esc(m.id)+'" aria-label="Rimuovi '+esc(m.name)+'">✕</button>':'')+'</div>'+
    (m.guests||[]).map(function(g){return '<div class="rpm g"><span>'+esc(g.name)+' <small>ospite di '+esc(m.name||'?')+'</small></span>'+(m.id===me.dev?'<button type="button" class="rx" data-a="rmguest" data-v="'+esc(g.k)+'" aria-label="Rimuovi '+esc(g.name)+'">✕</button>':'')+'</div>'}).join('')}).join('');
  if(!full&&rp){var pl=$('rp-ppl');if(pl)pl.innerHTML=ppl;return}
  $('rp-body').innerHTML=(R0.on?'<p>Sei nella stanza <b>'+esc(R0.code||'…')+'</b>.</p><button type="button" class="btn ghost" data-a="copy">Copia invito</button>':'<p>Non riesco a collegarmi per il gioco online. Intanto potete giocare su questo telefono con gli ospiti.</p><button type="button" class="btn ghost" data-a="retrynet">Riprova il collegamento</button>')+
    '<h4>Al tavolo</h4><div id="rp-ppl">'+ppl+'</div>'+
    '<div class="rrow"><input id="gname" maxlength="14" placeholder="Nome ospite" autocomplete="off"><button type="button" class="btn" data-a="addguest">+ Ospite</button></div><small class="hint">Gli ospiti giocano su questo telefono: ve lo passate a ogni turno.</small>'+
    (R0.on?'<h4>Entra nella stanza di un amico</h4><div class="rrow"><input id="jc" maxlength="6" placeholder="CODICE" autocomplete="off" autocapitalize="characters" spellcheck="false"><button type="button" class="btn" data-a="join">Entra</button></div><button type="button" class="btn ghost" data-a="newroom">Crea una stanza nuova</button>':'')+
    (A.canResume()?'<button type="button" class="btn" data-a="resume">Riprendi la partita interrotta</button>':'')}
$('rtog').onclick=function(){openRooms()};$('rp-x').onclick=closeRooms;
$('sim-p').onclick=function(){openRooms('gname')};
$('sim-m').onclick=function(){var g=(A.R().mine.guests||[]).slice(-1)[0];if(g)A.act('rmguest',g.k)};
/* ---- input: tocca per camminare o scegliere ---- */
var ptr=null,ray=new T.Raycaster(),ndc=new T.Vector2();
/* con un menù azione aperto (jukebox, specchio, guardaroba) i tocchi sulla scena non fanno nulla */
function modalOpen(){return $('juke').classList.contains('show')||$('cust').classList.contains('show')}
stage.addEventListener('pointerdown',function(e){ptr={x:e.clientX,y:e.clientY,t:performance.now()};A.audioKick()});
stage.addEventListener('pointerup',function(e){
  if(!ptr)return;var p=ptr;ptr=null;
  if(cur&&cur.zoom>=0&&cur.pageStep&&Math.abs(e.clientX-p.x)>45&&Math.abs(e.clientX-p.x)>Math.abs(e.clientY-p.y)){cur.pageStep(e.clientX<p.x?1:-1);return}
  if(Math.hypot(e.clientX-p.x,e.clientY-p.y)>10||busy||!cur||!cur.walkTo||modalOpen())return;
  var r=stage.getBoundingClientRect();ndc.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);
  ray.setFromCamera(ndc,cam);var h=ray.intersectObjects(cur.hit,false).filter(function(x){for(var o=x.object;o;o=o.parent)if(!o.visible)return false;return true});
  if(h.length&&h[0].object.userData.item!=null)cur.walkTo(h[0].object.position,h[0].object.userData.item,h[0].object);
  else if(cur.floor){var f=ray.intersectObject(cur.floor,false);if(f.length)cur.walkTo(f[0].point,null)}
});
stage.addEventListener('pointercancel',function(){ptr=null});
/* ---- ciclo ---- */
var FMIN=1000/(+A.ST('rg-3dfps')||40)-4,v3=new T.Vector3(),raf=0,fpsN=0,fpsT=0,fpsChecked=A.ST('rg-3dforce')==='1';
var primoFrame=false,primoRes=null;
/* risolve dopo il primo fotogramma disegnato (la Soglia dell'app aspetta questo prima di mostrare la scena) */
E.pronta=function(){return Promise.all([mondoOk?true:new Promise(function(r){mondoRes.push(r)}),fotogramma()])};
function fotogramma(){return primoFrame?Promise.resolve(true):new Promise(function(r){primoRes=r})}
function frame(now){
  raf=0;if(!E.on||document.hidden)return;raf=requestAnimationFrame(frame);
  if(now-(frame.l||0)<FMIN)return;
  var t=now/1000,S=cur,c=S.cam;
  var w=app.clientWidth||390,h=app.clientHeight||844,dt=Math.min(.05,(now-(frame.l||now))/1000);frame.l=now;
  if(!fpsChecked&&mondoOk){if(frame.p&&now-frame.p>600){fpsT=0;fpsN=0}frame.p=now;if(!fpsT)fpsT=now;fpsN++;if(now-fpsT>4500){fpsChecked=true;var fps=fpsN*1000/(now-fpsT);if(fps<12){A.fallback('Il 3D è troppo lento su questo telefono: passo alla taverna semplice.');return}}}
  adaptQuality(now);
  if(renderer.domElement.width!==Math.round(w*renderer.getPixelRatio())||renderer.domElement.height!==Math.round(h*renderer.getPixelRatio())){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
  var wantE=S.view&&S.view.exp?S.view.exp:S.exp;renderer.toneMappingExposure+=(wantE-renderer.toneMappingExposure)*Math.min(1,dt*4);
  if(S.view){if(camera.fov!==50){camera.fov=50;camera.updateProjectionMatrix()}if(!S.vp){S.vp=S.view.pos.clone();S.vl=S.view.look.clone()}var za=Math.min(1,dt*4);S.vp.lerp(S.view.pos,za);S.vl.lerp(S.view.look,za);camera.position.copy(S.vp);camera.lookAt(S.vl);cam=camera}
  else{cam=ocam;var liberi=Math.max(h*.35,h-(c.su||0)-(c.giu||0)),hw=Math.max(c.fitW/2,(c.fitH||0)/2*w/liberi),hh=hw*h/w,sp=((c.giu||0)-(c.su||0))/2*(2*hw/w);ocam.left=-hw;ocam.right=hw;ocam.top=hh-sp;ocam.bottom=-hh-sp;ocam.updateProjectionMatrix();
    ocam.position.set(c.tx+Math.sin(c.az)*120*Math.cos(c.el),c.ty+Math.sin(c.el)*120,c.tz+Math.cos(c.az)*120*Math.cos(c.el));ocam.lookAt(c.tx,c.ty,c.tz)}
  var fk=RM?.2:1;
  S.fires.forEach(function(s){var p=s.userData.ph,k=s.scale.y>1.5?1:.34;s.scale.set((1.7+Math.sin(t*9+p)*.28*fk)*(k<1?.34:1),(2.6+Math.sin(t*11+p*2)*.5*fk)*(k<1?.34:1),1);s.position.y=s.userData.base.y+Math.sin(t*7+p)*.12*fk*(k<1?.3:1);s.material.opacity=(k<1?.7:.55)+Math.sin(t*13+p)*.15*fk});
  S.flick.forEach(function(f){f.l.intensity=f.b*(1+f.a*fk*(Math.sin(t*17+f.p)+Math.sin(t*9.3+f.p)*.7))});
  if(S.fx)for(var fi=0;fi<S.fx.length;fi++)S.fx[fi](t,dt);if(S.tick)S.tick(t,dt);
  walkersTick(dt);posStream(S,now);
  var tg=S.tags;for(var i=0;i<tg.length;i++){var o=tg[i];if(o.follow){v3.set(o.follow.position.x,o.follow.position.y+o.pos.y,o.follow.position.z)}else v3.copy(o.pos);v3.project(cam);
    o.el.style.transform='translate('+Math.round((v3.x*.5+.5)*w)+'px,'+Math.round((-v3.y*.5+.5)*h)+'px) translate(-50%,-100%)'}
  renderer.render(scene,cam);
  var k9=S.view?0:S.ap||0;POST.disegna(cam,RM?0:t,S.view?{sole:[S.pos.x,9,S.pos.z-6],fascio:.16,dio:0,ox:-.15,oy:1.15}:{sole:[8-6*k9,14-9*k9,2+2*k9],fascio:.40-.18*k9,dio:.85-.35*k9,ox:-.15+.05*k9,oy:1.22});
  if(!primoFrame){primoFrame=true;if(primoRes){var pr=primoRes;primoRes=null;pr(true)}}
}
/* qualità adattiva: se il telefono non regge (dopo un rientro dal background, scaldato…), prima si abbassa la risoluzione e poi si tolgono le ombre.
   Solo in discesa e solo per questa sessione; i tempi di background (salti tra un frame e l'altro) non contano. */
var aq={n:0,t:0,low:0};
function adaptQuality(now){if(!fpsChecked)return;if(aq.p&&now-aq.p>600){aq.n=0;aq.t=0;aq.low=0}aq.p=now;if(!aq.t){aq.t=now;aq.n=0}aq.n++;
  if(now-aq.t<2500)return;var f=aq.n*1000/(now-aq.t);aq.n=0;aq.t=now;
  if(f>=22){aq.low=0;return}if(++aq.low<2)return;aq.low=0;
  var pr=renderer.getPixelRatio();
  if(POST.on&&pr<=1.5){POST.on=false;MONDO.U.uDet.value=.8;return}
  if(pr>1){renderer.setPixelRatio(Math.max(1,pr-.5))}
  else if(renderer.shadowMap.enabled){renderer.shadowMap.enabled=false;scene.traverse(function(o){var m=o.material;if(m)(Array.isArray(m)?m:[m]).forEach(function(x){x.needsUpdate=true})})}}
function loop(){if(!raf&&E.on){frame.l=0;raf=requestAnimationFrame(frame)}}
document.addEventListener('visibilitychange',function(){fpsT=0;fpsN=0;frame.p=0;if(!document.hidden)loop()});
/* ---- chiamate dall'app a ogni render ---- */
E.show=function(screen){
  E.on=true;app.style.display='';setPl();
  if(screen==='name'){var inv=A.inv();$('lq').textContent=inv?'Sei invitato alla stanza '+inv+'. Come ti chiami?':'Benvenuto, viandante! Come ti chiami?';$('enter').textContent=inv?'Siediti al tavolo':'Avanti'}
  var m=screen==='name'?'nome':screen==='casa'?'casa':'dentro';if(!cur){MODO=m;uiFor();setArea('loc',true);if(m==='casa')cur.torna()}else cambia(m);
  document.documentElement.classList.toggle('casa3',MODO==='casa');
  loop();
};
/* la barra in basso dell'app (plancia) è fissa sopra la lobby: i pannelli salgono di quanto è alta */
function setPl(){var w=app.parentNode;if(w&&w.style)w.style.setProperty('--pl',document.documentElement.classList.contains('has-pl')?'64px':'0px')}
E.hide=function(){closeJuke(false);document.body.classList.remove('cust-open');if(cur&&cur.clearGame&&!activeProp())cur.clearGame();E.on=false;document.documentElement.classList.remove('casa3');app.style.display='none';if(MUS.ctx)musPlay(-1);jukeT=0;A.duck(false)};
E.sync=function(){if(E.on){setPl();sync()}};
E.go=function(n){if(n==='bosco')cur.esci();else{MODO='dentro';uiFor();cur.entra()}};E.modo=function(){return MODO};E.S=function(){return cur};E.mondo=function(){return MONDO};E.openJuke=function(){openJuke()};
return E;

   })(A);
   state='ready';return true;
  }catch(e){console.error('Taverna 3D',e);state='fail';if(wrap)wrap.remove();wrap=null;return false}
 }
 function hide(){if(E)E.hide();if(wrap)wrap.style.display='none'}
 return{
  ok:()=>state==='ready'||(state==='idle'&&!!window.THREE&&hasGL()),
  show:screen=>{if(!boot()){if(ui.lobby==='3d'){ui.lobby='iso';render()}return}wrap.style.display='';E.show(screen)},
  hide,dbg:()=>E,
  vai:(n,cb)=>E?E.vai(n,cb):cb(),
  pronta:()=>E?E.pronta():Promise.resolve(false),sync:()=>{if(E&&wrap&&wrap.style.display!=='none')E.sync()},
 };
})();
