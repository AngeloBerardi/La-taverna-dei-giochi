# valle — Terre di Cascata

Taglia: **medio** · Onda: **1C** · Stato: **fatta** (dicembre 2026) (vedi `00-piano.md`, i componenti comuni si usano e non si riscrivono)

## Scopo
La propria valle grande, il sentiero sotto il dito, gli obiettivi a richiesta.

## Osservato (390×844 e 1366×768, partita di prova)
- Il riquadro obiettivi occupa un quarto dello schermo sopra la mappa.
- Animali sulle tessere come emoji di 10 px: illeggibili.
- PC: colonna di 520 px, mappa piccola.
- Telefono: nomi ridotti a «A..», «B..»; non si vedono le valli altrui senza cambiare vista.

## Telefono
- Obiettivi chiusi in una riga di icone (tocco = testo).
- Mappa a tutto spazio con trascina e pizzica.
- Animali disegnati, grandi; punteggio per specie aggiornato accanto.

## PC
- Mappa a sinistra, obiettivi e punteggi sempre aperti a destra, miniature delle altre valli.
- Anteprima della tessera al passaggio, R ruota, rotella zoom.

## Riferimento
- `docs/rules/valle-selvaggia.md`: aggiungere il «Riferimento visivo».

## Fatto quando
- Animali ammessi leggibili a 390 px.
- Piazzare tessera e segnalino: anteprima, annulla e punti previsti.
- Valgono i criteri comuni di `00-piano.md`; `npm run verifica` e il test del gioco passano.

## File
- src/js/app/22b-valle-selvaggia.js (vista), src/js/app/22b2-valle-disegni.js (disegni e mappa)
- src/css/21-valle-selvaggia.css
- src/js/motori/14-valle-selvaggia.js (solo lettura)
- tests/test_valle.js
