# Dudo: i pezzi disegnati in Blender

Tutte le immagini di `assets/dudo/` escono da questi script (`pip install bpy pillow numpy`), si possono rifare e ritoccare:

    python3 tools/dudo3d/motivi.py     assets/dudo   # le sei fasce intrecciate (targhe dei nomi; i bicchieri le usano da soli)
    python3 tools/dudo3d/bicchieri.py  assets/dudo   # bic0-5: dieci figure per bicchiere
    python3 tools/dudo3d/dadi.py       assets/dudo   # dadi0-5: sei valori, tre angoli da fermo e una riga che ruzzola
    python3 tools/dudo3d/tela.py       assets/dudo   # tavolo-tel, tavolo-pc, tavolo-tv e assi (anche uno solo: … tela.py assets/dudo tv)

`SOLO=0,3` rifa' solo alcuni colori. Ordine dei colori: rosso, blu, giallo, verde, viola, arancio (`COL` in `comune.py`, `PDC` in `22d-perudo.js`).
