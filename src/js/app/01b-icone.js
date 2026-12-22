/* ---- Icone a tratto (SVG, currentColor): al posto delle emoji nell'interfaccia ---- */
const ICONE={
 incudine:'<path d="M3 7h14c0 2 2 3 4 3-1 2-3 3-6 3h-3l1 4h3v3H6v-3h3l1-4H9C6 13 4 11 3 7z"/>',
 armatura:'<path d="M8 3L3 7l3 4 2-1v11h8V10l2 1 3-4-5-4c-1 2-5 2-8 0z"/>',pozione:'<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M8 15h8"/>',
 libro:'<path d="M12 6c-2-2-5-2-8-1v13c3-1 6-1 8 1 2-2 5-2 8-1V5c-3-1-6-1-8 1zM12 6v13"/>',indietro:'<path d="M8 5L3 10l5 5M3 10h11a5 5 0 0 1 0 10h-3"/>',
 chat:'<path d="M4 5h16v11H9l-5 4z"/>',megafono:'<path d="M3 10v4h4l8 5V5L7 10zM18 9a4 4 0 0 1 0 6"/>',bilancia:'<path d="M12 3v17M7 20h10M4 8h16M4 8l-2.5 6h5zM20 8l-2.5 6h5z"/>',scambio:'<path d="M4 8h14l-3-3M20 16H6l3 3"/>',spunta:'<path d="M4 12l5 5L20 6"/>',
 nota:'<path d="M9 18V5l10-2v13M9 18a3 3 0 1 1-3-3M19 16a3 3 0 1 1-3-3"/>',
 ingr:'<circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3"/>',x:'<path d="M5 5l14 14M19 5L5 19"/>',
 star:'<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/>',fuoco:'<path d="M12 3c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-6 1-10z"/>',
 dado:'<rect x="4" y="4" width="16" height="16"/><circle cx="9" cy="9" r="1" fill="currentColor"/><circle cx="15" cy="15" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
 moneta:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/>',borsa:'<path d="M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2"/>',
 utente:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-7 8-7s8 3 8 7"/>',coppa:'<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4v2a3 3 0 0 0 4 3M16 6h4v2a3 3 0 0 1-4 3M12 13v4M8 20h8"/>',
 boccale:'<path d="M5 6h10v13H5zM15 9h3a2 2 0 0 1 0 6h-3M5 6c0-2 3-3 5-2 2-1 5 0 5 2"/>',globo:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
 tv:'<rect x="3" y="5" width="18" height="12"/><path d="M8 21h8M12 17v4"/>',cestino:'<path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13"/>',
 corona:'<path d="M3 18L5 7l5 5 2-7 2 7 5-5 2 11z"/>',teschio:'<path d="M12 3a8 8 0 0 0-8 8c0 3 1.6 5 4 6v3h8v-3c2.4-1 4-3 4-6a8 8 0 0 0-8-8zM9 12h.01M15 12h.01"/>',
 stretta:'<path d="M3 12l5-5 4 3 4-3 5 5-9 8z"/>',medaglia:'<circle cx="12" cy="9" r="6"/><path d="M8 14l-2 7 6-3 6 3-2-7"/>',
 play:'<path d="M7 4L19 12 7 20z" fill="currentColor"/>',menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',casa:'<path d="M3 11l9-7 9 7v9H4z"/>', amici:'<path d="M3 20c0-4 3-6 6-6s6 2 6 6M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M17 6a2.5 2.5 0 0 1 0 5M18 14c2 .5 3 2.5 3 6"/>',spada:'<path d="M5 19L17 7l2-4 2 0-1 3-4 2zM5 19l-2 2M8 16l2 2"/>',
 plus:'<path d="M12 4v16M4 12h16"/>',chiave:'<path d="M5 9h14M5 15h14M10 4L8 20M16 4l-2 16"/>',
 pugnale:'<path d="M5 19L15 9M13 7l4 4M15 9l4-4M3 21l2-2"/>',scintilla:'<path d="M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z"/>',croce:'<path d="M10 3h4v7h7v4h-7v7h-4v-7H3v-4h7z"/>',freccia:'<path d="M4 20L20 4M10 4h10v10"/>',
 cuore:'<path d="M12 20L4 12a5 5 0 0 1 8-6 5 5 0 0 1 8 6z"/>',scudo:'<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/>',passi:'<path d="M8 4v6M6 12h4v5H6zM16 7v6M14 15h4v5h-4z"/>',
 sole:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',luna:'<path d="M20 14a8 8 0 1 1-9-10 6 6 0 0 0 9 10z"/>',bersaglio:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/>',
 diario:'<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11M9 8h6"/>', porta:'<path d="M6 21V4h12v17M3 21h18M14 12h.01"/>',
 };
const ic=(n,s=20)=>`<svg class="ico" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true">${ICONE[n]||''}</svg>`;
