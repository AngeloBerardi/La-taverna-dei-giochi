# catan — I Coloni

Taglia: **grande** · Onda: **1A** · Stato: **fatta** (dicembre 2026; vedi `00-piano.md`, i componenti comuni si usano e non si riscrivono)

## Scopo
L’isola grande, costi e scambi a portata, dadi e produzione che si vedono.

## Osservato (390×844 e 1366×768, partita di prova)
- Telefono: l’isola usa circa metà del riquadro (esagoni ~33 px), con molto mare sopra e sotto.
- PC: stesso vuoto ai lati; risorse in basso piccole.
- Numeri degli esagoni, porti e icone dei terreni piccoli sul telefono (22 scritte sotto 11 px).
- La produzione dei dadi è solo un suono (`CAFX`); l’ultima costruzione non è segnata.
- Nell’offerta di scambio la barra dice solo «Tocca a Bruno»: l’invito a rispondere è nel riquadro sotto.

## Telefono
- Isola ritagliata al massimo (misura sul riquadro), pizzica e trascina.
- Barra dei costi/azioni sempre sopra le risorse; posti con carte, cavalieri, strada più lunga.
- Caselle legali più grandi (≥ 44 px) con anteprima e conferma.

## PC
- Isola a tutta altezza, tabella dei costi fissa, pannelli giocatori e scambio a destra, registro con icone.
- Anteprima al passaggio su incroci e strade; R dadi, E fine turno.
- Esagoni che producono lampeggiano e le carte volano ai proprietari.

## Riferimento
- `docs/rules/catan.md`: aggiungere il «Riferimento visivo».
- [BGA, versione mobile](https://en.doc.boardgamearena.com/Your_game_mobile_version) (niente informazioni solo al passaggio).

## Fuori scopo / attenzioni
- Controller, Plancia e TV (`22f5`, `24i`, `42-catan-tv.css`) non si toccano.

## Fatto quando
- 390 px: isola larga almeno 360 px; 1366×768: alta almeno 620 px.
- Dopo il tiro si capisce chi ha preso cosa senza registro.
- Le espansioni (marinai, città e cavalieri, 7–8) restano intere.
- Valgono i criteri comuni di `00-piano.md`; `npm run verifica` e il test del gioco passano.

## Com'è fatto
- La vista usa `HUD.html`; ogni mossa sulla plancia passa da `ui.cpos` (anteprima, poi `confermaH`, Invio o secondo tocco).
- `app/22ge-catan-plancia.js`: ingrandimento (`CZ`), punto legale più vicino al tocco, tasti R/S/E e la riga `MOSSE.catan`, che sostituisce quella in `22gd-mosse.js` (vietato durante l'onda: la vecchia riga si può togliere).
- Le mappe dei Marinai sono larghe quanto lo schermo, ma gli esagoni restano piccoli sul telefono: si ingrandisce.
- Prove: scenari `catan_tocchi` e `catan_plancia`.
- Residui comuni da togliere tra un'onda e l'altra: regole di `.cwrap`, `.chand`, `.crc`, `.cdev`, `.ckbar`, `.cbtn` in `26-fisso.css` e `30-adatta.css`.

## File
- src/js/app/22f-catan.js, 22f2, 22f3, 22f4
- src/js/app/22ge-catan-plancia.js
- src/css/25-catan.css
- src/js/motori/18-catan.js (solo lettura)
- tests/test_catan*.js
