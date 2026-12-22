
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

/* ---- L0: la porta, di notte ---- */

/* ---- L1: il bancone e il registro ---- */

/* ---- L2: il tavolo che ti aspetta ---- */
var PAR=null;
function drawParchment(){
  if(!PAR)PAR=liveTex(512,512);
  var g=PAR.c.getContext('2d');g.fillStyle='#b99d68';g.fillRect(0,0,512,512);
  var rg=g.createRadialGradient(256,256,120,256,256,360);rg.addColorStop(0,'rgba(255,240,200,0)');rg.addColorStop(1,'rgba(80,50,20,.55)');g.fillStyle=rg;g.fillRect(0,0,512,512);
  g.strokeStyle='#6b4527';g.lineWidth=5;g.strokeRect(26,26,460,460);g.lineWidth=1.5;g.strokeRect(38,38,436,436);
  g.fillStyle='#2a1a0e';g.textAlign='center';g.font='700 34px "Alegreya SC",Georgia,serif';g.font='700 40px "Alegreya SC",Georgia,serif';g.fillText('Modulo di Registrazione',256,100,440);
  g.font='italic 26px "Alegreya SC",Georgia,serif';g.fillStyle='rgba(42,26,14,.9)';g.fillText('Taverna dei Giochi · ospite n. 37',256,140);g.textAlign='left';g.font='600 26px "Alegreya SC",Georgia,serif';g.fillStyle='rgba(42,26,14,.85)';g.fillText('Nome:',70,238);g.textAlign='center';
  g.strokeStyle='rgba(74,46,28,.5)';g.lineWidth=2;g.beginPath();g.moveTo(90,300);g.lineTo(422,300);g.stroke();
  var nm=NAME||'';g.fillStyle='#08070f';g.font='italic 700 '+(NAME.length>9?60:76)+'px "Alegreya SC",Georgia,serif';g.fillText(nm,256,286,380);
  var w=Math.min(380,g.measureText(nm).width);if(Math.floor(performance.now()/500)%2===0){g.fillStyle='rgba(20,18,31,.6)';g.fillRect(256+w/2+6,236,4,60)}
  g.fillStyle='#9b2a2a';g.beginPath();g.arc(256,400,38,0,7);g.fill();g.fillStyle='#7a1d1d';g.beginPath();g.arc(256,400,28,0,7);g.fill();
  g.fillStyle='#d9a98c';g.font='700 34px "Alegreya SC",Georgia,serif';g.fillText('T',256,412);
  PAR.t.needsUpdate=true;
}
function sceneSolo(){
  var S=newS(),g=S.g;S.bg=0x050409;S.fog=.03;
  S.ortho=true;S.fog=.0012;S.cam={az:PI/4,el:.8,tx:.3,ty:1.6,tz:.8,fitW:9.4};S.exp=1.35;
  var ft=rep(floorTex,2.5,2.5),fm=std({map:ft,bumpMap:ft,bumpScale:.8,roughness:.62});
  var fl=mesh(new T.CircleGeometry(24,48),fm,0,0,0,false,true);fl.rotation.x=-PI/2;g.add(fl);
  var rug=mesh(new T.CircleGeometry(7.6,64),M.rug,0,.015,0,false,true);rug.rotation.x=-PI/2;g.add(rug);
  var cl=cluster(S,0,0,1,{felt:'#21704c',seats:[-1,2,-1,4],base:PI/2,cards:false});
  // gli altri due, solo sagome nell'ombra: figure scure
  g.add(new T.HemisphereLight(0x3b4a82,0x2a1a10,.55));
  // pergamena d'invito
  drawParchment();
  var pm=mesh(new T.PlaneGeometry(3.9,3.9),new T.MeshStandardMaterial({map:PAR.t,roughness:1,color:0xbcbcbc,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),0,TABLE_Y+.06,.9,false,true);pm.rotation.x=-PI/2;pm.rotation.z=PI/4;g.add(pm);
  g.add(mesh(new T.CylinderGeometry(.25,.3,.5,12),M.glass,1.9,TABLE_Y+.25,-.2));
  var qu=mesh(new T.CylinderGeometry(.015,.025,2.4,6),M.paper,2.0,TABLE_Y+.9,-.2);qu.rotation.z=.5;g.add(qu);
  // mazzo e monete
  for(var i=0;i<8;i++)g.add(box(.9,.05,1.4,i===7?cardBackM:std({color:0xd8c9a4,roughness:.9}),-2.7,TABLE_Y+.04+i*.055,-.9));
  for(i=0;i<9;i++){var c=mesh(new T.CylinderGeometry(.22,.22,.06,14),M.gold,1.9+(i%3)*.5,TABLE_Y+.06+Math.floor(i/3)*.07,-1.0+(i%2)*.1);g.add(c)}

  var sp=new T.SpotLight(0xffc477,1.5,40,.6,.8,1.1);sp.position.set(0,9.3,0);sp.target.position.set(0,TABLE_Y,0);sp.castShadow=true;sp.shadow.mapSize.set(1024,1024);sp.shadow.camera.near=3;sp.shadow.camera.far=22;sp.shadow.bias=-.0004;g.add(sp);g.add(sp.target);
  pendant(S,0,11.2,0,.8,0xffc477,.5,16);
  var cc=mk(8,256),cg=cc.getContext('2d'),gr=cg.createLinearGradient(0,0,0,256);gr.addColorStop(0,'rgba(255,200,120,.5)');gr.addColorStop(1,'rgba(255,200,120,0)');cg.fillStyle=gr;cg.fillRect(0,0,8,256);
  var cone=new T.Mesh(new T.CylinderGeometry(.5,3.6,7.4,36,1,true),new T.MeshBasicMaterial({map:new T.CanvasTexture(cc),transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,opacity:.5,fog:false}));cone.position.set(0,5.55,0);g.add(cone);
  var me=person(S,6,-5,0,5.4,faceTo(-5,5.4,0,TABLE_R+1.5),.62);S.me=me;
  S.tick=function(t){drawParchment()};
  S.enter=function(done){
    var t0=performance.now(),a=new T.Vector3(-5,0,5.4),m=new T.Vector3(-1.5,0,5.1),b=new T.Vector3(0,1.15,TABLE_R+1.5);
    (function st(){var k=Math.min(1,(performance.now()-t0)/2200);
      if(k<.72){var e=k/.72;e=e*e*(3-2*e);me.position.set(a.x+(m.x-a.x)*e,Math.abs(Math.sin(k*22))*.1,a.z+(m.z-a.z)*e);me.rotation.y=faceTo(a.x,a.z,m.x,m.z)}
      else{var e2=(k-.72)/.28;e2=e2*e2*(3-2*e2);me.position.set(m.x+(b.x-m.x)*e2,b.y*e2+Math.sin(e2*PI)*.6,m.z+(b.z-m.z)*e2);var r0=faceTo(a.x,a.z,m.x,m.z),d=PI-r0;d=Math.atan2(Math.sin(d),Math.cos(d));me.rotation.y=r0+d*e2}
      if(k<1)requestAnimationFrame(st);else setTimeout(done,350)})();
  };
  return S;
}
