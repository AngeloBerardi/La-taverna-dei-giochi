# La Forgia dei Dadi
**Giocatori** 2-4 · **Durata** ~30-40 min · **Tipo** tavolo, dadi a facce sostituibili · **Licenza/marchio**: meccaniche ispirate a un gioco commerciale di dadi a facce sostituibili (Libellud, 2017); le regole (meccaniche) non sono protette. Nomi, facce, carte impresa, isole, testi e grafica sono nostri; il titolo originale non si usa nell'interfaccia. Motore: `src/js/motori/39-forgia.js`, test `tests/test_forgia.js`. Espansioni fuori.

## Idea
Ognuno ha **due dadi** (chiaro e scuro) con le facce staccabili. A **ogni turno tutti tirano i propri dadi** e prendono le risorse uscite; chi è di turno spende l'oro per **forgiare** facce migliori al posto di quelle vecchie, oppure sole e luna per compiere una **impresa** sulle isole. Vince chi ha più **gloria** dopo l'ultimo giro.

## Preparazione
- Risorse: **oro** (max 12), **sole** (max 6), **luna** (max 6), **gloria** (solo il punteggio, nessun massimo). Il di più oltre il massimo si perde.
- Ognuno parte con 0 sole, 0 luna, 0 gloria e con oro **3 / 2 / 1 / 0** secondo l'ordine di turno (in due: 3 e 2).
- **Dado chiaro**: 5 facce +1 oro, 1 faccia +1 sole. **Dado scuro**: 4 facce +1 oro, 1 faccia +1 luna, 1 faccia +2 gloria.
- **La Forgia**: 10 templi, ognuno vende un solo tipo di faccia al prezzo scritto in cima (da 2 a 12 oro). Scorte per tempio: **4** facce in tre e quattro giocatori, **2** in due.
- **Le Isole**: 5 isole con 3 pile di carte impresa ciascuna (15 pile). Ogni pila ha **tante carte quanti sono i giocatori** (2, 3 o 4). Ogni isola ha un solo approdo.
- Giri: **9** in due, **10** in tre, **9** in quattro (come nel gioco vero). Opzione «Partita breve»: 5 giri (6 in tre), solo nostra.

## Turno
Ogni giro tutti giocano un turno, nell'ordine fisso dei posti.
1. **Benedizione divina.** Tutti i giocatori tirano insieme i due dadi e prendono ciò che esce (in due giocatori il tiro si fa **due volte**). L'ordine con cui si applicano le due facce non conta: si somma e poi si applica il massimo. Una faccia **Triplo** moltiplica per tre ciò che dà l'altro dado.
2. **Rinforzi.** Chi è di turno può attivare, una volta per turno ciascuna, le sue carte impresa a rinforzo (alcune hanno un costo). Solo prima dell'azione.
3. **Azione**, una a scelta:
   - **A · Offerta**: compra una o più facce **tutte diverse** dalla Forgia pagando l'oro di ciascuna e **forgiale subito**: ogni faccia nuova prende il posto di una faccia a scelta su uno dei tuoi due dadi. La faccia tolta esce dal gioco (non si rimette).
   - **B · Impresa**: paga sole e/o luna scritti su una carta di un'isola, sposta il tuo eroe all'approdo di quell'isola, prendi la carta in cima alla pila e applica il suo effetto. Se all'approdo c'era un altro eroe, **viene scacciato**: torna a casa e subito riceve una benedizione (tira i suoi due dadi).
4. **Azione extra** (una per turno): pagando **2 sole** si compie una seconda azione, A o B.
Il turno finisce quando lo dici: si può anche passare senza fare azioni.

## Carte impresa
Ogni carta ha un costo in sole e/o luna (da 1 a 6 in tutto) e dei **punti gloria** stampati, che si contano a fine partita. In più:
- **Subito** (istante): un guadagno immediato quando la compri.
- **Rinforzo**: una volta per tuo turno, prima dell'azione, ti dà risorse; alcune chiedono prima di pagare qualcosa (es. paghi 2 oro e prendi 1 sole).
- **Finale**: punti in più a fine partita (per ogni faccia forgiata, per ogni carta posseduta).
Si può comprare più volte la stessa carta, finché la pila non è vuota; una pila vuota non si usa più.

## Fine partita e punteggio
Dopo l'ultimo turno dell'ultimo giro: **gloria** accumulata + punti stampati sulle carte impresa + bonus finali. Vince il totale più alto; **pareggio: vittoria condivisa**.

