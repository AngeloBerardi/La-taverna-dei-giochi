# regix — Regicidio X

Taglia: **piccolo** · Onda: **2B** · Stato: **fatta** (dicembre 2026). Stessa vista di Regicidio; anche la scalata della torre è nel guscio comune

## Scopo
Stesso tavolo di Regicidio, con classi e tratti leggibili senza coprire la partita.

## Osservato (390×844 e 1366×768, partita di prova)
- PC: mano fuori schermo (985–1125 px su 768).
- Telefono: pagina più larga dello schermo (423 px su 390).
- Telefono: i posti mostrano «…» al posto dei nomi; riquadro del potere alto, spinge giù i comandi.
- La scheda della classe è un modale a tutto schermo.
- Molte scritte sotto 11 px (32 sul telefono).

## Telefono
- Via lo scorrimento laterale.
- Potere di classe in una riga (icona, nome, bottone); il testo intero al tocco.
- Posti comuni con icona di classe e nome intero.

## PC
- Stessi interventi di `regicide.md` (stessa vista).
- Testo della classe e del tratto al passaggio del mouse.

## Fatto quando
- 390 px: nessuno scorrimento laterale, nomi interi fino a 4 eroi.
- 1366×768: tutto visibile senza scorrere.
- Valgono i criteri comuni di `00-piano.md`; `npm run verifica` e il test del gioco passano.

## File
- src/js/app/22q-regicide-x.js
- src/css/29g-regicide-x.css
- dipende da `regicide.md` (stesso agente)
- tests/test_regicide_x.js
