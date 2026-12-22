# burraco — Burraco

Taglia: **grande** · Onda: **2A** · Stato: **fatta** (dicembre 2026)

## Scopo
Le proprie combinazioni, gli scarti e la mano stanno sempre insieme sullo schermo.

## Osservato (390×844 e 1366×768, partita di prova)
- PC: difetto grave. Il riquadro degli avversari occupa tutto; scarti, nostre combinazioni e mano sono sotto (pagina 1839 px su 768).
- Telefono: combinazioni minuscole, carte sovrapposte al punto da leggere solo il primo indice; pagina larga 439 px.
- Non si distingue un burraco (7+ carte) né pulito/sporco a colpo d’occhio.
- 27 scritte sotto 11 px.

## Telefono
- Combinazioni a colonne verticali con gli indici in vista (come sul tavolo vero), tocco per ingrandire.
- Etichetta burraco pulito/sporco e conteggio carte su ogni combinazione.
- Trascinare o toccare la combinazione che può ricevere le carte scelte: si illumina solo quella.

## PC
- Loro in alto, mazzo e scarti al centro, noi in basso: tre fasce fisse, scorrimento solo dentro la singola fascia.
- Scarti aperti a ventaglio, tutti visibili.
- Trascinamento carta→combinazione/scarti oltre ai bottoni; tasti C (cala) e S (scarta).

## Riferimento
- `docs/rules/burraco.md`: aggiungere il «Riferimento visivo» prima di ridisegnare.

## Fatto quando
- 1366×768 e 390×844 con 8 combinazioni per parte: mano, scarti e nostre combinazioni visibili, nessuno scorrimento di pagina.
- Burraco riconoscibile senza contare.
- Valgono i criteri comuni di `00-piano.md`; `npm run verifica` e il test del gioco passano.

## File
- src/js/app/23-registri-briscola-scopa-burraco.js (`burracoH`, `burClick`, `BUFX`)
- src/css/10-burraco.css
- CSS desktop (dall’onda 0)
- tests/test_burraco.js

## Com'è finita
Vista spostata in `19a-burraco.js`; carte in `11b-carte-francesi.js`. Pezzi condivisi (mazzetto, mano lunga, foglio, trascinamento, lettere) in `src/js/app/18a-tavolo-carte.js` e `src/css/49c-tavoli-di-carte.css`; prova: `run.py tavoli_di_carte`.
