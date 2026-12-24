# Scopa
**Giocatori** 2-4 · **Durata** ~15 min · **Tipo** carte (mazzo da 40, piacentine) · **Licenza/marchio**: gioco tradizionale, libero.
## Preparazione
40 carte: 3 a testa e 4 scoperte in tavola (si rimescola se ci sono 3 o più Re in tavola). In 4 a coppie. Si gioca a 11 o 21.
## Turno
Giochi una carta: prendi una carta di pari valore (obbligatorio se c'è) oppure un gruppo con somma uguale; se non puoi prendere, la cali. Valori: Asso 1 … 7, Fante 8, Cavallo 9, Re 10. Svuotare il tavolo è scopa (+1), tranne all'ultima giocata della mano. Finite le carte se ne danno altre 3.
## Fine partita e punteggio
A fine mano le carte rimaste in tavola vanno a chi ha preso per ultimo. 1 punto ciascuno per: più carte, più denari, settebello, primiera (7=21, 6=18, Asso=16, 5=15, 4=14, 3=13, 2=12, figure 10; serve almeno una carta per seme); più le scope. Pari in un conteggio: nessuno prende il punto. Vince chi raggiunge il traguardo in testa da solo.
## Varianti
Traguardo a 11 o 21.
## Casi limite
Presa obbligatoria: non si può calare una carta che potrebbe prendere. Se c'è sia una carta uguale sia una somma, si prende la carta uguale.
## Test del motore (3)
`tests/test_briscola_scopa.js`: 40 carte sempre presenti; partite a 2, 3, 4 concluse; bot che cerca scope e settebello vince 79-96%.
## Riferimento visivo
Carte scoperte al centro senza ordine fisso, mazzo da un lato, prese coperte accanto a chi le ha fatte; la carta con cui si è fatta scopa resta scoperta e di traverso nel mazzetto, così le scope si contano a colpo d'occhio. Stesse carte, stesso panno e stesso dorso della Briscola.
Tavolo comune ai giochi di carte (`49d-tavolo-vero.css`, immagini in `assets/tavolo` rese con `tools/tavolo3d`): cornice di legno intagliato con angoli d'ottone, panno tessuto con un ricamo sottile, luce calda dall'alto a sinistra, mazzi che si assottigliano, dorsi nostri. I movimenti li fa un motore solo (`18b-mosse-carte.js`): la vista disegna lo stato, ogni carta va da sé dal posto vecchio al nuovo. Un tocco accelera gli spettacoli lunghi.
Vista (`23-registri…`, `49b-scopa.css`): carte grandi al centro, appena storte, misurate sul riquadro; carta scelta = prese possibili illuminate; una sola presa: secondo tocco; più prese: un pulsante con le carte di ognuna. La carta giocata si posa su ciò che prende, poi vanno via insieme; le nuove carte escono dal mazzo una alla volta; a fine mano le voci arrivano una per una.
## Fonti
Regole tradizionali, voce «Scopa» di Wikipedia italiana.
