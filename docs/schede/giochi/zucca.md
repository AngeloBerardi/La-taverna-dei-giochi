# zucca — Teste Matte

Taglia: **piccolo** · Onda: **3C** · Stato: **fatta** (dicembre 2026) (vedi `00-piano.md`, i componenti comuni si usano e non si riscrivono)

## Scopo
Il percorso è un tabellone e la prova ha cronometro grande.

## Osservato (390×844 e 1366×768, partita di prova)
- Percorso = griglia 8×5 di quadrati: non si capisce il verso di marcia.
- PC: griglia di 390 px in un tavolo di 900.
- Legenda dei colori assente.

## Telefono
- Percorso a serpente con frecce e traguardo, legenda delle categorie.
- Carta della prova e cronometro (già presenti) a tutto schermo, con bottoni grandi.

## PC
- Tabellone a tutta altezza.
- Spazio = avvia/ferma.

## Riferimento
- `docs/rules/zucca-matta.md`.

## Fatto quando
- Verso e categoria di ogni casella chiari.
- Le pedine avanzano con animazione.
- Valgono i criteri comuni di `00-piano.md`; `npm run verifica` e il test del gioco passano.

## File
- src/js/app/22m-zucca.js
- src/css/29d-zucca.css
- tests/test_zucca.js
