/* ================= I COLONI · l'isola viva in 3D =================
   Sta SOTTO la plancia SVG (che resta per bersagli, segnalini, porti e voli): quando l'isola è pronta la svg prende la classe
   «tre» e nasconde terreni e pezzi disegnati; i punti della plancia passano per la stessa prospettiva della camera (proietta/prj),
   così i tocchi cadono dove si vede il pezzo. Stile: tessere illustrate a tinte piatte con bordo crema, spiaggia disegnata dal mare.
   Regola della calma: una materia = una tinta e UN gruppo di cose, raccolto nella metà alta dell'esagono; sotto sta il numero, i sei angoli restano
   liberi per i paesi. Ciò che si muove lo fa perché è successo qualcosa: i coloni escono di casa quando il loro terreno rende (e ogni tanto uno, a turno).
   Di nostro: coloni che lavorano, il mulino, pecore, giorno e notte, tempesta col 7, ritratti e avvisi a pergamena.
   Modelli: le persone sono di Kay Lousberg, KayKit (CC0), impacchettate da tools/coloni3d/impacchetta.py in assets/coloni3d/. Case, animali, mare, strade, moli e dadi sono nostri.
   Senza WebGL resta la plancia 2D. Legge soltanto lo stato del gioco. */
const K3D=.875,C3Q=.485,C3D0=20;   /* seno e coseno dell'inclinazione (quasi dall'alto), distanza della camera */
const C3D=(()=>{
const S=38,UOMINI=['rogue','knight','mage','barbarian','rogue_hooded'],GIRO=9;   /* secondi tra una passeggiata e l'altra, quando non succede nulla */
let T,ren,scn,cam,cv,sole,GENTE=[],loading=null,pronto=false,fallito=false,raf=0,chiave='',stato='',auto=true,ultimo=0,tempo=0;
let centro=[0,0],cielo,lumi=[],balena=null,passeggio=GIRO,ombra=null,tempesta=0,fulmine=0,pioggia=null,oraFissa=null,terra,pezzi,vivi,mare,fx=[],coloni=new Map(),pecore=[],mulini=[],dadi=null,ladro=null,Gm=null,S0=null,prima=new Set(),volti={};
const rnd=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const V3=(x,y,z)=>new T.Vector3(x,y,z),MAT={},GEO={};
const mat=(c,o)=>{const k=c+JSON.stringify(o||0);return MAT[k]||(MAT[k]=new T.MeshStandardMaterial(Object.assign({color:c,roughness:.8,metalness:0},o||{})))};
const geo=(k,f)=>GEO[k]||(GEO[k]=f());
const maglia=(g,m,x,y,z,ombra)=>{const o=new T.Mesh(g,m);o.position.set(x||0,y||0,z||0);o.castShadow=ombra!==false;o.receiveShadow=true;return o};
const colore=p=>CPC[p]||'#ccc';
/* il colore come lo si vede sul tavolo (three.js r14x prende gli esadecimali per luce lineare e li schiarisce) */
const vero=(c,k)=>{const q=new T.Color(c).convertSRGBToLinear();if(k)q.multiplyScalar(k);return'#'+q.getHexString()};
/* ---------- carico ---------- */
function carica(){if(loading)return loading;return loading=(async()=>{
 if(localStorage.getItem('rg-isola')==='no')throw new Error('isola 3D spenta');if(!VENDOR.gl())throw new Error('niente WebGL');await VENDOR.load('three');await VENDOR.load('gltf');T=window.THREE;
 const L=new T.GLTFLoader(),get=u=>new Promise((ok,no)=>L.load('/assets/coloni3d/'+u,ok,undefined,no));
 GENTE=await Promise.all(UOMINI.map(n=>get('u_'+n+'.glb')));
 prepara();pronto=true;raf=requestAnimationFrame(giro);render()})().catch(e=>{fallito=true;console.warn('Isola 3D non disponibile:',e&&e.message)})}
function prepara(){
 cv=document.createElement('canvas');cv.className='c3d';cv.setAttribute('aria-hidden','true');
 ren=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});ren.setPixelRatio(Math.min(innerWidth<700?1.6:2,devicePixelRatio||1));
 ren.outputEncoding=T.sRGBEncoding;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;
 scn=new T.Scene();scn.background=new T.Color('#1f86c4');
 cam=new T.OrthographicCamera(-1,1,1,-1,.1,100);
 cielo=new T.HemisphereLight('#e4f1ff','#6a6248',.6);scn.add(cielo);sole=new T.DirectionalLight('#ffe9bd',1.05);sole.position.set(-5,9,3);sole.castShadow=true;
 sole.shadow.mapSize.set(innerWidth<700?1024:2048,innerWidth<700?1024:2048);Object.assign(sole.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:28});sole.shadow.bias=-.0008;scn.add(sole);
 terra=new T.Group();pezzi=new T.Group();vivi=new T.Group();scn.add(terra,pezzi,vivi);
 ladro=uomo(3,'#2b2633',true);ladro.scala=.36;ladro.g.scale.setScalar(.36);vivi.add(ladro.g);
 ombra=new T.Mesh(new T.CircleGeometry(.915,6,Math.PI/6),new T.MeshBasicMaterial({color:'#1c1430',transparent:true,opacity:.3,depthWrite:false}));ombra.rotation.x=-Math.PI/2;ombra.position.y=.043;vivi.add(ombra)}
/* ---------- personaggi ---------- */
function uomo(p,col,scuro){const g0=GENTE[p%GENTE.length],g=T.SkeletonUtils.clone(g0.scene),mx=new T.AnimationMixer(g),az={};
 g0.animations.forEach(a=>az[a.name]=mx.clipAction(a));const c=new T.Color(col);
 g.traverse(m=>{if(!m.isMesh)return;m.castShadow=true;m.frustumCulled=false;const veste=/Cape|Hat|Helmet|Hood|Body|Arm/.test(m.name);
  if(veste||scuro){m.material=m.material.clone();if(scuro){m.material.color.set('#4a4356')}else{m.material.color.copy(c).lerp(new T.Color('#fff'),/Cape|Hat|Helmet|Hood/.test(m.name)?.05:.45)}}});
 const u={g,mx,az,cur:null,scala:.23};g.scale.setScalar(u.scala);moto(u,'Idle');return u}
function moto(u,n){if(u.cur===n)return;const a=u.az[n],b=u.az[u.cur];u.cur=n;if(!a)return;a.reset().fadeIn(.18).play();if(b)b.fadeOut(.18)}
function carico(col){const g=new T.Group();g.add(maglia(geo('sacco',()=>new T.SphereGeometry(.5,8,6)),mat('#c79a52'),0,0,0));g.add(maglia(geo('nodo',()=>new T.TorusGeometry(.2,.08,6,12)),mat(col),0,.46,0));g.children[1].rotation.x=Math.PI/2;g.scale.setScalar(.45);g.position.set(0,2.75,0);g.visible=false;return g}
/* ---------- pecore (nostre) ---------- */
function pecora(nera){const g=new T.Group(),lana=mat(nera?'#4a4248':'#ffffff',{roughness:1}),scuro=mat('#3b332e'),sf=geo('sf',()=>new T.IcosahedronGeometry(1,1));
 [[0,.62,0,.42],[.24,.68,.02,.3],[-.26,.64,0,.31],[0,.82,0,.28],[.02,.6,.2,.3],[.02,.6,-.2,.3]].forEach(([x,y,z,r])=>{const m=maglia(sf,lana,x,y,z);m.scale.setScalar(r);g.add(m)});
 const testa=new T.Group();testa.position.set(.52,.72,0);const t=maglia(sf,scuro,.08,0,0);t.scale.set(.2,.18,.16);testa.add(t);[1,-1].forEach(s=>{const o=maglia(sf,scuro,0,.1,s*.16);o.scale.set(.05,.04,.12);testa.add(o)});g.add(testa);
 [[.22,.16],[-.24,.16],[.22,-.16],[-.24,-.16]].forEach(([x,z])=>g.add(maglia(geo('zampa',()=>new T.CylinderGeometry(.06,.05,.36,5)),scuro,x,.18,z)));
 g.scale.setScalar(.27);return{g,testa}}
