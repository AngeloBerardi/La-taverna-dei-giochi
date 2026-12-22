# scopa — Scopa

Taglia: **piccolo** · Onda: **2A** · Stato: **fatta** (dicembre 2026)

## Scopo
Scegliere la presa è immediato e il punteggio della mano è sempre chiaro.

## Osservato (390×844 e 1366×768, partita di prova)
- PC: la mano è sotto il bordo (pagina 1059 px su 768).
- PC: il tavolo è una distesa verde con due carte piccole al centro.
- Telefono: tavolo basso e molto vuoto sotto il bottone «Gioca».
- Mancano i mazzetti delle prese e le scope per giocatore (solo «12 carte»).

## Telefono
- Il tavolo prende lo spazio che resta; carte più grandi.
- Carta scelta: le prese possibili si illuminano; se ce n’è una sola basta un secondo tocco.
- Mazzetto delle prese accanto al posto, con le scope di traverso.

## PC
- Stessa cosa, con carte del tavolo più grandi.
- Passando sulla carta in mano si vede cosa prenderebbe; tasti 1–3 e Invio.

## Riferimento
- `docs/rules/scopa.md`.

## Fuori scopo / attenzioni
- Stesso file di Briscola e Burraco: un solo agente.

## Fatto quando
- 1366×768: tavolo, mano e «Gioca» visibili insieme.
- Presa unica in 2 tocchi.
- Scope visibili per ogni squadra.
- Valgono i criteri comuni di `00-piano.md`; `npm run verifica` e il test del gioco passano.

## File
- src/js/app/23-registri-briscola-scopa-burraco.js (`scopaH`, `scopaClick`, `SCFX`)
- src/css/09-carte-napoletane.css
- tests/test_briscola_scopa.js

## Com'è finita
Il motore ora tiene `last` (ultima presa) e `sc` (carte delle scope). Pezzi condivisi (mazzetto, mano lunga, foglio, trascinamento, lettere) in `src/js/app/18a-tavolo-carte.js` e `src/css/49c-tavoli-di-carte.css`; prova: `run.py tavoli_di_carte`.
