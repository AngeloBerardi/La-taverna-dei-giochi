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
