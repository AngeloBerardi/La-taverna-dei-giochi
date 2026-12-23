/* ================= I COLONI · l'isola viva in 3D =================
   Sta SOTTO la plancia SVG (che resta per bersagli, segnalini, porti e voli): quando l'isola è pronta la svg prende la classe
   «tre», nasconde terreni e pezzi disegnati e schiaccia l'asse verticale di K3D, così coincide con la camera ortografica inclinata.
   Modelli: Kay Lousberg, KayKit (CC0), impacchettati da tools/coloni3d/impacchetta.py in assets/coloni3d/. Pecore, mare, strade, moli e dadi sono nostri.
   Senza WebGL resta la plancia 2D. Legge soltanto lo stato del gioco. */
const K3D=.73;                    /* seno dell'inclinazione della camera */
const C3D=(()=>{
const S=38,SC=.866,UOMINI=['rogue','knight','mage','barbarian','rogue_hooded'],TINTA=['red','blue','green','yellow','blue','red','green','red'];
let T,ren,scn,cam,cv,sole,KIT={},GENTE=[],loading=null,pronto=false,fallito=false,raf=0,chiave='',stato='',auto=true,ultimo=0,tempo=0;
let terra,pezzi,vivi,mare,fx=[],coloni=new Map(),pecore=[],mulini=[],dadi=null,ladro=null,Gm=null,S0=null,prima=new Set(),volti={};
const rnd=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const V3=(x,y,z)=>new T.Vector3(x,y,z),MAT={},GEO={};
const mat=(c,o)=>{const k=c+JSON.stringify(o||0);return MAT[k]||(MAT[k]=new T.MeshStandardMaterial(Object.assign({color:c,roughness:.8,metalness:0},o||{})))};
const geo=(k,f)=>GEO[k]||(GEO[k]=f());
const maglia=(g,m,x,y,z,ombra)=>{const o=new T.Mesh(g,m);o.position.set(x||0,y||0,z||0);o.castShadow=ombra!==false;o.receiveShadow=true;return o};
const colore=p=>CPC[p]||'#ccc';
/* ---------- carico ---------- */
function carica(){if(loading)return loading;return loading=(async()=>{
 if(localStorage.getItem('rg-isola')==='no')throw new Error('isola 3D spenta');if(!VENDOR.gl())throw new Error('niente WebGL');await VENDOR.load('three');await VENDOR.load('gltf');T=window.THREE;
 const L=new T.GLTFLoader(),get=u=>new Promise((ok,no)=>L.load('/assets/coloni3d/'+u,ok,undefined,no));
 const[k,...u]=await Promise.all([get('kit.glb'),...UOMINI.map(n=>get('u_'+n+'.glb'))]);
 k.scene.children.forEach(o=>{KIT[o.name]=o;o.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true}})});GENTE=u;
 prepara();pronto=true;raf=requestAnimationFrame(giro);render()})().catch(e=>{fallito=true;console.warn('Isola 3D non disponibile:',e&&e.message)})}
function prepara(){
 cv=document.createElement('canvas');cv.className='c3d';cv.setAttribute('aria-hidden','true');
 ren=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});ren.setPixelRatio(Math.min(innerWidth<700?1.6:2,devicePixelRatio||1));
 ren.outputEncoding=T.sRGBEncoding;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;
 scn=new T.Scene();scn.background=new T.Color('#1f86c4');
 cam=new T.OrthographicCamera(-1,1,1,-1,.1,100);
 scn.add(new T.HemisphereLight('#e4f1ff','#6a6248',.6));sole=new T.DirectionalLight('#ffe9bd',1.05);sole.position.set(-5,9,3);sole.castShadow=true;
 sole.shadow.mapSize.set(innerWidth<700?1024:2048,innerWidth<700?1024:2048);Object.assign(sole.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:28});sole.shadow.bias=-.0008;scn.add(sole);
 terra=new T.Group();pezzi=new T.Group();vivi=new T.Group();scn.add(terra,pezzi,vivi);
 ladro=uomo(3,'#2b2633',true);ladro.scala=.56;ladro.g.scale.setScalar(.56);vivi.add(ladro.g)}
