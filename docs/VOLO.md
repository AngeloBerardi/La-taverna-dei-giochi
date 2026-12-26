# Taverna in volo (senza internet)

Un'app Android (`android-volo/`, pacchetto `app.web.latavernadeigiochi.volo`) contiene tutto il sito e fa da server: il telefono che ospita crea una rete wifi sua, gli altri (Android, iPhone, PC) si collegano e giocano dal browser senza installare nulla.

## Pezzi
- `android-volo/…/ServerVolo.java`: server HTTP + WebSocket in Java puro (niente Android, si prova sul PC). Serve `dist/` dagli asset e tiene le stanze in memoria come un piccolo Realtime Database; le salva in `stanze.txt`, così una partita sopravvive al riavvio dell'app. Il protocollo è descritto in testa al file.
- `Servizio.java`: servizio in primo piano (server vivo a schermo spento) e rete: LocalOnlyHotspot, poi Wi-Fi Direct se la prima è rifiutata. `Principale.java`: la WebView di chi ospita e il ponte `window.VoloApp`.
- `src/js/app/24v-volo.js`: `VOLO` (invito con i due QR) e `VSDK`, che imita l'SDK del Realtime Database usato da `RT` (24m). Stanze, voti, presenza e mosse sono quelli di sempre. Si attiva solo se il server mette `window.VOLO_SRV` nella pagina: sul sito non cambia nulla.
- Il posto al tavolo è legato al nome (`VOLO.dev`): se la rete riparte con un altro indirizzo si rientra con lo stesso nome e si ritrova la mano.

## Limiti
Niente Firebase: monete, classifiche, account e partite a distanza restano sul sito. In http i browser non tengono acceso lo schermo. Un iPhone può giocare ma non ospitare.

## Prove e pubblicazione
- `npm run build && python3 tools/volo/prova.py [cartella foto]`: server vero e sei telefoni in Chromium.
- `.github/workflows/volo.yml` compila, firma e pubblica l'APK nella release `volo`. Parte quando cambia `android-volo/` o `24v-volo.js`; per portare nell'app le altre novità del sito: Actions → «Taverna in volo» → Run workflow.
