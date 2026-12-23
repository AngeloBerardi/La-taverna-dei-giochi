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
var BODYS={snello:[.86,1],normale:[1,1],robusto:[1.18,1.02]},HEIGHTS={basso:.86,medio:1,alto:1.12};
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
  var D={hair:'bald',head:'none',collar:'gorgiera',beard:'none',prop:'none',body:'normale',height:'medio',eyes:'tondi',brows:'sottili',mouth:'sorriso',nose:'tondo',ears:'normali',glasses:'none',jewel:'none',outfit:'veste',cape:'none'};
  Object.keys(D).forEach(function(k){if(o[k]==null)o[k]=D[k]});if(o.glasses===true)o.glasses='tondi';if(o.glasses===false)o.glasses='none';return o}
var DARK=mc(0x140a06,.5),WHITE=mc(0xf6f2ea,.4),BRILLO=new T.MeshBasicMaterial({color:0xffffff});
var FIGPART={
  outfit:function(o,X){var g=new T.Group(),k=o.outfit==='abito'?'abito':o.outfit==='tunica'?'tunica':'veste',Z=.84;
    var body=pm(gL('n'+k,BODYP[k]),X.robe);body.scale.set(1,1,Z);g.add(body);
    var hy=k==='abito'?.3:k==='tunica'?1.1:.95,hem=pm(gT(k==='abito'?1.56:1.2,.09,8,30),X.collar,0,hy,0);hem.rotation.x=PI/2;hem.scale.set(1,Z,1);g.add(hem);
    var belt=pm(gC(1.27,1.3,.24,30),X.belt,0,1.62,0);belt.scale.set(1,1,Z);g.add(belt);var bk=pm(gB(.42,.34,.1),gold2,0,1.62,1.08);g.add(bk);g.add(pm(gB(.22,.16,.12),X.belt,0,1.62,1.1));
    if(o.outfit!=='armatura'&&o.outfit!=='grembiule')[2.05,2.42,2.76].forEach(function(y,q){g.add(pm(gS(.075,10,8),gold2,0,y,[.99,.88,.74][q]))});
    if(k==='veste'&&o.outfit==='veste'){var bo=pm(gS(.3,14,10),X.belt,-1.02,1.35,.62);bo.scale.set(1,1.05,.7);g.add(bo);g.add(pm(gS(.06,8,6),gold2,-1.12,1.38,.84))}
    if(o.outfit==='grembiule'){var A0=mc(0xf1e6cc,.95);var ap=pm(gC(1.33,1.37,1.05,20,true,-.72,1.44),A0,0,1.25,0);ap.scale.set(1,1,Z+.02);g.add(ap);var pt=pm(gC(.92,1.24,.95,20,true,-.5,1.0),A0,0,2.2,0);pt.scale.set(1.02,1,Z+.03);g.add(pt);g.add(pm(gB(.6,.34,.05),mc(0xdccba4,.95),0,1.2,1.17))}
    if(o.outfit==='armatura'){var pl=pm(gL('coraz',[[1.24,1.72],[1.2,2.1],[1.04,2.55],[.78,3.04],[.5,3.3]]),steel);pl.scale.set(1.05,1,Z+.06);g.add(pl);g.add(pm(gS(.14,12,8),gold2,0,2.45,.98));[-1,1].forEach(function(q){var pa=pm(gS(.52,16,10,0,PI*2,0,PI*.55),steel,q*.98,2.8,0);pa.rotation.z=-q*.45;g.add(pa)})}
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
  face:function(o,X){var g=new T.Group(),sk=X.skin,E=o.eyes;
    [-1,1].forEach(function(s){var x=s*.205,ey=new T.Group();ey.position.set(x,5.08,.528);ey.rotation.y=s*.36;g.add(ey);g.userData['o'+(s>0?1:0)]=ey;
      function lu(px,py,pz,r){ey.add(pm(gS(r||.024,8,6),BRILLO,px,py,pz,false))}
      if(E==='grandi'){var w=pm(gS(.135,16,12),WHITE,0,0,0,false);w.scale.set(1,1.15,.5);ey.add(w);var p=pm(gS(.085,12,10),DARK,-s*.02,-.01,.045,false);p.scale.z=.5;ey.add(p);lu(.02,.04,.09,.028)}
      else if(E==='felici'){ey.add(pm(gT(.085,.026,6,14,PI),DARK,0,-.03,.035,false))}
      else if(E==='assonnati'){var e=pm(gS(.09,12,10),DARK,0,-.02,0,false);e.scale.set(1,.62,.5);ey.add(e);var lid=pm(gS(.105,14,8,0,PI*2,0,PI/2),sk,0,-.015,.004,false);lid.scale.set(1,.8,.62);ey.add(lid)}
      else if(E==='stelle'){for(var k5=0;k5<2;k5++){var st=pm(gK(.105,.03,3),mc(0xffd24a,.4),0,0,.03+k5*.004,false);st.rotation.x=PI/2;st.rotation.y=k5*PI;ey.add(st)}}
      else{var d=pm(gS(.088,14,12),DARK,0,0,0,false);d.scale.set(.9,1.22,.5);ey.add(d);lu(.024,.04,.04)}
      if(o.brows!=='nessuna'){var bw=pm(gS(.1,10,6),X.hair,x,5.3,.505,false);bw.scale.set(1.05,o.brows==='folte'?.42:.22,.4);bw.rotation.y=s*.36;bw.rotation.z=o.brows==='arrabbiate'?-s*.45:s*.1;g.add(bw)}
      // orecchie
      if(o.ears==='elfo'){var ea=pm(gK(.1,.42,6),sk,s*.52,5.18,0);ea.rotation.z=-s*1.0;g.add(ea)}
      else g.add(pm(gS(o.ears==='grandi'?.16:.1,8,6),sk,s*.53,5.03,0,false));
      {var gu=pm(gS(.1,12,8),mc(o.blush?0xf07a72:0xe9977c,.9),s*.335,4.93,.365,false);gu.scale.set(1,.72,.35);gu.rotation.y=s*.75;if(o.blush||o.skin>0xd00000)g.add(gu)}
      if(o.freckles)for(var q=0;q<3;q++)g.add(pm(gS(.018,4,3),mc(0x8a4a2a,.8),s*(.22+q*.05),4.98-q*.03,.47,false));
      if(o.jewel==='orecchini')g.add(pm(gS(.05,6,4),gold2,s*.52,4.9,.02,false));
    });
    // naso
    if(o.nose==='lungo'){var n=pm(gK(.08,.3,8),sk,0,4.98,.62,false);n.rotation.x=PI/2;g.add(n)}else g.add(pm(gS(o.nose==='piccolo'?.06:.1,10,8),sk,0,4.98,.55,false));
    // bocca
    var M0=o.mouth;
    if(M0==='sorriso'){var sm=pm(gT(.1,.02,5,12,PI),DARK,0,4.86,.48,false);sm.rotation.z=PI;g.add(sm)}
    else if(M0==='neutra')g.add(pm(gB(.14,.025,.02),DARK,0,4.83,.5,false));
    else if(M0==='stupita'){var mo=pm(gS(.05,8,6),DARK,0,4.8,.5,false);mo.scale.y=1.4;g.add(mo)}
    else if(M0==='ghigno'){var gh=pm(gT(.09,.02,5,12,PI*.7),DARK,.03,4.86,.48,false);gh.rotation.z=PI+.3;g.add(gh)}
    else if(M0==='lingua'){var l1=pm(gT(.1,.02,5,12,PI),DARK,0,4.86,.48,false);l1.rotation.z=PI;g.add(l1);g.add(pm(gS(.05,8,6),mc(0xd85a6a,.6),.03,4.76,.5,false))}
    // occhiali
    if(o.glasses==='tondi'){[-1,1].forEach(function(s){g.add(pm(gT(.12,.025,6,16),mc(0x1a1a1a,.4,.6),s*.19,5.1,.53,false))});g.add(pm(gB(.14,.025,.025),mc(0x1a1a1a,.4,.6),0,5.12,.55,false))}
    else if(o.glasses==='monocolo'){g.add(pm(gT(.12,.02,6,16),gold2,.19,5.1,.54,false));var ch=pm(gC(.008,.008,.6,4),gold2,.32,4.8,.45,false);ch.rotation.z=.3;g.add(ch)}
    else if(o.glasses==='benda'){g.add(pm(gS(.12,10,8),mc(0x111111,.6),.19,5.1,.49,false));var bd=pm(gT(.54,.02,4,24),mc(0x111111,.6),0,5.15,.05,false);bd.rotation.x=PI/2;bd.rotation.y=.25;g.add(bd)}
    
    return g},
  head:function(o,X){var g=new T.Group(),h=X.hat;
    if(o.head==='brim'){g.add(pm(gC(.95,.95,.07,32),h,0,5.5,.05));g.add(pm(gC(.5,.58,.55,24),h,0,5.8,.05));var f=pm(gK(.07,.9,6),mc(0xe8dcc0,.7),.5,6.0,.1);f.rotation.z=-.5;g.add(f)}
    else if(o.head==='hood'){var hd=pm(gS(.68,26,18,0,PI*2,0,PI*.64),h,0,5.1,-.02);hd.rotation.x=-.86;hd.scale.set(1,1.08,1.05);g.add(hd);}
    else if(o.head==='beret'){var be=pm(gS(.62,20,10),h,.08,5.52,-.02);be.scale.set(1,.32,1);be.rotation.z=-.18;g.add(be);g.add(pm(gC(.04,.04,.14,6),h,.06,5.74,0))}
    else if(o.head==='top'){g.add(pm(gC(.8,.8,.06,28),h,0,5.48,.02));g.add(pm(gC(.46,.46,1.05,22),h,0,6.02,.02));g.add(pm(gC(.47,.47,.16,22),mc(0x8a1a1a,.6),0,5.6,.02))}
    else if(o.head==='bandana'){g.add(pm(gS(.58,20,12,0,PI*2,0,PI*.42),h,0,5.1,-.03));g.add(pm(gS(.12,8,6),h,0,5.2,-.6))}
    else if(o.head==='crown'){var cr=new T.Group();cr.position.set(0,5.52,.02);g.add(cr);cr.add(pm(gC(.46,.46,.22,20,true),gold2,0,0,0));
      for(var k=0;k<6;k++){var a=k/6*PI*2;cr.add(pm(gK(.09,.3,4),gold2,Math.cos(a)*.44,.24,Math.sin(a)*.44));cr.add(pm(gS(.05,6,4),mc(k%2?0xc82a2a:0x2a6ac8,.3),Math.cos(a)*.47,0,Math.sin(a)*.47,false))}}
    else if(o.head==='elmo'){g.add(pm(gS(.6,20,12,0,PI*2,0,PI*.5),steel,0,5.12,-.02));g.add(pm(gB(.08,.5,.08),steel,0,5.05,.6));var cr2=pm(gB(.06,.3,1.0),h,0,5.75,-.05);g.add(cr2)}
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
function braccio(q,X){var a=new T.Group();a.position.set(q*.93,2.78,0);a.add(pm(gS(.36,16,12),X.robe,0,0,0));var b=pm(gC(.25,.34,1.0,16),X.robe,q*.2,-.52,.02);b.rotation.z=q*.36;a.add(b);var p=pm(gC(.33,.35,.2,16),X.collar,q*.375,-.99,.02);p.rotation.z=q*.36;a.add(p);var m=pm(gS(.29,16,12),X.skin,q*.44,-1.22,.04);a.add(m);var d=pm(gS(.11,10,8),X.skin,q*.24,-1.16,.2);a.add(d);
  var h=new T.Group();h.position.set(q*.44,-1.26,.1);h.rotation.x=1.05;a.add(h);a.userData.mano=h;return a}
function gamba(q){var l=new T.Group();l.position.set(q*.5,1.05,0);var C=mc(0x4a3326,.9),B=mc(0x6b4022,.75);l.add(pm(gC(.36,.31,.6,14),C,0,-.28,0));l.add(pm(gC(.35,.33,.34,14),B,0,-.6,0));l.add(pm(gC(.4,.4,.12,14),mc(0x8a5830,.8),0,-.42,0));var s=pm(gS(.4,16,12),B,0,-.8,.16);s.scale.set(.88,.62,1.25);l.add(s);var u=pm(gC(.37,.37,.08,16),mc(0x2c1a10,.9),0,-1.0,.16);u.scale.z=1.3;l.add(u);return l}
var FIGKEYS={hair:['hair'],beard:['beard'],eyes:['face'],brows:['face'],mouth:['face'],nose:['face'],ears:['face'],blush:['face'],freckles:['face'],glasses:['face'],jewel:['face','collar'],head:['head'],collar:['collar'],prop:['prop'],outfit:['outfit'],cape:['cape']};
var FIGCOL={robe:'robe',skin:'skin',hairc:'hair',hatc:'hat',collarc:'collar',beltc:'belt',capec:'cape'};
function figScale(F){var b=BODYS[F.o.body]||BODYS.normale,h=HEIGHTS[F.o.height]||1;F.root.scale.set(b[0],h*b[1],b[0])}
function figure(o,own){
  o=normFig(o);
  function MM(c,r){return own?new T.MeshStandardMaterial({color:new T.Color(c).convertSRGBToLinear(),roughness:r}):mc(c,r)}
  var X={robe:MM(o.robe,.88),skin:MM(o.skin,.55),hair:MM(o.hairc||0x2a1a10,.95),hat:MM(o.hatc||0x2a1a10,.8),collar:MM(o.collarc||0xcfc2a2,.9),belt:MM(o.beltc||0x1a0f09,.6),cape:new T.MeshStandardMaterial({color:new T.Color(o.capec||0x6a1a2a).convertSRGBToLinear(),roughness:.85,side:T.DoubleSide})};
  var g=new T.Group(),r=new T.Group(),B=new T.Group(),H=new T.Group(),HI=new T.Group();g.add(r);r.add(B);H.position.y=HN;B.add(H);HI.scale.setScalar(HK);HI.position.set(0,HY-HN-5.05*HK,-.08*HK);H.add(HI);
  var head=pm(gS(.545,32,24),X.skin,0,5.05,.04);head.scale.set(1,.97,.95);HI.add(head);
  var A=[-1,1].map(function(q){var a=braccio(q,X);B.add(a);return a}),L=[-1,1].map(function(q){var l=gamba(q);r.add(l);return l}),P={};
  var F=g.userData.fig={o:o,X:X,P:P,own:!!own,root:r,B:B,H:H,A:A,L:L,ph:Math.random()*9,su:0};
  F.dove=function(k,p){return k==='prop'?(p.userData.in==='A0'?A[0].userData.mano:p.userData.in==='A1'?A[1].userData.mano:p.userData.in==='HI'?HI:B):k==='hair'||k==='beard'||k==='face'||k==='head'?HI:B};
  Object.keys(FIGPART).forEach(function(k){P[k]=FIGPART[k](o,X);F.dove(k,P[k]).add(P[k])});
  figScale(F);anima(g,0,0,{fermo:1});return g;
}
/* vita del pupazzo: passo, respiro, battito di ciglia, saluto. st: {va, siede, su (braccio destro alzato), saluta, fermo} */
function anima(g,t,dt,st){var F=g.userData.fig;if(!F)return;t+=F.ph;var o=F.o,A=F.A,L=F.L,k=st.fermo?1:Math.min(1,dt*12),w=Math.sin(t*11.5),b=Math.sin(t*1.9);
  function v(ob,ax,x){ob.rotation[ax]+=(x-ob.rotation[ax])*k}
  var cor=o.outfit==='abito'?.35:1,dx=o.prop==='boccale'||o.prop==='spada'||st.su?-1.05:null,sx=o.prop==='libro'||o.prop==='lanterna'?-1.05:null;if(o.prop==='liuto'){dx=-.75;sx=-.95}
  v(L[0],'x',st.siede?-1.45:st.va?w*.85*cor:0);v(L[1],'x',st.siede?-1.45:st.va?-w*.85*cor:0);
  v(A[0],'x',sx!=null?sx+b*.03:st.siede?-.75:st.va?-w*.75:b*.04);v(A[1],'x',dx!=null?dx+b*.03:st.siede?-.75:st.va?w*.75:-b*.04);
  v(A[0],'z',o.prop==='liuto'?.35:-.06-b*.02);v(A[1],'z',st.saluta>0?2.5+Math.sin(t*13)*.35:o.prop==='liuto'?-.3:.06+b*.02);
  F.B.position.y=st.va?Math.abs(Math.cos(t*11.5))*.1:b*.025;F.B.rotation.x=st.va?.07:0;F.B.rotation.z=st.va?w*.035:0;F.H.rotation.y=st.va?0:Math.sin(t*.55)*.2;F.H.rotation.z=st.va?-w*.03:b*.02;F.H.rotation.x=st.va?-.05:Math.sin(t*.8)*.03;
  var fa=F.P.face.userData,bl=(t%3.7)<.13?.1:1;if(fa.o0)fa.o0.scale.y=fa.o1.scale.y=bl}
/* cambia un solo attributo senza ricostruire il pupazzo */
function updateFigure(g,field,val){
  var F=g.userData.fig;if(!F)return false;F.o[field]=val;
  if(field==='body'||field==='height'){figScale(F);return true}
  if(FIGCOL[field]){if(!F.own)return false;F.X[FIGCOL[field]].color.setHex(val).convertSRGBToLinear();return true}
  (FIGKEYS[field]||[]).forEach(function(k){var old=F.P[k],nw=FIGPART[k](F.o,F.X);if(old.parent)old.parent.remove(old);F.dove(k,nw).add(nw);F.P[k]=nw});
  return true;
}
