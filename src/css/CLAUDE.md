# CSS (`src/css/`)

L'ordine dei file nel manifest **è** il cascade: un file più in basso vince a parità di specificità. Il numero nel nome segue quell'ordine (`npm run struttura` avvisa se non coincide).
- Un file per gioco o per area (`12-the-gang.css`, `24-gattini.css`…). Le regole di un gioco vivono solo nel suo file.
- `20-lobby-campeggio-e-sala.css` = lobby a schede, falò nordico, campeggio, chat a scomparsa, sala dark fantasy. Non ripete più `07`–`18` (la copia è stata eliminata): se vedi una regola identica in due file, tieni quella nel file del gioco.
- `26-fisso.css` e `30-adatta.css` = primo guscio (`fixH`), ormai solo del Duello dei Coloni.
- Una classe corta senza `.g-<id>` davanti vale per tutti i giochi: prima di usarne una nuova cercala con `grep` in `src/` (`.gk`, `.tk`, `.righe` si sono già scontrate).
- `90-lobby-3d.css` è **generato** da `tools/taverna3d/` (non modificarlo a mano).
- `47-hud.css` = HUD comune (posti, stato, conferma, ultima mossa, tastiera, lente); `48-computer.css` (≥1100 px) = solo regole comuni delle due colonne. Le regole di un gioco, telefono e computer, stanno nel suo file: `10` Burraco, `12` Banda, `13` Sabotatori, `14` Azulejos, `16` Isola, `17` Machiavelli, `20a` Mente, `20b` Raccolto, `20c` Furfante, `21` Cascata, `22` Dungeon, `49` Regicidi, `49a` Briscola, `49b` Scopa, `49c` pezzi comuni ai quattro tavoli di carte, `49d` cornice, panno, mazzi e dorsi (`html[data-tc]`); `.g-<id>` sul guscio (`.h2`, `.fx`) distingue il gioco.
- Mobile-first, 390 px. Niente effetto olografico/foil sulle carte. Dettagli in `docs/STYLE.md`.
- Prima di aggiungere un file CSS nuovo: mettilo nel manifest nella posizione giusta e dagli il numero giusto.
