# briscola — Briscola

Taglia: **piccolo** · Onda: **2A** · Stato: **fatta** (dicembre 2026)

## Scopo
Si vede chi ha preso, quanti punti, e la briscola, senza leggere il registro.

## Osservato (390×844 e 1366×768, partita di prova)
- È fra le più pulite (ha già l’HUD comune).
- Nessun punteggio né conteggio delle prese nei posti: solo «3 carte».
- L’ultima presa è solo una riga di testo; il tavolo resta «vuoto».
- PC: tavolo grande e vuoto, mazzo in alto a sinistra lontano dal centro.

## Telefono
- Nei posti: carte prese (mazzetto) e punti se le regole li rendono pubblici a fine mano; altrimenti solo le prese.
- «Ultima presa» richiamabile con un tocco sul mazzetto.

## PC
- Carte giocate davanti al rispettivo posto, attorno al centro.
- Clic o tasti 1–3 per giocare; la carta si alza al passaggio del mouse.

## Riferimento
- Carte napoletane: `docs/rules/briscola.md`.

## Fatto quando
- Dopo una presa si vede il volo verso il vincitore e l’ultima presa è richiamabile.
- Con 4 giocatori le squadre si riconoscono dal colore.
- Valgono i criteri comuni di `00-piano.md`; `npm run verifica` e il test del gioco passano.

## File
- src/js/app/23-registri-briscola-scopa-burraco.js (`briscolaH`, `brisClick`, `BRFX`)
- src/css/09-carte-napoletane.css
- src/js/motori/02-briscola-scopa.js (solo se manca un dato)
- tests/test_briscola_scopa.js

## Com'è finita
Il motore aveva già tutto. Prese a vista, punti solo a fine partita. Pezzi condivisi (mazzetto, mano lunga, foglio, trascinamento, lettere) in `src/js/app/18a-tavolo-carte.js` e `src/css/49c-tavoli-di-carte.css`; prova: `run.py tavoli_di_carte`.
