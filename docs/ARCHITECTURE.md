# Architettura

Una sola pagina, nessuna dipendenza. `scripts/build.js` concatena i file di `src/manifest.json` **in ordine**: un modulo può usare solo ciò che è definito sopra di lui (le funzioni chiamate a runtime, come le viste, possono stare sotto).

## Stato globale (in `app/07-nucleo.js`)
- `ui`: stato di interfaccia (schermata, selezioni, opzioni). `render()` ridisegna `#app` e ripristina il focus per id.
- `G`: stato della partita corrente (JSON-clonabile). `ME`: il giocatore di questo telefono. `R`: stanza/rete (`R.on`, `R.mine.votes`, membri, ospiti).
- `GAMES`: elenco giochi `{id,name,desc,range,ok(n),mode(n),opts?}`; `RULES[id]`: guide (in `app/07d-regole.js`); `VIEW[id]`, `FX[id]`, `gameClick` nei registri di `app/23-registri-briscola-scopa-burraco.js`.
- Eventi: un solo `document.addEventListener('click')` con `data-a`/`data-v` e uno `switch(a)` in `app/07c-comandi.js`.

## Contratto di un motore (`motori/`)
Costante globale pura, `module.exports` se esiste. API: `newGame(n,names,opts)`, `act(state,action)` → `{s}` oppure `{err}` (testo italiano). Lo stato contiene `n, names, hands, cur, log, ev, evn, over` (null o `{scores,win}`), opzionali `phase:'summary'`+`res`, `teams`. I giochi simultanei sono adattati a turni. Info nascoste: la vista mostra solo la mano di `viewer()`; per gli ospiti sullo stesso telefono `needCover()` mostra il passaggio del telefono.

## Giochi in tempo reale
Stato con `sim:true` (The Mind): nessun turno, ogni posto locale può agire, le azioni portano `seat` (riempito da `dispatch`); ultima scrittura vince. I giochi senza info nascoste (Harvest Valley) non usano il passaggio del telefono.

## Aggiungere un gioco
1. `motori/NN-nome.js` + test in node. 2. Riga in `GAMES`, testo in `RULES`, vista `nomeH()` in un file `app/`, `VIEW`/`FX`/click nei registri (`app/23-registri-briscola-scopa-burraco.js`), traccia in `Snd`. 3. File nuovi nel manifest. 4. `docs/rules/nome.md` come fonte.

## Il nucleo dell'app (`app/07*.js`)
Un tempo un solo file di 93 KB, ora sette file concatenati in ordine (stesso ambito globale, quindi nessuna importazione):
| File | Contenuto |
|---|---|
| `07-nucleo.js` | stato (`ui`, `ME`, `R`), `ENG`, `GAMES`, posti e turni, stanza generale `GENROOM`, `INV`, codici |
| `07a-rete-stanza.js` | `netInit`, `enterHub`, `createRoom`, `joinRoom`, `subscribe`, `saveMine`, `savePos` |
| `07b-partita.js` | `startGame`, rivincita, ritorno alla stanza, coda degli stati (`pushState`, `applyState`), `dispatch` |
| `07c-comandi.js` | listener di click, change, keydown: lo `switch` delle azioni `data-a` |
| `07d-regole.js` | `RULES`: i testi delle regole in-game, una scheda per riga |
| `07d-viste-comuni.js` | HUD, regole (modale), impostazioni, storia, schermata del nome |
| `07e-lobby-falo.js` | lobby falò e sala: scaffale, scatole, avatar, chat, editor dell'avatar |
| `07f-viste-gioco.js` | viste comuni di partita (copertura, fine, mani), `render`, `afterRender`, chat |
Per aggiungere codice cerca la funzione con `grep -n` e apri solo quel file.

## Lobby 3D (predefinita)
`app/12c-lobby-3d.js` (`L3D`, generato da `tools/taverna3d/`) è la lobby di base: ingresso, locanda e boschetto in un overlay `#l3d` sopra `#app`. Con `ui.lobby==='3d'` `nameH`/`roomH` disegnano solo le modali (regole, impostazioni) e `afterRender` chiama `L3D.show(screen)`; in partita l'overlay si nasconde. Usa le azioni esistenti (`setname`, `addguest`, `rmguest`, `join`, `newroom`, `genroom`, `copy`, `chatsend`, `emo`, `rules`, `resume`) e `startGame` per avviare. Nel documento del membro aggiunge `av3`, `pos3`, `prop`/`pv` (proposta di gioco con voto ✓/✗ in 30 s, la avvia chi propone), `juke`. three.js r128 è in `vendor/09c-three.min.js`. Senza WebGL, o se gira sotto ~12 fps, si passa al falò (`ui.lobby='iso'`, salvato in `rg-lb`); da Impostazioni → Lobby si sceglie Taverna 3D, Falò (modalità semplice) o Sala.

