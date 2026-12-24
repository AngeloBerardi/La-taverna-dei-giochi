# Uno
**2–10 giocatori** · **10–30 min** · **Tipo**: carte, scarto · **Licenza/marchio**: marchio protetto; nel gioco nomi, grafica e testi sono nostri e le meccaniche sono quelle del celebre gioco di scarto a colori. Motore: `src/js/motori/20-uno.js`, test `tests/test_uno.js`.

## Preparazione
Mazzo da 108 carte (due mazzi, 216, oltre 6 giocatori). 7 carte a testa, si scopre una carta di partenza (mai un jolly né una carta speciale).

## Turno
Si gioca una carta dello **stesso colore o stesso numero/simbolo** di quella in cima, oppure un jolly (con scelta del colore). Se non si può o non si vuole, si pesca: se la carta pescata è giocabile si gioca subito, altrimenti si passa.
- **Salta**: il prossimo salta. **Inverti**: cambia il verso (in due vale Salta). **+2**: il prossimo pesca 2 e salta. **Cambia colore**. **+4**: si sceglie il colore, il prossimo pesca 4 e salta.
- **Sfida al +4** (partita classica): chi lo subisce può sfidare; se chi l'ha giocato aveva in mano una carta del colore precedente pesca lui 4, altrimenti chi sfida ne pesca 6.
- **Doppie**: due o più carte **identiche** (stesso colore e valore, mai jolly) si giocano insieme; gli effetti si ripetono per ogni carta: Salta salta tanti giocatori quante carte, Inverti si ripete (due si annullano; in due giocatori ogni Inverti vale Salta), +2 fa pescare 2 per carta (con l'accumulo si sommano). Dopo aver pescato si gioca solo la carta pescata, da sola.
- **ULTIMA!**: quando dopo la giocata resta **una carta sola** (anche dopo una pesca, o giocando una doppia) bisogna dire "ULTIMA" prima di giocare. Chi se lo dimentica può dirlo **subito dopo aver giocato**, finché il giocatore dopo di lui non muove (pulsante «ULTIMA!», anche se il turno è già passato). Altrimenti può essere **denunciato dal giocatore che gioca subito dopo**, prima che questi muova: pesca 2. Se il successivo muove senza denunciare, il momento è passato.

## Fine partita e punteggio
Si gioca una mano. Chi finisce le carte vince e prende i punti delle carte rimaste agli altri: numeri = valore, Salta, Inverti e +2 = 20, jolly = 50. **Si può chiudere con qualsiasi carta**, anche speciale (Salta, Inverti, +2, jolly, +4). Se l'ultima carta è un +2 o un +4 il prossimo giocatore pesca prima del conteggio (con l'accumulo anche tutto il mucchio in corso); un +4 giocato per chiudere è sempre regolare (non hai altre carte del colore) quindi non si sfida; un jolly per chiudere non chiede il colore.

## Modalità (scelta in lobby)
- **Classiche**: il +4 si può sfidare, niente accumulo.
- **Accumulo**: un +2 si rimanda con un altro +2 e un +4 con un +4; chi non può risponde pescando tutto. Con l'accumulo il +4 non si sfida.
- **Sette-Zero**: giocando un **7** si scambia la propria mano con un giocatore a scelta (in due è automatico); giocando uno **0** tutte le mani passano al giocatore successivo nel verso di gioco. 7 e 0 si giocano una carta alla volta; se sono l'ultima carta si vince subito, senza scambio. Chi resta con una carta sola per uno scambio non deve dire ULTIMA.
- **Tutto insieme**: accumulo + Sette-Zero.

## Casi limite
- In due giocatori Inverti vale Salta.
- Se il mazzo di pesca finisce, gli scarti (tranne la carta in cima) si rimescolano.
- Con più di 6 giocatori si usano due mazzi (216 carte).

## Test del motore
1. Mazzo (108 o 216 carte, 7 a testa, nessun id duplicato) e giocabilità. 2. Effetti: Salta, Inverti (anche in due), +2, jolly, +4 con sfida, accumulo, Sette-Zero, doppie, ULTIMA dimenticato e denuncia, ULTIMA dopo la pesca, chiusura con ogni carta speciale in tutte le modalità. 3. Partite complete anche con 10 giocatori e due mazzi.

## Fonti
Regolamento ufficiale del gioco (meccaniche); i punteggi delle carte seguono il testo in-gioco di `RULES.uno`.

## Riferimento visivo
Scritto a memoria: durante il lavoro (dicembre 2026) la rete non dava accesso a foto del gioco vero, quindi mancano i link. Da confrontare con foto prima di altri ritocchi.
- **Tavolo**: mazzo coperto e pila degli scarti al centro, giocatori in cerchio, nessuna plancia. Qui: tavolo moderno laccato con un angolo per ogni colore e panno scuro (`49d-tavolo-vero.css`, `tools/tavolo3d`); una corsia di frecce attorno alle pile scorre nel verso di gioco e ha il colore in gioco; gli scarti si ammucchiano storti, il mazzo si assottiglia; gli avversari hanno le carte coperte a ventaglio.
- **Carte**: cartoncino a bordo bianco, riquadro a tinta piena (rosso, giallo, verde, blu; nero per i jolly), ovale bianco inclinato con il valore grande, valore piccolo negli angoli. Dorso nostro: nero con quattro nastri di colore che girano attorno a un tondo, nessuna scritta e nessun logo.
- **Stile**: stampa piatta a colori primari, simboli geometrici (divieto, doppia freccia, +2, +4).
- **Movimenti** (`18b-mosse-carte.js`, `UNFX`): la carta cade dalla mano sugli scarti, il jolly allarga un'onda del colore scelto, i +2 e +4 escono dal mazzo uno alla volta verso chi li subisce, le mani scambiate si incrociano.
