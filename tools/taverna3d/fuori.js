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
  MONDO.carica('/assets/mondo/mondo.bin').then(function(){Object.keys(MONDO.gruppi).forEach(function(k){g.add(MONDO.gruppi[k])});MONDO.testa.aloni.forEach(function(a){var s=glowSpr(S,a[0],a[1],a[2],a[3],.5);aloni.push(s)});S.mondo=true;MONDO.cielo(S.ap);MONDO.apri(S.ap);S.colora();E.mondoPronto()},function(er){console.error('Mondo',er);A.fallback('Non riesco a caricare la taverna: passo a quella semplice.')});
  // insegne vere, col nome
  S.ins=new T.Group();g.add(S.ins);
  var tv=signTex(['La Taverna','dei Giochi'],1024,330,{fs:150,f2:.72}),bm=new T.MeshBasicMaterial({map:tv});S.insM=bm;
  function ins(x,y,z,ry,w){var q=new T.Group();q.position.set(x,y,z);q.rotation.y=ry;q.add(new T.Mesh(new T.BoxGeometry(w+.5,w*.33+.5,.2),new T.MeshBasicMaterial({color:0x2a160a})));var p=new T.Mesh(new T.PlaneGeometry(w,w*.323),bm);p.position.z=.13;q.add(p);S.ins.add(q)}
  ins(14.95,8.75,2.0,PI/2,6.2);ins(-1.2,8.6,11.75,0,6.4);
  // stagno
  var wt=waterTex();wt.repeat.set(2.4,2.4);var wm=new T.MeshBasicMaterial({map:wt,transparent:true,opacity:.92}),wa=new T.Mesh(new T.CircleGeometry(STAGNO.r*1.02,40),wm);wa.rotation.x=-PI/2;wa.position.set(STAGNO.x,-.22,STAGNO.z);wa.userData.item='water';e.add(wa);S.hit.push(wa);
  var padM=std({color:0x4a9a3e,roughness:.7,side:T.DoubleSide}),pads=[];[[-1.8,.6],[-.4,2.0],[1.5,-1.2],[-2.2,-1.9],[2.3,1.1]].forEach(function(q){var p=new T.Mesh(new T.CircleGeometry(.62,16,.3,5.8),padM);p.rotation.x=-PI/2;p.position.set(STAGNO.x+q[0],-.14,STAGNO.z+q[1]);e.add(p);p.userData.nin=1;pads.push(p.position.clone())});
  var frog=new T.Group();frog.position.copy(pads[1]);e.add(frog);var fm=std({color:0x5cc044,roughness:.6}),fb=mesh(new T.SphereGeometry(.36,14,10),fm,0,.22,0);fb.scale.set(1,.72,1.1);frog.add(fb);
  [-1,1].forEach(function(s){frog.add(mesh(new T.SphereGeometry(.13,8,6),fm,s*.17,.46,.16));frog.add(mesh(new T.SphereGeometry(.065,6,4),std({color:0x111111}),s*.18,.5,.26))});fb.userData.item='frog';S.hit.push(fb);frog.userData={pad:1,j:0};
  var rod0=mesh(new T.CylinderGeometry(.03,.05,3.4,6),M.dark,3.2,1.4,26.6);rod0.rotation.z=.5;e.add(rod0);hit(2.9,.8,26.8,1.8,2.4,1.8,'fish');
  // falò
  var camp=makeFire(S,FALO.x,.05,FALO.z,1,{kind:'teepee',smoke:false,int:0,dist:1});hit(FALO.x,1.1,FALO.z,2.4,2.4,2.4,'camp');
  var SED=[.4,2.3,4.2].map(function(a,k){hit(FALO.x+Math.cos(a)*2.9,.5,FALO.z+Math.sin(a)*2.9,1.3,1.1,1.3,'seat'+k);return{x:FALO.x+Math.cos(a)*3.0,z:FALO.z+Math.sin(a)*3.0,f:faceTo(Math.cos(a),Math.sin(a),0,0)}});
  [[18.6,20.4],[27.5,12.6],[10.2,25.6],[3,32],[1,18],[24.6,24]].forEach(function(p){hit(p[0]+.1,.6,p[1]+.3,1.8,1.5,1.8,'shroom')});
  hit(29.8,2.6,7,5.4,5.6,3.6,'p:giochi',-PI/4+.15);hit(24.2,3,-3.2,6,7,3,'p:teatro',.62);hit(17.1,2,11.7,3,4,1.2,'p:bacheca',PI/4);hit(32.4,3.2,18.7,2.4,6.6,2.4,'p:piccionaia',PI/4);hit(16,.8,25.2,3.8,1.9,3.8,'p:solo');hit(14.6,2.8,7,1.6,5.6,3.6,'porta');hit(11,1.8,15.2,2.6,3.8,2.6,'pozzo');
  // fumo del comignolo
  var X=fireTextures(),fumi=[];for(var i=0;i<16;i++){var sp=new T.Sprite(new T.SpriteMaterial({map:X.smoke,transparent:true,depthWrite:false,opacity:0,fog:false}));sp.userData.ph=(i%8)/8;sp.userData.c=i<8?[-7.6,27.8,-3.1]:[8,26.4,-4.2];e.add(sp);fumi.push(sp)}
  // neve, petali, lucciole o foglie: una nuvola di punti che segue la vista
  var PN=260,pp=new Float32Array(PN*3),pb=[],pg=new T.BufferGeometry();for(i=0;i<PN;i++)pb.push([Math.random(),Math.random(),Math.random(),Math.random()*6.28]);pg.setAttribute('position',new T.BufferAttribute(pp,3));
  var tondo=new T.CanvasTexture(spriteCanvas([[0,'rgba(255,255,255,1)'],[.45,'rgba(255,255,255,.95)'],[.6,'rgba(255,255,255,0)'],[1,'rgba(255,255,255,0)']])),pm=new T.PointsMaterial({map:tondo,size:7,sizeAttenuation:false,transparent:true,depthWrite:false,depthTest:false,fog:false}),punti=new T.Points(pg,pm);punti.frustumCulled=false;punti.renderOrder=9;g.add(punti);
  /* colori di pupazzi e oggetti mobili secondo ora e luogo */
  S.colora=function(){var U=MONDO.U,k=S.ap,n=MONDO.lampade;S.sole.color.copy(U.uS.value);S.sole.intensity=(.46+n*.5)*(1-k*.75);S.hemi.color.copy(U.uC.value).multiplyScalar(1.25).lerp(new T.Color(1.5,1.08,.72),Math.max(k*.92,n*.30));S.hemi.groundColor.set(0x8a6a48).multiplyScalar(.5+k*.5);S.hemi.intensity=.52+n*.22+k*.16;
    aloni.forEach(function(s){s.material.opacity=.62*n*n});var b=[MONDO.bg.r,MONDO.bg.g,MONDO.bg.b].map(function(c){var o=c*1.25;return Math.pow(o*(1+o*.18)/(1+o*.62),1/2.2)});scene.background=new T.Color(b[0],b[1],b[2]);insSky(b);
    bm.color.setScalar(.72+.28*(1-n)+n*.28);var s=MONDO.stagione,l=.35+.75*(1-n);wm.color.setRGB(l*.8,l*.95,l*1.1);if(s==='inverno'){wm.color.setRGB(.75*l+.12,.88*l+.14,1.0*l+.2)}frog.visible=s!=='inverno';e.children.forEach(function(o){if(o.userData.nin)o.visible=s!=='inverno'});
    var lu=n>.8&&s!=='inverno';pm.color.set(lu?0xe8ff7a:s==='inverno'?0xffffff:s==='primavera'?0xffc4dc:s==='autunno'?0xe8863a:0xfff2c0);pm.size=(lu?8:s==='autunno'?9:s==='estate'?4:7)*Math.min(2,window.devicePixelRatio||1)*.72;S.meteo=lu?'lucciole':s};
  function insSky(b){app.style.setProperty('--cielo','rgb('+b.map(function(c){return Math.round(c*255)}).join(',')+')')}
  function say(t,ms){S.dice(S.me,t,ms)}
  function ring(p){var r=mesh(GEO('ripple',function(){return new T.TorusGeometry(.3,.04,6,24)}),new T.MeshBasicMaterial({color:0xe8f6ff,transparent:true,opacity:.8}),p.x,-.12,p.z);r.rotation.x=PI/2;e.add(r);S.rings.push({m:r,t:0})}
  var canna=null,stecco=null;
  function inMano(o,f){if(!o){o=f();S.me.add(o)}else if(o.parent!==S.me)S.me.add(o);o.visible=true;return o}
  Object.assign(S.attiF={},{
    fish:function(){S.me.rotation.y=faceTo(S.pos.x,S.pos.z,STAGNO.x,STAGNO.z);canna=inMano(canna,function(){var c=mesh(new T.CylinderGeometry(.04,.05,4.4,6),M.dark,.95,3.9,2.6);c.rotation.x=1.1;return c});rod0.visible=false;say(MONDO.stagione==='inverno'?'Faccio un buco nel ghiaccio…':'Silenzio, pesco…',2200);
      setTimeout(function(){var c=['una trota!','una scarpa vecchia','un pesce gatto','solo alghe…','un anello d’oro!','un granchio arrabbiato'][Math.floor(Math.random()*6)];say('Ho preso '+c,3000);chatPush('',(NAME||'Tu')+' ha pescato '+c,'sys');ring(new T.Vector3(1,0,26.4));setTimeout(function(){canna.visible=false;rod0.visible=true},2500)},2600)},
    water:function(){var c=new T.Vector3(STAGNO.x,0,STAGNO.z),n=1+Math.floor(Math.random()*6);S.me.rotation.y=faceTo(S.pos.x,S.pos.z,c.x,c.z);var a=S.pos.clone();a.y=1.4;var dir=c.clone().sub(S.pos);dir.y=0;var L=dir.length();dir.normalize();var st=mesh(GEO('pebble',function(){return new T.SphereGeometry(.16,8,6)}),std({color:0x8a8a96}),0,0,0);st.scale.y=.5;g.add(st);
      (function hop(k){if(k>=n){g.remove(st);say(n===1?'Plof. Affondato.':n+' rimbalzi!');if(n>=5)chatPush('',(NAME||'Tu')+' fa '+n+' rimbalzi sullo stagno!','sys');return}var b=S.pos.clone().addScaledVector(dir,L-3.2+k*1.15);b.y=-.1;S.fly.push({m:st,a:a.clone(),b:b,h:k?.6:.9,d:k?.32:.45,t:0,spin:1,tieni:true,done:function(){ring(b);a=b;hop(k+1)}})})(0)},
    shroom:function(){say(['Meglio di no…','Profuma di guai','Questo brilla al buio?','Lo porto all’oste'][Math.floor(Math.random()*4)])},
    pozzo:function(){say(['Eco! …eco …eco','Ho espresso un desiderio','C’è una moneta sul fondo'][Math.floor(Math.random()*3)])},
    camp:function(){S.me.rotation.y=faceTo(S.pos.x,S.pos.z,FALO.x,FALO.z);stecco=inMano(stecco,function(){var q=new T.Group(),sk=mesh(new T.CylinderGeometry(.03,.03,3.2,5),M.dark,0,0,0);sk.rotation.x=PI/2;q.add(sk);var mm=mesh(new T.CylinderGeometry(.18,.18,.34,10),new T.MeshStandardMaterial({color:0xfff6ea}),0,0,1.7);mm.rotation.x=PI/2;q.add(mm);q.userData.m=mm.material;q.position.set(.95,3.4,2);q.rotation.x=.35;return q});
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
  S.mis=.78;S.fuoriTick=function(t,dt){var mm=S.cust||inCasa(S.pos)||S.pos.x<17.2&&S.pos.z<9?.55:.78;S.mis+=(mm-S.mis)*Math.min(1,dt*5);S.me.scale.setScalar(S.mis);
    var mira=MODO==='dentro'&&(S.ap>.02||S.pos.x<17.6)?1:0;if(RM)S.ap=mira;else{var v=dt*(mira?.85:1.15);S.ap+=Math.max(-v,Math.min(v,mira-S.ap))}
    MONDO.tick(t);cT-=dt;if(S.mondo&&(cT<=0||Math.abs(S.ap-apPrec)>.004)){cT=5;apPrec=S.ap;MONDO.cielo(S.ap);MONDO.apri(S.ap);S.colora();var mu=MONDO.gruppi.muri;S.ins.position.y=mu.position.y-mu.userData.y;S.ins.visible=mu.visible;S.dentroV(S.ap>.001)}
    fumi.forEach(function(s){var c=s.userData.c,p=(t*.06+s.userData.ph)%1;s.position.set(c[0]+p*3.4+Math.sin(t*.5+p*6)*.5*p,c[1]+p*8+(MONDO.gruppi.tetto?MONDO.gruppi.tetto.position.y-MONDO.gruppi.tetto.userData.y:0),c[2]);var k=1.3+p*4;s.scale.set(k,k,1);s.material.opacity=S.ap>.02?0:.42*Math.sin(p*PI);s.visible=S.ap<.02});
    var fuo=S.meteo==='inverno',luc=S.meteo==='lucciole';punti.visible=!RM||luc;for(var i=0;i<PN;i++){var b=pb[i],x,y,z;if(luc){x=(b[0]-.5)*46+Math.sin(t*.5+b[3])*1.2;y=.5+b[1]*3.4+Math.sin(t*.9+b[3]*2)*.4;z=(b[2]-.5)*46+Math.cos(t*.4+b[3])*1.2;if(i>70)y=-50}else{var vel=fuo?.055:.035;y=24*(1-((b[1]+t*vel*(1+b[0]*.4))%1));x=(b[0]-.5)*56+Math.sin(t*.6+b[3])*1.6+(24-y)*.12;z=(b[2]-.5)*56+Math.cos(t*.5+b[3])*1.2;if(!fuo&&i>46)y=-50}
      x+=S.cam.tx;z+=S.cam.tz;if(S.ap>.5&&x<W/2&&z<D/2&&x>-W/2&&z>-D/2)y=-50;pp[i*3]=x;pp[i*3+1]=y;pp[i*3+2]=z}pg.attributes.position.needsUpdate=true;
    if(MONDO.stagione!=='inverno'){wt.offset.x=t*.02;wt.offset.y=t*.013}
    var fu=frog.userData;if(fu.j>0){fu.j=Math.min(1,fu.j+dt*1.6);frog.position.lerpVectors(fu.a,fu.b,fu.j);frog.position.y+=Math.sin(fu.j*PI)*1.3;if(fu.j>=1)fu.j=0}
    for(i=S.rings.length-1;i>=0;i--){var r=S.rings[i];r.t+=dt;r.m.scale.setScalar(1+r.t*4);r.m.material.opacity=.8*(1-r.t/.9);if(r.t>.9){e.remove(r.m);S.rings.splice(i,1)}}
    if(!inCasa(S.pos)){var a=S.pos.x-STAGNO.x,c=S.pos.z-STAGNO.z,d=Math.hypot(a,c);if(d<STAGNO.r+.7){S.pos.x=STAGNO.x+a/d*(STAGNO.r+.7);S.pos.z=STAGNO.z+c/d*(STAGNO.r+.7)}}
  };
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
