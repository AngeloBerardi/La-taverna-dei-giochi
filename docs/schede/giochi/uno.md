# uno — Ultima Carta

Taglia: **medio** · Onda: **2C** · Stato: **fatta** (dicembre 2026; tavolo comune in `22gf-giro.js` e `24a-giro.css`) (vedi `00-piano.md`, i componenti comuni si usano e non si riscrivono)

## Scopo
Pila grande, mano giocabile evidente, avversari con il ventaglio coperto.

## Osservato (390×844 e 1366×768, partita di prova)
- Buona leggibilità del colore; le carte non giocabili attenuate.
- Mano a 9 carte: si vede mezzo valore di ciascuna.
- PC: avversari solo in elenco, tavolo senza senso di giro.
- Il grido finale e la denuncia vanno trovati fra i comandi.

## Telefono
- Mano su due file oltre 8 carte, ordinata per colore.
- Bottone «ULTIMA» grande quando serve.

## PC
- Avversari attorno al tavolo con dorsi, freccia del giro, volo delle carte pescate.
- 1–9 giocano, P pesca, U grida.

## Riferimento
- `docs/rules/uno.md`.

## Fatto quando
- Con 15 carte ogni valore è leggibile.
- +2/+4 subiti si vedono arrivare sul bersaglio.
- Valgono i criteri comuni di `00-piano.md`; `npm run verifica` e il test del gioco passano.

## File
- src/js/app/22i-uno.js
- src/css/28-uno.css
- tests/test_uno.js
