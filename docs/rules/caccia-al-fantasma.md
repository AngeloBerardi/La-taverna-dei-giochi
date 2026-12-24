# Il Ricercato di Londra
**Giocatori** 3–6 · **Durata** ~40 min · **Tipo** inseguimento asimmetrico · **Licenza/marchio**: meccanica libera (fuggitivo nascosto + biglietti); il gioco a cui si ispira ha un nome protetto, qui rinominato; mappa nostra
## Preparazione
Mappa generata in modo deterministico: 72 incroci (8×9) un po' sfalsati come in una vera città, taxi su quasi tutta la rete, bus e metro su fermate (metà verde o rossa dell'anello). Un fiume taglia la città: si attraversa solo ai ponti (righe 2, 5, 8) oppure coi 2 traghetti, che può prendere solo il Fantasma con un biglietto nero. Posto 0 = Fantasma, gli altri detective; partenze casuali su incroci con almeno 3 strade. Biglietti: detective 10/8/4; Fantasma 4/3/3 + 1 nero per detective + 2 doppie mosse.
## Turno
Il Fantasma muove (di nascosto, si vede solo il biglietto usato; si mostra ai round 3, 8, 13, 18, 24), poi i detective a turno; i biglietti dei detective passano al Fantasma; chi non ha mosse salta.
## Fine partita e punteggio
Detective: arrivano sul Fantasma o lo bloccano. Fantasma: resiste 24 round o nessun detective ha mosse.
## Varianti
Nessuna per ora (possibile: traghetto, mappa più grande).
## Casi limite
Nessuno entra su un detective; solo i detective possono entrare nella casella del Fantasma; la doppia mossa non si usa all'ultimo round.
## Test del motore (3)
`tests/test_fantasma.js`: mappa connessa e simmetrica; biglietti, cattura, rivelazioni, doppia mossa, blocco; detective che vedono il Fantasma (≥90%) e Fantasma abile contro detective a caso (≥80%).
## Riferimento visivo
Foto del gioco vero viste il 23 dicembre 2026 (ricerca di immagini; il collegamento ai componenti è nella scheda `docs/schede/giochi/fantasma.md`). Si guardano, non si copiano: mappa, architetture, figure e simboli sono nostri.
- **Che cosa si vede**: una grande città dall'alto, isolati color crema fitti di casette dai tetti rosso-bruni, parchi con gli alberi, un fiume largo che serpeggia sotto i ponti, strade bianche; fermate tonde numerate con le metà colorate dei mezzi che ci passano; linee sottili gialle (taxi), verdi (bus) e rosse (metro) lungo le strade; pedine colorate; registro di viaggio blu con le finestrelle numerate; biglietti gialli, verdi, rossi e neri.
- **Città**: modello in Blender costruito dalla mappa del motore (`tools/londra3d/`): le strade seguono le linee, le case a schiera le strade; monumenti generici (torre dell'orologio, cupola, ruota, rocca, ponte con le torri, centrale). Due forme fisse, in piedi per il telefono e sdraiata per computer e TV; `FMAP.proietta` dà le posizioni sia allo script sia alla vista. Il disegno è schiarito verso la carta: linee e numeri stanno sopra, in SVG, nitidi a ogni ingrandimento.
- **Fermate**: anello giallo per il taxi, metà di sotto verde per il bus o rossa per la metro (divisa se ci sono tutti e due); la metro ha anche una targa quadrata, il molo un bollo nero con la barca. La linea della metro ha una riga chiara tratteggiata, quella del traghetto è punteggiata: si distinguono anche senza i colori.
- **Pedine**: cinque investigatori, ognuno col suo colore, cappello e attrezzo, e l'iniziale; il ricercato è un'ombra col mantello.
- **Mosse**: la pedina sale sul mezzo e corre lungo la strada (la metro va sottoterra), il biglietto passa al ricercato. Della mossa del ricercato si vede solo un biglietto che si gira, sempre con lo stesso tempo.
- **Apparizioni e fine**: la città si spegne e un faro la cerca, con gli stessi giri ogni volta, prima di fermarsi; fino ad allora registro e cartellini non anticipano niente. Alla fine il manifesto con il timbro «Preso» o «Sfuggito».
- **Luce**: i 24 round vanno dall'alba alla notte, con finestre e lampioni accesi (`FMAP.ore`).
## Fonti
Meccanica generale del genere; mappa, grafica e testi originali.
