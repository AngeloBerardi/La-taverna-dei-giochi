# forgia — La Forgia dei Dadi

Taglia: **grande** · Onda: **1D** · Stato: **fatta** (vedi `00-piano.md`, i componenti comuni si usano e non si riscrivono)

## Scopo
Tiro, risorse e cosa posso comprare: tre cose chiare senza leggere dodici testi.

## Osservato (390×844 e 1366×768, partita di prova)
- Telefono: 58 scritte sotto 11 px (la più fitta dopo Machiavelli); templi e isole in due linguette.
- PC: ricco ma è una tabella: non sembrano isole né dadi.
- Il tiro degli altri è una riga nel registro; il proprio è solo una faccia evidenziata.
- Cosa è acquistabile si distingue solo per un bordo chiaro.
- Intestazione «Tocca a …» ripetuta in due posti.

## Telefono
- Carte impresa con sola icona, costo e gloria; testo al tocco con bottone «Compi».
- Comprabile = a colori, il resto attenuato.
- Dadi 3D/CSS che rotolano; risorse che volano al tracciato di ognuno.

## PC
- Isole come isole attorno alla forgia, testo al passaggio.
- Trascinare la faccia comprata sul dado; tasto F = fine turno.

## Riferimento
- [Pagina BGA del gioco di riferimento](https://en.boardgamearena.com/gamepanel?game=diceforge); `docs/rules/forgia.md` (aggiungere il «Riferimento visivo»).

## Fatto quando
- Nessun testo sotto 11 px.
- Dopo ogni tiro si vede il risultato di tutti sui dadi per almeno 1,5 s.
- Valgono i criteri comuni di `00-piano.md`; `npm run verifica` e il test del gioco passano.

## File
- src/js/app/22s-forgia.js
- src/css/29i-forgia.css
- tests/test_forgia.js
