# Il tavolo di carte
Immagini di `assets/tavolo/` per Briscola, Scopa, Burraco, Machiavelli, Ultima Carta e i Regicidi. Modulo Python `bpy` (Blender 5.3), Cycles su CPU. Senza argomenti ogni script rifà tutto; con i nomi rifà solo quelli. `OUT` cambia la cartella di uscita.

| Script | Che cosa fa |
|---|---|
| `cornice.py` | le tre cornici (`cornice-legno`, `-castello`, `-moderna`): border-image, angolo 168 px, bordo 66 |
| `panno.py` | panni tessuti senza giunta (`panni`), ricami (`orli`, border-image con angolo 120) e fondi (`fondi`) |
| `dorsi.py` | i cinque dorsi (disegno piatto, stampato) |
| `oggetti.py` | boccale, candela, monete, fiches, calamaio, calice, elmo, bibita, ciotola |
| `comune.py` | rilievi da mappe di altezza, colore e metallo disegnate in numpy; scena, luce (sempre da sinistra in alto), camera |

Un rilievo richiede mezzo minuto, tutti gli oggetti circa otto minuti. Usate in `src/css/49d-tavolo-vero.css`.
