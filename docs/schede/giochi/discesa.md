# discesa — Dungeon in una Carta

Taglia: **medio** · Onda: **3B** · Stato: **fatta** (dicembre 2026: dadi da toccare o trascinare, raggio e bersagli subito, danno previsto, zona minacciata) (vedi `00-piano.md`, i componenti comuni si usano e non si riscrivono)

## Scopo
Assegnare i dadi alle azioni si capisce senza il manuale.

## Osservato (390×844 e 1366×768, partita di prova)
- I tre dadi sono in fondo senza scritta che dica cosa fare né dove metterli.
- Eroe e mostri sono emoji.
- PC: colonna di 590 px, griglia di 280 px.
- Caselle raggiungibili e bersagli compaiono solo dopo aver scelto l’azione (dal codice).

## Telefono
- Quattro caratteristiche come caselle dove trascinare o toccare il dado.
- Raggio di movimento e attacco visibili già alla scelta del dado, non solo dopo aver scelto l’azione.

## PC
- Carta dungeon grande a sinistra, eroe, mostri e registro a destra.
- Tasti 1–3 dadi, Invio fine turno; minaccia del mostro al passaggio.

## Riferimento
- `docs/rules/discesa-tascabile.md`.

## Fatto quando
- Al primo turno c’è una frase che dice il passo successivo.
- Si vede il danno previsto prima di chiudere il turno.
- Valgono i criteri comuni di `00-piano.md`; `npm run verifica` e il test del gioco passano.

## File
- src/js/app/22c-discesa-tascabile.js
- src/css/22-discesa-tascabile.css
- tests/test_discesa.js
