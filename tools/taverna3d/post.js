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
