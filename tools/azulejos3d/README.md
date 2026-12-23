# Azulejos: i pezzi disegnati in Blender

Tutte le immagini di `assets/azulejos/` escono da qui (`pip install bpy pillow numpy`):

    python3 tools/azulejos3d/pezzi.py assets/azulejos            # tutte
    python3 tools/azulejos3d/pezzi.py assets/azulejos t2 m2      # solo la piastrella rossa e la sua casella del muro
    python3 tools/azulejos3d/motivi.py /tmp/motivi.png           # foglio di prova dei motivi piatti

`motivi.py` disegna i motivi (colore e rilievo, originali); `pezzi.py` li stende sui solidi, con gli attrezzi comuni di `tools/forgia3d/base.py`.
Nomi: `t0…t4` piastrelle, `m0…m4` caselle del muro, `uno`, `vuota`, `terra`, `disco`, `cubo`, `sacchetto`, `plancia`, `tavolo`.
