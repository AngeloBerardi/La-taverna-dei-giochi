# island — L’isola dei predatori

Taglia: **piccolo** · Onda: **3B** · Stato: **fatta** (dicembre 2026: frecce verso le prede, prede illuminate, carte più grandi, potere al passaggio del mouse, Ctrl+Z) (vedi `00-piano.md`, i componenti comuni si usano e non si riscrivono)

## Scopo
Si capisce chi può mangiare chi prima di toccare.

## Osservato (390×844 e 1366×768, partita di prova)
- Già buona: isola, carte disegnate, annulla.
- Le mosse legali non si vedono prima di scegliere; il potere dell’animale richiede un tocco.
- PC: registro grande quasi vuoto, carte 62×86 px con molto mare intorno.
- Lo stendardo d’apertura resta sopra le carte per qualche istante.

## Telefono
- Scelto il predatore: prede legali illuminate, il resto attenuato.

## PC
- Carte che scalano con l’altezza.
- Potere al passaggio del mouse; Ctrl+Z annulla.

## Fatto quando
- Ogni selezione mostra le prede legali (o dice che non ce ne sono).
- 1366×768: carte alte almeno 120 px.
- Valgono i criteri comuni di `00-piano.md`; `npm run verifica` e il test del gioco passano.

## File
- src/js/app/18-isola.js
- src/css/16-isola.css
- tests/test_isola.js
