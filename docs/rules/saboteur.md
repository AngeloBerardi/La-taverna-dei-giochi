# Saboteur
**Giocatori** 3-10 · **Durata** ~30 min · **Tipo** carte, ruoli nascosti · **Licenza/marchio**: gioco di Frederic Moyersoen (AMIGO); nome protetto, da cambiare prima di una pubblicazione pubblica. Arte originale.
## Riferimento visivo
Foto del gioco vero viste il 23 dicembre 2026 con una ricerca di immagini ([pagina BGA](https://en.boardgamearena.com/gamepanel?game=saboteur), [galleria BGG](https://boardgamegeek.com/boardgame/9220/saboteur/images)).
- **Gioco vero:** carte verticali su un tavolo scuro; gallerie color sabbia scavate in una roccia grigio-azzurra, che combaciano da bordo a bordo a partire dalla scala; tre mete coperte dal dorso bruno-rosso; nani coloriti dipinti, carte gialle con le pepite, carte scure per lanterna, piccone e carrello rotti o riparati.
- **Da noi:** stessa disposizione e stessa logica di colori, tutto disegnato da noi in Blender (`tools/sabotatori3d/`, immagini in `assets/sabotatori/`). Ogni tessera ha due immagini, una per verso, così la luce viene sempre dallo stesso lato. Vicolo cieco = massi in mezzo; porte = colore e segno (triangolo verde, quadrato blu); cristalli viola; oro e carbone anche con la roccia di un altro colore.
- **Nani:** uno per ruolo, riconoscibile da elmo, barba e oggetto (piccone, candelotto, corona, sacco, cristalli).
- **Carte azione:** figura, parola e nastro colorato; rotto = croce rossa, riparato = spunta verde.
- **Animazioni:** la luce corre dall'ingresso lungo le gallerie collegate, i massi cadono nella frana, l'attrezzo si spacca o torna intero sul posto di chi lo riceve, la pepita esce dalla meta.
- **Schermo comune:** la miniera al centro, a sinistra carte e attrezzi rotti, a destra le pepite; i ruoli si vedono solo a fine round.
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
