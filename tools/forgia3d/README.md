# La Forgia dei Dadi: i pezzi disegnati in Blender

Tutte le immagini di `assets/forgia/` escono da questi script (`pip install bpy pillow numpy`), si possono rifare e ritoccare:

    python3 tools/forgia3d/facce.py  assets/forgia   # i volti dei dadi e le quattro icone delle risorse
    python3 tools/forgia3d/isole.py  assets/forgia   # le cinque isole volanti
    python3 tools/forgia3d/imprese.py assets/forgia  # le quindici miniature delle imprese
    python3 tools/forgia3d/tempio.py assets/forgia   # frontone, colonna, basamento e nuvole
    python3 tools/forgia3d/eroi.py   assets/forgia   # i fogli animati dei quattro eroi

`eroi.py` e il colosso usano i personaggi CC0 di Kay Lousberg (KayKit Adventurers): clonare il repo
`KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0` e, se sta altrove, indicarne la cartella con `KAYKIT=…`.
