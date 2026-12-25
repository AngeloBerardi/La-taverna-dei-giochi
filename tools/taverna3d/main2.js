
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

