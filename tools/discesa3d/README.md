# Dungeon in una Carta: le immagini disegnate in Blender

Tutto `assets/discesa/` esce da questi script (`pip install bpy pillow numpy`):

    python3 tools/discesa3d/figure.py assets/discesa            # 11 eroi, 48 mostri, 3 boss: strisce di tre pose (ferma, attacca, colpita)
    python3 tools/discesa3d/figure.py /tmp/prova ragno --prova  # una sola figura, piccola e veloce
    python3 tools/discesa3d/stanza.py assets/discesa            # stanze, muri, terreni, forziere, fondo (oppure solo i nomi elencati)
    python3 tools/discesa3d/dadi.py   assets/discesa            # dadi (6 facce e 4 istanti di rotolamento) e icone delle caratteristiche

- `corpo.py`: l'uomo del kit CC0 (`Uomo`: colori per casella della tavolozza, pezzi appesi alle ossa, armi in mano, pose), teste, armi, basetta, luci.
- `persone.py`: eroi e mostri in forma d'uomo. `bestie.py`: le bestie, scolpite, con i loro snodi.
- Gli attrezzi di base (`base.py`, `natura.py`, `animali.py`) sono quelli di `tools/forgia3d` e `tools/accordi3d`.
- I personaggi del kit sono cercati come in `tools/forgia3d` (variabile `KAYKIT` se la cartella sta altrove).

Misure in comune con la vista (`.dn` in `src/css/22-discesa-tascabile.css`): una casella è larga 1 e alta 0,84 (camera a 57 gradi, senza prospettiva); la stanza ha
0,3 di margine ai lati e davanti e 0,86 dietro; muri e terreni sporgono 0,1 a sinistra, 0,46 a destra, 0,44 sopra e 0,2 sotto. Le miniature sono viste da 31 gradi e
il centro della basetta sta al 79% dell'altezza del fotogramma. I nomi dei file sono anche in `DNF` (`src/js/app/22c-discesa-tascabile.js`), in ordine di livello.
