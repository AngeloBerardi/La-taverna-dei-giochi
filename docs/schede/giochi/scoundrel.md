# scoundrel — Il Furfante

Taglia: **piccolo** · Onda: **3B** · Stato: **fatta** (dicembre 2026: carte grandi 2×2, danno con arma e a mani su ogni mostro, tasti) (vedi `00-piano.md`, i componenti comuni si usano e non si riscrivono)

## Scopo
Solitario rapido: un tocco per mossa, con l’effetto previsto.

## Osservato (390×844 e 1366×768, partita di prova)
- Pulito, ma PC: colonna di 590 px con carte di 75 px; telefono: metà inferiore vuota.
- Nessuna anteprima della vita persa; arma e mostri sconfitti piccoli.
- Fine partita: «Siete caduto» per un giocatore solo.

## Telefono
- Carte grandi (4 in 2×2), «−N vita» su ogni mostro.
- Scelta mani/arma sulla carta stessa.

## PC
- Stanza grande al centro, arma e pila a lato.
- 1–4 carta, F scappa, A/M arma o mani.

## Riferimento
- `docs/rules/scoundrel.md`.

## Fatto quando
- Carte alte ≥ 150 px su entrambi.
- Ogni mostro mostra il danno con e senza arma.
- Valgono i criteri comuni di `00-piano.md`; `npm run verifica` e il test del gioco passano.

## File
- src/js/app/22-scoundrel.js
- nuovo CSS del gioco (regole spostate dall’onda 0 da `20-lobby…`)
- tests/test_scoundrel.js
