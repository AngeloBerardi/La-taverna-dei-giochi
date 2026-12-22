# accordi — Armonie

Taglia: **medio** · Onda: **1C** · Stato: **fatta** (dicembre 2026) (vedi `00-piano.md`, i componenti comuni si usano e non si riscrivono)

## Scopo
È il modello degli altri (anteprima, conferma, annulla): resta da sistemare il telefono.

## Osservato (390×844 e 1366×768, partita di prova)
- Telefono: plancia piccola (un terzo di schermo), riquadro punteggi e fasi la comprimono; sotto avanza spazio vuoto.
- Telefono: 28 bersagli sotto 40 px.
- PC: ottimo; in alto a destra «Regole» si sovrappone a musica, opzioni ed Esci.
- Presa e posa dei dischi senza volo dal centro alla plancia (dal codice, non provata a occhio).

## Telefono
- Plancia che prende l’altezza libera; regole di punteggio nel foglio.
- Linguette «Carte / Animali» con contenuto subito sotto, senza buco.

## PC
- Correggere la sovrapposizione in alto a destra.
- Volo dei dischi dal centro alla casella; tasti 1–3 scelgono il disco.

## Riferimento
- [Pagina BGA del gioco di riferimento](https://en.boardgamearena.com/gamepanel?game=harmonies); `docs/rules/accordi.md` ha il «Riferimento visivo».

## Fuori scopo / attenzioni
- `22r` è 35 KB: se cresce, spezzarlo.

## Fatto quando
- 390×844: esagoni di almeno 48 px.
- Nessuna sovrapposizione fra le icone in alto a 1100, 1366, 1920 px.
- Valgono i criteri comuni di `00-piano.md`; `npm run verifica` e il test del gioco passano.

## File
- src/js/app/22r-accordi.js (disegni), src/js/app/22r2-accordi-vista.js (vista e comandi)
- src/css/29h-accordi.css
- tests/test_accordi.js
