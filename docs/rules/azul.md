# Azul
**Giocatori** 2-4 · **Durata** ~30-45 min · **Tipo** tavolo, piastrelle · **Licenza/marchio**: gioco di Michael Kiesling (Next Move / Plan B); nome protetto, da cambiare prima di una pubblicazione pubblica. Grafica originale.
## Preparazione
100 piastrelle (20 per colore) nel sacchetto, 5/7/9 fabbriche da 4 con 2/3/4 giocatori. Segnalino del primo giocatore al centro.
## Turno
Prendi tutte le piastrelle di un colore da una fabbrica (il resto va al centro) o dal centro (il primo prende anche il segnalino, −1 sul pavimento). Mettile in una riga modello: un solo colore per riga e non un colore già posato in quella riga del muro. L'eccesso cade sul pavimento (−1,−1,−2,−2,−2,−3,−3).
## Fine partita e punteggio
A fine round le righe piene posano una piastrella sul muro: 1 punto se isolata, altrimenti piastrelle collegate in orizzontale + in verticale. Finisce quando un muro ha una riga completa. Bonus: riga +2, colonna +7, colore completo +10. Pari: più righe complete.
## Varianti
Muro libero (variante ufficiale): si sceglie la colonna, senza ripetere un colore in riga o colonna; se non c'è posto la riga va sul pavimento.
## Riferimento visivo (com'è il gioco vero, da riprodurre nello stile)
Scritto a memoria: dall'ambiente di sviluppo i siti con le foto non erano raggiungibili. Da riscontrare su [pagina BGA](https://en.boardgamearena.com/gamepanel?game=azul) e [galleria BGG](https://boardgamegeek.com/boardgame/230802/azul/images).
- **Plancia:** una per giocatore, rettangolare e chiara; a sinistra le cinque righe modello a scala (1–5 posti, allineate a destra), a destra il muro 5×5 con i motivi stampati sbiaditi in diagonale, sotto la fila del pavimento con le penalità.
- **Fabbriche:** dischi tondi disposti in cerchio, quattro piastrelle ciascuno; in mezzo il centro con il segnalino «1».
- **Piastrelle:** quadrate, lucide, cinque tinte (blu, giallo, rosso, nero, turchese), motivi da maiolica portoghese.
- **Da noi** (`app/16-azul.js`, `css/14-azul.css`): stessa struttura; motivi, piatti di maiolica bianchi e blu, fregio e colori della plancia sono disegnati da noi.

## Schermata
- Telefono: posti con la miniatura di ogni plancia (un tocco la apre in grande), fabbriche e centro, la mia plancia sempre in basso. Computer: fabbriche in cerchio, sotto la mia plancia e accanto le altre, in ordine di posto.
- Mossa: colore → riga (o pavimento) → **Posa**; un secondo tocco sulla stessa riga vale come Posa. Da tastiera: 1–9 fabbrica, 0 centro, poi 1–5 riga, 6 pavimento, Invio.
- «round +5» nei posti e i numeri sul muro sono i punti previsti a fine round (`AZUL.stima`, `AZUL.prova`): righe piene più penalità del pavimento, senza i bonus finali; nel muro libero si conta la colonna che rende di più.

## Casi limite
Il punteggio non scende sotto 0. Oltre 7 piastrelle sul pavimento le altre vanno nel coperchio. Sacchetto vuoto: si riempie dal coperchio.
## Test del motore
`tests/test_azul.js`: 100 piastrelle sempre presenti, muro classico e libero, 2-4 giocatori; bot goloso vince quasi sempre; l'anteprima coincide con la mossa vera e la stima con il punteggio di fine round. Nel browser: scenario `azulejos`.
## Fonti
Regolamento di Azul (Next Move Games): https://www.nextmovegames.com
