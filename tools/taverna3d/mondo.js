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
