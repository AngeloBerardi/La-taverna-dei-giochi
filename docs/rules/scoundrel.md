# Scoundrel
**Giocatori** 1 · **Durata** ~10 min · **Tipo** solitario di carte · **Licenza/marchio**: regole libere (Zach Gage, Kurt Bieg); nome da non usare come marchio
## Preparazione
Mazzo francese da 44 carte (senza jolly, figure rosse e assi rossi). 20 vite.
## Turno
Stanza di 4 carte: se ne giocano 3, la quarta resta. Fiori/picche = mostri (J11 Q12 K13 A14), quadri = armi, cuori = pozioni (una per stanza). Si può scappare (4 carte in fondo al mazzo) ma non due stanze di fila né a stanza iniziata. Con l'arma: danno = mostro − arma; poi l'arma colpisce solo mostri ≤ ultimo abbattuto.
## Fine partita e punteggio
Vite a 0: punteggio = vite − mostri rimasti. Dungeon svuotato: punteggio = vite (+ ultima pozione se a 20 vite).
## Varianti
Nessuna.
## Casi limite
Ultima stanza con meno di 4 carte: si giocano tutte.
## Test del motore (3)
`tests/test_scoundrel.js` (3000 partite casuali terminano, nessuna vittoria) e `test_scoundrel_greedy.js` (bot che pianifica la stanza e stima il danno futuro: circa 2-3% di vittorie su 1000 partite). Il motore rispetta le regole: è un solitario molto difficile.
## Fonti
https://donarumo.itch.io/scoundrel (descrizione delle regole)

## Riferimento visivo
- **Componenti**: un normale mazzo francese; stanza di 4 carte, arma con i mostri abbattuti sopra, mazzo e scarti ai lati. Non ha grafica propria da ricalcare.
- **Da noi**: carte crema con indici classici (valore e seme) e una figura per valore; sotto ogni mostro il costo in vita con l'arma e a mani nude. Figure in `22a-mostri-arte.js`.