## PWA (app installabile)
`src/pwa/` finisce nella radice di `dist/` (`scripts/build.js`): `manifest.webmanifest`, icone, `sw.js` (il service worker deve stare in `/`). `__BUILD__` in `sw.js` diventa l'hash della pagina: a ogni deploy cambia la cache e la vecchia viene cancellata. Strategia: pagina **prima la rete** (ripiego sulla copia dopo 4 s o offline), asset e font **dalla cache e aggiornati in sottofondo**, WebSocket mai toccati. `app/24-pwa.js` registra il worker, controlla gli aggiornamenti quando l'app torna in primo piano, ricarica solo fuori partita e gestisce il pulsante «Installa l'app» (impostazioni). `sw.js` ha già `push` e `notificationclick` per le notifiche (dati `{title, body, url}`), da collegare a Firebase Cloud Messaging. Icone: `python3 tools/pwa/mk-icone.py`.

## Firebase (profilo online)
`app/24a-firebase.js` (`FB`): l'SDK si importa da gstatic **solo dopo l'ingresso** (`enterHub` → `FB.start()` dopo 1,5 s), mai in blocco. Accesso anonimo → `players/{uid}`. Il premio di fine partita parte da `pushState` (`FB.matchEnd`, una volta per partita e per telefono; `iWon` in `07f` decide la vittoria) e passa da una coda in `localStorage` (`rg-fbq`) svuotata in ordine: se è offline o le regole rifiutano (un premio ogni ~50 s) resta in coda. Qualsiasi errore Firebase è solo un avviso nelle impostazioni: il gioco non dipende da lui. Regole: `firestore.rules`; piano e limiti: `docs/FIREBASE-PIANO.md`.