/* un pezzo del kit, in unità di gioco */
function k(nome,x,z,sc,ry,y){const o=KIT[nome].clone();o.position.set(x,y||0,z);o.scale.setScalar(SC*(sc==null?1:sc));o.rotation.y=ry||0;return o}
function tinto(o,c){o.traverse(m=>{if(m.isMesh){const key='t'+c;m.material=MAT[key]||(MAT[key]=Object.assign(m.material.clone(),{color:new T.Color(c)}))}});return o}
/* ---------- personaggi ---------- */
function uomo(p,col,scuro){const g0=GENTE[p%GENTE.length],g=T.SkeletonUtils.clone(g0.scene),mx=new T.AnimationMixer(g),az={};
 g0.animations.forEach(a=>az[a.name]=mx.clipAction(a));const c=new T.Color(col);
 g.traverse(m=>{if(!m.isMesh)return;m.castShadow=true;m.frustumCulled=false;const veste=/Cape|Hat|Helmet|Hood|Body|Arm/.test(m.name);
  if(veste||scuro){m.material=m.material.clone();if(scuro){m.material.color.set('#4a4356')}else{m.material.color.copy(c).lerp(new T.Color('#fff'),/Cape|Hat|Helmet|Hood/.test(m.name)?.05:.45)}}});
 const u={g,mx,az,cur:null,scala:.44};g.scale.setScalar(u.scala);moto(u,'Idle');return u}
function moto(u,n){if(u.cur===n)return;const a=u.az[n],b=u.az[u.cur];u.cur=n;if(!a)return;a.reset().fadeIn(.18).play();if(b)b.fadeOut(.18)}
function carico(col){const g=new T.Group();g.add(maglia(geo('sacco',()=>new T.SphereGeometry(.5,8,6)),mat('#c79a52'),0,0,0));g.add(maglia(geo('nodo',()=>new T.TorusGeometry(.2,.08,6,12)),mat(col),0,.46,0));g.children[1].rotation.x=Math.PI/2;g.scale.setScalar(.45);g.position.set(0,2.75,0);g.visible=false;return g}
/* ---------- pecore (nostre) ---------- */
function pecora(){const g=new T.Group(),lana=mat('#fbf7ee',{roughness:1}),scuro=mat('#3b332e'),sf=geo('sf',()=>new T.IcosahedronGeometry(1,1));
 [[0,.62,0,.42],[.24,.68,.02,.3],[-.26,.64,0,.31],[0,.82,0,.28],[.02,.6,.2,.3],[.02,.6,-.2,.3]].forEach(([x,y,z,r])=>{const m=maglia(sf,lana,x,y,z);m.scale.setScalar(r);g.add(m)});
 const testa=new T.Group();testa.position.set(.52,.72,0);const t=maglia(sf,scuro,.08,0,0);t.scale.set(.2,.18,.16);testa.add(t);[1,-1].forEach(s=>{const o=maglia(sf,scuro,0,.1,s*.16);o.scale.set(.05,.04,.12);testa.add(o)});g.add(testa);
 [[.22,.16],[-.24,.16],[.22,-.16],[-.24,-.16]].forEach(([x,z])=>g.add(maglia(geo('zampa',()=>new T.CylinderGeometry(.06,.05,.36,5)),scuro,x,.18,z)));
 g.scale.setScalar(.27);return{g,testa}}
