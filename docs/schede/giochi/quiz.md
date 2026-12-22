# quiz — Trivia a Spicchi

Taglia: **medio** · Onda: **3C** · Stato: **fatta** (dicembre 2026) (vedi `00-piano.md`, i componenti comuni si usano e non si riscrivono)

## Scopo
La ruota grande come un tabellone e la domanda che prende la scena.

## Osservato (390×844 e 1366×768, partita di prova)
- Il percorso è un anello di pallini: senza raggi né centro, non sembra il tabellone a ruota.
- PC: anello di 340 px in un tavolo di 900.
- Gli spicchi conquistati sono cerchietti di 10 px.
- Il dado è un numero scritto.

## Telefono
- Tabellone a tutta larghezza; pedine a ruota con spicchi ben visibili.
- Domanda a pieno schermo con risposte grandi e esito colorato.

## PC
- Tabellone a tutta altezza.
- R tira, 1–4 risponde.

## Riferimento
- `docs/rules/quiz-della-taverna.md`.

## Fuori scopo / attenzioni
- Raggi e centro cambiano il motore: deciderlo prima (domanda all’utente). **Ancora da decidere**: il tabellone ora ha i settori interni come legenda, ma si gioca sull'anello.

## Fatto quando
- Diametro ≥ 360 px (telefono) e ≥ 620 px (PC).
- Il dado si anima e la pedina percorre le caselle.
- Valgono i criteri comuni di `00-piano.md`; `npm run verifica` e il test del gioco passano.

## File
- src/js/app/22l-quiz.js
- src/css/29c-quiz.css
- src/js/motori/31-quiz.js (solo per le caselle a raggio, se si aggiungono)
- tests/test_quiz.js
