# Machiavelli
**Giocatori** 2-5 · **Durata** ~20-40 min · **Tipo** carte (2 mazzi francesi + 4 jolly) · **Licenza/marchio**: gioco tradizionale italiano, libero.
## Preparazione
108 carte, 13 a testa, il resto è il mazzo.
## Turno
Cala carte dalla mano e riorganizza liberamente il tavolo (spezzare, unire, riprendere un jolly sostituendolo), purché alla fine ogni combinazione sia valida, tutte le carte del tavolo restino in gioco e almeno una carta sia tua. Combinazioni: tris o quartetti di semi diversi; scale di 3+ carte dello stesso seme (Asso basso o dopo il Re, K-A-2 no). Se non giochi, peschi una carta.
## Fine partita e punteggio
Vince chi finisce le carte. Se il mazzo è finito e tutti passano di fila, vince chi ha meno carte.
## Varianti
Nessuna (possibili: niente jolly, apertura minima).
## Casi limite
In un tris non si possono avere due carte dello stesso seme (con 2 mazzi capita). Il pulsante «Suggerisci» usa un solutore con limite di tempo: se non trova nulla, ripiega su calate dalla sola mano.
## Test del motore (3)
`tests/test_machiavelli.js`: 108 carte sempre presenti, tavolo sempre valido, partite a 2, 3, 5 concluse; bot col solutore vince contro chi cala solo dalla mano.
## Riferimento visivo
Un solo panno comune, tutte le combinazioni affiancate e scoperte con gli indici in vista, mano di ognuno in basso, tallone da un lato. Stesse carte francesi del Burraco (`11b-carte-francesi.js`), dorso verde a rosoni.
Tavolo comune ai giochi di carte (`49d-tavolo-vero.css`, immagini in `assets/tavolo` rese con `tools/tavolo3d`): cornice di legno intagliato con angoli d'ottone, panno tessuto con un ricamo sottile, luce calda dall'alto a sinistra, mazzi che si assottigliano, dorsi nostri. I movimenti li fa un motore solo (`18b-mosse-carte.js`): la vista disegna lo stato, ogni carta va da sé dal posto vecchio al nuovo. Un tocco accelera gli spettacoli lunghi.
Vista (`19-machiavelli.js`, `17-machiavelli.css`): panno rosso scuro con archetti ricamati; la carta è la più grande con cui tutte le combinazioni ci stanno (mai sotto 44 px sul telefono, poi scorre il panno); in rosso su fondo scuro ciò che non è valido, in verde dove le carte scelte stanno bene, contorno verde sulle carte calate in questo turno. Prima la comodità: sul telefono, oltre sette combinazioni, la striscia con mazzo e avversari sparisce e lascia tutto il posto alle carte. Ogni spostamento scivola in meno di un quarto di secondo e non ferma i tocchi.
## Fonti
Regole tradizionali, voce «Machiavelli (gioco di carte)» di Wikipedia italiana.
