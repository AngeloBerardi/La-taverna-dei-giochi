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
Scritto a memoria: la rete dell'ambiente di lavoro non permetteva di aprire foto; da confrontare con immagini del gioco vero alla prima occasione.
- **Componenti**: percorso di caselle colorate per tipo di prova, carte prova, clessidra da un minuto, un dado, una pedina per squadra.
- **Qui**: 40 caselle a serpente (5 per riga sul telefono, 8 sul computer) con numero, icona e nome della prova e una freccia verso la prossima; carta chiara con cronometro ad anello al posto della clessidra.
- **Codice**: `src/js/app/22m-zucca.js`, `src/css/29d-zucca.css`.
