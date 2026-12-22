# regicide — Regicidio

Taglia: **medio** · Onda: **2B** · Stato: **fatta** (dicembre 2026). Usa il guscio comune (`HUD.html`); prova: `run.py regicidi`

## Scopo
Il tavolo del castello si legge in un colpo d’occhio, anche su un portatile.

## Osservato (390×844 e 1366×768, partita di prova)
- PC: la mano finisce sotto il bordo (pagina 866–1085 px su 768), e cresce con il registro.
- PC: cornice grande e mezza vuota; nemico e pile piccoli rispetto allo spazio.
- Telefono: buono. Nomi troncati («Bru…») con tre giocatori; i bollini del danno coprono l’angolo delle carte.
- Telefono: scritte sotto 11 px (17).

## Telefono
- Nomi interi: posti comuni (C7) al posto delle pillole.
- Bollino del danno spostato in basso sulla carta, senza coprire valore e seme.
- Campo di battaglia: mostrare chi ha giocato cosa (iniziale sul gruppo di carte).

## PC
- Mano sempre visibile (lo risolve l’onda 0); nemico che scala con l’altezza disponibile.
- Tasti 1–8 scelgono le carte, Invio attacca o para, Esc deseleziona.
- Passando sulla selezione: anteprima di danno e scudo accanto al nemico (i dati di `RG.preview`, se assenti si calcolano nella vista).

## Riferimento
- `docs/rules/regicide.md`; presentazione: [linee guida BGA Studio](https://sr.doc.boardgamearena.com/BGA_Studio_Guidelines) (mano e nemico sempre in vista, stato nella barra).

## Fatto quando
- 1366×768: nemico, campo, mano e comandi senza scorrere anche dopo 40 righe di registro.
- Si gioca un turno intero solo da tastiera.
- Valgono i criteri comuni di `00-piano.md`; `npm run verifica` e il test del gioco passano.

## File
- src/js/app/13-regicide.js
- src/css/03-arena-e-boss.css
- CSS desktop di Regicide (spostato dall’onda 0 in un file suo)
- tests/test_regicide.js
