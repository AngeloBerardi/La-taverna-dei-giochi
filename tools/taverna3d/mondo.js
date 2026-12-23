/* ================= IL MONDO: cortile + taverna in un'unica scena (assets/mondo/mondo.bin, modellato e illuminato da mondo/cuoci.py) =================
   Ogni vertice porta tre luci già calcolate (sole, cielo, lampade): qui si mescolano secondo l'ora vera, la stagione e il fuoco. */
var ORE=[ // fase del giorno: sole/luna, cielo, lampade, sfondo
  {f:0,s:[.085,.16,.44],c:[.05,.09,.27],l:1,b:[.055,.095,.22]},{f:.21,s:[.11,.18,.46],c:[.07,.115,.30],l:1,b:[.07,.11,.25]},{f:.27,s:[1.15,.62,.42],c:[.52,.50,.72],l:.75,b:[.78,.52,.50]},
  {f:.36,s:[1.35,1.18,.92],c:[.62,.78,.98],l:.25,b:[.50,.76,.84]},{f:.62,s:[1.42,1.24,.94],c:[.64,.80,1.0],l:.22,b:[.50,.78,.86]},{f:.72,s:[1.35,.70,.34],c:[.62,.52,.70],l:.7,b:[.86,.54,.40]},
  {f:.78,s:[.36,.24,.46],c:[.20,.20,.48],l:.95,b:[.26,.20,.42]},{f:.85,s:[.09,.165,.45],c:[.055,.095,.28],l:1,b:[.06,.10,.235]},{f:1,s:[.085,.16,.44],c:[.05,.09,.27],l:1,b:[.055,.095,.22]}];
function stagioneOra(){var f=A.ST('mondo-stagione');if(f)return f;var m=new Date().getMonth();return m===11||m<2?'inverno':m<5?'primavera':m<8?'estate':'autunno'}
/* l'ora dell'orologio diventa una fase in cui alba e tramonto cadono dove devono in quel mese */
function faseOra(){var f=A.ST('mondo-ora'),d=new Date(),h=f!=null&&f!==''?+f:d.getHours()+d.getMinutes()/60,k=Math.cos((d.getMonth()+d.getDate()/30-5.7)/12*PI*2),alba=6.7-k*.9,tram=18.4+k*2.1;
  return h<alba?h/alba*.27:h<tram?.27+(h-alba)/(tram-alba)*.45:.72+(h-tram)/(24-tram)*.28}
var MONDO=(function(){
  var U={uT:{value:0},uS:{value:new T.Color()},uC:{value:new T.Color()},uL:{value:1},uF:{value:1},uB:{value:new T.Color()},uNeve:{value:0},uFoglia:{value:new T.Vector3(1,1,1)},uSat:{value:1.04}};
  var VS='attribute vec4 col;attribute vec4 luce;uniform float uT;uniform float uNeve;uniform vec3 uFoglia;uniform float uGiu;varying vec3 vC;varying vec3 vL;varying float vK;varying float vR;varying float vN;'+
   'void main(){vec3 p=position;vec3 n=normal;float k=floor(col.a*255.+.5);vK=k;vec3 c=pow(col.rgb,vec3(2.2));vec4 w=modelMatrix*vec4(p,1.);'+
   'if(k>95.&&k<105.){float a=min(1.,p.y*.18);w.x+=sin(uT*1.3+w.x*.35+w.z*.2)*.12*a;w.z+=cos(uT*1.1+w.z*.4)*.08*a;c*=uFoglia;}'+
   'vN=(k>45.&&k<105.)?uNeve*smoothstep(.42,.86,n.y+sin(w.x*1.1+w.y)*cos(w.z*.9+w.x*.4)*.2):0.;'+
   'vC=c;vL=luce.rgb*luce.rgb*vec3(1.3,1.1,3.2);if(k>195.&&k<205.)vR=.55+.75*max(0.,sin(uT*2.4+w.x*3.+w.z*5.));else vR=length(w.xz-vec2(10.,10.));gl_Position=projectionMatrix*viewMatrix*w;}';
  var FS='uniform vec3 uS;uniform vec3 uC;uniform vec3 uB;uniform float uL;uniform float uF;uniform float uSat;uniform float uGiu;varying vec3 vC;varying vec3 vL;varying float vK;varying float vR;varying float vN;'+
   'void main(){vec3 c=mix(vC,vec3(.88,.92,1.),vN);vec3 o;float q=vL.b;'+
   'if(vK>245.)o=uB*1.5;else if(vK>195.)o=vC*(.5+vR*1.6);else if(vK>145.)o=vC*(.55+1.25*uL*uF);'+
   'else{if(vK>45.)q*=2.1;q=q/(1.+q*.75);o=c*(uS*vL.r+uC*vL.g+vec3(1.55,1.0,.56)*q*uL*uF);}'+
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
  function mix(a,b,t){return a+(b-a)*t}
  W.cielo=function(dentro){var f=W.fase=faseOra(),i=0;while(i<ORE.length-2&&ORE[i+1].f<f)i++;var a=ORE[i],b=ORE[i+1],t=(f-a.f)/(b.f-a.f);
    var m=function(k){return[0,1,2].map(function(q){return mix(a[k][q],b[k][q],t)})};U.uS.value.fromArray(m('s'));U.uC.value.fromArray(m('c'));U.uB.value.fromArray(m('b'));W.lampade=mix(a.l,b.l,t);W.notte=W.lampade;U.uL.value=mix(W.lampade,Math.max(.85,W.lampade),dentro||0);
    W.bg.copy(U.uB.value).multiply(U.uB.value);
    var s=W.stagione=stagioneOra();U.uNeve.value=s==='inverno'?.94:0;U.uFoglia.value.set.apply(U.uFoglia.value,s==='autunno'?[2.6,.72,.34]:s==='primavera'?[1.25,1.05,.95]:s==='inverno'?[.75,.85,.95]:[1,1,1]);
    if(W.gruppi.inverno)W.gruppi.inverno.visible=s==='inverno'};
  /* k da 0 (chiusa) a 1 (aperta): il tetto salta via come un coperchio, i muri davanti scendono nel terreno */
  W.apri=function(k){var t=W.gruppi.tetto,m=W.gruppi.muri;if(!t)return;var a=Math.min(1,k*1.25),b=Math.max(0,Math.min(1,(k-.12)*1.35)),e=a<.18?-Math.sin(a/.18*PI)*.5:Math.pow((a-.18)/.82,2.2)*62;
    t.position.y=t.userData.y+e;t.visible=a<1;t.rotation.z=a>.18?(a-.18)*.12:0;var c=b*b*(3-2*b);m.position.y=m.userData.y-c*11.5;m.visible=b<1};
  W.tick=function(t){U.uT.value=t%1000;U.uF.value=1+(Math.sin(t*9.1)*.5+Math.sin(t*14.7+1)*.3+Math.sin(t*23+2)*.2)*.045};
  return W})();
