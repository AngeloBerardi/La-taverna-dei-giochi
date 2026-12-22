# saboteur — Sabotatori

Taglia: **grande** · Onda: **3A** · Stato: **fatta** (dicembre 2026; com'è la schermata: `docs/rules/saboteur.md`)

## Scopo
La miniera è il gioco: deve vedersi tutta, con i tre filoni, e le mosse possibili devono saltare all’occhio.

## Osservato (390×844 e 1366×768, partita di prova)
- Telefono: le tre carte obiettivo sono fuori dal riquadro a destra: all’inizio non si capisce dove scavare.
- PC: miniera di 460×310 px in una colonna; le obiettivo sono tagliate in basso; il resto dello schermo è vuoto.
- Carte azione quasi identiche (tre «Sabotaggio», differiscono per un’emoji).
- Le caselle legali compaiono solo dopo aver scelto la carta: in mano non si distingue una carta giocabile da una che non lo è.

## Telefono
- Vista intera predefinita (tessere calcolate su larghezza e altezza), zoom con due dita o tasto.
- Carte non giocabili attenuate; anteprima già presente da rendere più grande, «Ruota» accanto alla casella.
- Attrezzi rotti come icone grandi sul posto di ognuno.

## PC
- Miniera a tutta larghezza (tessere fino a ~90 px), giocatori con attrezzi e registro a destra.
- Anteprima al passaggio del mouse, R o tasto destro ruota, 1–6 sceglie la carta.

## Riferimento
- [Pagina BGA del gioco di riferimento](https://en.boardgamearena.com/gamepanel?game=saboteur); `docs/rules/saboteur.md` (aggiungere il «Riferimento visivo»).

## Fatto quando
- Inizio partita: partenza e tre obiettivi visibili a 390×844 e 1366×768.
- Posare una galleria: 2 tocchi (carta, casella).
- Le azioni si distinguono per disegno, non solo per testo.
- Valgono i criteri comuni di `00-piano.md`; `npm run verifica` e il test del gioco passano.

## File
- src/js/app/15-saboteur.js (vista), 15a-saboteur-disegni.js, 15b-saboteur-miniera.js (zoom, mouse, tastiera)
- src/css/13-saboteur-la-miniera.css
- tests/test_saboteur.js, scenario `sabotatori` in tools/test-browser/run.py
