# Il Ricercato di Londra: la città e i pezzi disegnati in Blender

Tutte le immagini di `assets/londra/` escono da questi script (`pip install bpy pillow numpy scipy`):

    for f in v o; do                                          # v = in piedi (telefono), o = sdraiata (computer e TV)
      node tools/londra3d/mappa.js $f > /tmp/$f.json          # strade, fermate, fiume: le stesse funzioni della vista
      python3 tools/londra3d/citta.py /tmp/$f.json assets/londra $f 2.5 40   # scatti grezzi in /tmp, alcuni minuti (quelli nel repo: v a 2.6, o a 2.4 punti per unità)
      python3 tools/londra3d/finitura.py $f assets/londra 75  # citta-$f.webp (schiarita) e luci-$f.webp (la notte)
    done
    python3 tools/londra3d/pezzi.py assets/londra             # pedine, mezzi in 16 direzioni, figure dei biglietti

Se cambia un numero in `FMAP.forme` (`src/js/app/22n-fantasma.js`) la città va rifatta, altrimenti le fermate escono dalle strade.
`citta.py` stampa i camini della centrale: vanno in `fumo`, nella stessa tabella. `pezzi.py` usa gli attrezzi di `tools/forgia3d/base.py`.