/* ---------- terreni ---------- */
const BASE={wood:'#8fc47c',grain:'#f2c660',wool:'#aed488',brick:'#e8905e',ore:'#b4bbcc',desert:'#f6dca0',gold:'#ffd24a',fog:'#dfe8f0'};
function esagono(h,y,r,hh,m){const o=maglia(geo('es'+r+'_'+hh,()=>new T.CylinderGeometry(r,r,hh,6)),m,h.x,y-hh/2,h.y,false);return o}
function punto(h,a,d){return[h.x+Math.cos(a)*d,h.y+Math.sin(a)*d]}
/* il centro resta libero per il segnalino del numero (poco sotto il centro) */
function arreda(t,h,i,G){const r=rnd(i*97+13),a=(deg,d)=>punto(h,deg*Math.PI/180,d),su=(n,deg,d,sc,ry)=>{const[x,z]=a(deg,d);const o=k(n,x,z,sc,ry==null?r()*6.3:ry);G.add(o);return o};
 if(t==='wood'){['trees_A_large','trees_B_large','trees_A_medium','trees_B_medium','trees_A_large'].forEach((n,j)=>su(n,[212,270,328,158,22][j],[.46,.5,.46,.48,.48][j],.38+r()*.06));
  su('tree_single_A',80,.62,.7);su('tree_single_B',110,.66,.6);su('tree_single_A_cut',50,.62,.9);su('resource_lumber',128,.5,1.5)}
 else if(t==='grain'){su('building_grain',270,.3,.56,0);su('building_grain',155,.42,.44,1.05);su('building_grain',25,.42,.44,-1.05);su('barrel',100,.68,1.3);su('wheelbarrow',62,.64,1.4);
  const g=mat('#e9a92a'),fus=geo('spiga',()=>new T.ConeGeometry(.026,.22,4));for(let j=0;j<60;j++){const[x,z]=a(r()*360,.45+r()*.4);if(Math.abs(x-h.x)<.3&&z>h.y)continue;const m=maglia(fus,g,x,.07,z,false);G.add(m);mulini.push({o:m,tipo:'spiga',f:x*3+z*2})}}
 else if(t==='wool'){[200,235,270,305,340].forEach((d,j)=>su('fence_wood_straight',d,.74,.42,-d*Math.PI/180+Math.PI/2));su('tent',150,.6,1.1);su('tree_single_B',30,.66,.9);su('waterlily_A',60,.6,.5);
  for(let j=0;j<4;j++){const p=pecora();const[x,z]=a([215,300,20,135][j],.42);p.g.position.set(x,0,z);p.g.rotation.y=r()*6.3;G.add(p.g);pecore.push({...p,h,x,z,tx:x,tz:z,t:r()*3,f:r()*6})}}
 else if(t==='brick'){su('hills_A',245,.45,.6);su('hills_B',320,.48,.52);tinto(su('building_dirt',90,.3,.62,0),'#ff8a50');[[150,.58],[30,.6],[200,.68]].forEach(([d,q])=>tinto(su('rock_single_B',d,q,2.2),'#ff8a55'));
  const m=mat('#c65a2e'),g=geo('mattone',()=>new T.BoxGeometry(.13,.06,.07));for(let j=0;j<14;j++){const riga=j%4,[x,z]=a(120,.62);G.add(maglia(g,m,x+(j%3)*.15-.15+(riga%2)*.04,.04+Math.floor(j/5)*.062,z+riga*.02))}}
 else if(t==='ore'){su('mountain_A',262,.34,.5,0);su('mountain_B',322,.42,.36);su('mountain_C',202,.44,.34);su('rock_single_A',40,.55,2);su('rock_single_D',120,.6,2);su('resource_stone',75,.62,1.7);su('crate_A_small',145,.56,1.5)}
 else if(t==='desert'){tinto(su('hills_A',270,.45,.34),'#ffe0a0');[[200,.55],[340,.5],[60,.55],[130,.6]].forEach(([d,q],j)=>tinto(su('rock_single_'+'ABCD'[j],d,q,1.8),'#f4c98a'));
  const v=mat('#4f9a4a');[[235,.5,1],[20,.6,.75]].forEach(([d,q,s])=>{const[x,z]=a(d,q),c=new T.Group();c.position.set(x,0,z);c.add(maglia(geo('cac',()=>new T.CylinderGeometry(.06,.07,.42,7)),v,0,.21,0),maglia(geo('cac2',()=>new T.CylinderGeometry(.035,.035,.18,6)),v,.12,.27,0),maglia(geo('cac3',()=>new T.BoxGeometry(.12,.06,.06)),v,.07,.2,0));c.scale.setScalar(s);G.add(c)})}
 else if(t==='gold'){su('mountain_C',270,.45,.4);const m=mat('#ffd23a',{metalness:.4,roughness:.35});for(let j=0;j<18;j++){const[x,z]=a(r()*360,.35+r()*.4);G.add(maglia(geo('pep',()=>new T.OctahedronGeometry(.05)),m,x,.04,z))}}
 else if(t==='fog'){for(let j=0;j<5;j++){const[x,z]=a(j*72,.4);const c=k('cloud_small',x,z,.5,r()*6,.25);G.add(c);mulini.push({o:c,tipo:'nube',f:j+i,y:.25})}}}
