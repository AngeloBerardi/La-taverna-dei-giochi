# Guida di stile e HUD

Aggiornata dal `game-hud-designer`. Decisioni già prese dall'utente:
- **Lobby**: notte al falò in pixel-art, giocatori in cerchio attorno al fuoco, codice stanza su targa di legno, giochi come scatole 3D su scaffale (carte rosso, tavolo giallo, coop blu, solitari viola). Font: Press Start 2P, Silkscreen, VT323.
- **Carte di Regicide**: figure dipinte originali a campiture piatte con grana di carta (`app/05-carte-figura-dipinte.js`), una per nemico. **Niente effetto olografico.**
- **Tema generale**: oro/rosso su fondo scuro (`:root` in `css/01-base.css`), temi `castello`, `notte`, `carta`.
- **Direzione futura**: tavolo di Regicide su PixiJS (carte ad alta definizione, aura e particelle sul nemico, impatto sui colpi); lobby in 3D isometrico con falò.

## Vincoli
- Telefono, 390 px di larghezza, bersagli tocco ≥ 44 px, pollice in basso (comandi e mano in basso).
- `prefers-reduced-motion` sempre rispettato; peso asset contenuto (SVG/WebP).
- Riferimenti per l'HUD (non da copiare): Hearthstone, Slay the Spire, Balatro, Diablo, Valheim.

## HUD comune delle partite
Scheletro unico in `app/22ga-hud.js` (`HUD.html`) e `css/47-hud.css` (prefisso `h2-`): lo usano tutti i giochi. Fa eccezione il Duello dei Coloni, che ha ancora il primo guscio (`fixH`, `22g-fisso.js`): non usarlo per giochi nuovi; **i pezzi qui sotto valgono per tutti e due** e nessun gioco li ridisegna.

| Pezzo | Come si usa |
|---|---|
| Posti | `HUD.posti(s,i=>({punti,sotto,ris:[[icona,valore,spiegazione]],c,t,out,trn,tgt,tocco}))`, oppure `stripH` nel primo guscio (`b` = punti). Striscia sul telefono, colonna sul computer; l'ultima azione viene dal registro |
| Turno | `HUD.stato(s,aiuto,cosa)`: di chi è il turno, `cosa` = che cosa posso fare adesso, sotto l'ultima riga del registro |
| Misura sul riquadro | `data-misura="griglia:colonne:righe[:rapporto[:spazio[:max]]]"` o `"pezzi:quanti[:rapporto[:spazio[:max]]]"` → variabile `--cel`; `pienoH(html,max)` ingrandisce il contenuto fino a riempire il tavolo |
| Conferma / Annulla | `confermaH({testo,punti,si:[azione,valore,etichetta],no:[azione],spento})`; `punti` = variazione, un numero o `[[nome,variazione]…]`, calcolata provando la mossa sul motore |
| Ultima mossa e volo | una riga in `MOSSE` (`22gd-mosse.js`, o accanto alla vista se è lunga): `segna(evento)` → selettori, `vola(evento)` → da dove a dove. Sulle plance si marca l'elemento con `data-m` |
| Tastiera | automatica (`22gb-tastiera.js`): numeri = mano o scelte, frecce = mosse possibili, Invio = `data-conferma` o l'ottone, Esc = `data-annulla`; `data-k` per scegliere i numeri a mano |
| Ingrandisci carta | automatica (`22gc-lente.js`) su mouse fermo o tocco lungo; `data-lente` per altri pezzi |
| Fogli dal basso | `HUD.foglio` (Giocatori, Registro) o `<div class="h2-fg" data-a=…><div class="h2-fc">…`: la × e il fondo hanno lo stesso `data-a`; i tocchi sul resto del foglio li ignora `07c-comandi.js`, mai `stopPropagation` (spegne anche la ×) |
| Tasto scritto sul pulsante | `<kbd class="gtasto">P</kbd>`: si vede solo sul computer |
| Tavoli con gli avversari attorno | `GIRO` (`22gf-giro.js`, `24a-giro.css`): Ultima Carta, Gattini, Bestie, Trono |
| Tavoli di carte | `18a-tavolo-carte.js`: `mazzettoH` (prese), `manoRigheH` (mano lunga), `cartaMax` (carta più grande che ci sta), `Foglio` (carte ingrandite), `TIRA[gioco]` (trascinare), `LETTERE[gioco]` (tasti propri) |

- **Fasce fisse, senza scorrimento**: titolo e icone · una riga di fatti (testo, non chip) · posti · tavolo (prende lo spazio che resta) · una riga di stato · comandi · mano · barra dei fogli (Giocatori, Registro, Regole).
- **Tre livelli di pulsante**: un solo ottone per schermata (`.b.play`), legno per i secondari (`.b`), testo sottolineato per il resto (`.h2-txt`).
- **Niente cornici**: l'ottone segna solo chi è di turno e l'azione principale. Un solo sfondo caldo e fermo (niente gradiente che gira, niente lucciole).
- Il messaggio di turno sta sempre nella riga di stato, sopra i comandi; le spiegazioni lunghe vanno nell'infobox (`infoH`).
- Niente emoji: icone di `ic()`. Bersagli di tocco ≥ 44 px. Verificato a 390×844 e 360×640 (scenario `hud_comune`).
- La home della Taverna segue le stesse regole: «Gioca ora» è l'unico ottone; le altre azioni sono tasti di legno in un pannello trasparente sopra il mondo 3D (`.hm-sg`), senza sottotitoli (la spiegazione sta nell'`aria-label`). Sopra, la scena del crocevia: 3D con luce calda di torcia quando la lobby è la Taverna 3D (`Crocevia`), disegnata altrimenti. Niente casette piatte né cieli viola.