## Scelte nostre (cosa è fedele alle fonti e cosa abbiamo ricostruito)
Le fonti web consultate danno la struttura del gioco ma **non** il contenuto dei templi né l'elenco delle carte (le tabelle sono nelle icone del regolamento e nel foglio di aiuto). Quello che segue è quindi ricostruito da noi, con la sola struttura vincolata alle fonti.
- **Concordi in almeno due fonti**: 2-4 giocatori; benedizione di tutti a ogni turno (due volte in due giocatori); fase rinforzi, poi azione A (offerta di facce tutte diverse, forgiatura subito) o B (impresa con eroe che sposta e scaccia); azione extra a 2 sole una volta per turno; massimi 12 oro, 6 sole, 6 luna; gloria con tessera da 100 (da noi la gloria non ha massimo); pile di tante carte quanti i giocatori; 4 facce per tempio (2 in due); prezzi delle facce tra 2 e 12 oro; carte a sole o luna da 1 a 6; dadi di partenza (chiaro: monete e un sole; scuro: monete, una luna e una faccia da 2 gloria); oro iniziale 3/2/1/0; punteggio = gloria + carte; pareggio condiviso.
- **Giri**: tutte le fonti (otto pagine, regolamento compreso) dicono 9 in due, 10 in tre, 9 in quattro. La richiesta di lavoro parlava di «10 in due»: abbiamo seguito le fonti. Il numero è un parametro (`opts.giri`), basta cambiare una riga.
- **Ricostruito da noi**: i 10 templi (+3 oro 2; +1 luna 2; +1 sole 3; +1 oro e +2 gloria 3; +2 oro e +1 luna 4; +1 sole e +1 luna 5; +2 sole 6; +2 luna 6; +4 gloria 8; Triplo 12), le 15 carte impresa con nomi, costi, punti ed effetti, le 5 isole.
- **Semplificato**: niente tre mucchi per le carte (diventano istante / rinforzo / finale); niente tessere da 100 gloria; niente scelta dell'ordine delle due facce (si somma e poi si applica il tetto: è sempre l'ordine migliore); niente facce speciali del gioco vero (specchio, forziere, martello, bestia…); niente giardini, niente carte promozionali, niente espansioni.
- Nomi delle carte, delle isole e dei templi inventati da noi; nessun nome o testo del gioco vero.

## Casi limite
- Stessa faccia due volte nella stessa offerta: non si può (devono essere diverse); in un'offerta successiva, dopo l'azione extra, sì.
- Faccia da comprare con scorta finita: non si può. Oro insufficiente: non si può.
- Il rinforzo non si può attivare dopo aver fatto un'azione, e una carta appena comprata non rende fino al turno dopo.
- Eroe scacciato che ha un dado Triplo: la benedizione vale normalmente.
- Due facce Triplo insieme non danno nulla (si annullano).
- L'azione extra si può chiedere solo dopo la prima azione e solo con almeno 2 sole: il costo si paga subito, prima della seconda azione.

