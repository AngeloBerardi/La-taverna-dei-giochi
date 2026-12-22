# spie — Parole in Codice

Taglia: **piccolo** · Onda: **3C** · Stato: **fatta** (dicembre 2026) (vedi `00-piano.md`, i componenti comuni si usano e non si riscrivono)

## Scopo
Le 25 carte grandi; indizio corrente sempre in testa.

## Osservato (390×844 e 1366×768, partita di prova)
- Telefono: parole a 8–9 px (31 scritte sotto 11 px), con spazio libero sopra e sotto la griglia.
- PC: griglia 410 px in un tavolo da 900.
- La barra in alto taglia la frase d’inizio; la chiave della spia è il solo bordo colorato.

## Telefono
- Carte che riempiono larghezza e altezza, parole ≥ 12 px.
- Indizio e numero in un cartello sopra la griglia; tocco due volte per confermare la parola.

## PC
- Griglia a tutta altezza; storico degli indizi per squadra a destra.
- Invio manda l’indizio.

## Riferimento
- [Versione web di riferimento](https://codenames.game/faq); `docs/rules/agenti-segreti.md`.

## Fatto quando
- Parole più lunghe leggibili senza andare a capo a 390 px.
- Spia: agente, avversario, neutro e trappola distinti anche senza colore.
- Valgono i criteri comuni di `00-piano.md`; `npm run verifica` e il test del gioco passano.

## File
- src/js/app/22k-spie.js
- src/css/29b-spie.css
- tests/test_spie.js
