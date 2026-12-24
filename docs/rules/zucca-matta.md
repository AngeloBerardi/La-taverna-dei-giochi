# Teste Matte
**Giocatori** 2–6 squadre · **Durata** ~40 min · **Tipo** party game a squadre · **Licenza/marchio**: meccanica libera (prove miste su percorso); il gioco a cui si ispira ha un nome protetto, qui rinominato
## Preparazione
Percorso di 40 caselle: 5 prove (Mimo, Disegno, Parole, Canto, Cultura), un Jolly ogni 8 caselle, traguardo in fondo. Carte nostre: 30 mimi, 30 disegni, 29 brani, 40 parole per enigmi generati (anagramma, senza vocali, al contrario, lettere) e 12 indovinelli, più il banco di 120 domande del Quiz per Cultura.
## Turno
Si pesca la carta (la vede solo chi fa la prova, con copertura sul telefono condiviso); la squadra ha un minuto per indovinare; chi fa la prova dichiara l'esito. Riuscita: si avanza del dado e passa il turno; fallita: si resta e passa il turno. Cultura si risolve da sé (4 risposte).
## Fine partita e punteggio
Al traguardo la squadra successiva sceglie la prova finale: riuscita = vittoria; fallita = si riprova al turno dopo.
## Varianti
Nessuna per ora.
## Casi limite
Carte non ripetute finché ne restano; Jolly: scelta della prova; chi è bloccato al traguardo non perde posizione.
## Test del motore (3)
`tests/test_zucca.js`: percorso e contenuti; pesca/risultato/risposta/jolly/finale; squadra sicura (vince ≥90%) contro squadre al 60%.
## Fonti
Contenuti originali (i titoli dei brani sono fatti pubblici).

## Riferimento visivo
Foto viste il 23 dicembre 2026 con la ricerca immagini, solo osservate: nessuna copia nel repo; i collegamenti delle singole foto non sono stati annotati.
- **Componenti osservati**: tabellone quadrato con un percorso colorato ad anello, quadranti rosso, blu, giallo e verde (uno per tipo di prova), caselle speciali viola, centro tondo; scatole di carte nei quattro colori; pedine tonde e panciute; vasetto di pasta da modellare viola; clessidra, dado a colori, matite e blocco.
- **Qui, il tabellone**: un'isola di giocattoli lucidi resa in 3D, con un sentiero che serpeggia dalla porta del via al castello del traguardo. Nelle piazze fra le anse c'è un luogo per prova, nel suo colore: teatro del mimo (rosso), studio del pittore (blu), banco delle parole (verde), palco del canto (viola), biblioteca (giallo). Ogni casella ha colore, segno in rilievo e numero; i Jolly sono dischi più grandi con la stella e il bordo a spicchi; il traguardo è a scacchi.
- **Due forme**: in piedi per il telefono, sdraiata per computer e TV. I posti delle caselle escono da `zVia(forma)` in `22m-zucca.js`: la usano sia la vista sia lo script che rende l'immagine, quindi non possono andare fuori registro. Se si cambia `ZFORME` si rifà il tabellone.
- **Pedine**: sei omini tondi che si riconoscono anche senza colore (giullare, berretto a elica, cuoco, vichingo, mago, pentola in testa), in tre pose: fermo, salta felice, deluso.
- **Gli altri pezzi**: cinque mazzi col dorso della prova, dado che rotola davvero sulla faccia uscita, clessidra che si svuota in quattordici passi, blocco da disegno con matite per la prova di Disegno.
- **Animazioni**: la carta esce dal mazzo, vola e si gira (per chi non fa la prova resta coperta); la clessidra si capovolge e negli ultimi dieci secondi trema e diventa rossa; esito con salto o testa bassa; il dado attraversa il tabellone; la pedina salta casella per casella schiacciandosi; stelle sul Jolly; ballo e fuochi al castello. Un tocco sul tabellone fa correre dado e pedina; con «riduci movimento» si salta tutto.
- **Chi vede che cosa**: la carta la vede solo chi fa la prova; la domanda di Cultura è per tutti; TV e altri telefoni mostrano prova, squadra e secondi rimasti. La clessidra degli altri arriva dal documento del giocatore nella stanza (`zt`: solo tempo e stato), non dallo stato della partita.
- **Codice**: `src/js/app/22m-zucca.js`, `src/css/29d-zucca.css`, TV `zuccaTVH` in `src/js/app/24s-tv-giochi.js`; immagini `assets/zucca/`, script `tools/zucca3d/`.
