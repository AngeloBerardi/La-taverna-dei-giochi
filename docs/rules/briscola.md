# Briscola
**Giocatori** 2-4 · **Durata** ~10 min · **Tipo** carte (mazzo da 40, piacentine) · **Licenza/marchio**: gioco tradizionale, libero.
## Preparazione
40 carte. 3 a testa; la carta in fondo al mazzo, scoperta, è la briscola. In 3 si toglie il 2 di Coppe. In 4 a coppie, compagni di fronte.
## Turno
Ognuno gioca una carta. Prende la briscola più alta; se non ce ne sono, la più alta del seme di uscita. Forza: Asso, 3, Re, Cavallo, Fante, 7, 6, 5, 4, 2. Chi prende pesca per primo e apre la mano dopo. Non c'è obbligo di rispondere al seme.
## Fine partita e punteggio
Asso 11, 3 10, Re 4, Cavallo 3, Fante 2 (totale 120). Vince chi supera 60; 60 a 60 è pari.
## Varianti
Nessuna (possibili: briscola chiamata a 5, punteggio a più mani).
## Casi limite
La briscola scoperta è l'ultima carta pescata. Con 3 giocatori il pari si valuta sui punti di ognuno.
## Test del motore (3)
`tests/test_briscola_scopa.js`: 40 carte (39 in 3) sempre presenti; partite a 2, 3 e 4 concluse; bot con euristica vince 68-86% contro il casuale.
## Riferimento visivo
Tavolo di casa o di bar: tre carte in mano, mazzo coperto con la briscola scoperta di traverso sotto, ogni carta giocata davanti a chi l'ha giocata, prese in un mazzetto coperto accanto a ciascuno.
Carte napoletane: strette (5:7 nella nostra resa), fondo avorio, semi grandi e piatti (coppe rosse e oro, denari come soli, spade azzurre, bastoni verdi), nessun indice; in alternativa le piacentine dalle impostazioni. Disegni nostri (`11-carte-napoletane.js`, `10-carte-piacentine.js`). Dorso rosso con il sole.
Tavolo comune ai giochi di carte (`49d-tavolo-vero.css`, immagini in `assets/tavolo` rese con `tools/tavolo3d`): cornice di legno intagliato con angoli d'ottone, panno tessuto con un ricamo sottile, luce calda dall'alto a sinistra, mazzi che si assottigliano, dorsi nostri. I movimenti li fa un motore solo (`18b-mosse-carte.js`): la vista disegna lo stato, ogni carta va da sé dal posto vecchio al nuovo. Un tocco accelera gli spettacoli lunghi.
Vista (`23-registri…`, `49a-briscola.css`): panno verde col tralcio di vite, candela, monete, boccale; gli altri siedono ai bordi con le carte coperte a ventaglio, in senso antiorario; coppie in ocra e azzurro; «in testa» su chi sta prendendo; un tocco su un mazzetto mostra l'ultima presa. La presa si raccoglie, si copre e va nel mazzetto; poi si pesca. A fine partita si contano assi, tre, re, cavalli e fanti, una voce alla volta. Sulla TV è lo stesso tavolo, con quattro lati coperti.
## Fonti
Regole tradizionali, voce «Briscola» di Wikipedia italiana.
