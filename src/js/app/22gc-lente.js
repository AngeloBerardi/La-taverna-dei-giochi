/* ================= INGRANDISCI CARTA =================
   Con il mouse: fermandosi su una carta piccola compare grande di fianco. Sul telefono: tenendola premuta; il tocco che ne segue non la gioca.
   Vale per le carte di tutti i giochi; per altri pezzi basta scrivere data-lente nella vista. Le carte coperte non si ingrandiscono. */
const Lente={el:null,t:0,da:null,ferma:0,/* un gioco può disegnare apposta la carta grande: l'elemento ha data-grande, qui c'è chi la disegna */grandi:{},
 COSA:'.card,.mcd,.pc,.uc,.kc,.tc[style],.ac-card,.fg-feat,.fg-pool,.hc2,.vpt,.rl-mc .card,[data-lente]',
 NO:'.back,.empty,.jolly0,#fx *,.modal .shopi *',
 bersaglio(t){if(!t||!t.closest||ui.screen!=='game'||ui.tv)return null;const e=t.closest(Lente.COSA);return e&&e.closest('#app')&&!e.matches(Lente.NO)?e:null},
 apri(e,mouse){Lente.chiudi();if(!e.isConnected)return;const r=e.getBoundingClientRect();if(!r.width||(mouse&&r.width>170))return;
  const g=e.dataset.grande&&Lente.grandi[G.g],c=g?g(e.dataset.grande):clonaPezzo(e),lw=g?64:e.offsetWidth,lh=g?96:e.offsetHeight||r.height,k=Math.min((mouse?250:270)/lw||4,(innerHeight*(mouse?.62:.6))/lh,6),d=document.createElement('div');d.className='lente'+(mouse?' m':'');c.style.zoom=k.toFixed(2);c.style.margin='0';c.style.transform='none';c.style.position='relative';c.style.left=c.style.top='auto';
  const nome=(e.getAttribute('aria-label')||e.getAttribute('title')||'').trim();d.appendChild(c);if(nome){const p=document.createElement('p');p.textContent=nome;d.appendChild(p)}document.body.appendChild(d);Lente.el=d;Lente.da=e;
  if(mouse){const w=d.offsetWidth,h=d.offsetHeight,x=r.right+14+w<innerWidth?r.right+14:Math.max(8,r.left-14-w),y=Math.max(8,Math.min(innerHeight-h-8,r.top+r.height/2-h/2));d.style.left=x+'px';d.style.top=y+'px'}},
 chiudi(){clearTimeout(Lente.t);Lente.t=0;if(!Lente.el)return false;Lente.el.remove();Lente.el=null;Lente.da=null;return true}
};
document.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse'||e.buttons)return;const b=Lente.bersaglio(e.target);if(b&&b===Lente.da)return;Lente.chiudi();if(b)Lente.t=setTimeout(()=>Lente.apri(b,true),520)});
document.addEventListener('pointerdown',e=>{Lente.chiudi();if(e.pointerType==='mouse')return;const b=Lente.bersaglio(e.target);if(!b)return;Lente.x=e.clientX;Lente.y=e.clientY;Lente.t=setTimeout(()=>{Lente.apri(b,false);if(Lente.el)Lente.ferma=1},430)},true);
document.addEventListener('pointermove',e=>{if(Lente.t&&!Lente.el&&e.pointerType!=='mouse'&&Math.hypot(e.clientX-Lente.x,e.clientY-Lente.y)>10)Lente.chiudi()},{passive:true});
['pointerup','pointercancel'].forEach(n=>document.addEventListener(n,e=>{if(e.pointerType!=='mouse'){Lente.chiudi();if(Lente.ferma)setTimeout(()=>{Lente.ferma=0},350)}},true));
document.addEventListener('click',e=>{if(Lente.ferma){Lente.ferma=0;e.preventDefault();e.stopImmediatePropagation()}},true);
document.addEventListener('contextmenu',e=>{if(Lente.bersaglio(e.target)&&(Lente.el||Lente.t))e.preventDefault()});
addEventListener('scroll',()=>Lente.chiudi(),{passive:true,capture:true});
