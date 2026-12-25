# Harvest Valley
**Giocatori** 2–5 · **Durata** ~25 min · **Tipo** tavolo (piazzamento carte) · **Licenza/marchio**: meccanica libera; nome di terzi
## Preparazione
Griglia condivisa 5×5 (2 e 4 giocatori) o 6×5 (3 e 5). Mazzo terreno, mercato di 3 carte. Una fattoria a testa (2 a testa con 2–3 giocatori).
## Turno
Gioca una fattoria o una carta del mercato in una cella libera ortogonalmente adiacente a una carta già giocata, nei limiti della griglia (la prima al centro). Erbacce: sopra una carta terreno, che torna nel mercato. Trattore: sopra una carta terreno, che viene spinta in una cella libera adiacente.
## Fine partita e punteggio
A griglia piena: corvi mangiano i frutteti adiacenti (anche diagonale), cinghiali gli ortaggi adiacenti. Per ogni fattoria: ortaggi ortogonali (valore), frutteti anche diagonali (valore), +1 per stagno adiacente a ortaggio/frutteto, campo di grano collegato e adiacente = n². Con 2–3 giocatori si sommano le due fattorie; parità: più punti da frutteti.
## Varianti
Carte speciali opzionali (es. Pozzo): non implementate.
## Casi limite
Fine anticipata se mercato e fattorie sono finiti. Il trattore resta sulla griglia come carta inerte.
**Da verificare sulla scatola**: composizione del mazzo e valori (ortaggi 1–3, frutteti 2–4, 5 grani, 3 stagni, 2 corvi, 2 cinghiali, 1 erbacce, 1 trattore) sono ricostruiti.
## Test del motore (3)
`tests/test_harvest.js`: 800 partite casuali 2–5 giocatori terminano senza mosse illegali né stalli.
## Fonti
Recensione Opinionated Gamers (nov 2025) e schede pubbliche; regolamento ufficiale non reperito.

## Riferimento visivo
- **Nessuna foto trovata**: la ricerca di immagini del 23 dicembre 2026 dà solo altri giochi di fattorie. L'aspetto qui sotto è una direzione nostra, non una copia dell'originale: se si trova una foto, confrontare tavolo, carte e colori.
- **Dalle regole**: carte terreno quadrate posate in una valle comune, fattorie nel colore del giocatore, mercato di 3 carte, nessun tabellone; i bordi della valle si fissano giocando.
- **La valle**: una campagna vista un po' dall'alto (52°), nello stesso mondo di Coloni e Cascata. Prato vero con ciuffi, fiori e sassi; siepe e staccionata sui lati ormai fissati, paletti con corda e bandierine su quelli che possono ancora spostarsi (`HARV.cornice`); intorno bosco, mulino che gira, campi, pecore e covoni.
- **Le tessere** sono pezzi di terra che si fondono col prato: orto a tre file (1 carote, 2 cavoli, 3 zucche, su un cartello quadrato), frutteto con tanti alberi quanto il valore (2 gialli, 3 arancioni, 4 rossi, su un cartello tondo), grano che ondeggia e si unisce al vicino, stagno con anatre (il +1 azzurro sta sul cartello della coltura accanto), corvo sulla staccionata, cinghiale nel fango, rovi, trattore rosso. Mangiate: orto a buche, alberi spogli.
- **Le fattorie** hanno tetto e bandiera del colore del giocatore, l'iniziale con i punti di adesso, e un edificio diverso per ognuno (silo, mulino, fienile, colombaia, serra): si riconoscono anche senza il colore.
- **Movimenti** (`21b-raccolto-mosse.js`): la carta vola dal mercato e la coltura cresce a stadi, la fattoria si costruisce, cinghiale di corsa, corvo in volo, trattore che spinge; poi si accendono le tessere che contano. Alla fine bestie e fattorie una per una; un tocco accelera.
- **Disegni**: `tools/raccolto3d/` (Blender, tutto nostro), immagini in `assets/raccolto/`.
