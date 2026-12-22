# trono — Dietro il Trono

Taglia: **medio** · Onda: **2C** · Stato: **fatta** (dicembre 2026; tavolo comune in `22gf-giro.js` e `24a-giro.css`) (vedi `00-piano.md`, i componenti comuni si usano e non si riscrivono)

## Scopo
Le file di carte di ognuno grandi, con il rischio della pesca chiaro.

## Osservato (390×844 e 1366×768, partita di prova)
- Mazzetti come miniature 26×40 px con icone illeggibili.
- PC: riquadri piccoli, metà tavolo vuoto; «I tuoi mazzetti» fuori dal tavolo senza contenuto.
- Non si vede il valore massimo che si può ancora pescare.

## Telefono
- Carte della fila in corso grandi al centro; mazzetti sovrapposti con conteggio.
- «Puoi pescare fino a N» accanto al mazzo.

## PC
- Giocatori attorno, legenda dei personaggi a lato.
- Barra spaziatrice pesca, Invio raccoglie.

## Riferimento
- `docs/rules/behind-the-throne.md`.

## Fatto quando
- Personaggi riconoscibili a 390 px; punteggi sempre visibili.
- Valgono i criteri comuni di `00-piano.md`; `npm run verifica` e il test del gioco passano.

## File
- src/js/app/22j-trono.js
- src/css/29-trono.css
- tests/test_trono.js
