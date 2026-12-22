# rlegacy — Regicidio: la Campagna

Taglia: **medio** · Onda: **2B** · Stato: **fatta** (dicembre 2026). Prova: `run.py regicidi` e `run.py regicide_legacy`

## Scopo
La campagna si gioca su un tavolo vero anche al PC.

## Osservato (390×844 e 1366×768, partita di prova)
- PC: colonna di circa 500 px in mezzo a 1366; il resto è vuoto, niente registro né giocatori a lato.
- Telefono: carte in mano sovrapposte, nome e tipo illeggibili (7 carte).
- Pile Riserva/Scarti/Banditi minuscole; la barra degli incarichi sono quadratini senza legenda.
- Il titolo va su due righe sul telefono.

## Telefono
- Mano su due file oltre 6 carte (`fanRowsH`), valore e seme sempre scoperti.
- Legenda o tocco sui quadratini della campagna.
- HUD comune: registro e giocatori nei fogli in basso.

## PC
- HUD comune a due colonne: nemico e campo a sinistra, giocatori, comandi e registro a destra.
- Ingrandimento della carta al passaggio del mouse.
- Tasti come in `regicide.md`.

## Riferimento
- `docs/rules/regicide-legacy.md` ha già il «Riferimento visivo».

## Fuori scopo / attenzioni
- La schermata TV (`24u`) non si tocca.

## Fatto quando
- 1366×768: il tavolo usa almeno il 60% della larghezza.
- Ogni carta in mano mostra valore e seme.
- Valgono i criteri comuni di `00-piano.md`; `npm run verifica` e il test del gioco passano.

## File
- src/js/app/22p-regicide-legacy.js
- src/js/app/22o-rl-arte.js (solo se cambiano le carte)
- src/css/29f-regicide-legacy.css
- tests/test_regicide_legacy.js
