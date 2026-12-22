# Saboteur
**Giocatori** 3-10 · **Durata** ~30 min · **Tipo** carte, ruoli nascosti · **Licenza/marchio**: gioco di Frederic Moyersoen (AMIGO); nome protetto, da cambiare prima di una pubblicazione pubblica. Arte originale.
## Riferimento visivo (com'è il gioco vero, da riprodurre nello stile)
Scritto a memoria: le foto non sono state aperte durante il lavoro. Da riscontrare su [pagina BGA](https://en.boardgamearena.com/gamepanel?game=saboteur) e [galleria BGG](https://boardgamegeek.com/boardgame/9220/saboteur/images).
- **Tavolo:** niente plancia; la partenza a sinistra e le tre mete coperte a destra, in colonna, distanti sette carte; la galleria cresce in mezzo.
- **Gallerie:** carte verticali piccole, roccia bruna e cunicolo chiaro color sabbia che esce al centro dei lati; i vicoli ciechi si interrompono nella roccia.
- **Azioni:** un attrezzo per carta (piccone, lanterna, carrello), rotto su fondo rosso o intero per riparare; mappa e frana. Davanti a ognuno restano gli attrezzi rotti.
- **Ruoli e oro:** nani cercatori e nani sabotatori, pepite da 1, 2 e 3.
- **Da noi** (`app/15-saboteur.js`, `15a-saboteur-disegni.js`, `15b-saboteur-miniera.js`, `css/13-saboteur-la-miniera.css`): stessa disposizione e palette; roccia, travi, attrezzi, figure e dorsi sono disegnati da zero in SVG.

## Schermata
- La miniera si vede sempre intera: `sabRiquadro` prende ingresso, mete, carte posate e imbocchi aperti (tratteggiati). Due dita, rotella o «Ingrandisci» la allargano (`SZ`), il centro è in caselle.
- Galleria: carta → casella. Ogni casella valida mostra la tessera già nel verso che combacia; se vanno bene entrambi compare **Ruota** accanto (anche R e tasto destro). Il tocco impreciso prende la casella più vicina.
- Le carte più scure ora non si possono giocare, solo scartare. Con il mouse, passando su una carta si accendono i posti dove va.
- Una meta guardata con la mappa resta visibile (occhio e bordo tratteggiato) solo a chi l'ha guardata: `s.visto[giocatore][riga]`.
- Tastiera: 1–6 carta, frecce e Invio casella o bersaglio, R ruota, Esc annulla.

## Preparazione
Ruoli segreti (sabotatori / cercatori): 3-4 giocatori 1 sabotatore, 5-6 due, 7-9 tre, 10 quattro, con un ruolo in più messo da parte. Ingresso a sinistra, 3 mete coperte (1 oro, 2 carbone) a 8 colonne di distanza. Mano: 6 carte (3-5 giocatori), 5 (6-7), 4 (8-10).
## Turno
Gioca una carta e pesca, oppure scarta una carta coperta. Gallerie: devono combaciare con tutte le vicine e collegarsi all'ingresso; si ruotano solo di 180°. Azioni: rompi/ripara attrezzi (con un attrezzo rotto non si scava), frana (togli una galleria), mappa (guarda una meta).
## Fine partita e punteggio
Oro raggiunto: chi l'ha raggiunto pesca tante pepite quanti i giocatori (massimo 9), ne tiene una e passa le altre ai cercatori in senso antiorario. Oro non trovato a fine carte: i sabotatori prendono 4 / 3 / 2 pepite (1 / 2-3 / 4 sabotatori). 3 round, vince chi ha più pepite.
## Varianti
Saboteur 2: cercatori blu e verdi con porte colorate, Capo, Profittatore, Geologi (cristalli), scale, ponti, prigione, furto, cambio cappello, ispezione, scambio delle mani.
## Casi limite
Le mete coperte non contano per l'incastro finché non si girano. Una meta raggiunta si gira nel verso che combacia con la galleria. Se la frana stacca un ramo, le carte staccate restano ma non sono più collegate.
## Test del motore (3)
`tests/test_saboteur.js`: fuzz base e Saboteur 2 con 3-10 giocatori; cercatori che scavano verso le mete trovano l'oro in circa l'80% dei round.
## Fonti
https://www.amigo-spiele.de (regolamento di Saboteur e Saboteur 2)
