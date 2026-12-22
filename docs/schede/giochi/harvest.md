# harvest — Valle del Raccolto

Taglia: **grande** · Onda: **3B** · Stato: **fatta** (dicembre 2026: valle recintata intera, punti previsti su ogni casella, tessere illustrate) (vedi `00-piano.md`, i componenti comuni si usano e non si riscrivono)

## Scopo
Si vede la valle intera come un tabellone, con le fattorie di ognuno e i punti.

## Osservato (390×844 e 1366×768, partita di prova)
- Il tabellone non esiste: si disegnano solo le carte posate, le caselle libere e i confini della valle non si vedono.
- Carte = quadrati con emoji; nessuna illustrazione.
- Telefono: nomi dei giocatori spariti dalle pillole (resta un frammento).
- PC: colonna centrale, carte di 60 px.
- Punteggio per tipo (ortaggi, frutta, grano) visibile solo a fine partita.

## Telefono
- Griglia completa della valle sempre disegnata; caselle legali illuminate.
- Posti comuni con nome, punti e dettaglio al tocco.
- Illustrazioni SVG originali per carte e trattore.

## PC
- Valle grande a sinistra, mercato e punteggi dettagliati a destra.
- Anteprima al passaggio con «+N punti».

## Fuori scopo / attenzioni
- La TV usa `.hcell` in `46-tv-tavoli.css`: controllare che non cambi.

## Fatto quando
- Valle e limiti visibili dal primo turno.
- Ogni mossa mostra il guadagno previsto prima della conferma.
- Nessuna emoji come pezzo di gioco.
- Valgono i criteri comuni di `00-piano.md`; `npm run verifica` e il test del gioco passano.

## File
- src/js/app/21-harvest-valley.js
- nuovo CSS del gioco (regole spostate dall’onda 0 da `20-lobby…`)
- src/js/motori/12-harvest-valley.js (solo `score` per l’anteprima)
- tests/test_harvest.js
