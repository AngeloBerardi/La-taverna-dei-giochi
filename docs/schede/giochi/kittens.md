# kittens — Gattini al Botto

Taglia: **medio** · Onda: **2C** · Stato: **fatta** (dicembre 2026; tavolo comune in `22gf-giro.js` e `24a-giro.css`) (vedi `00-piano.md`, i componenti comuni si usano e non si riscrivono)

## Scopo
Mano leggibile, pila degli scarti e «Niet» a portata immediata.

## Osservato (390×844 e 1366×768, partita di prova)
- Carte sovrapposte: i nomi si tagliano («ATTACC», «TTO MAC»).
- Animali ed effetti sono emoji.
- PC: tavolo vuoto con due cartine piccole; mano minuscola sotto.
- Telefono: grande vuoto a metà, comandi e mano schiacciati in basso.

## Telefono
- Mano su due file o a scorrimento con carta ingrandita al tocco (testo dell’effetto).
- La finestra del «Niet» (già presente) a tutta evidenza, con la carta in gioco grande.

## PC
- Mazzo e scarti grandi, avversari attorno con le carte coperte.
- Testo della carta al passaggio; N = Niet, P = pesca.

## Riferimento
- `docs/rules/gattini-esplosivi.md`.

## Fatto quando
- Nessun nome tagliato con 10 carte.
- Si vede chi ha giocato cosa e contro chi (volo della carta).
- Valgono i criteri comuni di `00-piano.md`; `npm run verifica` e il test del gioco passano.

## File
- src/js/app/22e-gattini.js
- src/css/24-gattini.css
- tests/test_gattini.js