## Riferimento visivo (com'è il gioco vero, da riprodurre nello stile)
Fonti: testi dell'editore e recensioni (nessuna foto è salvata nel repo; i link sono in fondo) e l'adattamento su Board Game Arena (uscito il 31 maggio 2018, con dadi 3D). Le pagine non descrivono i colori in dettaglio: dove sotto c'è «(da noi)» è una scelta di progetto.
- **Tavola centrale, la Forgia**: nel gioco vero è il coperchio della scatola, con una vaschetta a due livelli che contiene le facce, divise in «piscine» (i templi) ordinate per prezzo; ogni tempio mostra il costo in oro in cima e le facce disponibili impilate. (da noi) 10 nicchie di legno scuro in due file, il prezzo su un cartiglio d'ottone in cima, la faccia disegnata in grande e sotto la scorta come tacche.
- **Isole**: un tabellone di cartone che si apre accanto al tempio, con isole in cielo collegate da portali; le carte impresa sono in pile sui posti, con il costo in sole (rosso) o in luna (blu) nell'angolo in basso, i punti gloria in alto a sinistra e un'illustrazione grande e colorata. (da noi) 5 isole in righe, ognuna con l'approdo a sinistra (dove sta l'eroe) e tre pile di carte in miniatura con costo, punti, testo breve e quante ne restano.
- **Plancia dell'eroe**: due dadi grossi e «a mattoncini» (chiaro con la fiamma, scuro con la luna) con le facce incastrate; accanto i tracciati per oro, sole, luna e gloria con cubetti colorati nelle caselle; le facce tolte stanno accanto alla plancia. (da noi) i due dadi **aperti**, cioè sviluppati a croce con le sei facce visibili, la faccia appena uscita evidenziata; sopra le quattro risorse con il massimo.
- **Colori**: oro giallo, sole rosso/arancio, luna blu, gloria viola-crema; illustrazioni piatte, piene di colore, mondo mitologico. (da noi) cornice in legno e ottone come negli altri giochi del tavolo, palette delle risorse sopra.
- **Linee guida BGA applicate**: fedeltà al gioco vero; niente elementi nascosti (tutto è sempre visibile: templi, isole, carte, dadi di tutti); un pannello per giocatore con oro, sole, luna e gloria sempre in vista; una **barra di stato** che dice cosa fare ora e offre le azioni (Forgia, Compra, Azione extra, Fine turno); un **registro** che racconta la partita turno per turno.
- **Disposizione**: un cielo chiaro con la Forgia al centro (tempio con frontone, colonne, basamento di roccia e dieci nicchie con prezzo, faccia e scorta) e le cinque isole volanti attorno, ognuna con l'eroe di chi la occupa e tre pile di carte appoggiate alla roccia. Sulle carte solo gloria, miniatura e costo; lo spessore della pila dice quante ne restano. Il testo si legge toccando la carta (o fermandoci il mouse). A colori ciò che si può pagare, attenuato il resto. Pannelli a pergamena, nome dei giocatori su un nastro del loro colore, il volto del proprio eroe nel posto.
  - **Computer**: due isole per lato, l'Altopiano in alto e la Forgia sotto; poi la plancia con i tracciati a caselle, i due dadi aperti a croce e le imprese compiute; a destra posti, stato, comandi e registro.
  - **Telefono**: Forgia sopra e isole in cinque colonne, tutto insieme; dadi come due blocchi di sei facce. Fino a 800 px di altezza, Forgia e Isole a linguette.
- **Il tiro**: i dadi di tutti (cubi chiari e scuri) rotolano sopra il tavolo, restano fermi sulle facce uscite per più di 1,5 s, poi le risorse volano al tracciato o al posto di ognuno.
- **Animazioni**: gli eroi respirano sulle isole; chi compie un'impresa vola sull'isola, salta ed esulta, chi viene scacciato vola via colpito; la faccia forgiata batte sul dado con lampo e scintille; isole, nuvole e bracieri si muovono piano (tutto fermo con «riduci animazioni»).
- **Illustrazioni**: nostre, modellate e rese in Blender (`tools/forgia3d/` → `assets/forgia/`): le 36 facce, le cinque isole, il tempio, le quindici miniature delle imprese e gli eroi a fotogrammi.

## Test del motore
`tests/test_forgia.js`: dadi e benedizione a mano (tetto, Triplo, due tiri in due giocatori), costi e massimi, forgiatura (facce diverse, scorte, azione extra), imprese (costi, approdo, scacciare e benedizione), punteggio a mano, giri 9/10/9, conservazione delle facce (dadi + scarto + scorte) e delle carte (pile + possedute), azioni non valide → `{err}`, partite complete da 2 a 4 con il bot che compra bene contro un bot casuale.

## Fonti
- Struttura e numeri: https://lehi-innovation.github.io/boardgame-rules/rules/dice-forge/ · https://ultraboardgames.com/dice-forge/game-rules.php · https://rulespal.com/dice-forge/rulebook · https://www.igroved.ru/rules/rules_dice-forge-eng_rus.pdf · https://gamerules.com/rules/dice-forge/
- Giri (9/10/9), dadi di partenza, oro iniziale: https://en.boardgamearena.com/gamepanel?game=diceforge · https://groupgames101.com/dice-forge-rules · https://nightsaroundatable.com/2019/07/15/how-to-play-dice-forge/ · https://www.theboardgamefamily.com/2017/10/dice-forge-board-game-review/
- Costi tra 2 e 12 oro, carte da 1 a 6: https://www.3spellcastersandadwarf.com/gaming-blog/dice-forge
- Aspetto: https://opinionatedgamers.com/2017/08/11/dale-yu-review-of-dice-forge/ · https://www.meeplemountain.com/reviews/dice-forge/ · https://zatu.com/dice-forge-board-game-review/ · https://en.boardgamearena.com/news?id=383
- Foglio di aiuto dell'editore (testo senza icone): https://cdn.svc.asmodee.net/production-libellud/uploads/2022/05/DF_HERO-AID_EN_HD.pdf
