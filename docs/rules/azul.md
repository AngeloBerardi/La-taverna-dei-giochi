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
Foto viste il 23 dicembre 2026 con la ricerca immagini (solo osservazioni, nessuna copia); gallerie: [BGA](https://en.boardgamearena.com/gamepanel?game=azul), [BGG](https://boardgamegeek.com/boardgame/230802/azul/images).
- **Fabbriche:** dischi tondi di cartone in cerchio, col rosone ornato beige e azzurro, quattro piastrelle ciascuno.
- **Piastrelle:** quadrati di resina spessi e lucidi, che prendono la luce; cinque tipi: blu; giallo arancio col fiore; rosso scuro quasi liscio; nero con figura turchese; bianco col fiocco turchese.
- **Plancia:** cartone crema chiaro con griglia bruno e oro; a sinistra le cinque righe a scala, a destra il muro 5×5 con i motivi stampati, sbiaditi ma ancora saturi, in diagonale; sotto la fila del pavimento con le penalità; in alto il segnapunti con un cubetto nero.
- **Intorno:** sacchetto di stoffa bianca e blu, tavolo di legno caldo.

**Da noi** (`app/16-azul.js`, `app/24o-azul-tv.js`, `css/14-azul.css`): i pezzi sono modelli Blender nostri (`tools/azulejos3d/`: `motivi.py` disegna i motivi, `pezzi.py` li stende sui solidi e scatta; immagini in `assets/azulejos/`).
- Ogni tipo si riconosce anche dalla forma: quadrifoglio (blu), fiore a otto petali (giallo), rombi in rilievo tono su tono (rosso), stella in un anello (nero), fiocco con bordo turchese (bianco: è il colore che il motore chiama «turchese»).
- Quattro pose per tipo: `-d` dritta per plance e muro, `-0…-2` storte per fabbriche e centro. Luce da in alto a sinistra, stessa inclinazione della camera per tutti.
- `m0…m4` caselle del muro con la stampa sbiadita, `vuota` e `terra` incavi vuoti, `plancia` cornice a nove riquadri, `cubo`, `disco`, `sacchetto`, `tavolo`, `uno` (chi comincia).

## Schermata
- Telefono: posti con la miniatura di ogni plancia (un tocco la apre in grande), fabbriche in due file col centro in mezzo e il sacchetto in fondo, la mia plancia sempre in basso. Computer: fabbriche in cerchio, sotto la mia plancia, accanto quelle degli altri (in due, una di fianco all'altra). TV: fabbriche al centro, plance ai lati.
- Mossa: colore (la presa si alza) → riga accesa, con quante restano in riga e quante cadono a terra → **Posa**; un secondo tocco sulla stessa riga vale come Posa. Da tastiera: 1–9 fabbrica, 0 centro, poi 1–5 riga, 6 pavimento, Invio.
- «round +5» nei posti e i numeri sul muro sono i punti previsti a fine round (`AZUL.stima`, `AZUL.prova`): righe piene più penalità del pavimento, senza i bonus finali; nel muro libero si conta la colonna che rende di più.
- **Fine round passo per passo:** il motore lo chiude in un colpo solo; la vista ricostruisce il tavolo appena fatta la mossa (`azTappa`, stato mostrato in `ui.azv`) e poi mostra riga per riga il muro, i punti, il cubetto che avanza, i pavimenti, i premi finali (`azChiudi`, `azPremi`) e il sacchetto che riempie le fabbriche (`azVersa`). Un tocco manda avanti veloce; con «riduci movimento» si salta tutto.

## Casi limite
Il punteggio non scende sotto 0. Oltre 7 piastrelle sul pavimento le altre vanno nel coperchio. Sacchetto vuoto: si riempie dal coperchio.
## Test del motore
`tests/test_azul.js`: 100 piastrelle sempre presenti, muro classico e libero, 2-4 giocatori; bot goloso vince quasi sempre; l'anteprima coincide con la mossa vera e la stima con il punteggio di fine round. Nel browser: scenario `azulejos`.
## Fonti
Regolamento di Azul (Next Move Games): https://www.nextmovegames.com
