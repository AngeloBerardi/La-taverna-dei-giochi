# The Mind / The Mind Extreme
**Giocatori** 2–4 · **Durata** ~20 min · **Tipo** cooperativo in tempo reale · **Licenza/marchio**: meccanica libera; nome del gioco di terzi (Wolfgang Warsch / Pandasaurus, NSV)
## Preparazione
Livello N: ognuno riceve N carte. Base: carte 1–100. Extreme: 50 bianche (1–50, crescenti) e 50 rosse (1–50, decrescenti). Vite iniziali 2/3/4 (2/3/4 giocatori), 1 shuriken; livelli 12/10/8.
## Turno
Non esistono turni: tutti toccano «pronto», poi chiunque gioca la propria carta più bassa (bianca) o più alta (rossa) quando "sente" che è il momento. Niente comunicazione. «Fermi» ferma e ricalibra; shuriken ★ (voto unanime) scarta la carta più bassa di ognuno.
## Fine partita e punteggio
Errore = carta giocata mentre un altro ne ha una che andava prima: −1 vita, carte saltate scartate e rivelate. Premi: shuriken dopo i livelli 2,5,8; vita dopo 3,6,9 (max 5 vite, 3 shuriken). Vittoria completando l'ultimo livello; sconfitta a 0 vite.
## Varianti
Extreme: carte coperte nei livelli indicati in `BLIND` (3 bianche, 5 rosse, 6 entrambe, …); gli errori si contano a fine livello (una vita per carta giocata troppo presto).
## Casi limite
Giocate quasi simultanee online: vince l'ultima scrittura (nessun turno). Esempi del regolamento verificati: 7-14-28-20-25-23-37-48 → 1 vita; 2-13-11-28-44-42-37 → 2 vite.
**Da verificare sulla scatola**: la mappa esatta dei livelli a carte coperte (`BLIND` in `motori/11-the-mind.js`) è ricostruita.
## Riferimento visivo
Scritto a memoria del gioco vero: in questa sessione i siti con le foto (editore, BoardGameGeek) non erano raggiungibili, quindi **le foto vanno ancora confrontate**. Link utili: https://boardgamegeek.com/boardgame/244992/the-mind , https://www.nsv.de
- **Base**: carte scure con un grande numero chiaro in un'aura di luce; da noi il colore dell'aura scorre col valore (blu 1 → verde 100). Tavolo notturno con cerchi concentrici. Niente coniglio né altre figure dell'originale.
- **Estrema**: carte bianche (crescenti) e rosse (decrescenti). La direzione non dipende dal colore: freccia grande in alto e verso l'alto sulle bianche, in basso e verso il basso sulle rosse, sulle carte, sulle pile e sulle pile vuote (partono da 1 e da 50).
- **Disposizione**: pila al centro alta quanto il tavolo, compagni attorno (telefono: in fila sotto i nomi) con i dorsi delle carte che restano; carte bruciate o scartate accanto a chi le aveva per almeno 2 secondi; la mia prossima carta è il pulsante. «Fermi» e shuriken larghi sotto la mano.
## Test del motore (3)
`tests/test_mind.js`: bot perfetto vince 2–4 giocatori (base ed Extreme); bot con errori perde spesso; bot casuale: carte conservate dopo ogni mossa, carte bruciate attribuite a chi le aveva; esempi del regolamento.
## Fonti
Regolamento ufficiale (consultazione dell'utente); riassunti pubblici.
