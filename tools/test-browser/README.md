# Prove nel browser (Chromium headless, 390×844)

`npm run test:browser` costruisce `dist/` e lancia `run.py`; `python3 tools/test-browser/run.py nome` esegue solo gli scenari con quel nome.
Servono `python3`, `pip install playwright` e un browser per playwright. Nessuna rete: l'SDK Firebase è simulato da `stub.py` (in memoria, persiste tra i ricarichi).
Il simulatore **non** applica le regole di `firestore.rules` (solo l'intervallo minimo di 50 s tra due premi): le regole si provano nel Simulatore della console Firebase.

Per un nuovo scenario aggiungi una funzione `async def sc_nome(b, srv)` in `run.py`: usa `new_context(...)`, `page(...)` e `check(condizione, messaggio)`.

## Più telefoni
`Shared` (in `run.py`) è un archivio Firestore condiviso tra più contesti del browser: ogni contesto è un telefono (uid scelto con `localStorage.__stubseq`). Lo stub imita anche le regole delle `partite` (entrare, scrivere, eliminare). La suite intera dura ~2 min (4 scenari in parallelo, `PARALLELO=1` per uno alla volta; per scenari: `run.py distanza`). Nei test la lobby è il falò (`rg-lb=iso`): il 3D in software rallenta troppo.

## Viste dei giochi (telefono e computer)
`run.py viste` apre ogni gioco a 390×844 e 1366×768, a metà partita (`stati/<id>.json`) e col massimo dei giocatori, e controlla scorrimento, sbordi, mano, comandi, nomi e dimensione dei testi. Un gioco nuovo: aggiungilo a `POSTI` in `viste.py` e lancia `viste.py stati <id>`. Scatti: `viste.py scatti CARTELLA [id…]` (`MASSIMO=1` anche col massimo dei giocatori).
