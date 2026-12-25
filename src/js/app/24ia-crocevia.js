/* ---- Crocevia: collega i pulsanti della home ai posti del mondo 3D. Un tocco su un elemento con `data-cv` (nome del posto) fa camminare
   il personaggio fin lì, poi parte l'azione vera; un secondo tocco salta la camminata. Senza 3D (o con movimento ridotto) l'azione è immediata. ---- */
const Crocevia=(()=>{
 const K={passa:false,verso:''};
 function parte(t){if(K.passa||RM||!casa3()||!L3D.dbg())return false;
  const a=t.dataset.a,v=t.dataset.v;K.verso=t.dataset.cv;const hm=document.querySelector('.hm');if(hm)hm.classList.add('via');
  // in un secondo momento: un click() dentro il click dello stesso bottone il browser lo ignora
  L3D.vai(K.verso,()=>setTimeout(()=>{K.verso='';const b=document.querySelector(`.hm [data-cv][data-a="${a}"]${v?`[data-v="${v}"]`:''}`),h=document.querySelector('.hm.via');if(h)h.classList.remove('via');
   if(!b||b.disabled)return;K.passa=true;b.click();K.passa=false},0));return true}
 return{parte,K};
})();
