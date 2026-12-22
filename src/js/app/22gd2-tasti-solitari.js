/* ================= TASTI IN PIÙ DEI GIOCHI DA SOLI =================
   Oltre a quelli comuni (22gb-tastiera.js): Furfante A arma, M mani, F scappa; Dungeon V, A, D, T = Velocità, Attacco, Difesa, Gittata per il dado scelto;
   Isola Ctrl+Z annulla la mossa. Si ascolta in cattura: se il tasto è usato qui, la tastiera comune non lo vede (preventDefault). */
const TASTI_SOLI={
 scoundrel(k){if(k==='f')return['srun'];if((k==='a'||k==='m')&&ui.ssel!=null)return['sfight',(k==='a'?'w':'b')+ui.ssel];return null},
 discesa(k){const c={v:'S',a:'A',d:'D',t:'R'}[k];return c&&G.phase==='energy'&&dSt().sel!=null?['dslot',c]:null},
 island:(k,e)=>k==='z'&&(e.ctrlKey||e.metaKey)?['iundo']:null
};
document.addEventListener('keydown',e=>{if(!(ui.screen==='game'&&G)||ui.tv||e.altKey||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName||''))return;const f=TASTI_SOLI[G.g];if(!f||G.g!=='island'&&(e.ctrlKey||e.metaKey)||Tasti.finestra())return;
 const r=f(e.key.toLowerCase(),e);if(!r)return;e.preventDefault();if(r[0]==='srun'){const b=document.querySelector('[data-a="srun"]');if(!b||b.disabled)return}gameClick(r[0],r[1])},true);
