# Valle del Raccolto in Blender
Tutte le immagini di `assets/raccolto/`. Serve il modulo Python `bpy` (provato con la 5.3.1, solo CPU) e Pillow; gli attrezzi di base sono in `tools/forgia3d/base.py`. Modelli tutti nostri, nessun kit.

    python3 tools/raccolto3d/pezzi.py CARTELLA            # tutto (10-25 minuti su due processori)
    python3 tools/raccolto3d/pezzi.py CARTELLA o1a casa0  # solo questi
    python3 tools/raccolto3d/pezzi.py CARTELLA mancanti   # quelli che non ci sono ancora

| File | Che cosa |
|---|---|
| `comune.py` | inquadratura (52 gradi, una casella = 4 unità = 200 px), luce, erba, zolle, alberi, staccionate |
| `campi.py` | orti `o1a…o3b`, frutteti `f2…f4`, grano `g-*`, `stagno`, `erbacce`, `rovina`; `-0` e `-1` sono gli stadi di crescita, `-r` il frutteto mangiato |
| `bestie.py` | `cinghiale`, `corvo`, `trattore` sulla tessera; `corsa` e `volo` (strisce di 4 fotogrammi), `marcia-r/u/d` |
| `fattorie.py` | `casa0…casa4` (un edificio diverso per giocatore), `casa-0` e `casa-1` in costruzione |
| `paese.py` | `prato` (si ripete ogni 4 caselle), `lato-*`, `corda-*`, `angolo`, `fianco-*`, `fascia-*`, `pale`, `fumo`, `polvere`, icone `i-*` |

La tessera è 240x284 px: la casella è il quadrato di 200 px con 20 ai lati, 70 sopra e 14 sotto (gli stessi numeri sono in `.hvt`, `src/css/20b-raccolto.css`).
