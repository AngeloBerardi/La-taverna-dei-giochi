# machiavelli — Machiavelli

Taglia: **grande** · Onda: **2A** · Stato: **fatta** (dicembre 2026)

## Scopo
Manipolare il tavolo è il gioco: carte grandi, trascinabili, con verifica immediata.

## Osservato (390×844 e 1366×768, partita di prova)
- PC: la mano è fuori schermo (pagina 1035 px su 768); una combinazione per riga, a tutta larghezza per tre carte.
- Telefono: carte 26×40 px, 106 scritte sotto 11 px: il peggiore per leggibilità.
- Sei bottoni per comporre; «Suggerisci», «Annulla», «Conferma» hanno lo stesso peso.

## Telefono
- Carte ≥ 44 px con indice grande, combinazioni affiancate, zoom del tavolo.
- Tocco carta, tocco destinazione; i bottoni compaiono solo quando servono.
- Annulla a un passo oltre ad «annulla tutto».

## PC
- Combinazioni a griglia, mano fissa in basso, trascinamento.
- Ctrl+Z, Invio conferma, D pesca.

## Riferimento
- `docs/rules/machiavelli.md`.

## Fatto quando
- 1366×768 con 12 combinazioni: tavolo scorre al suo interno, mano sempre visibile.
- Combinazione non valida segnata in rosso mentre si compone.
- Annulla passo per passo.
- Valgono i criteri comuni di `00-piano.md`; `npm run verifica` e il test del gioco passano.

## File
- src/js/app/19-machiavelli.js
- src/css/17-machiavelli.css
- CSS desktop (dall’onda 0)
- tests/test_machiavelli.js

## Com'è finita
Passi del turno in `ui.mst`; carte in `11b-carte-francesi.js`. Pezzi condivisi (mazzetto, mano lunga, foglio, trascinamento, lettere) in `src/js/app/18a-tavolo-carte.js` e `src/css/49c-tavoli-di-carte.css`; prova: `run.py tavoli_di_carte`.
