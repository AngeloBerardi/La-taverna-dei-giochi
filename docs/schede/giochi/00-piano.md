# Migliorare tutti i giochi, per telefono e PC — piano

Richiesta: tutti i giochi, i più vicini a Board Game Arena (BGA) «a tappeto», e che vadano bene su entrambi i dispositivi.
Metodo dell'analisi (dicembre 2026, da `main`): per ogni gioco una partita di prova in Chromium a 390×844 (tocco) e 1366×768, mosse casuali o di bot, scatti guardati uno per uno. Le schede qui accanto sono **tracce**: firme e prove si fissano all'inizio di ogni lavoro.
Limiti: non provati i dispositivi veri, le stanze online, la TV, le varianti/espansioni (solo l'opzione predefinita), la tastiera e le animazioni (desunte dal codice). I tavoli di BGA richiedono un account e non sono stati visti: il confronto usa le [linee guida BGA](https://sr.doc.boardgamearena.com/BGA_Studio_Guidelines), la [pagina BGA sul mobile](https://en.doc.boardgamearena.com/Your_game_mobile_version) e la conoscenza dei giochi veri.

## Problemi comuni
| # | Problema (misurato) | Dove |
|---|---|---|
| C1 | **PC: la mano finisce sotto il bordo.** `.wrap.pcg` ha solo `min-height:100dvh`, quindi il registro allunga la pagina | Burraco 1839 px, Regicidio X 985–1125, Scopa 1059, Machiavelli 1035, Regicidio 866, Azulejos 841 (su 768) |
| C2 | Telefono: pagina più larga dello schermo | Azulejos 466, Burraco 439, Regicidio X 423 |
| C3 | PC non pensato: colonna di 500–600 px al centro, a volte rimpicciolita con lo zoom | Banda, Sabotatori, Mente (2), Raccolto, Cascata, Dungeon, Furfante, Campagna |
| C4 | Pezzi piccoli dentro tavoli grandi: non misurano il riquadro | Coloni, Quiz, Teste Matte, Parole in Codice, Dudo, Gattini, Trono, Bestie |
| C5 | Quattro modi diversi di mostrare i giocatori; nomi troncati; punti e risorse assenti | ovunque |
| C6 | Ultima mossa solo come riga di testo; volo dei pezzi quasi solo nei giochi di carte (`flyCards`) | plance |
| C7 | Nessuna scorciatoia da tastiera (solo Invio nei campi e F in TV); quasi nessun `:hover` | ovunque |
| C8 | Anteprima, conferma e annulla solo in alcuni (il modello è Armonie) | ovunque |
| C9 | Testi sotto 11 px; emoji al posto dei pezzi | Machiavelli, Forgia, Parole in Codice, Regicidio X; Raccolto, Dungeon, Gattini, Bestie, Sabotatori |

## Onda 0 — comune, un solo agente, prima di tutto
**Fatta** (dicembre 2026, una PR sola). Come si usano i pezzi: tabella in `docs/STYLE.md`. Per chi viene dopo:
- La prova è `python3 tools/test-browser/run.py viste` (stati ripetibili in `tools/test-browser/stati/`, scatti con `viste.py scatti CARTELLA gioco…`). Nessuna eccezione rimasta.
- Il Duello dei Coloni (`coloniduello`, arrivato dopo) usa già posti, ultima mossa, voli, tastiera e misure comuni, senza eccezioni.
- `fixH` resta solo nel Duello dei Coloni: chi ne rifà la vista passa a `HUD.html` e toglie `fixH`, `stripH`, `26-fisso.css` e `30-adatta.css` (`.fx`).

**0a · correzioni e terreno (piccolo)**
- C1: in `48-computer.css` altezza fissa (`height:100dvh;overflow:hidden`) per `.wrap.pcg`. Provato iniettando la regola: la mano torna visibile a 1366×768 e 1920×1080 (Azulejos resta da rifinire nella sua scheda: la sua plancia arriva a 795 px).
- C2: nessun contenitore più largo dello schermo.
- **Un gioco, un file CSS**: spostare le regole per gioco fuori da `48-computer.css` e da `20-lobby-campeggio-e-sala.css` in file propri (nel manifest, stesso ordine di cascata), così le onde non si scontrano.
- Scenario browser `viste`: per ogni gioco, stato di prova ripetibile, due formati; fallisce se la pagina scorre o sborda, se la mano non è visibile. Parte con un elenco di eccezioni che ogni lavoro accorcia.

**0b · componenti (medio)**
| Componente | Dove | Contratto |
|---|---|---|
| Posti (nome intero, turno, punti, risorse, ultima azione) | `22ga-hud.js`, `47-hud.css` | un solo disegno per telefono (striscia) e PC (colonna) |
| Guscio a due colonne per tutti | `22ga-hud.js` (`HUD.html`), `22g-fisso.js` | chi migra smette di usare lo zoom di `adaptScreen` |
| Misura sul riquadro | `22g-fisso.js` | variabile CSS con la cella/carta massima che ci sta |
| Barra «Conferma / Annulla» con anteprima dei punti | `07f-viste-gioco.js` | un bottone primario, Esc annulla |
| Ultima mossa | `06-effetti.js` + nuovo CSS comune | classe sugli elementi cambiati, dagli eventi `ev` |
| Volo di pezzi | `06-effetti.js` | `flyCards` per dadi, tessere, dischi; rispetta «meno movimento» |
| Tastiera e mouse | nuovo `22gb-tastiera.js` | Invio = primario, Esc = annulla, 1–9 = `data-k`; `:hover` e `:focus-visible` dentro `@media (hover:hover)` |
| Ingrandisci carta | comune | passaggio del mouse su PC, tocco lungo sul telefono |

## Onde successive (un agente per riga; nella stessa onda nessun file in comune)
**Onda 1 — plance «da BGA», a tappeto** — **fatta** (dicembre 2026)
| Agente | Giochi |
|---|---|
| 1A | catan |
| 1B | azul |
| 1C | accordi, valle |
| 1D | forgia |
| 1E | fantasma |

**Onda 2 — tavoli di carte** — **fatta** (dicembre 2026)
| Agente | Giochi | Perché insieme |
|---|---|---|
| 2A | briscola, scopa, burraco, machiavelli | stesso `23-registri…` |
| 2B | regicide, regix, rlegacy | stessa famiglia di viste |
| 2C | uno, kittens, pets, trono | stessa forma di tavolo: mano e avversari attorno |
| 2D | gang, mind, mindx | cooperativi senza PC |

**Onda 3 — il resto** — **fatta** (dicembre 2026)
| Agente | Giochi |
|---|---|
| 3A | saboteur |
| 3B | harvest, discesa, scoundrel, island |
| 3C | perudo, quiz, zucca, spie |

Unite in un ramo solo (`feat/giochi-ondate-2-3`), con gli scatti di ogni gioco confrontati con quelli del suo ramo: gli unici scontri veri erano classi CSS corte con lo stesso nome (`.gk` nascondeva la mano della Banda, `.righe` spezzava quella della Campagna, `.tk` le righe del registro di Armonie).

## Regole per gli agenti paralleli
- File vietati dopo l'onda 0: `07-nucleo.js`, `07c-comandi.js`, `22g*`, `47-hud.css`, `48-computer.css`, `30-adatta.css`, `06-effetti.js`. Se manca qualcosa di comune, si segnala e lo fa un agente solo, fra un'onda e l'altra.
- `manifest.json`: i file CSS dei giochi nascono tutti nell'onda 0, anche vuoti.
- Le schermate TV (`24*`) non si toccano; se una vista condivisa cambia, si controlla la TV di quel gioco.
- Un ramo e una PR per agente (o per gioco, se grande). Prima di ridisegnare: sezione «Riferimento visivo» in `docs/rules/` (regola del `CLAUDE.md`).

## Fatto quando (vale per ogni gioco)
- 390×844 e 1366×768: nessuno scorrimento di pagina né sbordo; mano, comandi e tavolo visibili insieme.
- Testi ≥ 11 px; bersagli ≥ 44 px; nomi non troncati col massimo dei giocatori.
- Si capisce senza registro: di chi è il turno, cosa posso fare, cosa è appena successo, punti e risorse.
- Su PC si gioca un turno da tastiera; nessuna informazione solo al passaggio del mouse.
- Scatti a fine lavoro nei due formati, guardati.
