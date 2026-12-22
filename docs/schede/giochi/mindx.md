# mindx — La Mente Estrema

Taglia: **piccolo** · Onda: **2D** · Stato: **fatta** (dicembre 2026; prova `run.py banda_e_menti`)

## Scopo
Come La Mente, con le due pile crescente e decrescente inconfondibili.

## Osservato (390×844 e 1366×768, partita di prova)
- Stessi difetti di `mind.md`.
- Pile vuote con «1↑» e «50↓» minuscoli; carte rosse e bianche in mano distinte solo dal colore.
- Carte spente durante «pronti» senza spiegazione.

## Telefono
- Frecce grandi sulle pile; freccia anche sulle carte in mano.
- Pila di destinazione che si illumina quando si sfiora la carta.

## PC
- Come `mind.md`; 1 = gioca la bianca più bassa, 2 = la rossa più alta.

## Fatto quando
- Direzione di ogni carta riconoscibile anche in scala di grigi.
- Valgono i criteri comuni di `00-piano.md`; `npm run verifica` e il test del gioco passano.

## File
- src/js/app/20-the-mind.js (stesso agente di `mind.md`)
- tests/test_mind.js
- src/js/app/22gf-mosse-banda-mente.js (voli, ultima mossa, tasti delle Menti; sostituisce le righe `gang`, `mind`, `mindx` di `22gd-mosse.js`)
