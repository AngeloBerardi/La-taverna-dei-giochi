# azul — Azulejos

Taglia: **grande** · Onda: **1B** · Stato: **fatta** (dicembre 2026) (vedi `00-piano.md`, i componenti comuni si usano e non si riscrivono)

## Scopo
Fabbriche, centro e la propria plancia in una schermata: scegli colore, scegli riga, vedi l’effetto.

## Osservato (390×844 e 1366×768, partita di prova)
- Telefono: pagina più larga dello schermo (453–466 px); le plance avversarie sono francobolli, la mia finisce in fondo.
- PC: le plance degli avversari sono sotto il bordo (pagina 841 px).
- PC: fabbriche vuote enormi; la disposizione è «prima chi tocca», le plance cambiano posto a ogni turno.
- Nessuna anteprima di tessere a pavimento o punti; l’ultima presa è solo testo.

## Telefono
- Fabbriche compatte in alto (vuote rimpicciolite), la mia plancia grande sempre nello stesso posto, avversari come miniature cliccabili.
- Scelto il colore: righe legali illuminate con «3 in riga, 1 a terra» e punti previsti.
- Conferma/Annulla prima di inviare (componente comune).

## PC
- Fabbriche a cerchio con il centro in mezzo, tutte le plance leggibili insieme, ordine fisso.
- Passando su un colore si evidenziano tutte le tessere che si prenderanno.
- Volo delle tessere da fabbrica a riga e a pavimento.

## Riferimento
- [Pagina BGA del gioco di riferimento](https://en.boardgamearena.com/gamepanel?game=azul).
- `docs/rules/azul.md`: aggiungere il «Riferimento visivo».

## Fuori scopo / attenzioni
- La TV (`24o-azul-tv.js`) non si tocca.

## Fatto quando
- 390 px e 1366×768: nessuno scorrimento di pagina con 4 giocatori.
- Si vede l’ultima mossa dell’avversario sulla sua plancia.
- Valgono i criteri comuni di `00-piano.md`; `npm run verifica` e il test del gioco passano.

## File
- src/js/app/16-azul.js
- src/css/14-azul.css
- CSS desktop (dall’onda 0)
- tests/test_azul.js
