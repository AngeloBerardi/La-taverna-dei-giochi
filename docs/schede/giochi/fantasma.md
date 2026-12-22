# fantasma — Il Ricercato di Londra

Taglia: **grande** · Onda: **1E** · Stato: **fatta** (vedi `00-piano.md`, i componenti comuni si usano e non si riscrivono)

## Scopo
La mappa è il gioco: tutta visibile, zoom a piacere, mosse possibili con il mezzo.

## Osservato (390×844 e 1366×768, partita di prova)
- PC: la mappa parte ingrandita a dismisura (nodi di 70 px, circa 12 su 64 visibili, tagliata sopra e sotto): quasi ingiocabile.
- Telefono: se ne vede meno di metà; zoom solo con «−/+», niente vista intera.
- La sequenza dei mezzi usati dal fuggitivo, cuore della deduzione, è una fila di quadratini fuori dal tabellone, senza i posti dei turni ancora da giocare.
- Il nome del fuggitivo è tagliato nel pannello a destra.

## Telefono
- Apertura sulla mappa intera, pizzica per ingrandire, centra su di me.
- Binario dei 24 turni con i mezzi usati, sempre visibile in una striscia.
- Scelta la casella: fumetto con i mezzi possibili e biglietti residui.

## PC
- Mappa intera adattata al riquadro (viewBox), rotella zoom, trascinamento.
- Registro del fuggitivo e biglietti dei detective a destra.
- Passando su un nodo: collegamenti evidenziati per mezzo.

## Riferimento
- [Componenti del gioco vero](https://en.wikipedia.org/wiki/Scotland_Yard_(board_game)); `docs/rules/caccia-al-fantasma.md`.

## Fatto quando
- Apertura: tutti i 72 nodi visibili su entrambi.
- Si legge in ogni momento la sequenza dei mezzi usati dal fuggitivo.
- Valgono i criteri comuni di `00-piano.md`; `npm run verifica` e il test del gioco passano.

## File
- src/js/app/22n-fantasma.js
- src/css/29e-fantasma.css
- src/js/motori/33-fantasma.js (solo lettura)
- tests/test_fantasma.js
