# Il Ricercato di Londra
**Giocatori** 3–6 · **Durata** ~40 min · **Tipo** inseguimento asimmetrico · **Licenza/marchio**: meccanica libera (fuggitivo nascosto + biglietti); il gioco a cui si ispira ha un nome protetto, qui rinominato; mappa nostra
## Preparazione
Mappa generata in modo deterministico: 72 incroci (8×9) un po' sfalsati come in una vera città, taxi su quasi tutta la rete, bus e metro su fermate (cartelli verdi e rossi). Un fiume taglia la città: si attraversa solo ai ponti (righe 2, 5, 8) oppure coi 2 traghetti, che può prendere solo il Fantasma con un biglietto nero. Posto 0 = Fantasma, gli altri detective; partenze casuali su incroci con almeno 3 strade. Biglietti: detective 10/8/4; Fantasma 4/3/3 + 1 nero per detective + 2 doppie mosse.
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
Dalla conoscenza del genere (le foto in rete non erano raggiungibili dalla sessione: da riconfrontare).
- **Tabellone**: pianta di città dai toni di carta, isolati beige, parchi verdi, fiume azzurro con i ponti; niente fondo scuro. Le linee seguono le strade: taxi giallo sottile, bus verde, metro rossa spessa, traghetto nero punteggiato.
- **Caselle**: cerchi chiari numerati, bordo e linguette del colore dei mezzi che ci fermano.
- **Pedine**: una per colore; il Fantasma è scuro, con la mascherina.
- **Registro del fuggitivo**: 24 posti numerati che si coprono con il biglietto usato; quelli delle apparizioni (3, 8, 13, 18, 24) hanno il bordo d'ottone.
- **Biglietti**: un colore e un simbolo per mezzo, sempre insieme (si leggono anche senza distinguere i colori).
- Monumenti, isolati e simboli sono disegni nostri. La mappa cambia proporzioni con il riquadro (`FMAP.proietta`), non le strade.
## Fonti
Meccanica generale del genere; mappa, grafica e testi originali.