/* ---------- terreni: una tinta per materia, poche macchie larghe dello stesso tono; il disegno lo fanno i volumi ---------- */
const BASE={wood:'#4a9a48',grain:'#f2c344',wool:'#b2dc62',brick:'#dc7a4c',ore:'#aab0c3',desert:'#f0dfb2',gold:'#cf9040',fog:'#cdd8e2'};
function suolo(t){const key='s'+t;if(MAT[key])return MAT[key];const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),r=rnd(t.length*311+t.charCodeAt(0));
 g.fillStyle=BASE[t]||BASE.desert;g.fillRect(0,0,256,256);
 if(t==='grain'){g.strokeStyle='#d99a22';g.globalAlpha=.42;g.lineWidth=7;for(let x=-10;x<270;x+=26){g.beginPath();g.moveTo(x,0);g.quadraticCurveTo(x+16,128,x,256);g.stroke()}}
 else for(let i=0;i<7;i++){g.globalAlpha=.09;g.fillStyle=i%2?'#ffffff':'#203018';g.beginPath();g.ellipse(r()*256,r()*256,34+r()*40,22+r()*24,r()*3,0,7);g.fill()}
 const l=g.createRadialGradient(128,140,20,128,128,150);l.addColorStop(0,'#ffffff');l.addColorStop(1,'#00000000');g.globalAlpha=.13;g.fillStyle=l;g.fillRect(0,0,256,256);
 g.globalAlpha=1;const tx=new T.CanvasTexture(c);tx.encoding=T.sRGBEncoding;tx.anisotropy=8;return MAT[key]=new T.MeshStandardMaterial({map:tx,roughness:1})}
const liscio=(c,o)=>mat(c,Object.assign({flatShading:true},o||{}));
const cono=(k,r,h,n)=>geo(k,()=>{const g=new T.ConeGeometry(r,h,n);g.translate(0,h/2,0);return g});
const tondo=(k,r1,r2,h,n)=>geo(k,()=>{const g=new T.CylinderGeometry(r1,r2,h,n);g.translate(0,h/2,0);return g});
const palla=()=>geo('sf',()=>new T.IcosahedronGeometry(1,1));
function esagono(h,y,r,hh,m){return maglia(geo('es'+r+'_'+hh,()=>new T.CylinderGeometry(r,r,hh,6)),m,h.x,y-hh/2,h.y,false)}
function punto(h,a,d){return[h.x+Math.cos(a)*d,h.y+Math.sin(a)*d]}
const bolla=()=>geo('bolla',()=>new T.SphereGeometry(1,14,10));
/* albero tondo: chioma scura, cima chiara */
function albero(x,z,h){const g=new T.Group();g.position.set(x,0,z);g.scale.setScalar(h);g.add(maglia(tondo('tronco',.05,.07,.16,6),mat('#7a4f2a'),0,0,0));
 const giu=maglia(bolla(),mat(vero('#2f8a3e')),0,.3,0);giu.scale.set(.25,.22,.25);const su=maglia(bolla(),mat(vero('#4fae4a')),-.04,.43,-.02);su.scale.set(.18,.17,.18);const luce=maglia(bolla(),mat(vero('#8ad061')),-.08,.53,-.03,false);luce.scale.set(.09,.08,.09);g.add(giu,su,luce);return g}
function abete(x,z,h){const g=new T.Group();g.position.set(x,0,z);g.scale.setScalar(h);g.add(maglia(tondo('tronco',.05,.07,.16,6),mat('#7a4f2a'),0,0,0));
 [[.24,.32,.1,vero('#22703a')],[.18,.28,.27,vero('#2d8445')],[.12,.26,.43,vero('#3f9d53')]].forEach(([rr,al,y,c],j)=>g.add(maglia(cono('ab'+j,rr,al,9),mat(c),0,y,0)));return g}
function monte(x,z,r,h,ry){const g=new T.Group();g.position.set(x,0,z);g.rotation.y=ry;const m=maglia(cono('monte',1,1,5),liscio(vero('#8790b0')),0,0,0);m.scale.set(r,h,r*.85);
 const neve=maglia(cono('neve',.4,.4,5),liscio('#ffffff'),0,h*.62,0);neve.scale.set(r*1.02,h,r*.87);g.add(m,neve);return g}
/* covone: un fascio di grano legato in vita */
function covone(sc){const g=new T.Group(),spiga=geo('spiga',()=>{const q=new T.SphereGeometry(.036,7,6);q.scale(1,2.3,1);return q});
 g.add(maglia(geo('fascio',()=>new T.LatheGeometry([[0,0],[.13,0],[.062,.16],[.066,.2],[.125,.33],[0,.35]].map(([x,y])=>new T.Vector2(x,y)),12)),mat(vero('#dd9a2c')),0,0,0));
 const lac=maglia(geo('laccio',()=>new T.TorusGeometry(.068,.02,6,14)),mat('#8a4a1c'),0,.18,0);lac.rotation.x=Math.PI/2;g.add(lac);
 for(let j=0;j<9;j++){const a=j*Math.PI/4,d=j<8?.1:0,m=maglia(spiga,mat(vero(j%2?'#ffdf72':'#f5bd3f')),Math.cos(a)*d,.38+(j<8?0:.05),Math.sin(a)*d);m.rotation.set(Math.sin(a)*.5*(j<8),0,-Math.cos(a)*.5*(j<8));g.add(m)}g.scale.setScalar(sc);return g}
