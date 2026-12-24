# Teste Matte: tabellone e pezzi disegnati in Blender

Tutte le immagini di `assets/zucca/` escono da questi script (`pip install bpy pillow numpy scipy`, più `node`), si possono rifare e ritoccare:

    python3 tools/zucca3d/mondo.py assets/zucca            # mondo-tel (in piedi) e mondo-pc (sdraiato, anche TV); … tel oppure pc per uno solo
    python3 tools/zucca3d/pezzi.py assets/zucca            # pedine p0-5, dado, clessidra, mazzi e dorsi, luogo0-4, blocco; … pedine dado … per alcuni

- I posti delle caselle e dei luoghi **non si scrivono qui**: `mondo.py` li chiede a `zVia`/`ZFORME` (fra `/*VIA*/` e `/*FINE*/` in `src/js/app/22m-zucca.js`) e il tipo di ogni casella al motore `32-zucca.js`. Cambiato il percorso, si rifà il tabellone.
- `comune.py`: scena, luce, forme, segni delle prove. `luoghi.py`: teatro, studio, banco, palco, biblioteca, porta, castello, alberi.
- `SCALA=.5 CAMPIONI=12` per una prova veloce del tabellone; `SOLO=0,3` per alcune pedine; `CAMPIONI` vale per `mondo.py`.
