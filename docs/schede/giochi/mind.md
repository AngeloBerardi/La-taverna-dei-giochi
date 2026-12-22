# mind — La Mente

Taglia: **piccolo** · Onda: **2D** · Stato: **fatta** (dicembre 2026; prova `run.py banda_e_menti`)

## Scopo
La tensione del silenzio: pochi elementi, grandi, al centro.

## Osservato (390×844 e 1366×768, partita di prova)
- PC: colonna di 590 px; metà schermo vuoto.
- Telefono: pila, posti e mano piccoli, grande vuoto in mezzo.
- La mano mostra una sola carta giocabile ma c’è anche il bottone «Gioca la più bassa»: due strade per la stessa cosa.

## Telefono
- Pila grande al centro; la propria carta più bassa è il bottone (tocco sulla carta).
- «Fermi» e shuriken in basso, larghi, al pollice.

## PC
- Posti attorno alla pila, carte grandi.
- Spazio = gioca la più bassa, F = fermi, S = shuriken.

## Fatto quando
- Il centro occupa almeno metà altezza.
- Errore: le carte bruciate restano visibili per 2 secondi accanto a chi le aveva.
- Valgono i criteri comuni di `00-piano.md`; `npm run verifica` e il test del gioco passano.

## File
- src/js/app/20-the-mind.js
- nuovo src/css/file della Mente (regole oggi in `20-lobby-campeggio-e-sala.css`, spostate dall’onda 0)
- tests/test_mind.js
- src/js/app/22gf-mosse-banda-mente.js (voli, ultima mossa, tasti delle Menti; sostituisce le righe `gang`, `mind`, `mindx` di `22gd-mosse.js`)