/* dove sta il gruppo: due punti alti ai lati e uno in mezzo, più vicino al centro perché sopra c'è un incrocio */
const SX=238,DX=302,SU_=270;
let conMulino=-1;
function arreda(t,h,i,G){const r=rnd(i*97+13),a=(deg,d)=>punto(h,deg*Math.PI/180,d),metti=(o,deg,d,y)=>{const[x,z]=a(deg,d);o.position.set(x,y||0,z);G.add(o);return o};
 if(t==='wood')[[214,.56,.8],[SX,.52,.98],[262,.5,.92],[288,.44,1.02],[DX+6,.54,.94],[328,.55,.8]].forEach(([d,q,sc],j)=>{const[x,z]=a(d,q);G.add(j%3===1?albero(x,z,sc*.95):abete(x,z,sc))});
 else if(t==='grain'){[[SX-6,.5,1.35],[DX+6,.5,1.35],[SU_,.36,1.3]].forEach(([d,q,sc],j)=>{if(j===2&&i===conMulino)return;metti(covone(sc),d,q)});
  if(i===conMulino){const m=new T.Group(),pale=new T.Group();m.add(maglia(tondo('torre',.11,.16,.4,10),mat('#f7ecd2'),0,0,0),maglia(cono('tetto',.16,.19,10),mat('#c4533a'),0,.4,0));pale.position.set(0,.4,.16);
   for(let j=0;j<4;j++){const p=new T.Group();p.rotation.z=j*Math.PI/2;p.add(maglia(geo('pala',()=>new T.BoxGeometry(.085,.27,.012)),mat('#fffaea'),.035,.19,0),maglia(geo('asta',()=>new T.BoxGeometry(.018,.33,.02)),mat('#8a5a2e'),0,.17,0));pale.add(p)}
   m.add(pale);m.scale.setScalar(1.15);metti(m,SU_,.4);mulini.push({o:pale,tipo:'pale',f:i})}}
 else if(t==='wool')[[SX-8,.5],[DX+8,.5],[SU_,.4]].forEach(([d,q],j)=>{const p=pecora(false),[x,z]=a(d,q);p.g.position.set(x,0,z);p.g.rotation.y=[.4,2.6,3.6][j];G.add(p.g);pecore.push({...p,h,x,z,tx:x,tz:z,t:2+r()*6,f:r()*6,c:d})});
 else if(t==='brick'){const terre=['#ad4726','#dc7a48','#f6b487'].map(c=>vero(c)),g=new T.Group();for(let p=0;p<3;p++){const m=maglia(tondo('grad',.84,1,1,18),mat(terre[p]),0,p*.11,0);m.scale.set(.36*(1-p*.28),.11,.36*(1-p*.28)*.8);g.add(m)}metti(g,SX-4,.46);
  const m=mat(vero('#9c3216')),gm=geo('mattone',()=>new T.BoxGeometry(.17,.085,.11)),[x,z]=a(DX+8,.5);for(let p=0;p<3;p++)for(let j=0;j<3-p;j++)G.add(maglia(gm,m,x+j*.185+p*.0925-.185,.045+p*.09,z))}
 else if(t==='ore')[[SX-6,.52,.31,.46],[DX+6,.52,.31,.44],[SU_,.42,.38,.64]].forEach(([d,q,lar,alt])=>{const[x,z]=a(d,q);G.add(monte(x,z,lar,alt,.5+r()*.5))});
 else if(t==='desert'){[[SX-6,.5,.33],[DX+6,.52,.28]].forEach(([d,q,l])=>{const m=maglia(geo('duna',()=>new T.SphereGeometry(1,16,8,0,Math.PI*2,0,Math.PI/2)),mat(vero('#e6c37c')),0,0,0);m.scale.set(l,l*.32,l*.6);metti(m,d,q)});
  const v=mat(vero('#4aa35a')),c=new T.Group();c.scale.setScalar(1.5);c.add(maglia(tondo('cac',.055,.065,.38,9),v,0,0,0),maglia(tondo('cac2',.032,.032,.15,8),v,.11,.18,0),maglia(geo('cac3',()=>new T.BoxGeometry(.11,.05,.05)),v,.065,.18,0));metti(c,SU_,.36)}
 else if(t==='gold'){const[x0,z0]=a(SX,.5);G.add(monte(x0,z0,.28,.4,.6));const m=liscio('#ffd23a',{metalness:.4,roughness:.3});[[285,.36],[300,.5],[312,.4],[296,.62],[316,.58],[272,.5]].forEach(([d,q])=>{const[x,z]=a(d,q);G.add(maglia(geo('pep',()=>new T.OctahedronGeometry(.1)),m,x,.08,z))})}
 else if(t==='fog')for(let j=0;j<6;j++){const[x,z]=a(j*72,j?.44:0),c=maglia(bolla(),mat('#f4f8fc'),x,.14,z);c.scale.set(.34,.16,.3);G.add(c);mulini.push({o:c,tipo:'nube',f:j+i,y:.14})}}
