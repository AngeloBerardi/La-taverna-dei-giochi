# Behind the Throne (2–4 giocatori)

Meccaniche del gioco di carte omonimo; nomi, grafica e testi sono nostri. Motore: `src/js/motori/21-trono.js`, test `tests/test_trono.js`.

- Mazzo: 9 personaggi × (5 copie in 2 giocatori, 7 in 3, 9 in 4) + carta "Fine del regno", che parte negli scarti.
- Turno: si rivelano fino a 5 carte in fila, ciascuna con valore più basso della precedente (dopo i poteri), altrimenti la fila salta. Poi si **raccoglie** (mazzetti per personaggio, max 5 mazzetti da 5 carte, altrimenti si scarta) oppure si **scambia** (la fila va a un avversario, si prende una sua carta).
- Pari con la precedente: si può distruggere una carta dai mazzetti (un bersaglio per giocatore per turno).
- Poteri solo per chi ha il mazzetto più grosso (a pari tutti), una volta a turno: Generale −3, Assassino −2, Giullare ±1, Profeta guarda il mazzo, Giudice usa il potere (tra questi quattro) di un proprio personaggio già speso o senza maggioranza.
- Limiti: Re (niente scambio con meno carte in fila di quanti Re), Regina (niente distruzione con meno di Regine+1 carte), Menestrello (si scambia solo lui), Alchimista (si distrugge solo lui).
- Fine: appena esce "Fine del regno"; ogni mazzetto di almeno 2 carte vale il valore del personaggio.
- Valori: Re 9, Regina 8, Alchimista 7, Menestrello 6, Giudice 5, Assassino 4, Giullare 3, Profeta 2, Generale 1 (tabella di valori e poteri fornita dall'utente il 23/12/2026).

## Assunzioni (non verificate sul regolamento originale)
- Primo giocatore a caso; "Rinuncia" fa saltare la fila di propria scelta; il Profeta si può usare anche a fila vuota.

## Riferimento visivo
Fonti (dicembre 2026, solo link, nessuna immagine copiata):
- presentazione in fiera dell'editore: <https://www.youtube.com/watch?v=pQZFzZjtbK4> (fotogrammi <https://i.ytimg.com/vi/pQZFzZjtbK4/maxresdefault.jpg>, `maxres2.jpg`);
- un tutorial filmato: fotogrammi <https://i.ytimg.com/vi/IktqPzgbEyw/maxres1.jpg>, `maxres2.jpg`, `maxres3.jpg`;
- la scheda dell'editore: <https://aresgames.eu/games/card-games/behind-the-throne>.

Che cosa si vede, e che cosa ne abbiamo fatto:
- **Carte**: bianche, valore in un tondo in alto a sinistra, personaggio a figura intera e colorata dentro uno scudo di un colore suo; le due carte più alte hanno la cornice a strisce. Così le nostre (figure e scudi disegnati da noi), più il nome e un'etichetta che dice il potere, che nel gioco vero è a icone.
- **Colori**: il tondo del valore è rosso per i due limiti (9, 8), blu per le difese (7, 6), verde per i poteri (da 5 a 1). Lo scudo va per valore: 9 celeste, 8 rosa, 7 azzurro, 6 arancio, 5 giallo, 4 lilla, 3 verde chiaro, 2 viola, 1 crema (si vede nel primo fotogramma della presentazione, con le nove carte in fila).
- **Mazzetti**: copie uguali sovrapposte, con i bordi che spuntano.
- **Tavolo**: la fila scoperta al centro, i mazzetti davanti a ciascuno, il mazzo (dorso col trono) a lato.
- **Sala**: trono, tappeto e stendardi (`tools/trono3d/corte.py` → `assets/trono/`).