## Bottega (cosmetici)
Catalogo puro in `motori/22-bottega.js` (id `slot-nome`, prezzo, descrizione). Il profilo ha `owned {id:true}` ed `equipped {slot:id}`; `FB.buy` (una transazione: scala le monete, aggiunge l'oggetto e lo mette in uso) e `FB.equip` (solo oggetti gratuiti o posseduti). Il dorso scelto è l'attributo `data-dorso` di `<html>` (`dorsoSel`, `applyTheme`), copiato in `localStorage` (`rg-dorso`) per applicarlo subito e offline; `Shop.sync()` lo riallinea al profilo e scarta scelte non possedute. CSS in `css/33-dorsi.css` (selettore doppio: anteprima `.d-xxx` e uso reale `[data-dorso=xxx]`). I prezzi sono anche in `firestore.rules`: lì l'acquisto è valido solo se compare **una** chiave nuova in `owned` e le monete scendono esattamente del prezzo; `npm run regole` genera quelle righe e `tests/test_bottega.js` fallisce se non coincidono.

## Account, classifica, ELO
`motori/23-elo.js` (dati puri): `ELO.vincitori(s)` dice chi ha vinto (singoli, pari merito, squadre di briscola/burraco; `null` per cooperativi e pareggi), `ELO.nuovo` calcola la valutazione (K 32, base 1000, zero-sum al tavolo). `FB.eloInfo` decide se una partita vale: tutti i posti sono giocatori con profilo (`uid` nel documento membro, nessun ospite, nessun uid ripetuto). Il punteggio si salva in `award` insieme al premio (`players/{uid}.elo {gioco: valore}`); le regole lo limitano a ±32 per partita su un solo gioco. `app/24c-account.js` (`Acc`): email (collega / accedi / password dimenticata / esci) e classifica (vittorie, partite, monete, ELO per gioco). `iWon` usa `ELO.vincitori`. Limite noto: il punteggio lo calcola il telefono di chi gioca (protezione leggera tra amici, come le monete).

## Locandiere
`motori/24-locandiere.js` (`LOC`): cervello a copioni (saluto per ora del giorno e profilo, consigli adatti a `n` giocatori che ruotano col giorno, regole di un gioco, monete, classifica, account, ospiti), ripetibile e senza rete. `app/24d-locandiere.js` (`Oste`): finestra dalle impostazioni; risponde sempre con i copioni, senza server. In futuro farà da master delle campagne.

## Partite a distanza
`app/24e-distanza.js`: `FsDb` implementa l'interfaccia di `R.db` (doc/collection: get, set, delete, onSnapshot) sopra Firestore (`partite/{codice}`, sottoraccolte `membri` e `chat`), quindi stanza, lobby e partite funzionano senza modifiche. In modalità `R.mode==='fs'` l'identità è `ME.dev='u:<uid>'` (stesso tavolo da qualsiasi telefono) e `savePos` non scrive (quota). Lo stato viaggia come testo JSON nel campo `j` (Firestore vieta array dentro array); accanto ci sono i campi leggibili `uids`, `turno` (a chi tocca), `nomi`, `phase`, `game`, `finita`, `rev` (`DIST.meta` in `motori/25-distanza.js`). La scrittura della stanza è una transazione: gli uid non si perdono e una scrittura con `rev` più vecchio viene rifiutata (`conflitto`). Si entra con codice di 8 caratteri o link `?dist=CODICE`; chi entra aggiunge solo il proprio uid (regole). `Dist` (impostazioni → Partite a distanza): nuova, entra, «Le mie partite» con «Tocca a te», elimina (solo chi l'ha creata, con membri e chat), esci. L'elenco si aggiorna ogni 90 s e al ritorno in primo piano; quando tocca a te compare un avviso (notifica del sistema se concessa e l'app è in secondo piano). **Limite noto:** con l'app chiusa non arrivano notifiche, serve un server che le invii (vedi docs/FIREBASE-PIANO.md). Anche qui tutti i dati della partita (mani comprese) sono leggibili da chi ha il codice.

## Schermo comune e QR
`?tv=CODICE` (`app/24f-schermo.js`, `TV`): la pagina entra nella stanza **in sola visione** (`joinRoom(code,true)`: nessun membro, nessuna chat, nessuna scrittura), con `ui.tv`, senza schermata del nome e senza profilo online (tranne per le partite a distanza, codice di 8 caratteri). `subscribe` mostra la partita anche a chi non ha un posto (`local()` è vuoto, quindi le viste mostrano il tavolo senza mani); fuori partita c'è `TV.lobbyH`. `#tvpanel` (a sinistra): QR per sedersi (`?room=` o `?dist=`), codice, gioco, giocatori con ▶ sul turno. `adaptScreen` ingrandisce fino a 2,6×. Dal telefono: impostazioni → «Schermo comune 📺» (QR e link). `motori/26-qr.js` genera il QR (byte, correzione M, versioni 1–15) senza librerie; `tests/test_qr.js` lo fa leggere a OpenCV. Se la connessione cade o il tavolo sparisce la TV riprova da sola ogni 6 s.

## Rete
**Un solo trasporto: il Realtime Database (`R.mode='rt'`, `app/24m-rete-rtdb.js`).** Stessa interfaccia `doc/collection/onSnapshot` di `R.db`, ma nessun telefono fa da host: lo stato sta nel database (`stanze/CODICE/d` stanza, `/m/DEV` membri, `/c/ID` chat, `/p/DEV` presenza con `onDisconnect`, `/pos/DEV` posizione del pupazzo 3D: camminare scrive solo qui e non ridisegna la pagina; `/dv/DEV` e `/k/UID` legano dispositivo e profilo alla stanza) e l'SDK riconnette e risincronizza da solo. Ogni documento è un testo JSON (`j`) perché RTDB toglie null e array vuoti. Regole: `database.rules.json` (da pubblicare, come `firestore.rules`).

**Avvio.** `netInit0` prova il database 3 volte (12 s, poi 8 s, con pause); se non risponde resta **Offline** (`R.net='off'`, pulsante «riprova» nella Taverna) e riprova da sola quando torna la rete o l'app torna in primo piano (`retryNet`, `app/07a`). Nessun ripiego silenzioso: telefoni su trasporti diversi finivano in stanze diverse.

**Le mosse sono atomiche** (`motori/35-sync.js`, `SYNC`). Ogni scrittura della stanza è una transazione (`RT.transactRoom`, `FsDb.transactRoom`) che decide sul documento *attuale*, non su quello che il telefono ricordava: `SYNC.mossa` accetta una mossa solo se la stanza è ancora alla versione (`rev`) da cui è partita (`base`, cioè `R.grev`, la versione dello stato che il telefono sta mostrando); altrimenti è un *conflitto* («un altro telefono ha mosso un attimo prima»), `risincronizza()` riprende lo stato vero e annulla ciò che era stato mostrato in anticipo. Nei giochi simultanei (`s.sim`, The Mind) la mossa porta il proprio posto e viene rigiocata sullo stato nuovo, quindi nessuna azione va persa. `SYNC.partita` (avvio e rivincita: una sola rivincita per partita) e `SYNC.lobby` (ritorno alla lobby della partita giusta) usano lo stesso meccanismo. Il telefono continua a mostrare subito il proprio risultato (animazioni), e il risultato scritto è proprio quello calcolato in locale (niente casualità rigiocata) tranne nel caso di conflitto. Dove il trasporto non ha transazioni `SYNC.esegui` ricade su leggi-modifica-scrivi. La scrittura semplice `setRoom` serve solo a creare la stanza e non cancella mai una `rev` uguale o più recente. Test: `tests/test_sync.js` (database finto `tests/rtdb_finto.js` con la semantica vera delle transazioni, partite intere in parallelo) e lo scenario `mosse_simultanee` (due browser) in `tools/test-browser/`.

**Stanza generale** (`GENROOM`, "PIAZZA"): tutti entrano qui. Le stanze private si creano con `newroom` e si invitano con `?room=CODICE`.
**Presenza:** chi non ha presenza da più di `RT.TOLLERANZA` ms viene tolto dalla stanza **in attesa** (mai durante la partita) e rientra da solo alla riconnessione.
**Posizioni 3D:** `savePos` scrive la posizione nel documento del membro; la lobby 3D la manda circa ogni 0,45 s mentre ci si muove.
## Mappa dei moduli (generata)
Rigenerala con `npm run mappa` (`scripts/mappa-moduli.js`).
<!-- mappa:inizio -->
| File | KB | Simboli principali |
|---|---|---|
| `html/head.html` | 1 |  |
| `css/00-fonts.css` | 1 |  |
| `css/01-base.css` | 5 |  |
| `css/02-carte.css` | 3 |  |
| `css/03-arena-e-boss.css` | 6 |  |
| `css/04-mano.css` | 1 |  |
| `css/05-menu.css` | 1 |  |
| `css/06-effetti.css` | 9 |  |
| `css/07-stanza-e-lobby.css` | 1 |  |
| `css/08-tavoli.css` | 2 |  |
| `css/09-carte-napoletane.css` | 1 |  |
| `css/10-burraco.css` | 6 |  |
| `css/11-tabelle-punti.css` | 1 |  |
| `css/12-the-gang.css` | 10 |  |
| `css/13-saboteur-la-miniera.css` | 9 |  |
| `css/14-azul.css` | 18 |  |
| `css/15-piacentine.css` | 1 |  |
| `css/16-isola.css` | 6 |  |
| `css/17-machiavelli.css` | 4 |  |
| `css/18-lobby-falo.css` | 7 |  |
| `css/19-lobby-iso.css` | 1 |  |
| `css/20-lobby-campeggio-e-sala.css` | 9 |  |
| `css/20a-mente.css` | 10 |  |
| `css/20b-raccolto.css` | 16 |  |
| `css/20c-furfante.css` | 6 |  |
| `css/21-valle-selvaggia.css` | 14 |  |
| `css/22-discesa-tascabile.css` | 27 |  |
| `css/23-scaffale-scatole.css` | 4 |  |
| `css/24-gattini.css` | 6 |  |
| `css/24a-giro.css` | 3 |  |
| `css/25-catan.css` | 27 |  |
| `css/25b-coloni-duello.css` | 28 |  |
| `css/26-fisso.css` | 3 |  |
| `css/27-pets.css` | 6 |  |
| `css/28-uno.css` | 10 |  |
| `css/29-trono.css` | 18 |  |
| `css/29b-spie.css` | 5 |  |
| `css/29c-quiz.css` | 4 |  |
| `css/29d-zucca.css` | 14 |  |
| `css/29e-fantasma.css` | 16 |  |
| `css/29f-regicide-legacy.css` | 13 |  |
| `css/29g-regicide-x.css` | 16 |  |
| `css/29h-accordi.css` | 17 |  |
| `css/29i-forgia.css` | 26 |  |
| `css/29z-cielo.css` | 2 |  |
| `css/30-adatta.css` | 3 |  |
| `css/32-perudo.css` | 19 |  |
| `css/33-dorsi.css` | 3 |  |
| `css/34-account.css` | 2 |  |
| `css/35-locandiere.css` | 1 |  |
| `css/36-distanza.css` | 1 |  |
| `css/37-schermo.css` | 2 |  |
| `css/40-legno-ottone.css` | 16 |  |
| `css/41-regicide-tv.css` | 8 |  |
| `css/42-catan-tv.css` | 5 |  |
| `css/43-tv-lowpoly.css` | 11 |  |
| `css/44-voto.css` | 2 |  |
| `css/46-tv-tavoli.css` | 12 |  |
| `css/47-hud.css` | 13 |  |
| `css/48-computer.css` | 3 |  |
| `css/49-regicide.css` | 9 |  |
| `css/49a-briscola.css` | 6 |  |
| `css/49b-scopa.css` | 4 |  |
| `css/49c-tavoli-di-carte.css` | 5 |  |
| `css/49d-tavolo-vero.css` | 12 |  |
| `css/90-lobby-3d.css` | 20 |  |
| `html/mid.html` | 1 |  |
| `js/motori/01-regicide.js` | 8 | RG, SU, HAND, RND, P, cv, clone |
| `js/motori/02-briscola-scopa.js` | 7 | IT, RND, shuffle, P, deck, clone, SN |
| `js/motori/03-burraco.js` | 8 | BURR, RND, shuffle, clone, P, PTS, SYM |
| `js/motori/04-the-gang.js` | 14 | GANG, RND, clone, P, SYM, COL, CAT |
| `js/motori/05-saboteur.js` | 14 | SAB, RND, clone, N, rot, C, TOOLS |
| `js/motori/06-azul.js` | 8 | AZUL, RND, clone, FLOOR, L, colOf, rowHas |
| `js/motori/07-isola.js` | 9 | ISLE, RND, clone, NAMES, POW, LO, top |
| `js/motori/08-machiavelli.js` | 8 | MACH, RND, clone, SU, parse, isJ, base |
| `js/vendor/09c-three.min.js` | 589 |  |
| `js/vendor/09d-gltf.js` | 106 |  |
| `js/motori/10-coda.js` | 1 |  |
| `js/motori/11-the-mind.js` | 7 | MIND, RND, MAXL, REW, BLIND, cap, col |
| `js/motori/12-harvest-valley.js` | 8 | HARV, RND, DIMS, deckList, key, newGame, cells |
| `js/motori/13-scoundrel.js` | 4 | SCOUN, RND, val, NAMES, deck, L, deal |
| `js/motori/14-valle-selvaggia.js` | 10 | VALLE, RND, clone, HAB, HN, K, L |
| `js/motori/15-discesa-tascabile.js` | 21 | DISC, RND, W, L, MAPS, BOSSMAP, MON |
| `js/motori/16-perudo.js` | 5 | PERU, RND, FN, clone, L, alive, total |
| `js/motori/17-gattini.js` | 11 | KITT, RND, clone, T, NAMES, CATS, IMPC |
| `js/motori/18-catan.js` | 32 | CATAN, RND, clone, EXT, X, XS, RES |
| `js/motori/18b-catan-marinai.js` | 8 | DIRS, key, dist, split, SC, landOf, tryGen |
| `js/motori/18c-catan-cek.js` | 21 | K, TR, LV, KN, PC, HAND, F |
| `js/motori/18d-coloni-duello.js` | 24 | CDUEL, RND, die, clone, shuffle, TY, TN |
| `js/motori/19-pets.js` | 8 | PETS, RND, clone, COUNTS, NAMES, TARGET, L |
| `js/motori/20-uno.js` | 10 | UNO, RND, clone, COLORS, col, pts, L |
| `js/motori/21-trono.js` | 10 | THRONE, RND, clone, TYPES, VAL, NAMES, MANIP |
| `js/motori/22-bottega.js` | 1 | BOTTEGA |
| `js/motori/23-elo.js` | 2 | ELO |
| `js/motori/24-locandiere.js` | 6 | LOC |
| `js/motori/25-distanza.js` | 3 | DIST |
| `js/motori/26-qr.js` | 6 | QR |
| `js/motori/29-spie.js` | 8 | SPIE, RND, clone, TN, WORDS, L, nm |
| `js/motori/30-domande.js` | 12 | DOMANDE, CATS, Q |
| `js/motori/31-quiz.js` | 5 | QUIZ, RND, clone, SQ, sq, L, nm |
| `js/motori/32-zucca.js` | 10 | ZUCCA, RND, clone, CATS, NC, MIMO, DISEGNO |
| `js/motori/33-fantasma.js` | 7 | FANTASMA, RND, clone, W, BR, idx, G |
| `js/motori/34-voto.js` | 1 | VOTO, DUR, esito, chi |
| `js/motori/35-sync.js` | 4 | SYNC |
| `js/motori/36-regicide-legacy.js` | 31 | RLEG, RND, clone, shuffle, pick, HL, CL |
| `js/motori/37-regicide-x.js` | 25 | RGX, SU, HAND, RND, P, cv, clone |
| `js/motori/38-accordi.js` | 19 | ACC, RND, clone, COL, NTOK, DIRS, K |
| `js/motori/39-forgia.js` | 11 | FORG, RND, clone, RES, L, FACES, START |
| `js/app/01-base.js` | 2 | $, ERR, SYM, ST, RM, SP |
| `js/app/01a-vendor.js` | 2 |  |
| `js/app/01b-icone.js` | 4 | ICONE, ic |
| `js/app/02-narrazione.js` | 2 | TITLES, QUOTES, TAUNT, IMMTXT, ACTS, STORY, pick |
| `js/app/03-audio.js` | 17 | Snd |
| `js/app/04-carte-render.js` | 1 | PIPS, ART |
| `js/app/05-carte-figura-dipinte.js` | 39 | FACE, PAL, GOLD, o, INKC, hatchOf, p |
| `js/app/06-effetti.js` | 15 | PF, pinit, burst, ptick, ctr, add, say |
| `js/app/07-nucleo.js` | 15 | G, ui, ME, R, ENG, isRG, COPIMG |
| `js/app/07a-rete-stanza.js` | 7 | netInit, netInit0, retryNet, unsubAll, enterHub, enterHub0, netErr |
| `js/app/07b-partita.js` | 5 | defOpts, startGame, rematch, toLobby, Q, pushState, risincronizza |
| `js/app/07c-comandi.js` | 8 |  |
| `js/app/07d-regole.js` | 47 | RULES |
| `js/app/07d-viste-comuni.js` | 5 | lob3, seen, hudH, rulesH, cfgH, pausaH, storyH |
| `js/app/07e-lobby-falo.js` | 26 | TVC, TVG, tvInfo, TVB, TVPX, tvExt, AVC |
| `js/app/07f-viste-gioco.js` | 11 | coverH, iWon, endH, deltaH, confermaH, playersH, carteTxt |
| `js/app/10-carte-piacentine.js` | 4 | pstyle, PSU, PSC, psv, pfig |
| `js/app/11-carte-napoletane.js` | 12 | NAP |
| `js/app/11b-carte-francesi.js` | 6 | FRA, frcardH |
| `js/app/12b-lobby-diorama.js` | 17 | ISO, N, PAL, SPR, FIX, EMO, STUMPS |
| `js/app/12c-lobby-3d.js` | 165 |  |
| `js/app/12d-lobby-3d-guscio.js` | 1 | L3D |
| `js/app/12e-soglia.js` | 1 | Soglia |
| `js/app/13-regicide.js` | 12 | pileH, RGV, SEMETXT, regicideH, regClick, regPre, regPasso |
| `js/app/14-the-gang.js` | 13 | GCOL, gcardH, GSTELLA, gStelle, chipH, gIco, GPOSTI |
| `js/app/15-saboteur.js` | 18 | SBDIR, sabImbocchi, sabRiquadro, sabTargets, sabFermo, sabCaselle, sabGiocabile |
| `js/app/15a-saboteur-disegni.js` | 6 | sabUrl, sabNome, sabPronte, SAB_ANGOLI, tileSVG, SAB_CROCE, sabAttr |
| `js/app/15b-saboteur-miniera.js` | 6 | SZ, szQui, szSu, szT, sabRuota, sabDove |
| `js/app/16-azul.js` | 25 | AZC, azImg, azT, azUno, azPrecarica, azTrac, azBoard |
| `js/app/17-isola-arte.js` | 10 | ISD, OLN, SH, EL, PA, LN, EY |
| `js/app/17a-isola-scene.js` | 8 | IP, IL, ISCENA, isleArt, ISOLA_D, isleSfondo, isleNuota |
| `js/app/17b-isola-scene2.js` | 16 | IC, IOM |
| `js/app/18-isola.js` | 13 | itop, IBG, IBGW, isleCard, EATS, isleBig, islandH |
| `js/app/18a-tavolo-carte.js` | 7 | SQT, primoQ, stretto, mazzettoH, manoRigheH, cartaMax, Foglio |
| `js/app/18b-mosse-carte.js` | 17 | CARTE3, Mz, mazzoH, dorsiH, uscita, oggettoH, Conta |
| `js/app/19-machiavelli.js` | 10 | mWork, mOrig, mPasso, mTogli, mSposta, mCardH, mOrdina |
| `js/app/19a-burraco.js` | 12 | bcardH, burPunti, burOrdina, burMete, burTipo, burMeldH, burFasciaH |
| `js/app/20-the-mind.js` | 10 | MCOL, mcardH, mStella, MBruc, mPila, mPosti, mindH |
| `js/app/21-harvest-valley.js` | 12 | HPC, HDICE, hvNome, hvLett, hcardH, hvCarta, harvSrc |
| `js/app/21a-raccolto-arte.js` | 3 | hvUrl, hvVar, hvFig, hvStadi, hvImg, hvTess, hvIco |
| `js/app/21b-raccolto-mosse.js` | 16 | HVMO, HVMOSSE, hvCresce, hvCartello, hvPunti, hvMercato, hvVola |
| `js/app/22-scoundrel.js` | 6 | SSY, scardH, scSottoH, scoundH, scPrendi, sclClick, SCFXX |
| `js/app/22a-mostri-arte.js` | 10 | DINK, dLin, DARMA, DCAPO, dUmano, BST, DUM |
| `js/app/22b-valle-selvaggia.js` | 17 | VHC, VPC, VGOAL, vPix, vEdgeTri, vHexPts, vBoardH |
| `js/app/22b2-valle-disegni.js` | 12 | vUrl, VDC, vPronte, vPrecarica, vImg, vTerra, vDisco |
| `js/app/22b3-valle-mosse.js` | 12 | VA, vCen, vRett, vNodo, vVolo, vNascondi, VMO |
| `js/app/22c-discesa-tascabile.js` | 25 | DSN, DPC, DAS, ddieH, DNF, dNome, dFg |
| `js/app/22c2-discesa-mosse.js` | 15 | DMV, dAn, dQ, dMostra, dDici, dPosa, dVia |
| `js/app/22d-perudo.js` | 27 | PDP, dieH, tastiDi, tkH, CUBO, tiraDado, camminaPedina |
| `js/app/22e-gattini.js` | 14 | KST, KTX, kTx, KORD, kcardH, kbackH, kSort |
| `js/app/22e2-gattini-arte.js` | 7 | KART, K, OCCHI, BOCCA, gatto, zampa, stella |
| `js/app/22f-catan.js` | 15 | CPC, CKC, CRN, CRG, resI, CDV, CS |
| `js/app/22f2-catan-mano.js` | 30 | CXUI, cxs, cScr, CKEYS, cName, cNN, costH |
| `js/app/22f3-catan-cek.js` | 13 | CTK, cekE, cekKn, cekAct, cekTrack, cekDie, cKnG |
| `js/app/22f4-catan-tavolo.js` | 26 | CTV, SEA_Y, T, TEX, mul, hex2, shade |
| `js/app/22f5-catan-tv.js` | 4 | CTVP, catanTVstato, catanTVH |
| `js/app/22f6-coloni-duello.js` | 28 | CDS_SHORT, DQC, DQEV, dqImg, dqDado, dqPre, dqPrecarica |
| `js/app/22f7-coloni-duello-mosse.js` | 18 | CDMOSSE, DQGIRO, dqQ, dqReg, dqAv, dqRid, dqCopia |
| `js/app/22g-fisso.js` | 5 | fxOn, fxLogRows, fxLogH, stripH, fxSheetH, fixH, fanRowsH |
| `js/app/22ga-hud.js` | 5 | HUD |
| `js/app/22gb-tastiera.js` | 8 | Tasti |
| `js/app/22gc-lente.js` | 3 | Lente |
| `js/app/22gd-mosse.js` | 7 | mCd, mS, isXY, MOSSE, prepara, parti |
| `js/app/22gd2-tasti-solitari.js` | 1 | TASTI_SOLI |
| `js/app/22ge-catan-plancia.js` | 7 | CZ, czQui, czSu, czT, cVol, cTratti, cDiff |
| `js/app/22gg-coloni3d.js` | 43 | K3D, C3D, S, T, centro, rnd, V3 |
| `js/app/22gf-giro.js` | 4 | GIRO |
| `js/app/22gf-mosse-banda-mente.js` | 2 | gVolo |
| `js/app/22h-pets.js` | 11 | PPI, PTX, PSH, pcardH, pbackH, pgetH, pUscite |
| `js/app/22h2-pets-arte.js` | 7 | PART, K, occ, D |
| `js/app/22i-uno.js` | 13 | UCOL, USVG, USYM, UORD, ucardH, ubackH, UVAL |
| `js/app/22j-trono.js` | 13 | TCI, TCAT, TTAG, TGRP, TTX, TPC, tcImg |
| `js/app/22k-spie.js` | 7 | SPCOL, SPT, SPSEG, SPNOME, spSeg, spK, spParola |
| `js/app/22l-quiz.js` | 9 | QPC, QIC, qcol, qXY, qSett, qIco, qRuota |
| `js/app/22m-zucca.js` | 24 | ZPC, zcat, nsqZ, ZIC, zSeg, zNome, ZINC |
| `js/app/22n-fantasma.js` | 15 | FAC, FTK, FTV, FMC, FTI, fIc, fBig |
| `js/app/22n2-fantasma-vista.js` | 20 | LDN, fTik, fantasmaMapH, fantasmaFumettoH, fantasmaBinarioH, fleg, fManif |
| `js/app/22o-rl-arte.js` | 19 | RLA, ICO, icon, iconIn, P, C, EYE |
| `js/app/22p-regicide-legacy.js` | 23 | RLV, rlegacyH, rlPercorsoH, rlPrepH, rlEndH, rlClick, RLFX |
| `js/app/22q-regicide-x.js` | 14 | RX, titolo, motto |
| `js/app/22r-accordi.js` | 13 | ACOL, APC, ANEED, acN, acImg, acDisc, acStack |
| `js/app/22r2-accordi-vista.js` | 20 | acLive, acReset, AC_VOCI, acPatWords, acPreview, acCubeMap, acSheetH |
| `js/app/22s-forgia.js` | 25 | FPC, FGAS, fgImg, fgIco, fgVal, fgArt, fgEroe |
| `js/app/23-registri-briscola-scopa-burraco.js` | 20 | ISU, IFIG, icardH, deckH, BR_POSTI, preseTxt, targaH |
| `js/app/24-pwa.js` | 3 | PWA |
| `js/app/24a-firebase.js` | 10 | FB |
| `js/app/24b-bottega.js` | 2 | Shop |
| `js/app/24c-account.js` | 6 | Acc |
| `js/app/24d-locandiere.js` | 3 | Oste |
| `js/app/24e-distanza.js` | 10 | FsDb, Dist |
| `js/app/24f-schermo.js` | 8 | CAST_APP_ID, TV |
| `js/app/24i-plancia.js` | 13 | Plancia |
| `js/app/24ia-crocevia.js` | 16 | Crocevia |
| `js/app/24j-regicide-tv.js` | 5 | RTV, regicideTVH |
| `js/app/24m-rete-rtdb.js` | 14 | RT |
| `js/app/24n-tv-lowpoly.js` | 14 | LP, T, TOP, cir, GLY, AIDX, gsvg |
| `js/app/24o-azul-tv.js` | 2 | azulTVH |
| `js/app/24p-valle-tv.js` | 3 | valleTVH |
| `js/app/24q-voto.js` | 4 | Voto, seen, devs, nomi, attiva, ans, resto |
| `js/app/24r-squadre.js` | 5 | Prep, TN, rnd, open, mescola, fixSpies, valid |
| `js/app/24s-tv-giochi.js` | 13 | TVM, dkc, bmesh, pawn, SPTV, spieTVH, QZTV |
| `js/app/24t-copertine.js` | 44 | COP, P, FAC, svg |
| `js/app/24u-regicide-legacy-tv.js` | 8 | RLTEX, rlTex, rlCard3, rlFace, RLC, RLTV, rlegacyTVH |
| `js/app/24v-volo.js` | 9 | VOLO, VSDK |
| `js/app/24y-tv-tavoli.js` | 27 | TVT, briscolaTVH, scopaTVH, burracoTVH, machTVH, unoTVH, peruTVH |
| `js/app/24z-accordi-tv.js` | 2 | accordiTVH |
| `js/app/25-avvio.js` | 1 |  |
| `html/tail.html` | 1 |  |
<!-- mappa:fine -->

## Caricamento a richiesta, errori, finestre
- La Taverna 3D (`app/12c-lobby-3d.js`, generato) non sta in `dist/index.html`: il build la scrive in `dist/vendor/lobby3d.<hash>.js` e il guscio `app/12d-lobby-3d-guscio.js` (`L3D`) la carica con `VENDOR.load('lobby3d')` solo a chi usa la lobby 3D. Se non arriva, si torna al falò. Pagina: ~414 KB compressa; il file 3D ~60 KB, three.js ~149 KB.
- Un solo ripiego: la lobby falò (`07e-lobby-falo.js`, `12b-lobby-diorama.js`). Font: tre famiglie locali in `assets/fonts` (`css/00-fonts.css`).
- `ERR` (`app/01-base.js`): errori globali e `catch` annotati, copia nel nodo `errori/`. `ui.modal`: una sola finestra aperta (`cfg`, `shop`, `acc`/`top`, `oste`, `dist`, `tvm`, `amici`, `eroi`, `camp`); i vecchi flag `ui.cfg`… sono accessori.
- Formattazione: `npm run formatta -- <file>` (Prettier, 120 colonne); applicata ai moduli nuovi o riscritti, non all'intero repository (molte righe lunghe sono volute).