/* ---------- mare animato con schiuma attorno alle terre ---------- */
function faiMare(terre){const n=Math.max(1,terre.length),u={t:{value:0},c:{value:terre.map(h=>new T.Vector2(h.x,h.y))}};
 const m=new T.ShaderMaterial({uniforms:u,vertexShader:'varying vec2 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`uniform float t;uniform vec2 c[${n}];varying vec2 p;
float hx(vec2 q){q=abs(q);return max(q.x,q.x*.5+q.y*.8660254);}
float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
float no(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){float d=9.;for(int i=0;i<${n};i++)d=min(d,hx(p-c[i])-.866);
 float onda=no(p*1.7+vec2(t*.22,t*.13))*.6+no(p*4.3-vec2(t*.31,-t*.19))*.4;
 vec3 col=mix(vec3(.42,.86,.86),vec3(.10,.55,.80),smoothstep(.12,.75,d+(onda-.5)*.18));col=mix(col,vec3(.05,.36,.66),smoothstep(.7,3.2,d));
 col+=vec3(.16,.2,.2)*smoothstep(.72,.82,onda)*smoothstep(.3,1.,d);
 float riva=1.-smoothstep(.0,.07,abs(d-.17-sin(t*1.5+no(p*2.)*6.)*.035));float eco=1.-smoothstep(.0,.035,abs(d-.36-fract(t*.16+no(p)*.3)*.3));
 col=mix(col,vec3(.97,1.,1.),clamp(riva*(.55+onda*.6)+eco*.35*(1.-fract(t*.16+no(p)*.3)),0.,1.));
 gl_FragColor=vec4(col,1.);}`});
 const o=new T.Mesh(new T.PlaneGeometry(80,80),m);o.rotation.x=-Math.PI/2;o.position.y=-.2;return o}
function svuota(g){while(g.children.length)g.remove(g.children[0])}
function costruisci(s){svuota(terra);pecore=[];mulini=[];const terre=Gm.HX.filter((h,i)=>s.hexes[i].t!=='sea'||s.hexes[i].fog);
 mare=faiMare(terre);terra.add(mare);
 const sabbia=mat('#f3dca0'),bordo=mat('#fff3cf');
 Gm.HX.forEach((h,i)=>{const x=s.hexes[i];if(x.t==='sea'&&!x.fog)return;const t=x.fog?'fog':x.t,r=rnd(i*31+5);
  terra.add(esagono(h,-.09,1.11,.16,sabbia),esagono(h,-.015,1.0,.09,bordo));
  const o=tinto(k('hex_grass',h.x,h.y,.955),BASE[t]);terra.add(o);
  for(let j=0;j<3;j++){const[px,pz]=punto(h,r()*6.3,1.04+r()*.08);terra.add(tinto(k('rock_single_'+'ABCDE'[j],px,pz,.9+r(),r()*6,-.09),'#d9d2c2'))}
  arreda(t,h,i,terra)});
 /* moli sulla costa dei porti e barche */
 const legno=mat('#8a5a2e'),chiaro=mat('#c58d4e');
 (s.ports||[]).forEach((pt,n)=>{const E=Gm.E[pt.e],a=Gm.V[E.a],b=Gm.V[E.b],[px,py]=cPorto(s,Gm,pt),tx=px/S,tz=py/S;
  [a,b].forEach(v=>{const dx=tx-v.x,dz=tz-v.y,l=Math.hypot(dx,dz),m=maglia(new T.BoxGeometry(l*.66,.05,.13),chiaro,v.x+dx*.4,-.08,v.y+dz*.4);m.rotation.y=-Math.atan2(dz,dx);terra.add(m);
   for(let j=1;j<4;j++)terra.add(maglia(geo('palo',()=>new T.CylinderGeometry(.03,.03,.2,6)),legno,v.x+dx*j*.21,-.13,v.y+dz*j*.21))});
  const barca=navetta('#f7f1e0');barca.position.set(tx+.34,-.17,tz+.16);barca.rotation.y=n*1.7;terra.add(barca);mulini.push({o:barca,tipo:'barca',f:n*2,y:-.17})});
 for(let j=0;j<4;j++){const r=rnd(j*7+2),c=tinto(k(j%2?'cloud_small':'cloud_big',0,0,.2+r()*.1,r()*6,2.2),'#ffffff');c.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=false;m.material.transparent=true;m.material.opacity=.7}});
  const[x,z]=punto({x:0,y:0},j*1.7+.4,5.6+r()*1.4);c.position.set(x,2.2,z);terra.add(c);mulini.push({o:c,tipo:'cielo',f:j,x,z})}
 ladro.pos=null}
function navetta(col){const g=new T.Group(),scafo=maglia(geo('scafo',()=>new T.CylinderGeometry(.18,.1,.12,8)),mat('#8a5a2e'),0,.04,0);scafo.scale.set(1.5,1,.7);
 const vela=new T.Shape();vela.moveTo(0,0);vela.lineTo(.22,.02);vela.lineTo(0,.34);const v=maglia(geo('vela',()=>new T.ShapeGeometry(vela)),mat(col,{side:T.DoubleSide}),.01,.14,0);
 g.add(scafo,maglia(geo('albero',()=>new T.CylinderGeometry(.012,.012,.42,5)),mat('#4a2f18'),0,.29,0),v);return g}
/* ---------- pezzi dei giocatori: strade, case, città, navi ---------- */
function strada(a,b,p){const g=new T.Group(),dx=b.x-a.x,dz=b.y-a.y,l=Math.hypot(dx,dz),ry=-Math.atan2(dz,dx);
 const fondo=maglia(new T.BoxGeometry(l*.82,.07,.27),mat('#4a3524'),0,.03,0),sopra=maglia(new T.BoxGeometry(l*.8,.05,.19),mat(colore(p),{roughness:.6}),0,.08,0);g.add(fondo,sopra);
 for(let j=-2;j<=2;j++)g.add(maglia(geo('asse',()=>new T.BoxGeometry(.03,.02,.23)),mat('#fff0c8'),j*l*.155,.11,0));
 g.position.set((a.x+b.x)/2,0,(a.y+b.y)/2);g.rotation.y=ry;return g}
function bandiera(col,x,z,h){const g=new T.Group(),geo_=new T.PlaneGeometry(.3,.18,6,1);geo_.translate(.15,0,0);const d=maglia(geo_,mat(col,{side:T.DoubleSide}),0,h-.1,0);
 g.add(maglia(new T.CylinderGeometry(.014,.014,h,5),mat('#4a2f18'),0,h/2,0),d,maglia(geo('pomo',()=>new T.SphereGeometry(.03,8,6)),mat('#e8c14f'),0,h,0));g.position.set(x,0,z);mulini.push({o:d,tipo:'telo',f:x+z});return g}
function paese(b,v){const g=new T.Group(),c=TINTA[b.p%8],ry=((v*37)%7-3)*.16;
 if(b.k===1){g.add(k('building_home_A_'+c,0,0,.8,ry))}
 else{g.add(k('building_church_'+c,-.1,-.06,.56,ry),k('building_home_B_'+c,.3,.1,.58,ry-1.2),k('building_tower_A_'+c,-.38,.16,.36,ry))}
 if(b.p>3)g.traverse(m=>{if(m.isMesh){const key='p'+b.p;m.material=MAT[key]||(MAT[key]=Object.assign(m.material.clone(),{color:new T.Color(colore(b.p)).lerp(new T.Color('#fff'),.35)}))}});
 g.add(maglia(geo('piazza',()=>new T.CylinderGeometry(.3,.32,.05,14)),mat(colore(b.p)),0,.01,0),bandiera(colore(b.p),b.k===1?.3:.02,b.k===1?.14:.34,b.k===1?.84:1.15));g.position.set(Gm.V[v].x,0,Gm.V[v].y);return g}
function faiPezzi(s,nuovi){svuota(pezzi);mulini=mulini.filter(m=>m.tipo!=='telo');const ora=new Set();
 const metti=(key,o,f)=>{ora.add(key);pezzi.add(o);if(nuovi&&!prima.has(key))f&&f(o)};
 for(const e in s.roads){const E=Gm.E[e];metti('r'+e,strada(Gm.V[E.a],Gm.V[E.b],s.roads[e]),o=>{o.scale.x=.01;anima(.7,q=>o.scale.x=Math.max(.01,q));polvere(o.position.x,o.position.z,8)})}
 for(const e in s.ships||{}){const E=Gm.E[e],a=Gm.V[E.a],b=Gm.V[E.b],o=navetta(colore(s.ships[e]));o.scale.setScalar(1.25);o.position.set((a.x+b.x)/2,-.17,(a.y+b.y)/2);o.rotation.y=-Math.atan2(b.y-a.y,b.x-a.x);mulini.push({o,tipo:'barca',f:+e,y:-.17});metti('s'+e,o)}
 for(const v in s.bld){const b=s.bld[v];metti('b'+v+':'+b.k,paese(b,+v),o=>cantiere(o,+v,b.p))}
 prima=ora}
/* cantiere: impalcatura, martellate e polvere, poi la casa sale con un rimbalzo */
function cantiere(o,v,p){const x=o.position.x,z=o.position.z;o.scale.setScalar(.001);const imp=k('building_scaffolding',x,z,.42,0),muratore=uomo(p,colore(p));
 muratore.g.position.set(x+.42,0,z+.2);muratore.g.rotation.y=Math.atan2(-.42,-.2);moto(muratore,'1H_Melee_Attack_Chop');vivi.add(imp,muratore.g);let colpo=0;
 anima(2.4,(q,dt)=>{muratore.mx.update(dt);imp.scale.y=SC*.42*Math.min(1,q*3);if((colpo+=dt)>.42){colpo=0;polvere(x,z,5);Snd.play('place')}
  if(q>.5){const u=(q-.5)*2,e=1+2.7*Math.pow(u-1,3)+1.7*Math.pow(u-1,2);o.scale.setScalar(Math.max(.001,e))}},()=>{o.scale.setScalar(1);vivi.remove(imp,muratore.g);polvere(x,z,14);scintille(x,.6,z,colore(p))})}
/* ---------- effetti ---------- */
function anima(dur,passo,fine){fx.push({t:0,dur,passo,fine})}
function polvere(x,z,n){for(let i=0;i<n;i++){const m=new T.Mesh(geo('polv',()=>new T.IcosahedronGeometry(.07,0)),new T.MeshBasicMaterial({color:'#e8dcc0',transparent:true,depthWrite:false})),a=Math.random()*6.3,v=.25+Math.random()*.4;m.position.set(x,.05,z);vivi.add(m);
 anima(.55+Math.random()*.3,q=>{m.position.set(x+Math.cos(a)*v*q,.05+q*.35,z+Math.sin(a)*v*q);m.scale.setScalar(.5+q*1.6);m.material.opacity=1-q},()=>{vivi.remove(m);m.material.dispose()})}}
function scintille(x,y,z,col){for(let i=0;i<16;i++){const m=new T.Mesh(geo('sci',()=>new T.OctahedronGeometry(.04)),new T.MeshBasicMaterial({color:i%3?col:'#ffe58a'})),a=i*.4,v=.3+Math.random()*.4,su=1.2+Math.random();m.position.set(x,y,z);vivi.add(m);
 anima(.9,q=>{m.position.set(x+Math.cos(a)*v*q,y+su*q-1.6*q*q,z+Math.sin(a)*v*q);m.rotation.y=q*9;m.scale.setScalar(1-q*.6)},()=>{vivi.remove(m);m.material.dispose()})}}
/* risorsa che salta fuori dal terreno che ha reso */
function frutto(h,t){const col={wood:'#8a5a2e',brick:'#d4612f',wool:'#fbf7ee',grain:'#f5c542',ore:'#9aa1b8',gold:'#ffd23a'}[t];if(!col)return;
 for(let i=0;i<5;i++){const g=t==='wood'?geo('fw',()=>new T.CylinderGeometry(.05,.05,.2,7)):t==='wool'?geo('fl',()=>new T.IcosahedronGeometry(.09,1)):geo('fo',()=>new T.BoxGeometry(.12,.09,.1)),m=maglia(g,mat(col),h.x,0,h.y),a=i*1.26;vivi.add(m);
  anima(1.2,q=>{const u=Math.max(0,q*1.3-i*.06);m.position.set(h.x+Math.cos(a)*.42*Math.min(1,u),.15+Math.sin(Math.min(1,u)*Math.PI)*1.1,h.y+Math.sin(a)*.42*Math.min(1,u));m.rotation.set(u*7,u*5,u*3);m.scale.setScalar(q>.85?Math.max(.01,(1-q)/.15):1)},()=>vivi.remove(m))}}
/* ---------- dadi ---------- */
const FACCE=[2,5,1,6,3,4];   /* +x -x +y -y +z -z */
const SU={1:[0,0],6:[Math.PI,0],2:[0,Math.PI/2],5:[0,-Math.PI/2],3:[-Math.PI/2,0],4:[Math.PI/2,0]};
function faccia(n,col){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.fillStyle=col;g.fillRect(0,0,64,64);g.fillStyle='#fff8e6';
 const P={1:[[32,32]],2:[[18,18],[46,46]],3:[[16,16],[32,32],[48,48]],4:[[18,18],[46,18],[18,46],[46,46]],5:[[16,16],[48,16],[32,32],[16,48],[48,48]],6:[[18,15],[46,15],[18,32],[46,32],[18,49],[46,49]]}[n];
 P.forEach(([x,y])=>{g.beginPath();g.arc(x,y,6.2,0,7);g.fill()});const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return t}
function lancia(d){if(!dadi){dadi=['#c8382c','#2f6fc4'].map(col=>{const m=new T.Mesh(new T.BoxGeometry(.5,.5,.5),FACCE.map(n=>new T.MeshStandardMaterial({map:faccia(n,col),roughness:.35})));m.castShadow=true;vivi.add(m);return m})}
 const c=cam.userData.c||{x:0,z:0},h=cam.userData.h||4;
 dadi.forEach((m,i)=>{const fine=SU[d[i]],x1=c.x+(i?.45:-.45),z1=c.z+h*.2,x0=x1+(i?1.6:-1.6),y0=2.4;m.visible=true;m.userData.n=(m.userData.n||0)+1;const n=m.userData.n;
  anima(1.1,q=>{const e=1-Math.pow(1-q,2.4),salto=Math.abs(Math.sin(q*Math.PI*2.5))*(1-q)*1.1;m.position.set(x0+(x1-x0)*e,.26+y0*(1-Math.min(1,q*2.2))+salto,z1-1*(1-e));
   const giri=(1-e)*(i?11:-13);m.rotation.set(fine[0]+giri,giri*.6,fine[1]+giri*.8)},()=>setTimeout(()=>{if(m.userData.n===n)m.visible=false},1800))});Snd.play('place')}
/* ---------- coloni: ogni paese manda i suoi a lavorare sui terreni vicini e a portare a casa il raccolto ---------- */
function lavori(s,v){return Gm.V[v].h.filter(i=>{const x=s.hexes[i];return x.t!=='sea'&&x.t!=='desert'&&!x.fog})}
function faiColoni(s){const vivo=new Set();
 for(const v in s.bld){const b=s.bld[v],hs=lavori(s,+v);if(!hs.length)continue;for(let j=0;j<b.k;j++){const key=v+':'+j;vivo.add(key);let c=coloni.get(key);
  if(c&&c.p!==b.p){vivi.remove(c.u.g);c=null}
  if(!c){const u=uomo(b.p,colore(b.p));const sacco=carico(colore(b.p));u.g.add(sacco);vivi.add(u.g);const V=Gm.V[+v];c={u,sacco,p:b.p,v:+v,j,fase:'casa',t:.4+j*1.3+(+v%5)*.35,x:V.x+.2*(j?-1:1),z:V.y+.3,n:j+(+v)};u.g.position.set(c.x,0,c.z);coloni.set(key,c)}
  c.hs=hs}}
 coloni.forEach((c,key)=>{if(!vivo.has(key)){vivi.remove(c.u.g);coloni.delete(key)}})}
function vai(c,x,z,poi){c.fase='cammina';c.tx=x;c.tz=z;c.poi=poi;moto(c.u,'Walking_A')}
function passoColono(c,dt){const u=c.u;u.mx.update(dt);c.t-=dt;
 if(c.fase==='cammina'){const dx=c.tx-c.x,dz=c.tz-c.z,d=Math.hypot(dx,dz),p=.45*dt;if(d<=p){c.x=c.tx;c.z=c.tz;c.poi()}else{c.x+=dx/d*p;c.z+=dz/d*p;u.g.rotation.y=Math.atan2(dx,dz)}u.g.position.set(c.x,0,c.z);return}
 if(c.t>0)return;
 if(c.fase==='casa'){const i=c.hs[c.n++%c.hs.length],h=Gm.HX[i],V=Gm.V[c.v],ang=Math.atan2(V.y-h.y,V.x-h.x)+(c.j?-.4:.4),[x,z]=punto(h,ang,.5),t=S0.hexes[i].t;c.hex=i;
  vai(c,x,z,()=>{c.fase='lavora';c.t=3+Math.random()*2.5;u.g.rotation.y=Math.atan2(h.x-c.x,h.y-c.z);moto(u,t==='grain'||t==='wool'?'PickUp':'1H_Melee_Attack_Chop')})}
 else if(c.fase==='lavora'){const V=Gm.V[c.v];c.sacco.visible=true;vai(c,V.x+(c.j?-.22:.22),V.y+.3,()=>{c.sacco.visible=false;c.fase='casa';c.t=1+Math.random()*3;u.g.rotation.y=0;moto(u,'Idle')})}
 else if(c.fase==='festa'){c.fase='casa';c.t=.3;moto(u,'Idle')}}
function esulta(c){c.fase='festa';c.t=1.6;c.u.g.rotation.y=0;moto(c.u,'Cheer')}
/* ---------- brigante ---------- */
function faiLadro(s){const h=Gm.HX[s.robber];if(!h||s.robOff){ladro.g.visible=false;return}ladro.g.visible=true;const x=h.x-.48,z=h.y+.12;
 if(!ladro.pos){ladro.pos=[x,z];ladro.g.position.set(x,0,z);moto(ladro,'Idle')}
 else if(Math.hypot(ladro.pos[0]-x,ladro.pos[1]-z)>.05){const[a,b]=ladro.pos;ladro.pos=[x,z];moto(ladro,'Walking_A');ladro.g.rotation.y=Math.atan2(x-a,z-b);
  anima(1.4,q=>ladro.g.position.set(a+(x-a)*q,Math.sin(q*Math.PI)*.25,b+(z-b)*q),()=>{moto(ladro,'Cheer');ladro.g.rotation.y=0;polvere(x,z,10);anima(1.6,()=>{},()=>moto(ladro,'Idle'))})}}
/* ---------- stato → scena ---------- */
function aggiorna(s){S0=s;Gm=Object.assign({},CATAN,CATAN.geo(s));
 const gk=(s.gid||'')+':'+s.hexes.map(h=>h.t[0]+h.num+(h.fog?'f':'')).join(''),nk=gk+':'+s.evn,rifatta=gk!==chiave;
 if(rifatta){chiave=gk;costruisci(s);prima=new Set();coloni.forEach(c=>vivi.remove(c.u.g));coloni.clear()}
 if(nk===stato&&!rifatta)return;stato=nk;
 faiPezzi(s,!rifatta);faiColoni(s);faiLadro(s);
 const tiro=!rifatta&&(s.ev||[]).find(e=>e.t==='roll');
 if(tiro){const n=tiro.d[0]+tiro.d[1];lancia(tiro.d);anima(1.15,()=>{},()=>{s.hexes.forEach((x,i)=>{if(x.num!==n||x.fog||(i===s.robber&&!s.robOff))return;const h=Gm.HX[i];alone(h);frutto(h,x.t);coloni.forEach(c=>{if(Gm.V[c.v].h.includes(i))esulta(c)})})})}
 if(!rifatta&&s.over)coloni.forEach(c=>{if(c.p===s.over.win){esulta(c);c.t=60}})}
function alone(h){const m=new T.Mesh(geo('alone',()=>{const g=new T.RingGeometry(.82,.98,6,1,Math.PI/6);return g}),new T.MeshBasicMaterial({color:'#fff3a0',transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(h.x,.04,h.y);vivi.add(m);
 anima(2.2,q=>{m.material.opacity=(1-q)*(.65+.35*Math.sin(q*24));m.scale.setScalar(1+Math.sin(q*Math.PI)*.05)},()=>{vivi.remove(m);m.material.dispose()})}
/* ---------- ciclo ---------- */
function mondo(dt){tempo+=dt;const t=tempo;if(mare)mare.material.uniforms.t.value=t;
 mulini.forEach(m=>{const o=m.o;if(m.tipo==='spiga')o.rotation.z=Math.sin(t*2+m.f)*.22;else if(m.tipo==='barca'){o.position.y=m.y+Math.sin(t*1.6+m.f)*.018;o.rotation.z=Math.sin(t*1.2+m.f)*.07}
  else if(m.tipo==='nube')o.position.y=m.y+Math.sin(t+m.f)*.05;else if(m.tipo==='cielo'){o.position.x=((m.x+t*.12+8)%16)-8}
  else if(m.tipo==='telo'){const p=o.geometry.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setZ(i,Math.sin(x*18-t*6+m.f)*.05*(x/.3))}p.needsUpdate=true}});
 pecore.forEach(p=>{p.t-=dt;const dx=p.tx-p.x,dz=p.tz-p.z,d=Math.hypot(dx,dz);if(d>.02){p.x+=dx/d*.12*dt;p.z+=dz/d*.12*dt;p.g.rotation.y=Math.atan2(-dz,dx);p.g.position.set(p.x,Math.abs(Math.sin(t*9+p.f))*.025,p.z);p.testa.rotation.z=0}
  else{p.g.position.y=0;p.testa.rotation.z=-.7*Math.max(0,Math.sin(t*1.1+p.f));if(p.t<0){const[x,z]=punto(p.h,Math.random()*6.3,.3+Math.random()*.45);p.tx=x;p.tz=z;p.t=2+Math.random()*4}}});
 coloni.forEach(c=>passoColono(c,dt));if(ladro.g.visible)ladro.mx.update(dt);
 for(let i=fx.length-1;i>=0;i--){const a=fx[i];a.t+=dt;const q=Math.min(1,a.t/a.dur);a.passo(q,dt);if(q>=1){fx.splice(i,1);a.fine&&a.fine()}}}
/* la camera segue la plancia SVG: stesso rettangolo di mondo, anche quando si ingrandisce o si trascina */
function inquadra(){const g=cv.parentNode&&cv.parentNode.querySelector('.cboard .c3m');if(!g)return false;const m=g.getScreenCTM(),r=cv.getBoundingClientRect();if(!m||!m.a||r.width<2||r.height<2)return false;
 const w=Math.round(r.width),h=Math.round(r.height);if(cv.w!==w||cv.h!==h){cv.w=w;cv.h=h;ren.setSize(w,h,false)}
 /* coordinate di gioco ai bordi della tela */
 const x0=(r.left-m.e)/m.a/S,x1=(r.right-m.e)/m.a/S,z0=(r.top-m.f)/m.d/S,z1=(r.bottom-m.f)/m.d/S,cx=(x0+x1)/2,cz=(z0+z1)/2,hw=(x1-x0)/2,hh=(z1-z0)/2*K3D,cos=Math.sqrt(1-K3D*K3D);
 cam.left=-hw;cam.right=hw;cam.top=hh;cam.bottom=-hh;cam.position.set(cx,30*K3D,cz+30*cos);cam.lookAt(cx,0,cz);cam.updateProjectionMatrix();cam.userData={c:{x:cx,z:cz},h:(z1-z0)};return true}
function disegna(){if(cv&&cv.isConnected&&inquadra())ren.render(scn,cam)}
function giro(ms){raf=requestAnimationFrame(giro);if(!auto||!cv.isConnected||document.hidden)return;const dt=Math.min(.1,(ms-ultimo)/1000);if(dt<1/34)return;ultimo=ms;mondo(dt);disegna()}
/* chiamata dopo ogni ridisegno della pagina: rimette la tela sotto la plancia e allinea la scena allo stato */
function dopo(){const w=ui.screen==='game'&&G&&G.g==='catan'&&document.querySelector('.cwrap');if(!w)return;if(!pronto){if(!fallito)carica();return}
 if(cv.parentNode!==w)w.insertBefore(cv,w.firstChild);try{aggiorna(G);disegna()}catch(e){fallito=true;pronto=false;cv.remove();cancelAnimationFrame(raf);ERR.n(e);render()}}
return{dopo,get attivo(){return pronto&&!fallito},get fallito(){return fallito},
 /* per prove e riprese: fermo il giro e avanzo il tempo a mano */
 passo(sec,fps){auto=false;const n=Math.max(1,Math.round(sec*(fps||20)));for(let i=0;i<n;i++)mondo(sec/n);disegna()},riprendi(){auto=true},
 tela:()=>cv,conta:()=>({coloni:coloni.size,fx:fx.length,tri:ren&&ren.info.render.triangles,chiamate:ren&&ren.info.render.calls})}})();