/* ---------- luci delle finestre: si accendono quando cala il sole ---------- */
function alonetex(){if(MAT.alone_)return MAT.alone_;const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,2,32,32,31);q.addColorStop(0,'rgba(255,230,150,1)');q.addColorStop(.35,'rgba(255,170,60,.55)');q.addColorStop(1,'rgba(255,140,30,0)');g.fillStyle=q;g.fillRect(0,0,64,64);return MAT.alone_=new T.CanvasTexture(c)}
function lume(x,y,z,d,G,sempre){const sp=new T.Sprite(new T.SpriteMaterial({map:alonetex(),transparent:true,depthWrite:false,blending:T.AdditiveBlending}));sp.position.set(x,y,z);sp.scale.set(d,d,1);G.add(sp);lumi.push({o:sp,d,sempre,pezzo:G===pezzi,f:x*7+z*3})}
/* ---------- mare animato con schiuma attorno alle terre ---------- */
function faiMare(terre){const n=Math.max(1,terre.length),u={t:{value:0},n:{value:0},c:{value:terre.map(h=>new T.Vector2(h.x,h.y))}};
 const m=new T.ShaderMaterial({uniforms:u,vertexShader:'varying vec2 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`uniform float t;uniform float n;uniform vec2 c[${n}];varying vec2 p;
float hx(vec2 q){q=abs(q);return max(q.x,q.x*.5+q.y*.8660254);}
float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
float no(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){float d=9.;for(int k=0;k<${n};k++)d=min(d,hx(p-c[k])-.866);
 float onda=no(p*1.7+vec2(t*.22,t*.13))*.6+no(p*4.3-vec2(t*.31,-t*.19))*.4;
 float e=d+(no(p*1.6)-.5)*.16;
 vec3 col=mix(vec3(.55,.84,.83),vec3(.36,.68,.83),smoothstep(.45,1.1,e+(onda-.5)*.25));col=mix(col,vec3(.27,.54,.75),smoothstep(1.,4.,e));col+=(no(p*.45+vec2(t*.03,0.))-.5)*.05;
 float eco=fract(t*.16+no(p)*.3);col=mix(col,vec3(.93,.98,.98),(1.-smoothstep(.0,.03,abs(e-.32-eco*.3)))*.32*(1.-eco));
 col=mix(col,vec3(.97,.99,.97),1.-smoothstep(.21,.26,e+sin(t*1.5+no(p*2.)*6.)*.02));
 col=mix(col,vec3(.95,.86,.64),1.-smoothstep(.185,.2,e));
 gl_FragColor=vec4(col*mix(vec3(1.),vec3(.58,.64,.86),n),1.);}`});
 const o=new T.Mesh(new T.PlaneGeometry(80,80),m);o.rotation.x=-Math.PI/2;o.position.y=-.2;return o}
function svuota(g){while(g.children.length){const o=g.children[0];if(o.userData.fuso)o.geometry.dispose();g.remove(o)}}
function fondi(radice){radice.updateMatrixWorld(true);const gruppi=new Map(),via=[];
 const visita=o=>{if(o.userData.vivo||o.isInstancedMesh||o.isSprite||o.isSkinnedMesh)return;if(o.isMesh&&o.material&&!Array.isArray(o.material)&&!o.material.isShaderMaterial){const k=o.material.uuid+(o.castShadow?'c':'')+(o.receiveShadow?'r':'');let g=gruppi.get(k);if(!g)gruppi.set(k,g={m:o.material,c:o.castShadow,r:o.receiveShadow,l:[]});g.l.push(o);via.push(o)}o.children.forEach(visita)};
 radice.children.forEach(visita);
 gruppi.forEach(g=>{const parti=g.l.map(o=>{const q=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();q.applyMatrix4(o.matrixWorld);return q}),n=parti.reduce((a,q)=>a+q.attributes.position.count,0),
  pos=new Float32Array(n*3),nor=new Float32Array(n*3),uv=new Float32Array(n*2),p=new T.Vector2();let i=0;
  parti.forEach(q=>{const a=q.attributes;for(let v=0;v<a.position.count;v++,i++){pos.set([a.position.getX(v),a.position.getY(v),a.position.getZ(v)],i*3);if(a.normal)nor.set([a.normal.getX(v),a.normal.getY(v),a.normal.getZ(v)],i*3);if(a.uv)uv.set([a.uv.getX(v),a.uv.getY(v)],i*2)}q.dispose()});
  const geo_=new T.BufferGeometry();geo_.setAttribute('position',new T.BufferAttribute(pos,3));geo_.setAttribute('normal',new T.BufferAttribute(nor,3));geo_.setAttribute('uv',new T.BufferAttribute(uv,2));
  const u=new T.Mesh(geo_,g.m);u.castShadow=g.c;u.receiveShadow=g.r;u.userData.fuso=1;radice.add(u)});
 via.forEach(o=>{if(!o.children.length&&o.parent)o.parent.remove(o);else if(o.isMesh)o.visible=false})}
function costruisci(s){svuota(terra);pecore=[];mulini=[];lumi=[];conMulino=s.hexes.findIndex(x=>x.t==='grain'&&!x.fog);const terre=Gm.HX.filter((h,i)=>s.hexes[i].t!=='sea'||s.hexes[i].fog);
 mare=faiMare(terre);terra.add(mare);
  const crema=mat('#fbeccb'),top=geo('cima',()=>{const g=new T.CircleGeometry(.915,6,Math.PI/6);g.rotateX(-Math.PI/2);return g});
 Gm.HX.forEach((h,i)=>{const x=s.hexes[i];if(x.t==='sea'&&!x.fog)return;const t=x.fog?'fog':x.t;
  terra.add(esagono(h,-.01,1.012,.11,crema));
  terra.add(maglia(top,suolo(t),h.x,.038,h.y,false));
  arreda(t,h,i,terra)});
 /* moli: due assi sottili dagli incroci al cartello del porto */
 const legno=mat(vero('#c79a62'));
 (s.ports||[]).forEach(pt=>{const E=Gm.E[pt.e],[px,py]=cPorto(s,Gm,pt),tx=px/S,tz=py/S;
  [Gm.V[E.a],Gm.V[E.b]].forEach(v=>{const dx=tx-v.x,dz=tz-v.y,l=Math.hypot(dx,dz),m=maglia(new T.BoxGeometry(l*.8,.04,.085),legno,v.x+dx*.45,-.09,v.y+dz*.45);m.rotation.y=-Math.atan2(dz,dx);terra.add(m)})});
 balena=new T.Group();const corpo=maglia(palla(),mat('#2d5f86'),0,0,0);corpo.scale.set(.42,.16,.2);balena.add(corpo);[-1,1].forEach(q=>{const c=maglia(geo('coda',()=>new T.BoxGeometry(.16,.02,.07)),mat('#2d5f86'),-.47,.04,q*.07);c.rotation.y=q*.6;balena.add(c)});balena.visible=false;terra.add(balena);
 pecore.forEach(p=>p.g.userData.vivo=1);mulini.forEach(m=>m.o.userData.vivo=1);balena.userData.vivo=1;mare.userData.vivo=1;fondi(terra);
 ladro.pos=null}
/* nave: scafo del colore di chi la possiede, vela bianca sempre rivolta a chi guarda */
function navetta(col,ry){const g=new T.Group(),scafo=maglia(geo('scafo',()=>new T.CylinderGeometry(.2,.12,.13,10)),mat(vero(col),{roughness:.6}),0,.05,0),orlo=maglia(geo('orlo',()=>new T.CylinderGeometry(.15,.15,.02,10)),mat(vero('#6b4524')),0,.112,0);scafo.scale.set(1.5,1,.8);orlo.scale.set(1.45,1,.75);
 const vela=maglia(geo('vela',()=>{const s=new T.Shape();s.moveTo(-.02,0);s.lineTo(-.02,.42);s.quadraticCurveTo(.3,.2,.26,0);s.closePath();return new T.ShapeGeometry(s)}),mat('#fffaf0',{side:T.DoubleSide}),0,.14,0),fiocco=maglia(geo('fiocco',()=>{const s=new T.Shape();s.moveTo(-.06,.02);s.lineTo(-.06,.34);s.lineTo(-.22,.02);s.closePath();return new T.ShapeGeometry(s)}),mat(vero(col),{side:T.DoubleSide}),0,.14,0),v=new T.Group();
 v.add(vela,fiocco,maglia(geo('albero',()=>new T.CylinderGeometry(.014,.014,.46,5)),mat(vero('#4a2f18')),-.035,.36,0));v.rotation.set(-.35,-ry,0,'YXZ');g.add(scafo,orlo,v);g.rotation.y=ry;return g}
/* ---------- pezzi dei giocatori: strade, case, città, navi ---------- */
/* strade e case si fondono una volta per colore e poi si copiano: poche chiamate di disegno, nessuna geometria nuova a ogni mossa */
const STAMPI={},stampo=(k_,f)=>{if(!STAMPI[k_]){const g=new T.Group();f(g);fondi(g);STAMPI[k_]=g}return STAMPI[k_].clone()};
function strada(a,b,p){const dx=b.x-a.x,dz=b.y-a.y,l=Math.round(Math.hypot(dx,dz)*100)/100,g=stampo('strada'+p+':'+l,g=>{
 const barra=(len,alto,largo,m,y)=>{g.add(maglia(new T.BoxGeometry(len,alto,largo),m,0,y,0));[-1,1].forEach(q=>{const c=maglia(new T.CylinderGeometry(largo/2,largo/2,alto,14),m,q*len/2,y,0);g.add(c)})};
 barra(l*.56,.06,.185,mat(vero(colore(p),.42)),.06);barra(l*.56,.06,.125,mat(vero(colore(p)),{roughness:.6}),.1)});
 g.position.set((a.x+b.x)/2,0,(a.y+b.y)/2);g.rotation.y=-Math.atan2(dz,dx);return g}
function bandiera(col,x,z,h){const g=new T.Group(),geo_=new T.PlaneGeometry(.3,.18,6,1);geo_.translate(.15,0,0);const d=maglia(geo_,mat(col,{side:T.DoubleSide}),0,h-.1,0);
 g.add(maglia(new T.CylinderGeometry(.014,.014,h,5),mat('#4a2f18'),0,h/2,0),d,maglia(geo('pomo',()=>new T.SphereGeometry(.03,8,6)),mat('#e8c14f'),0,h,0));g.position.set(x,0,z);mulini.push({o:d,tipo:'telo',f:x+z});return g}
/* casa: la sagoma del pezzo di legno (frontone verso chi guarda), muri chiari e tetto grande del colore di chi la possiede. Tutte guardano dalla stessa parte: si contano a colpo d'occhio */
function casetta(g,x,z,l,al,p,col){const muro=mat(vero('#fff1d6')),tetto=mat(vero(col),{roughness:.6}),scuro=mat(vero('#5a3a22')),tri=geo('timpano',()=>{const s=new T.Shape();s.moveTo(-.5,0);s.lineTo(.5,0);s.lineTo(0,.5);s.closePath();const q=new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false});q.translate(0,0,-.5);return q});
 const m=maglia(geo('muro',()=>new T.BoxGeometry(1,1,1)),muro,x,al/2,z),t=maglia(tri,muro,x,al,z);m.scale.set(l,al,p);t.scale.set(l,l*.95,p);g.add(m,t);
 [-1,1].forEach(q=>{const f=maglia(geo('falda',()=>new T.BoxGeometry(1,1,1)),tetto,x+q*l*.29,al+l*.235,z);f.scale.set(l*.88,.045,p*1.22);f.rotation.z=-q*.76;g.add(f)});
 const po=maglia(geo('porta',()=>new T.BoxGeometry(1,1,.02)),scuro,x,al*.36,z+p/2);po.scale.set(l*.26,al*.72,1);g.add(po)}
function paese(b,v){const c=colore(b.p),citta=b.k>1,base=citta?.4:.3,g=stampo('paese'+b.k+c,g=>{
 g.add(maglia(geo('zoccolo'+b.k,()=>new T.CylinderGeometry(base,base+.03,.05,22)),mat(vero('#efdcb4')),0,.025,0));
 if(!citta)casetta(g,0,-.02,.36,.2,.34,c);
 else{casetta(g,.17,.07,.34,.2,.34,c);const q=mat(vero(c),{roughness:.6});g.add(maglia(geo('mastio',()=>new T.BoxGeometry(.23,.62,.23)),mat(vero('#fff1d6')),-.23,.31,-.08),maglia(geo('cuspide',()=>{const k_=new T.ConeGeometry(.22,.3,4);k_.rotateY(Math.PI/4);k_.translate(0,.15,0);return k_}),q,-.23,.62,-.08),
  maglia(geo('fine',()=>new T.BoxGeometry(.08,.1,.02)),mat(vero('#5a3a22')),-.23,.42,.04))}});
 if(citta)g.add(bandiera(vero(c),-.23,-.08,1.12));
 g.scale.setScalar(1.12);g.position.set(Gm.V[v].x,0,Gm.V[v].y);return g}
function faiPezzi(s,nuovi){svuota(pezzi);lumi=lumi.filter(l=>!l.pezzo);mulini=mulini.filter(m=>m.tipo!=='telo');const ora=new Set();
 const metti=(key,o,f)=>{ora.add(key);pezzi.add(o);if(nuovi&&!prima.has(key))f&&f(o)};
 for(const e in s.roads){const E=Gm.E[e];metti('r'+e,strada(Gm.V[E.a],Gm.V[E.b],s.roads[e]),o=>{o.scale.x=.01;anima(.7,q=>o.scale.x=Math.max(.01,q));polvere(o.position.x,o.position.z,8)})}
 for(const e in s.ships||{}){const E=Gm.E[e],a=Gm.V[E.a],b=Gm.V[E.b],o=navetta(colore(s.ships[e]),(q=>q>1.6?q-Math.PI:q<-1.6?q+Math.PI:q)(-Math.atan2(b.y-a.y,b.x-a.x)));o.scale.setScalar(1.15);o.position.set((a.x+b.x)/2,-.17,(a.y+b.y)/2);mulini.push({o,tipo:'barca',f:+e,y:-.17});metti('s'+e,o)}
 for(const v in s.bld){const b=s.bld[v];metti('b'+v+':'+b.k,paese(b,+v),o=>cantiere(o,+v,b.p));const V=Gm.V[v];lume(V.x+.08,.14,V.y+.2,.36,pezzi)}
 prima=ora}
function ponteggio(){const g=new T.Group(),m=mat('#a9763f'),pa=tondo('palo',.018,.018,.6,6),as=geo('tavola',()=>new T.BoxGeometry(.62,.025,.09));[[-.28,-.2],[.28,-.2],[-.28,.22],[.28,.22]].forEach(([x,z])=>g.add(maglia(pa,m,x,0,z)));[.24,.46].forEach(y=>g.add(maglia(as,m,0,y,.22)));return g}
/* cantiere: impalcatura, martellate e polvere, poi la casa sale con un rimbalzo */
function cantiere(o,v,p){const x=o.position.x,z=o.position.z;o.scale.setScalar(.001);const imp=ponteggio(),muratore=uomo(p,colore(p));
 muratore.g.position.set(x+.42,0,z+.2);muratore.g.rotation.y=Math.atan2(-.42,-.2);moto(muratore,'1H_Melee_Attack_Chop');imp.position.set(x,0,z);vivi.add(imp,muratore.g);let colpo=0;
 anima(2.4,(q,dt)=>{muratore.mx.update(dt);imp.scale.y=Math.max(.01,Math.min(1,q*3));if((colpo+=dt)>.42){colpo=0;polvere(x,z,5);Snd.play('place')}
  if(q>.5){const u=(q-.5)*2,e=1+2.7*Math.pow(u-1,3)+1.7*Math.pow(u-1,2);o.scale.setScalar(Math.max(.001,e*1.12))}},()=>{o.scale.setScalar(1.12);vivi.remove(imp,muratore.g);polvere(x,z,14);scintille(x,.6,z,colore(p))})}
/* ---------- effetti ---------- */
function anima(dur,passo,fine){fx.push({t:0,dur,passo,fine})}
function polvere(x,z,n){for(let i=0;i<n;i++){const m=new T.Mesh(geo('polv',()=>new T.IcosahedronGeometry(.07,0)),new T.MeshBasicMaterial({color:'#e8dcc0',transparent:true,depthWrite:false})),a=Math.random()*6.3,v=.25+Math.random()*.4;m.position.set(x,.05,z);vivi.add(m);
 anima(.55+Math.random()*.3,q=>{m.position.set(x+Math.cos(a)*v*q,.05+q*.35,z+Math.sin(a)*v*q);m.scale.setScalar(.5+q*1.6);m.material.opacity=1-q},()=>{vivi.remove(m);m.material.dispose()})}}
function scintille(x,y,z,col){for(let i=0;i<16;i++){const m=new T.Mesh(geo('sci',()=>new T.OctahedronGeometry(.04)),new T.MeshBasicMaterial({color:i%3?col:'#ffe58a'})),a=i*.4,v=.3+Math.random()*.4,su=1.2+Math.random();m.position.set(x,y,z);vivi.add(m);
 anima(.9,q=>{m.position.set(x+Math.cos(a)*v*q,y+su*q-1.6*q*q,z+Math.sin(a)*v*q);m.rotation.y=q*9;m.scale.setScalar(1-q*.6)},()=>{vivi.remove(m);m.material.dispose()})}}
/* risorsa che salta fuori dal terreno che ha reso */
function frutto(h,t){const col={wood:'#8a5a2e',brick:'#d4612f',wool:'#fbf7ee',grain:'#f5c542',ore:'#9aa1b8',gold:'#ffd23a'}[t];if(!col)return;
 for(let i=0;i<3;i++){const g=t==='wood'?geo('fw',()=>new T.CylinderGeometry(.05,.05,.2,7)):t==='wool'?geo('fl',()=>new T.IcosahedronGeometry(.09,1)):geo('fo',()=>new T.BoxGeometry(.12,.09,.1)),m=maglia(g,mat(col),h.x,0,h.y),a=i*2.09;vivi.add(m);
  anima(1.2,q=>{const u=Math.max(0,q*1.3-i*.06);m.position.set(h.x+Math.cos(a)*.42*Math.min(1,u),.15+Math.sin(Math.min(1,u)*Math.PI)*1.1,h.y+Math.sin(a)*.42*Math.min(1,u));m.rotation.set(u*7,u*5,u*3);m.scale.setScalar(q>.85?Math.max(.01,(1-q)/.15):1)},()=>vivi.remove(m))}}
/* ---------- dadi ---------- */
const FACCE=[2,5,1,6,3,4];   /* +x -x +y -y +z -z */
const SU={1:[0,0],6:[Math.PI,0],2:[0,Math.PI/2],5:[0,-Math.PI/2],3:[-Math.PI/2,0],4:[Math.PI/2,0]};
function faccia(n,col){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.fillStyle=col;g.fillRect(0,0,64,64);g.fillStyle='#fff8e6';
 const P={1:[[32,32]],2:[[18,18],[46,46]],3:[[16,16],[32,32],[48,48]],4:[[18,18],[46,18],[18,46],[46,46]],5:[[16,16],[48,16],[32,32],[16,48],[48,48]],6:[[18,15],[46,15],[18,32],[46,32],[18,49],[46,49]]}[n];
 P.forEach(([x,y])=>{g.beginPath();g.arc(x,y,6.2,0,7);g.fill()});const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return t}
function lancia(d){if(!dadi){dadi=['#c8382c','#2f6fc4'].map(col=>{const m=new T.Mesh(new T.BoxGeometry(.5,.5,.5),FACCE.map(n=>new T.MeshStandardMaterial({map:faccia(n,col),roughness:.35})));m.castShadow=true;vivi.add(m);return m})}
 const c=cam.userData.c||{x:0,z:0},h=cam.userData.h||4,w=cam.userData.w||6;
 dadi.forEach((m,i)=>{const fine=SU[d[i]],x1=c.x-w/2+.6+i*.68,z1=c.z-h/2+.85,x0=x1+2.4,y0=2.4;m.visible=true;
  anima(1.1,q=>{const e=1-Math.pow(1-q,2.4),salto=Math.abs(Math.sin(q*Math.PI*2.5))*(1-q)*1.1;m.position.set(x0+(x1-x0)*e,.26+y0*(1-Math.min(1,q*2.2))+salto,z1-1*(1-e));
   const giri=(1-e)*(i?11:-13);m.rotation.set(fine[0]+giri,giri*.6,fine[1]+giri*.8);m.scale.setScalar(1)},()=>anima(.5,()=>{},()=>anima(.25,q=>m.scale.setScalar(Math.max(.01,1-q)),()=>m.visible=false)))});Snd.play('place')}
/* ---------- coloni: ogni paese ha i suoi (due in città), che stanno in casa; quando un terreno vicino rende escono, lavorano e riportano il raccolto ---------- */
function lavori(s,v){return Gm.V[v].h.filter(i=>{const x=s.hexes[i];return x.t!=='sea'&&x.t!=='desert'&&!x.fog})}
function faiColoni(s){const vivo=new Set();
 for(const v in s.bld){const b=s.bld[v],hs=lavori(s,+v);if(!hs.length)continue;for(let j=0;j<b.k;j++){const key=v+':'+j;vivo.add(key);let c=coloni.get(key);
  if(c&&c.p!==b.p){vivi.remove(c.u.g);c=null}
  if(!c){const u=uomo(b.p,colore(b.p)),sacco=carico(colore(b.p));u.g.add(sacco);u.g.visible=false;vivi.add(u.g);c={u,sacco,p:b.p,v:+v,j,fase:'casa',coda:[],t:0,x:0,z:0};coloni.set(key,c)}
  c.hs=hs}}
 coloni.forEach((c,key)=>{if(!vivo.has(key)){vivi.remove(c.u.g);coloni.delete(key)}})}
function vai(c,x,z,poi){c.fase='cammina';c.tx=x;c.tz=z;c.poi=poi;moto(c.u,'Walking_A');c.u.az.Walking_A&&(c.u.az.Walking_A.timeScale=1.4)}
const soglia=c=>[Gm.V[c.v].x+(c.j?-.2:.2),Gm.V[c.v].y+.32];
/* manda un colono a lavorare sull'esagono i: esce, lavora, torna con il sacco e rientra */
function manda(c,i){if(c.fase!=='casa'){if(c.coda.length<2)c.coda.push(i);return}const u=c.u,h=Gm.HX[i],V=Gm.V[c.v],t=S0.hexes[i].t,[x,z]=punto(h,Math.atan2(V.y-h.y,V.x-h.x)+(c.j?-.45:.3),.52);[c.x,c.z]=soglia(c);u.g.position.set(c.x,0,c.z);u.g.visible=true;c.sacco.visible=false;
 vai(c,x,z,()=>{c.fase='lavora';c.t=1.7;u.g.rotation.y=Math.atan2(h.x-c.x,h.y-c.z);moto(u,t==='grain'||t==='wool'?'PickUp':'1H_Melee_Attack_Chop')})}
function passoColono(c,dt){if(c.fase==='casa'){if(c.coda.length)manda(c,c.coda.shift());return}
 const u=c.u;u.mx.update(dt);c.t-=dt;
 if(c.fase==='cammina'){const dx=c.tx-c.x,dz=c.tz-c.z,d=Math.hypot(dx,dz),p=.7*dt;if(d<=p){c.x=c.tx;c.z=c.tz;c.poi()}else{c.x+=dx/d*p;c.z+=dz/d*p;u.g.rotation.y=Math.atan2(dx,dz)}u.g.position.set(c.x,0,c.z);return}
 if(c.t>0)return;
 if(c.fase==='lavora'){c.sacco.visible=true;vai(c,...soglia(c),()=>{c.fase='casa';c.sacco.visible=false;u.g.visible=false})}
 else if(c.fase==='festa'){c.fase='casa';u.g.visible=false}}
function esulta(c,t){c.fase='festa';c.coda=[];c.t=t||1.6;[c.x,c.z]=soglia(c);c.u.g.position.set(c.x,0,c.z);c.u.g.rotation.y=0;c.sacco.visible=false;c.u.g.visible=true;moto(c.u,'Cheer')}
/* ---------- brigante ---------- */
function faiLadro(s){const h=Gm.HX[s.robber];ombra.visible=ladro.g.visible=!!h&&!s.robOff;if(!ombra.visible)return;ombra.position.x=h.x;ombra.position.z=h.y;const x=h.x-.52,z=h.y+.2;
 if(!ladro.pos){ladro.pos=[x,z];ladro.g.position.set(x,0,z);moto(ladro,'Idle')}
 else if(Math.hypot(ladro.pos[0]-x,ladro.pos[1]-z)>.05){const[a,b]=ladro.pos;ladro.pos=[x,z];moto(ladro,'Walking_A');ladro.g.rotation.y=Math.atan2(x-a,z-b);
  anima(1.4,q=>ladro.g.position.set(a+(x-a)*q,Math.sin(q*Math.PI)*.25,b+(z-b)*q),()=>{moto(ladro,'Cheer');ladro.g.rotation.y=0;polvere(x,z,10);anima(1.6,()=>{},()=>moto(ladro,'Idle'))})}}
/* ---------- stato → scena ---------- */
function aggiorna(s){S0=s;Gm=Object.assign({},CATAN,CATAN.geo(s));
 const gk=(s.gid||'')+':'+s.hexes.map(h=>h.t[0]+h.num+(h.fog?'f':'')).join(''),nk=gk+':'+s.evn,rifatta=gk!==chiave;
 if(rifatta){chiave=gk;costruisci(s);prima=new Set();coloni.forEach(c=>vivi.remove(c.u.g));coloni.clear()}
 if(nk===stato&&!rifatta)return;stato=nk;
 if(dadi&&(!s.dice||rifatta))dadi.forEach(m=>m.visible=false);
 faiPezzi(s,!rifatta);faiColoni(s);faiLadro(s);annunci(s,rifatta);
 const tiro=!rifatta&&(s.ev||[]).find(e=>e.t==='roll');
 if(tiro){const n=tiro.d[0]+tiro.d[1];lancia(tiro.d);if(n===7){tempesta=1.5;setTimeout(()=>avviso('Il brigante!','Esce il 7: chi ha più di 7 carte ne scarta la metà, poi il brigante cambia casa.'),1150)}anima(1.15,()=>{},()=>{s.hexes.forEach((x,i)=>{if(x.num!==n||x.fog||(i===s.robber&&!s.robOff))return;frutto(Gm.HX[i],x.t);coloni.forEach(c=>{if(Gm.V[c.v].h.includes(i))manda(c,i)})})})}
 if(!rifatta&&s.over)coloni.forEach(c=>{if(c.p===s.over.win)esulta(c,60)})}
/* ---------- ciclo ---------- */
/* un giorno sull'isola dura quattro minuti: mattino, tramonto, notte (con le finestre accese), alba */
const ORE=[[0,'#ffffff','#b9a98a',.72,'#fff0d2',.62,-5,9,3,0],[.42,'#ffffff','#b9a98a',.72,'#fff0d2',.62,-2,10,4,0],[.58,'#ffd9b8','#6a4a48',.55,'#ff9a48',1.05,6,4.5,3,.45],[.7,'#aebdf0','#4c4a6e',.62,'#b4c8ff',.46,3,8,2,1],[.88,'#aebdf0','#4c4a6e',.62,'#b4c8ff',.46,-3,8,2,1],[1,'#ffffff','#b9a98a',.72,'#fff0d2',.62,-5,9,3,0]];
let ca,cb;const mix=(o,a,b,q)=>{if(!ca){ca=new T.Color();cb=new T.Color()}return o.copy(ca.set(a)).lerp(cb.set(b),q)};
function luce(dt){const ora=oraFissa!=null?oraFissa:(tempo/240+.12)%1;let i=0;while(i<ORE.length-2&&ORE[i+1][0]<ora)i++;const a=ORE[i],b=ORE[i+1],q=Math.max(0,Math.min(1,(ora-a[0])/(b[0]-a[0]))),n=(j)=>a[j]+(b[j]-a[j])*q;
 mix(cielo.color,a[1],b[1],q);mix(cielo.groundColor,a[2],b[2],q);mix(sole.color,a[4],b[4],q);const buio=Math.min(1,tempesta),notte=Math.max(n(9),buio*.8);
 fulmine=Math.max(0,fulmine-dt*4);cielo.intensity=n(3)*(1-buio*.35)+fulmine*1.6;sole.intensity=n(5)*(1-buio*.7);sole.position.set(n(6),n(7),n(8));
 if(mare)mare.material.uniforms.n.value=notte;
 lumi.forEach(l=>{const k_=l.sempre?.55+notte*.45:notte;l.o.material.opacity=k_*(.85+.15*Math.sin(tempo*7+l.f));l.o.scale.setScalar(l.d*(.8+.2*k_));l.o.visible=k_>.03})}
function vita(dt){const t=tempo;
 if(balena){const c=(t+20)%95,q=c/4;balena.visible=c<4;if(c<4){const a=Math.floor((t+20)/95)*2.4+.6;balena.position.set(centro[0]+Math.cos(a)*5.4+q*.8,-.36+Math.sin(q*Math.PI)*.3,centro[1]+Math.sin(a)*3.6);balena.rotation.z=(.5-q)*.7;
   if(q>.4&&Math.random()<.5){const m=new T.Mesh(palla(),new T.MeshBasicMaterial({color:'#fff',transparent:true,depthWrite:false}));vivi.add(m);const x=balena.position.x+.2,z=balena.position.z,dx=(Math.random()-.5)*.3;anima(.7,u=>{m.position.set(x+dx*u,.05+u*.9-u*u*.6,z);m.scale.setScalar(.035);m.material.opacity=1-u},()=>{vivi.remove(m);m.material.dispose()})}}}
 if(tempesta>0){tempesta-=dt*.3;if(Math.random()<dt*1.4){fulmine=1}
  if(!pioggia){const p=[];for(let i=0;i<420;i++){const x=(Math.random()-.5)*11,y=Math.random()*3,z=(Math.random()-.5)*9;p.push(x,y,z,x-.05,y-.22,z)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));pioggia=new T.LineSegments(g,new T.LineBasicMaterial({color:'#cfe4ff',transparent:true,opacity:.6}));scn.add(pioggia)}
  pioggia.position.set(centro[0],2.6-((t*4.5)%3),centro[1]);pioggia.visible=true;pioggia.material.opacity=.65*Math.min(1,tempesta*2)}
 else if(pioggia)pioggia.visible=false}
function mondo(dt){tempo+=dt;const t=tempo;luce(dt);vita(dt);if(mare)mare.material.uniforms.t.value=t;
 mulini.forEach(m=>{const o=m.o;if(m.tipo==='pale')o.rotation.z=t*1.1+m.f;else if(m.tipo==='campo')o.rotation.z=Math.sin(t*1.7+m.f)*.012;else if(m.tipo==='barca'){o.position.y=m.y+Math.sin(t*1.6+m.f)*.018;o.rotation.z=Math.sin(t*1.2+m.f)*.07}
  else if(m.tipo==='nube')o.position.y=m.y+Math.sin(t+m.f)*.05;
  else if(m.tipo==='telo'){const p=o.geometry.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setZ(i,Math.sin(x*18-t*6+m.f)*.05*(x/.3))}p.needsUpdate=true}});
 pecore.forEach(p=>{p.t-=dt;const dx=p.tx-p.x,dz=p.tz-p.z,d=Math.hypot(dx,dz);if(d>.02){p.x+=dx/d*.12*dt;p.z+=dz/d*.12*dt;p.g.rotation.y=Math.atan2(-dz,dx);p.g.position.set(p.x,Math.abs(Math.sin(t*9+p.f))*.025,p.z);p.testa.rotation.z=0}
  else{p.g.position.y=0;p.testa.rotation.z=-.7*Math.max(0,Math.sin(t*1.1+p.f));if(p.t<0){const[x,z]=punto(p.h,(p.c-12+Math.random()*24)*Math.PI/180,.38+Math.random()*.16);p.tx=x;p.tz=z;p.t=5+Math.random()*9}}});
 passeggio-=dt;if(passeggio<0){passeggio=GIRO+Math.random()*6;const l=[...coloni.values()];if(l.length&&l.every(c=>c.fase==='casa')){const c=l[Math.floor(Math.random()*l.length)];manda(c,c.hs[Math.floor(Math.random()*c.hs.length)])}}
 coloni.forEach(c=>passoColono(c,dt));if(ladro.g.visible)ladro.mx.update(dt);
 for(let i=fx.length-1;i>=0;i--){const a=fx[i];a.t+=dt;const q=Math.min(1,a.t/a.dur);a.passo(q,dt);if(q>=1){fx.splice(i,1);a.fine&&a.fine()}}}
/* la camera segue la plancia SVG: il piano dei terreni proiettato qui coincide con le coordinate di prj, anche con lo zoom */
function inquadra(){const g=cv.parentNode&&cv.parentNode.querySelector('.cboard .c3m');if(!g)return false;const m=g.getScreenCTM(),r=cv.getBoundingClientRect();if(!m||!m.a||r.width<2||r.height<2)return false;
 const w=Math.round(r.width),h=Math.round(r.height);if(cv.w!==w||cv.h!==h){cv.w=w;cv.h=h;ren.setSize(w,h,false)}
 const x0=(r.left-m.e)/m.a/S-centro[0],x1=(r.right-m.e)/m.a/S-centro[0],y0=(r.top-m.f)/m.d/S-centro[1],y1=(r.bottom-m.f)/m.d/S-centro[1],n=1,q=n/C3D0;
 cam.position.set(centro[0],C3D0*K3D,centro[1]+C3D0*C3Q);cam.lookAt(centro[0],0,centro[1]);cam.projectionMatrix.makePerspective(x0*q,x1*q,-y0*q,-y1*q,n,80);cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
 cam.userData={c:{x:centro[0]+(x0+x1)/2,z:centro[1]+(y0+y1)/2/K3D},h:(y1-y0)/K3D,w:x1-x0};return true}
/* punto del mondo (x, z) → punto della plancia disegnata: è la stessa prospettiva della camera */
function prj(x,z){const dx=x-centro[0],dz=z-centro[1],p=C3D0/(C3D0-dz*C3Q);return[centro[0]+dx*p,centro[1]+dz*K3D*p]}
function proietta(C){const x=C.V.map(v=>v.x),y=C.V.map(v=>v.y);centro=[(Math.min(...x)+Math.max(...x))/2,(Math.min(...y)+Math.max(...y))/2];
 const f=o=>{const[a,b]=prj(o.x,o.y);return Object.assign({},o,{x:a,y:b})};return Object.assign({},C,{V:C.V.map(f),HX:C.HX.map(f)})}
function disegna(){if(cv&&cv.isConnected&&inquadra())ren.render(scn,cam)}
function giro(ms){raf=requestAnimationFrame(giro);if(!auto||!cv.isConnected||document.hidden)return;const dt=Math.min(.1,(ms-ultimo)/1000);if(dt<1/34)return;ultimo=ms;mondo(dt);disegna()}
/* chiamata dopo ogni ridisegno della pagina: rimette la tela sotto la plancia e allinea la scena allo stato */
/* ---------- ritratti: il mezzo busto del personaggio di ogni giocatore, scattato una volta ---------- */
function ritratto(p){const key=p+':'+colore(p);if(volti[key])return volti[key];
 const W=160,rt=new T.WebGLRenderTarget(W,W),sc=new T.Scene(),c=new T.PerspectiveCamera(26,1,.1,20),u=uomo(p,colore(p));rt.texture.encoding=T.sRGBEncoding;
 sc.add(new T.HemisphereLight('#ffffff','#9a8266',.85));const l=new T.DirectionalLight('#fff0d2',.75);l.position.set(2,3,4);sc.add(l);u.g.scale.setScalar(1);u.g.rotation.y=-.32;u.mx.update(.4);sc.add(u.g);
 const box=new T.Box3().setFromObject(u.g),h=Math.min(2.6,box.max.y);c.position.set(0,h*.78,3.5);c.lookAt(0,h*.69,0);
 ren.setRenderTarget(rt);ren.setClearColor('#f6e6c2',1);ren.clear();ren.render(sc,c);const px=new Uint8Array(W*W*4);ren.readRenderTargetPixels(rt,0,0,W,W,px);ren.setRenderTarget(null);ren.setClearColor('#000000',0);rt.dispose();
 const cn=document.createElement('canvas');cn.width=cn.height=W;const g=cn.getContext('2d'),im=g.createImageData(W,W);for(let y=0;y<W;y++)im.data.set(px.subarray((W-1-y)*W*4,(W-y)*W*4),y*W*4);g.putImageData(im,0,0);return volti[key]=cn.toDataURL()}
function volti_(){document.querySelectorAll('.ctv-pl li .ctv-dot').forEach((d,i)=>{d.style.backgroundImage=`url(${ritratto(i)})`;d.classList.add('cvolto')});
 document.querySelectorAll('.g-catan .h2-av[id^="av"]').forEach(a=>{const i=+a.id.slice(2);if(!a.querySelector('svg')){a.style.backgroundImage=`url(${ritratto(i)})`;a.classList.add('cvolto')}})}
/* ---------- avvisi a pergamena: il brigante, la strada più lunga, l'esercito, la vittoria ---------- */
let avvisoT=0,primi=null;
function avviso(titolo,testo,p){document.querySelectorAll('.cavv').forEach(a=>a.remove());const d=document.createElement('div');d.className='cavv';d.setAttribute('role','status');d.style.setProperty('--pc',p==null?'#b23a2c':colore(p));
 d.innerHTML=`<div class="cavv-c">${p==null?'':`<img alt="" src="${ritratto(p)}">`}<h3>${titolo}</h3><p>${testo}</p></div>`;document.body.appendChild(d);clearTimeout(avvisoT);avvisoT=setTimeout(()=>d.remove(),3200)}
function annunci(s,nuova){const ora={l:s.longest?s.longest.p:-1,a:s.army?s.army.p:-1,o:!!s.over},nome=i=>esc(s.names[i]);
 if(!nuova&&primi){if(ora.o&&!primi.o&&s.over.win>=0)avviso('Vittoria!',nome(s.over.win)+' comanda l’isola.',s.over.win);
  else if(ora.l>=0&&ora.l!==primi.l)avviso('La strada più lunga',nome(ora.l)+' ha la strada più lunga: +2 punti.',ora.l);
  else if(ora.a>=0&&ora.a!==primi.a)avviso('L’esercito più grande',nome(ora.a)+' ha l’esercito più grande: +2 punti.',ora.a)}primi=ora}
function dopo(){const w=ui.screen==='game'&&G&&G.g==='catan'&&document.querySelector('.cwrap');if(!w)return;if(!pronto){if(!fallito)carica();return}
 if(cv.parentNode!==w)w.insertBefore(cv,w.firstChild);try{aggiorna(G);volti_();disegna()}catch(e){fallito=true;pronto=false;cv.remove();cancelAnimationFrame(raf);ERR.n(e);render()}}
return{dopo,proietta,ora(o){oraFissa=o},get attivo(){return pronto&&!fallito},get fallito(){return fallito},
 /* per prove e riprese: fermo il giro e avanzo il tempo a mano */
 passo(sec,fps){auto=false;const n=Math.max(1,Math.round(sec*(fps||20)));for(let i=0;i<n;i++)mondo(sec/n);disegna()},riprendi(){auto=true},
 tela:()=>cv,conta:()=>({coloni:coloni.size,fuori:[...coloni.values()].filter(c=>c.u.g.visible).length,fx:fx.length,tri:ren&&ren.info.render.triangles,chiamate:ren&&ren.info.render.calls})}})();
