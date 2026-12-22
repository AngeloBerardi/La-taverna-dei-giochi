# gang — La Banda

Taglia: **medio** · Onda: **2D** · Stato: traccia (vedi `00-piano.md`, i componenti comuni si usano e non si riscrivono)

## Scopo
Il colpo si segue su un tavolo da poker, non in una colonna.

## Osservato (390×844 e 1366×768, partita di prova)
- PC: tutta la pagina è rimpicciolita in una colonna di 500 px, testi piccolissimi.
- Telefono: funziona; «Prendi un gettone» resta spento senza dire perché né dove toccare.
- Le carte comuni sono riquadri tratteggiati senza etichette di fase.

## Telefono
- Frase di azione esplicita: «Tocca un gettone al centro o di un compagno».
- Gettoni prendibili evidenziati; quelli presi nelle fasi precedenti in piccolo accanto a ogni posto.

## PC
- Tavolo ovale con i posti intorno, mano in basso, registro a destra (HUD comune).
- Passando su un gettone: chi lo ha e da quando.

## Fatto quando
- 1366×768: nessuno zoom di ripiego, testi ≥ 14 px.
- Prendere e rubare un gettone in un tocco con volo visibile.
- Valgono i criteri comuni di `00-piano.md`; `npm run verifica` e il test del gioco passano.

## File
- src/js/app/14-the-gang.js
- src/css/12-the-gang.css
- tests/test_the_gang.js
